import mysql, {
  ExecuteValues,
  Pool,
  PoolOptions,
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";

export interface MySQLConfig {
  host: string;
  port?: number;
  user: string;
  password: string;
  database: string;
  connectionLimit?: number;
  ssl?: boolean;
}

export class MySQLAdapter implements DatabaseAdapter {
  private pool: Pool | null = null;
  private readonly config: PoolOptions;

  constructor(config: MySQLConfig) {
    this.config = {
      host: config.host,
      port: config.port ?? 3306,
      user: config.user,
      password: config.password,
      database: config.database,
      waitForConnections: true,
      connectionLimit: config.connectionLimit ?? 10,
      queueLimit: 0,
      ...(config.ssl && { ssl: { rejectUnauthorized: true } }),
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

  public async query(sql: string, params: ExecuteValues[] = []): Promise<unknown> {
    if (!this.pool) {
      throw new Error(
        "MySQL connection pool is not initialized. Call connect() first.",
      );
    }

    const [result] = await this.pool.execute<RowDataPacket[] | ResultSetHeader>(
      sql,
      params,
    );

    if (Array.isArray(result)) {
      return {
        rows: result,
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
