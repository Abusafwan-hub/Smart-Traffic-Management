const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  ambulance_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['active', 'resolved'], default: 'active' },
  route: [{
    lat: Number,
    lng: Number
  }],
  eta: { type: String },
  current_location: {
    lat: Number,
    lng: Number
  },
  cleared_signals: [{
    id: String,
    status: String
  }],
  start_time: { type: Date, default: Date.now },
  end_time: { type: Date }
}, {
  timestamps: true
});

module.exports = mongoose.model('Emergency', emergencySchema);
