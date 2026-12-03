import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

const DEV_USER = { name: 'Usuário Dev', email: 'dev@orgapp.local' };

/**
 * Generate a JWT token for a given user.
 */
async function generateDevToken(userId: string, email: string): Promise<string> {
  return jwt.sign({ userId, email }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as any,
  });
}

/**
 * Create or find a dev user in MongoDB and return their JWT token.
 *
 * @route POST /api/dev/login
 * @description Development-only endpoint. Requires NODE_ENV=development.
 *              Creates a mock user if none exists with the dev email,
 *              then returns a valid JWT so the frontend can log in
 *              without going through the full auth flow.
 * @security NO_SECURITY — this endpoint must only exist in development.
 */
export async function devLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (env.nodeEnv === 'production') {
      throw new AppError('Rota de desenvolvimento não disponível em produção', 404);
    }

    let user = await User.findOne({ email: DEV_USER.email });

    if (!user) {
      user = await User.create({
        name: DEV_USER.name,
        email: DEV_USER.email,
        password: 'devpassword123', // not used after creation; just satisfies schema
      });
    }

    const token = await generateDevToken(user.id, user.email);

    res.json({
      message: 'Dev login bem-sucedido',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}
