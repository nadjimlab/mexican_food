import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_LOGIN_ATTEMPTS = 12;

// Signing secret from environment or ephemeral per-process CSPRNG key
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length >= 16
    ? process.env.ADMIN_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

// Derive scrypt digest for the configured passcode (falls back to '1234' if ADMIN_PASSCODE is unset)
const PASSCODE_SALT = crypto.randomBytes(16);
const CONFIGURED_PASSCODE =
  process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0
    ? process.env.ADMIN_PASSCODE.trim()
    : '1234';
const EXPECTED_PASSCODE_HASH = crypto.scryptSync(CONFIGURED_PASSCODE, PASSCODE_SALT, 64);

interface TokenPayload {
  jti: string;
  sub: string;
  email: string;
  exp: number;
}

const revokedTokens = new Map<string, number>();
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function cleanupStores(now: number): void {
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp <= now) revokedTokens.delete(jti);
  }
  for (const [ip, record] of failedAttempts.entries()) {
    if (record.resetAt <= now) failedAttempts.delete(ip);
  }
}

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function signToken(payload: TokenPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const body = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!body || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
    if (!decoded || typeof decoded.jti !== 'string' || typeof decoded.exp !== 'number') {
      return null;
    }
    if (decoded.exp <= Date.now()) {
      return null;
    }
    if (revokedTokens.has(decoded.jti)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const now = Date.now();
    cleanupStores(now);

    const ip = getClientIp(req);
    const attemptRecord = failedAttempts.get(ip);
    if (attemptRecord && attemptRecord.count >= MAX_LOGIN_ATTEMPTS && attemptRecord.resetAt > now) {
      res.status(429).json({ error: 'too_many_attempts' });
      return;
    }

    const rawInput = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
    const rawCode = rawInput
      .replace(/[٠-٩]/g, (d: string) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d: string) => String(d.charCodeAt(0) - 0x06f0));
    if (!rawCode || rawCode.length > 32) {
      res.status(400).json({ error: 'invalid_code' });
      return;
    }

    const candidateHash = crypto.scryptSync(rawCode, PASSCODE_SALT, 64);
    const matches = crypto.timingSafeEqual(candidateHash, EXPECTED_PASSCODE_HASH);

    if (!matches) {
      const nextCount = attemptRecord && attemptRecord.resetAt > now ? attemptRecord.count + 1 : 1;
      failedAttempts.set(ip, { count: nextCount, resetAt: now + RATE_WINDOW_MS });
      res.status(401).json({ error: 'invalid_code' });
      return;
    }

    failedAttempts.delete(ip);

    const payload: TokenPayload = {
      jti: crypto.randomUUID(),
      sub: 'admin-pin',
      email: 'admin@mexicanfood39.dz',
      exp: now + TOKEN_TTL_MS,
    };
    const token = signToken(payload);

    res.status(200).json({
      token,
      actor: {
        uid: payload.sub,
        email: payload.email,
      },
      expiresAt: payload.exp,
    });
  });

  app.get('/api/admin/session', (req: Request, res: Response) => {
    cleanupStores(Date.now());
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ authenticated: false });
      return;
    }
    const payload = verifyToken(token);
    if (!payload) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.status(200).json({
      authenticated: true,
      actor: {
        uid: payload.sub,
        email: payload.email,
      },
    });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      const payload = verifyToken(token);
      if (payload) {
        revokedTokens.set(payload.jti, payload.exp);
      }
    }
    res.status(200).json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
