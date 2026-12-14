import { Pool, PoolConfig } from "pg";

const USER_DB_POOL_SIZE = process.env.USER_DB_POOL_SIZE
  ? parseInt(process.env.USER_DB_POOL_SIZE)
  : 3;

export interface PostgresConfig {
  host: string;
  port?: number;
  user: string;
  password: string;
  database: string;
  connectionLimit?: number;
  ssl?: boolean;
  readOnly?: boolean;
  queryTimeoutMs?: number;
}

export class PostgresAdapter implements DatabaseAdapter {
  private pool: Pool | null = null;
  private connectPromise: Promise<void> | null = null;
  private readonly config: PoolConfig;
  constructor(config: PostgresConfig) {
    this.config = {
      ...config,
      max: USER_DB_POOL_SIZE,
      statement_timeout: 10_000,
      ...(config.ssl && { ssl: { rejectUnauthorized: true } }),
    };
  }

  async connect(): Promise<void> {
    if (this.pool) {
      return;
    }
    if (!this.connectPromise) {
      this.connectPromise = (async () => {
        try {
          const pool = new Pool(this.config);
          const client = await pool.connect();
          try {
            await client.query("SELECT 1");
          } finally {
            client.release();
          }
          this.pool = pool;
        } catch (err) {
          await this.pool?.end().catch(() => {});
          throw err;
        } finally {
          this.connectPromise = null;
        }
      })();
    }
    return this.connectPromise;
  }

  async query(sql: string): Promise<unknown> {
    if (!this.pool) {
      await this.connect();
    }
    const client = await this.pool!.connect();
    try {
      await client.query("BEGIN TRANSACTION READ ONLY");

      const result = await client.query(sql);

      await client.query("COMMIT");

      return {
        rows: result.rows,
        rowCount: result.rowCount ?? 0,
      };
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  }

  async disconnect(): Promise<void> {
    if (!this.pool) {
      return;
    }
    this.pool?.end();
    this.pool = null;
  }
}
