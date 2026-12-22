import pg from 'pg';

export type DependencyStatus = 'ok' | 'unreachable' | 'not_configured';

/** One shared pool (ADR 0003). Used only by `repo/` layers. */
export function createDbPool(url: string | undefined): pg.Pool | null {
  return url ? new pg.Pool({ connectionString: url, max: 5 }) : null;
}

export async function checkDb(pool: pg.Pool | null): Promise<DependencyStatus> {
  if (!pool) return 'not_configured';
  try {
    await pool.query('SELECT 1');
    return 'ok';
  } catch {
    return 'unreachable';
  }
}
