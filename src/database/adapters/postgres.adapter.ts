import { Pool, PoolConfig } from "pg";
import type { DatabaseAdapter } from "../types/db.interface";
import { TableSchema } from "../../types";

const USER_DB_POOL_SIZE = process.env.USER_DB_POOL_SIZE
  ? parseInt(process.env.USER_DB_POOL_SIZE)
  : 3;

export interface PostgresConfig {
  host: string;
  port?: number;
  user: string;
  password: string;
  database: string;
  ssl?: boolean;
}

type TableRow = {
  full_name: string;
};

type ColumnRow = {
  schema: string;
  table: string;
  column: string;
  type: string;
  nullable: boolean;
  comment: string | null;
};

type ConstraintRow = {
  schema: string;
  table: string;
  def: string;
};

export class PostgresAdapter implements DatabaseAdapter {
  private pool: Pool | null = null;
  private connectPromise: Promise<void> | null = null;
  private readonly config: PoolConfig;
  constructor(config: PostgresConfig) {
    const ssl = config.ssl ? config.ssl : false;
    this.config = {
      ...config,
      max: USER_DB_POOL_SIZE,
      statement_timeout: 10_000,
      ssl,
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

  async getTables(): Promise<string[]> {
    const query = `
    SELECT
      table_schema || '.' || table_name AS full_name
    FROM information_schema.tables
    WHERE table_type = 'BASE TABLE'
      AND table_schema NOT IN ('pg_catalog', 'information_schema')
      AND table_schema NOT LIKE 'pg_toast%'
    ORDER BY full_name;
  `;

    const result = await this.query<TableRow>(query);

    return result.rows.map((row) => row.full_name);
  }

  async getSchema(selectedTables: string[]): Promise<TableSchema[]> {
    if (!selectedTables.length) return [];

    const columnsSQL = `
    SELECT
      n.nspname AS schema,
      c.relname AS table,
      a.attname AS column,
      format_type(a.atttypid, a.atttypmod) AS type,
      NOT a.attnotnull AS nullable,
      col_description(c.oid, a.attnum) AS comment
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    JOIN pg_attribute a
      ON a.attrelid = c.oid
      AND a.attnum > 0
      AND NOT a.attisdropped
    WHERE c.relkind IN ('r', 'p')
      AND (n.nspname || '.' || c.relname) = ANY($1)
    ORDER BY n.nspname, c.relname, a.attnum;
  `;

    const constraintsSQL = `
    SELECT
      n.nspname AS schema,
      c.relname AS table,
      pg_get_constraintdef(con.oid) AS def
    FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.contype IN ('p', 'f')
      AND (n.nspname || '.' || c.relname) = ANY($1);
  `;

    const [columnRes, constraintRes] = await Promise.all([
      this.query<ColumnRow>(columnsSQL, [selectedTables]),
      this.query<ConstraintRow>(constraintsSQL, [selectedTables]),
    ]);

    const tables = new Map<string, TableSchema>();

    for (const row of columnRes.rows) {
      const key = `${row.schema}.${row.table}`;

      if (!tables.has(key)) {
        tables.set(key, {
          name: key,
          columns: [],
          constraints: [],
        });
      }

      tables.get(key)!.columns.push({
        name: row.column,
        type: row.type,
        nullable: row.nullable,
        comment: row.comment ?? undefined,
      });
    }

    for (const row of constraintRes.rows) {
      tables.get(`${row.schema}.${row.table}`)?.constraints.push(row.def);
    }

    return [...tables.values()];
  }

  async query<T>(
    sql: string,
    values?: any | any[] | { [param: string]: any },
  ): Promise<{ rows: T[]; rowCount: number }> {
    if (!this.pool) {
      await this.connect();
    }
    const client = await this.pool!.connect();
    try {
      await client.query("BEGIN TRANSACTION READ ONLY");

      const result = await client.query(sql, values);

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
