import crypto from 'node:crypto';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

interface SessionRecord {
  token: string;
  createdAt: number;
  expiresAt: number;
}

const activeSessions = new Map<string, SessionRecord>();

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt:')) {
    return false;
  }
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, hexKey] = parts;
  if (!salt || !hexKey) return false;
  const expected = Buffer.from(hexKey, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function verifyPasscodeConstantTime(input: string, expected: string): boolean {
  if (!input || !expected) return false;
  const inputHash = crypto.createHash('sha256').update(input).digest();
  const expectedHash = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(inputHash, expectedHash);
}

export function createSession(nowMs: number = Date.now()): SessionRecord {
  pruneExpiredSessions(nowMs);
  const token = crypto.randomBytes(32).toString('hex');
  const record: SessionRecord = {
    token,
    createdAt: nowMs,
    expiresAt: nowMs + SESSION_TTL_MS,
  };
  activeSessions.set(token, record);
  return record;
}

export function validateSessionToken(token: string | undefined, nowMs: number = Date.now()): boolean {
  if (!token) return false;
  const record = activeSessions.get(token);
  if (!record) return false;
  if (nowMs >= record.expiresAt) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

export function revokeSessionToken(token: string | undefined): void {
  if (!token) return;
  activeSessions.delete(token);
}

export function pruneExpiredSessions(nowMs: number = Date.now()): void {
  for (const [token, record] of activeSessions.entries()) {
    if (nowMs >= record.expiresAt) {
      activeSessions.delete(token);
    }
  }
}

export function extractBearerToken(authHeader: string | undefined): string | undefined {
  if (!authHeader) return undefined;
  const match = authHeader.match(/^Bearer\s+([A-Za-z0-9._-]+)$/);
  return match ? match[1] : undefined;
}
