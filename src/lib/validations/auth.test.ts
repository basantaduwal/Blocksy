import test from 'node:test';
import assert from 'node:assert/strict';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  sanitizeRedirectPath,
  signupSchema,
  formatAuthError,
} from './auth';

test('loginSchema validates email and non-empty password', () => {
  assert.equal(loginSchema.safeParse({ email: 'bad', password: '' }).success, false);
  assert.equal(loginSchema.safeParse({ email: 'alex@blocksy.app', password: 'pw' }).success, true);
});

test('signupSchema enforces strong passwords and matching confirmation', () => {
  const weak = signupSchema.safeParse({
    fullName: 'Alex Doe',
    email: 'alex@blocksy.app',
    password: 'short',
    confirmPassword: 'short',
  });
  assert.equal(weak.success, false);

  const mismatch = signupSchema.safeParse({
    fullName: 'Alex Doe',
    email: 'alex@blocksy.app',
    password: 'Password123',
    confirmPassword: 'Password124',
  });
  assert.equal(mismatch.success, false);

  const valid = signupSchema.safeParse({
    fullName: 'Alex Doe',
    email: 'alex@blocksy.app',
    password: 'Password123',
    confirmPassword: 'Password123',
  });
  assert.equal(valid.success, true);
});

test('forgotPasswordSchema and resetPasswordSchema reject invalid inputs', () => {
  assert.equal(forgotPasswordSchema.safeParse({ email: 'nope' }).success, false);
  assert.equal(forgotPasswordSchema.safeParse({ email: 'user@blocksy.app' }).success, true);
  assert.equal(
    resetPasswordSchema.safeParse({ password: 'Password1', confirmPassword: 'Password1' }).success,
    true
  );
  assert.equal(
    resetPasswordSchema.safeParse({ password: 'onlyletters', confirmPassword: 'onlyletters' }).success,
    false
  );
});

test('sanitizeRedirectPath blocks open redirects and keeps safe relative paths', () => {
  assert.equal(sanitizeRedirectPath('/dashboard'), '/dashboard');
  assert.equal(sanitizeRedirectPath('/dashboard?prompt=hello'), '/dashboard?prompt=hello');
  assert.equal(sanitizeRedirectPath('https://evil.example/phish'), '/dashboard');
  assert.equal(sanitizeRedirectPath('//evil.example'), '/dashboard');
  assert.equal(sanitizeRedirectPath('/\\evil.example'), '/dashboard');
  assert.equal(sanitizeRedirectPath('javascript:alert(1)'), '/dashboard');
  assert.equal(sanitizeRedirectPath(''), '/dashboard');
});

test('formatAuthError masks raw provider details cleanly', () => {
  assert.match(formatAuthError('Invalid login credentials'), /Incorrect email or password/i);
  assert.match(formatAuthError('Internal Postgres stack trace xyz'), /Something went wrong/i);
});
