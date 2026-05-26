import express from 'express';
import Joi from 'joi';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Pool } from 'pg';
import { DATABASE_URL, JWT_EXPIRES_IN, JWT_SECRET } from '../config';
import { logger } from '../logger';

const router = express.Router();
const pool = new Pool({ connectionString: DATABASE_URL });

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  displayName: Joi.string().min(3).max(36).required(),
  password: Joi.string().min(8).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

router.post('/register', async (req, res, next) => {
  try {
    const payload = await registerSchema.validateAsync(req.body, { stripUnknown: true });
    const hashed = await bcrypt.hash(payload.password, 12);
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, display_name, role, created_at, updated_at)
       VALUES ($1, $2, $3, 'user', NOW(), NOW())
       RETURNING id, email, display_name, role`,
      [payload.email, hashed, payload.displayName],
    );

    const user = result.rows[0];
    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.status(201).json({ user, token });
  } catch (err) {
    logger.error({ err }, 'Register failed');
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const payload = await loginSchema.validateAsync(req.body, { stripUnknown: true });
    const result = await pool.query('SELECT id, email, display_name, password_hash, role FROM users WHERE email = $1', [payload.email]);
    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(payload.password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.json({ user: { id: user.id, email: user.email, displayName: user.display_name, role: user.role }, token });
  } catch (err) {
    logger.error({ err }, 'Login failed');
    next(err);
  }
});

export default router;
