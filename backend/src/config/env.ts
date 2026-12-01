import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key] || fallback;
  if (!value) {
    if (isProduction) {
      throw new Error(`Environment variable ${key} is required in production`);
    }
    return fallback || '';
  }
  return value;
}

/**
 * Ensure JWT_SECRET is a strong, random value.
 * In production, it MUST be provided via environment variable.
 * In development, generate a random one if not set (so the app still boots).
 *
 * Security rationale:
 * CWE-916: Using a hard-coded password fallback allows an attacker who
 * knows the default to forge JWT tokens.
 *
 * CVSS: 9.8 (Critical) — CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H
 */
const nodeEnv = process.env.NODE_ENV || 'development';
const isVercel = process.env.VERCEL === '1';
const isProduction = nodeEnv === 'production' || isVercel;

function getRequiredSecret(key: string): string {
  const secret = process.env[key];
  if (secret && secret.length >= 32) return secret;

  if (isProduction) {
    throw new Error(`${key} must be at least 32 characters in production`);
  }

  return crypto.randomBytes(48).toString('base64');
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 32) {
    return secret;
  }

  if (isProduction) {
    if (!secret || secret.length < 32) {
      throw new Error(
        'JWT_SECRET must be at least 32 characters in production. ' +
        'Generate one with: openssl rand -base64 48'
      );
    }
  }

  // Development: generate a random secret (not persisted, so tokens invalidate on restart — that's fine for dev)
  console.warn('[SECURITY] JWT_SECRET not set or too short — generating random dev secret');
  return crypto.randomBytes(48).toString('base64');
}

// Vercel can invoke the function without NODE_ENV=production. The frontend
// and API are on different origins there, so cookies must still be cross-site.
const useCrossOriginCookies = nodeEnv === 'production' || isVercel;
const corsOrigins = (process.env.CORS_ORIGIN || (isVercel ? 'https://personal-organization.vercel.app' : 'http://localhost:5173'))
  .split(',')
  .map(s => s.trim().replace(/\/$/, ''))
  .filter(Boolean)
  .concat(['http://localhost:5173']); // Add dev frontend origin

export const env = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv,
  isVercel,
  useCrossOriginCookies,
  mongodbUri: requireEnv('MONGODB_URI', 'mongodb://localhost:27017/personal-org'),
  jwtSecret: getJwtSecret(),
  csrfSecret: getRequiredSecret('CSRF_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || (isVercel ? 'https://personal-organization.vercel.app' : 'http://localhost:5173'),
  corsOrigins: corsOrigins,
  openRouterKey: process.env.OPENROUTER_API_KEY || '',
  openRouterModel: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini',
};
