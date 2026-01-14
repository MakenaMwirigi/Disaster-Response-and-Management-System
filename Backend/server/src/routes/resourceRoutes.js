import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();
const prisma = new PrismaClient();

// Create new resource
router.post('/', authenticateToken, async (req, res) => {
  try {
    const resource = await prisma.resource.create({
      data: req.body
    });
    res.status(201).json(resource);
  } catch (error) {
    console.error('Error creating resource:', error);
    res.status(400).json({ error: 'Failed to create resource' });
  }
});

export default router;
