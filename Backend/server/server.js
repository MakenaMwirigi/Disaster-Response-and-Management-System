import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { Server } from 'socket.io';
import http from 'http';
import alertRoutes from './src/routes/alertRoutes.js';
import volunteerRoutes from './src/routes/volunteerRoutes.js';
import resourceRoutes from './src/routes/resourceRoutes.js';
import authRoutes from './src/routes/authRoutes.js';

const prisma = new PrismaClient();
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Add this middleware before routes
app.use((req, res, next) => {
  console.log(`Incoming ${req.method} ${req.path}`);
  next();
});

// Add error logging middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.set('io', io); // So you can access req.app.get('io') in controller
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173', // ✅ Your frontend
  credentials: true               // ✅ Allow cookies/headers
}));

app.use('/api/auth', authRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/resources', resourceRoutes);

// Socket.io connection
io.on('connection', (socket) => {
  console.log('A client connected');

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });

  // Listen for new disaster reports
  socket.on('reportDisaster', async (data) => {
    try {
      const disaster = await prisma.disaster.create({
        data: {
          name: data.name,
          type: data.type,
          severity: data.severity,
          latitude: data.latitude,
          longitude: data.longitude
        }
      });

      // Broadcast to all clients
      io.emit('newDisaster', disaster);
    } catch (error) {
      console.error('Error reporting disaster:', error);
    }
  });

  // Listen for new alerts
  socket.on('createAlert', async (data) => {
    try {
      const alert = await prisma.alert.create({
        data: {
          type: data.type,
          message: data.message,
          disasterId: data.disasterId
        }
      });

      // Broadcast to all clients
      io.emit('newAlert', alert);
    } catch (error) {
      console.error('Error creating alert:', error);
    }
  });
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.sendStatus(401);

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Protected routes
app.get('/api/disasters', authenticateToken, async (req, res) => {
  try {
    const disasters = await prisma.disaster.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { createdAt: 'desc' }
    });
    res.json(disasters);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch disasters' });
  }
});

app.post('/api/disasters', authenticateToken, async (req, res) => {
  try {
    const disaster = await prisma.disaster.create({
      data: req.body
    });
    
    // Emit to all connected clients
    io.emit('newDisaster', disaster);
    
    res.status(201).json(disaster);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create disaster' });
  }
});

app.get('/api/alerts', authenticateToken, async (req, res) => {
  try {
    const alerts = await prisma.alert.findMany({
      orderBy: { createdAt: 'desc' },
      include: { disaster: true }
    });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

app.get('/api/resources', authenticateToken, async (req, res) => {
  try {
    const resources = await prisma.resource.findMany({
      orderBy: { lastUpdated: 'desc' }
    });
    res.json(resources);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch resources' });
  }
});

app.get('/api/volunteers', authenticateToken, async (req, res) => {
  try {
    const volunteers = await prisma.volunteer.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(volunteers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch volunteers' });
  }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});