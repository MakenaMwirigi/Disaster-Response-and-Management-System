import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();
const prisma = new PrismaClient();

// POST /api/alerts - create alert
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { type, message, disasterId } = req.body;

    if (!type || !message || !disasterId) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const alert = await prisma.alert.create({
      data: {
        type,
        message,
        disaster: { connect: { id: parseInt(disasterId) } }
      },
      include: { disaster: true }
    });

    // Emit to connected clients (optional)
    req.app?.get('io')?.emit?.('newAlert', alert);

    res.status(201).json(alert);
  } catch (error) {
    console.error('Failed to create alert:', error);
    res.status(400).json({ error: 'Failed to create alert' });
  }
});

export default router;
