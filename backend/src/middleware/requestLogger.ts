import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

/**
 * Structured request logger middleware for backend observability.
 * Logs structured JSON per request with method, path, status, duration, and request ID.
 * Adds X-Request-ID header if not present.
 */

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  const requestId = (req.headers['x-request-id'] as string) || randomUUID();

  // Add request ID to response headers
  res.setHeader('X-Request-ID', requestId);

  // Log on response finish
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration,
      userAgent: req.get('User-Agent')?.slice(0, 100) || '',
      ip: req.ip,
      userId: (req as any).user?.userId || undefined,
    };

    // Structured JSON log for easy parsing
    console.log(JSON.stringify(logData));
  });

  next();
}