import { describe, expect, it } from 'vitest';
import { ConfigError, loadConfig } from './config.js';

describe('loadConfig', () => {
  it('applies defaults outside production', () => {
    const config = loadConfig({ DATABASE_URL: '' });

    expect(config).toMatchObject({ NODE_ENV: 'development', PORT: 3000 });
    expect(config.DATABASE_URL).toBeUndefined();
    expect(config.JWT_SECRET).toHaveLength(64);
  });

  it('fails fast with a clear message when production variables are missing', () => {
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(ConfigError);
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(
      'Missing required environment variables: JWT_SECRET, DATABASE_URL, REDIS_URL',
    );
  });

  it('rejects malformed values', () => {
    expect(() => loadConfig({ PORT: 'abc' })).toThrow(/PORT/);
  });
});
