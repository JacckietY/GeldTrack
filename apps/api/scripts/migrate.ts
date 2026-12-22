/**
 * Runs Postgrator migrations against DATABASE_URL (ADR 0003).
 *   npm run migrate        → apply every pending `*.do.*.sql`
 *   npm run migrate:down   → revert everything with the matching `*.undo.*.sql`
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import Postgrator from 'postgrator';

const direction = process.argv[2];
const url = process.env.DATABASE_URL;

if (direction !== 'up' && direction !== 'down') {
  console.error('Usage: migrate.ts up|down');
  process.exit(1);
}
if (!url) {
  console.error('DATABASE_URL is not set. Add it to .env (see .env.example).');
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  const postgrator = new Postgrator({
    migrationPattern: join(dirname(fileURLToPath(import.meta.url)), '../migrations/*'),
    driver: 'pg',
    schemaTable: 'schema_version',
    execQuery: (query) => client.query(query),
  });
  postgrator.on('migration-started', (m) => console.log(`${m.action} ${m.version} ${m.name}`));

  const applied = await postgrator.migrate(direction === 'up' ? 'max' : '0');
  console.log(
    `Done: ${applied.length} migration(s) ${direction === 'up' ? 'applied' : 'reverted'}.`,
  );
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await client.end();
}
