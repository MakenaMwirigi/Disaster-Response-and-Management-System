import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();
const prisma = new PrismaClient();

// Create new volunteer
router.post('/', authenticateToken, async (req, res) => {
  try {
    const volunteer = await prisma.volunteer.create({
      data: req.body
    });
    res.status(201).json(volunteer);
  } catch (error) {
    console.error('Error creating volunteer:', error);
    res.status(400).json({ error: 'Failed to create volunteer' });
  }
});

export default router;
