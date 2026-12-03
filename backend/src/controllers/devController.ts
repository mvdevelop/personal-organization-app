import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

const DEV_USER = { name: 'Usuário Dev', email: 'dev@orgapp.local' };
// Stable userId so the same process issues consistent tokens across requests
let _devUserId = '';

/**
 * Generate a JWT token for a given user.
 */
function generateDevToken(userId: string, email: string): string {
  return jwt.sign({ userId, email }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as any,
  });
}

/**
 * POST /api/dev/login — Development-only access endpoint.
 *
 * Does NOT require a running MongoDB. Creates a fixed-in-memory dev user,
 * signs a real JWT with the server's current jwtSecret, and returns it.
 * Tokens persist only for the lifetime of the Node process.
 *
 * Returns 404 immediately if NODE_ENV === 'production'.
 * @security NO_SECURITY — remove this file before shipping to production.
 */
export function devLogin(req: Request, res: Response, next: NextFunction): void {
  try {
    if (env.nodeEnv === 'production') {
      throw new AppError('Rota de desenvolvimento não disponível em produção', 404);
    }

    if (!_devUserId) {
      _devUserId = crypto.randomUUID();
    }

    const token = generateDevToken(_devUserId, DEV_USER.email);

    res.json({
      message: 'Acesso rápido (modo dev)',
      token,
      user: { id: _devUserId, name: DEV_USER.name, email: DEV_USER.email },
    });
  } catch (error) {
    next(error);
  }
}
