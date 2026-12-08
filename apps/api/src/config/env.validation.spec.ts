import { NodeEnv, validateEnv } from './env.validation.js';

const validEnv = {
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/projectflow',
  WEB_URL: 'http://localhost:3000',
  JWT_SECRET: 'secret',
  JWT_EXPIRES_IN: '1h',
};

describe('validateEnv', () => {
  it('accepts a valid environment and applies defaults', () => {
    const env = validateEnv(validEnv);
    expect(env.API_PORT).toBe(3001);
    expect(env.NODE_ENV).toBe(NodeEnv.Development);
  });

  it('converts API_PORT to a number', () => {
    expect(validateEnv({ ...validEnv, API_PORT: '4000' }).API_PORT).toBe(4000);
  });

  it('fails fast when a required variable is missing', () => {
    const { DATABASE_URL: _omitted, ...env } = validEnv;
    expect(() => validateEnv(env)).toThrow(/DATABASE_URL/);
  });

  it('rejects an invalid WEB_URL', () => {
    expect(() => validateEnv({ ...validEnv, WEB_URL: 'not-a-url' })).toThrow(/WEB_URL/);
  });
});
