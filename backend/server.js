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
    .then(() => {
      console.log(`Connected to MongoDB at ${mongoUri}`);
      server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch(err => {
      console.error('Failed to connect to MongoDB', err);
    });
};

startServer();
