import express from 'express';
import { login, register } from '../controllers/authController.js';
import { requireDb } from '../middleware/auth.js';

const router = express.Router();
router.post('/register', requireDb, register);
router.post('/login', requireDb, login);

export default router;
