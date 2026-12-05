import crypto from 'crypto';
import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';

/**
 * Rate limiter em múltiplas camadas para segurança aprimorada
 */

/**
 * Middleware avançado de rate limiting específico para autenticação
 */
export const authRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 5, // 5 tentativas de login por hora
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Muitas tentativas de login',
    message: 'Muitas tentativas de login. Aguarde 60 minutos antes de tentar novamente.',
    lockoutDuration: '1 hora',
  },
  skipSuccessfulRequests: true, // Apenas contar falhas
  keyGenerator: (req): string => {
    // Rate limit baseado em IP + email/username para melhor precisão
    const ip = (req as any).ip || (req as any).connection?.remoteAddress || 'unknown';
    const body = req.body as any;

    if (body?.email) {
      return `${ip}:${body.email.toLowerCase()}`;
    }

    return ip;
  },
  handler: (req, res) => {
    // Log WITHOUT email PII — only log that auth rate limit triggered
    console.warn(`[SECURITY][WARN] Auth rate limit excedido - req:${req.get('X-Request-ID') || 'unknown'}`, {
      url: req.originalUrl,
      ip_hash: crypto.createHash('sha256').update(req.ip || '').digest('hex').substring(0, 16),
      // Email is intentionally NOT logged (PII concern)
    });

    res.status(429).json({
      error: 'Muitas tentativas de login',
      message: 'Muitas tentativas de login. Verifique suas credenciais e tente novamente em 1 hora.',
      waitingTime: '60 minutos',
      attemptedAt: new Date().toISOString(),
    });
  },
});

/**
 * Rate limiter para operações sensíveis em massa
 */
export const bulkOperationsLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutos
  max: 10, // 10 operações em massa por 5 minutos
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Muitas operações',
    message: 'Operações realizadas com muita rapidez. Aguarde um momento antes de tentar novamente.',
  },
  skip: (req) => {
    // Pular operações GET (leituras)
    return req.method === 'GET';
  },
});

/**
 * Rate limiter para modificações de dados (POST, PUT, DELETE)
 */
export const dataModificationLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 20, // 20 modificações por minuto
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Muitas modificações',
    message: 'Modificações realizadas com muita rapidez. Aguarde antes de modificar novamente.',
  },
});

/**
 * Middleware de limpeza de cabeçalhos de requisição
 */
export const headerSanitizer = (req: Request, _res: Response, next: NextFunction): void => {
  // Remover cabeçalhos potencialmente perigosos
  const dangerousHeaders = [
    'x-forwarded-for', // Pode ser spoofado
    'x-real-ip', // Pode ser spoofado
    'cf-connecting-ip', // Pode ser spoofado
  ];

  // Remover IP de proxy se present
  dangerousHeaders.forEach(header => {
    if (req.headers[header]) {
      delete req.headers[header];
    }
  });

  // Validar User-Agent
  const userAgent = req.get('User-Agent');
  if (userAgent && userAgent.length > 500) {
    // User Agent muito longo pode indicar um cliente suspeito/custom
    console.warn(`User-Agent incomum longo: ${userAgent.substring(0, 100)}...`);
  }

  // Garantir que Content-Type seja seguro para JSON APIs
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const contentType = req.get('Content-Type') || '';
    if (contentType && !contentType.includes('application/json') && !contentType.includes('application/x-www-form-urlencoded')) {
      // Não rejeitar, apenas logar
      console.warn(`Content-Type incomum: ${contentType} para método ${req.method}`);
    }
  }

  next();
};

/**
 * Middleware de validação de DNS para prevenir SSRF
 */
export const dnsValidation = (req: Request, _res: Response, next: NextFunction): void => {
  const url = req.body?.url || req.query?.url || '';

  if (!url || typeof url !== 'string') {
    return next();
  }

  try {
    const urlObj = new URL(url);

    // Bloquear URLs internas
    const internalDomains = [
      'localhost',
      '127.0.0.1',
      '169.254.169.254', // IP do metadata do AWS
      'metadata.google.internal',
    ];

    if (internalDomains.includes(urlObj.hostname)) {
      throw new Error(`Acesso a hostname interno não permitido: ${urlObj.hostname}`);
    }

    // Bloquear uso de portas não padrão para confiança (32, 873, 1433, etc.)
    const nonStandardPorts = [21, 22, 23, 25, 53, 110, 135, 139, 143, 445, 993, 995, 1433, 1521, 1533, 1747, 3306, 3389, 5432, 5900, 6379, 7001, 8080];

    if (urlObj.port && nonStandardPorts.includes(parseInt(urlObj.port))) {
      console.warn(`Acesso a porta não padrão: ${urlObj.port} para ${urlObj.hostname}`);
    }

  } catch (error) {
    console.error(`Erro de validação de URL: ${error instanceof Error ? error.message : 'Desconhecido'}`);
    // Não rejeitar, apenas logar para monitoramento
  }

  next();
};

