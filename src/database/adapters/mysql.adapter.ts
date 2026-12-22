import mysql, {
  Pool,
  PoolOptions,
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";
import type { DatabaseAdapter } from "../types/db.interface";

const USER_DB_POOL_SIZE = process.env.USER_DB_POOL_SIZE
  ? parseInt(process.env.USER_DB_POOL_SIZE)
  : 3;

export interface MySQLConfig {
  host: string;
  port?: number;
  user: string;
  password: string;
  database: string;
  ssl?: boolean;
}

export class MySQLAdapter implements DatabaseAdapter {
  private pool: Pool | null = null;
  private readonly config: PoolOptions;

  constructor(config: MySQLConfig) {
    const ssl = config.ssl ? "true" : "false";
    this.config = {
      host: config.host,
      port: config.port ?? 3306,
      user: config.user,
      password: config.password,
      database: config.database,
      waitForConnections: true,
      connectionLimit: USER_DB_POOL_SIZE,
      queueLimit: 0,
      ssl,
    };
  }

  public async connect(): Promise<void> {
    if (this.pool) return;

    this.pool = mysql.createPool(this.config);

    const connection = await this.pool.getConnection();
    try {
      await connection.ping();
    } finally {
      connection.release();
    }
  }

  public async query<T>(
    sql: string,
    values: any | any[] | { [param: string]: any },
  ): Promise<{ rows: T[]; rowCount: number }> {
    if (!this.pool) {
      throw new Error(
        "MySQL connection pool is not initialized. Call connect() first.",
      );
    }

    const [result] = await this.pool.execute<RowDataPacket[] | ResultSetHeader>(
      sql,
      values,
    );

    if (Array.isArray(result)) {
      return {
        rows: result as unknown as T[],
        rowCount: result.length,
      };
    }

    return {
      rows: [],
      rowCount: result.affectedRows ?? 0,
    };
  }

  public async disconnect(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}
