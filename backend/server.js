require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Routes
const apiRoutes = require('./routes/api');
app.use('/api', apiRoutes);

// Socket.io Real-Time System
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join_role', (role) => {
    socket.join(role);
    console.log(`Socket ${socket.id} joined role: ${role}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Expose io for use in routes/controllers
app.set('io', io);

const PORT = process.env.PORT || 5000;
const { MongoMemoryServer } = require('mongodb-memory-server');

const startServer = async () => {
  let mongoUri = process.env.MONGO_URI;

  // Use Memory Server if no explicit URI is provided, ensuring demo is always runnable
  if (!mongoUri) {
    const mongoServer = await MongoMemoryServer.create();
    mongoUri = mongoServer.getUri();
  }

  mongoose.connect(mongoUri)
    .then(async () => {
      console.log(`Connected to MongoDB at ${mongoUri}`);
      
      // Auto-seed demo users if they don't exist
      const User = require('./models/User');
      const bcrypt = require('bcryptjs');
      const demoUsers = [
        { name: 'Demo Ambulance', email: 'ambulance@demo.com', password: 'demo123', role: 'ambulance' },
        { name: 'Demo Police', email: 'police@demo.com', password: 'demo123', role: 'police' },
        { name: 'Demo Hospital', email: 'hospital@demo.com', password: 'demo123', role: 'hospital' },
        { name: 'Demo Admin', email: 'admin@demo.com', password: 'demo123', role: 'admin' }
      ];

      for (const u of demoUsers) {
        const existing = await User.findOne({ email: u.email });
        if (!existing) {
          const salt = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash(u.password, salt);
          await User.create({ ...u, password: hashedPassword });
        }
      }

      // Auto-seed custom manually created users from file persistence
      const fs = require('fs');
      const path = require('path');
      const usersFile = path.join(__dirname, '../data/users.json');
      if (fs.existsSync(usersFile)) {
        try {
          const customUsers = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
          for (const cu of customUsers) {
            const existing = await User.findOne({ email: cu.email });
            if (!existing) {
              await User.create(cu); // already has hashed password from file
            }
          }
          console.log(`Seeded ${customUsers.length} custom user accounts from persistence file.`);
        } catch(err) { 
          console.error('Failed to parse custom users', err); 
        }
      }

      console.log('Database seeded with demo accounts.');

      server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch(err => {
      console.error('Failed to connect to MongoDB', err);
    });
};

startServer();
