import { randomBytes } from 'node:crypto';
import { z } from 'zod';

// Empty strings (e.g. `DATABASE_URL=` copied from .env.example) count as "not set".
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().default('0.0.0.0'),
  PORT: z.coerce.number().int().positive().default(3000),
  JWT_SECRET: optional(z.string().min(32, 'JWT_SECRET must be at least 32 characters')),
  DATABASE_URL: optional(z.url()),
  REDIS_URL: optional(z.url()),
  WEB_DIST_DIR: optional(z.string()),
});

const REQUIRED_IN_PRODUCTION = ['JWT_SECRET', 'DATABASE_URL', 'REDIS_URL'] as const;

export type Config = Omit<z.infer<typeof envSchema>, 'JWT_SECRET'> & { JWT_SECRET: string };

export class ConfigError extends Error {
  override name = 'ConfigError';
}

export function loadConfig(env: NodeJS.ProcessEnv): Config {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
    throw new ConfigError(`Invalid environment variables:\n  ${issues.join('\n  ')}`);
  }
  const config = parsed.data;

  if (config.NODE_ENV === 'production') {
    const missing = REQUIRED_IN_PRODUCTION.filter((key) => !config[key]);
    if (missing.length > 0) {
      throw new ConfigError(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }

  // Outside production a random per-process secret keeps local runs working;
  // tokens simply stop being valid after a restart.
  return { ...config, JWT_SECRET: config.JWT_SECRET ?? randomBytes(32).toString('hex') };
}
