import { Client } from 'pg';

/** Configuración de conexión: DATABASE_URL (Railway) o variables DB_* (local). */
export function dbConnection() {
  if (process.env.DATABASE_URL) return { url: process.env.DATABASE_URL };
  return {
    host: process.env.DB_SERVER ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USER ?? 'postgres',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE ?? 'db_sst_evidencia',
  };
}

/** En desarrollo local: crea la base si no existe. */
export async function ensureDatabase() {
  if (process.env.DATABASE_URL || process.env.NODE_ENV === 'production') return;
  const c = dbConnection() as { host: string; port: number; username: string; password?: string; database: string };
  const admin = new Client({ host: c.host, port: c.port, user: c.username, password: c.password, database: 'postgres' });
  await admin.connect();
  try {
    const r = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [c.database]);
    if (!r.rowCount) {
      await admin.query(`CREATE DATABASE "${c.database.replace(/"/g, '""')}"`);
      console.log(`Base de datos "${c.database}" creada`);
    }
  } finally {
    await admin.end();
  }
}
