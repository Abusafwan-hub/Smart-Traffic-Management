const User = require('../models/User');
const Emergency = require('../models/Emergency');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Mock AI Logic functions
function runAILogic(startLoc, endLoc) {
  // 1. Predict congestion (mocked based on random value)
  const congestionLevel = Math.random() > 0.5 ? 'High' : 'Low';
  
  // 2. Generate best route (mocked simple straight-ish line for demo)
  // Let's create 5 dummy points between start and an arbitrary hospital
  // Default hospital loc if endLoc is missing
  const dest = endLoc || { lat: startLoc.lat + 0.05, lng: startLoc.lng + 0.05 };
  
  const route = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    route.push({
      lat: startLoc.lat + ((dest.lat - startLoc.lat) * (i / steps)),
      lng: startLoc.lng + ((dest.lng - startLoc.lng) * (i / steps))
    });
  }

  // 3. Select signals to clear
  const cleared_signals = [
    { id: 'Signal A', status: 'Green' },
    { id: 'Lane 2', status: 'Clear' }
  ];

  const eta = congestionLevel === 'High' ? '12 mins' : '5 mins';

  return { congestionLevel, route, cleared_signals, eta };
}

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    user = new User({ name, email, password, role });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();

    try {
      const fs = require('fs');
      const path = require('path');
      const usersFile = path.join(__dirname, '../../data/users.json');
      let savedUsers = [];
      if (fs.existsSync(usersFile)) {
        savedUsers = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
      }
      savedUsers.push(user.toObject());
      fs.mkdirSync(path.dirname(usersFile), { recursive: true });
      fs.writeFileSync(usersFile, JSON.stringify(savedUsers, null, 2));
    } catch (saveErr) {
      console.error('Failed to persist user to file:', saveErr.message);
    }

    const payload = { user: { id: user.id, role: user.role } };
    jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: 360000 }, (err, token) => {
      if (err) throw err;
      res.json({ token, user: { id: user.id, name, email, role } });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    let user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

    const payload = { user: { id: user.id, role: user.role } };
    jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: 360000 }, (err, token) => {
      if (err) throw err;
      res.json({ token, user: { id: user.id, name: user.name, email, role: user.role } });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.startEmergency = async (req, res) => {
  try {
    const { ambulance_id, current_location } = req.body;
    
    // AI Logic runs here
    const { route, cleared_signals, eta } = runAILogic(current_location);

    const emergency = new Emergency({
      ambulance_id,
      status: 'active',
      current_location,
      route,
      cleared_signals,
      eta
    });

    await emergency.save();

    // Broadcast updates via Socket.io
    const io = req.app.get('io');
    const updatePayload = {
      emergency_id: emergency._id,
      route,
      eta,
      cleared_signals,
      message: 'Ambulance is starting emergency response route!',
      ambulance_location: current_location
    };
    
    io.emit('police_alert', updatePayload);
    io.emit('hospital_alert', updatePayload);
    io.emit('route_update', updatePayload);

    res.json(emergency);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.updateLocation = async (req, res) => {
  try {
    const { emergency_id, current_location } = req.body;
    
    let emergency = await Emergency.findById(emergency_id);
    if (!emergency) return res.status(404).json({ msg: 'Emergency not found' });

    emergency.current_location = current_location;
    
    // Re-run AI logic for continuous monitoring
    const { route, cleared_signals, eta } = runAILogic(current_location);
    emergency.route = route;
    emergency.cleared_signals = cleared_signals;
    emergency.eta = eta;

    await emergency.save();

    // Loop broadcast update
    const io = req.app.get('io');
    const updatePayload = {
      emergency_id: emergency._id,
      route,
      eta,
      cleared_signals,
      ambulance_location: current_location
    };

    io.emit('ambulance_update', updatePayload);
    io.emit('police_alert', updatePayload); // Police map update
    io.emit('hospital_alert', updatePayload); // Hospital ETA update
    io.emit('route_update', updatePayload);

    res.json(emergency);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.endEmergency = async (req, res) => {
  try {
    const { emergency_id } = req.body;
    let emergency = await Emergency.findById(emergency_id);
    if (!emergency) return res.status(404).json({ msg: 'Emergency not found' });

    emergency.status = 'resolved';
    emergency.end_time = Date.now();
    await emergency.save();

    // Notify all dashboards
    const io = req.app.get('io');
    io.emit('emergency_resolved', { emergency_id });

    res.json({ msg: 'Emergency ended successfully', emergency });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.getActiveEmergencies = async (req, res) => {
  try {
    const emergencies = await Emergency.find({ status: 'active' }).populate('ambulance_id', 'name email');
    res.json(emergencies);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.getRoute = async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.emergencyId);
    if (!emergency) return res.status(404).json({ msg: 'Emergency not found' });
    res.json({ route: emergency.route, eta: emergency.eta, cleared_signals: emergency.cleared_signals });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
