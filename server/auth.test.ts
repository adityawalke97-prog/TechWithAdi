import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSession,
  extractBearerToken,
  hashPassword,
  revokeSessionToken,
  validateSessionToken,
  verifyPasscodeConstantTime,
  verifyPassword,
} from './auth';

test('hashPassword and verifyPassword securely validate matching and wrong passwords', () => {
  const hash = hashPassword('SuperStrong!2026');
  assert.ok(hash.startsWith('scrypt:'));
  assert.equal(verifyPassword('SuperStrong!2026', hash), true);
  assert.equal(verifyPassword('WrongPassword', hash), false);
  assert.equal(verifyPassword('SuperStrong!2026', 'invalid-hash'), false);
});

test('verifyPasscodeConstantTime matches exact passcode only', () => {
  assert.equal(verifyPasscodeConstantTime('TechWithAdi#99', 'TechWithAdi#99'), true);
  assert.equal(verifyPasscodeConstantTime('TechWithAdi#98', 'TechWithAdi#99'), false);
  assert.equal(verifyPasscodeConstantTime('', 'TechWithAdi#99'), false);
});

test('session lifecycle validates, expires, and revokes cleanly', () => {
  const session = createSession(1000);
  assert.equal(validateSessionToken(session.token, 2000), true);
  assert.equal(validateSessionToken(session.token, session.expiresAt + 1), false);

  const session2 = createSession(1000);
  assert.equal(validateSessionToken(session2.token, 1500), true);
  revokeSessionToken(session2.token);
  assert.equal(validateSessionToken(session2.token, 1500), false);
});

test('extractBearerToken extracts valid Bearer tokens only', () => {
  assert.equal(extractBearerToken('Bearer abc123DEF'), 'abc123DEF');
  assert.equal(extractBearerToken('Basic abc123'), undefined);
  assert.equal(extractBearerToken(undefined), undefined);
});
