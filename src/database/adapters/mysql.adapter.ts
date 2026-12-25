import mysql, {
  Pool,
  PoolOptions,
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";
import type { DatabaseAdapter } from "../types/db.interface";
import type { TableSchema } from "../../types/index.js";

const USER_DB_POOL_SIZE = process.env.USER_DB_POOL_SIZE
  ? parseInt(process.env.USER_DB_POOL_SIZE)
  : 3;

type TableRow = {
  full_name: string;
};

type ColumnRow = {
  schema: string;
  table: string;
  column: string;
  type: string;
  nullable: "YES" | "NO";
  comment: string;
};

type ConstraintRow = {
  schema: string;
  table: string;
  constraint_type: string;
  columns: string;
  ref_schema: string | null;
  ref_table: string | null;
  ref_columns: string | null;
};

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
    const ssl = config.ssl ? {} : undefined;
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
    values?: any | any[] | { [param: string]: any },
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

  async getSchema(selectedTables: string[]): Promise<TableSchema[]> {
    if (!selectedTables.length) return [];

    // Convert schema.table into parameterized conditions.
    const tableConditions: string[] = [];
    const values: string[] = [];

    for (const name of selectedTables) {
      const separator = name.indexOf(".");

      if (separator === -1) continue;

      const schema = name.slice(0, separator);
      const table = name.slice(separator + 1);

      tableConditions.push("(table_schema = ? AND table_name = ?)");

      values.push(schema, table);
    }

    if (!values.length) return [];

    const where = tableConditions.join(" OR ");

    const columnsSQL = `
    SELECT
      table_schema AS schema,
      table_name AS \`table\`,
      column_name AS column,
      column_type AS type,
      is_nullable AS nullable,
      column_comment AS comment
    FROM information_schema.columns
    WHERE ${where}
    ORDER BY table_schema, table_name, ordinal_position;
  `;

    const constraintsSQL = `
    SELECT
      k.table_schema AS schema,
      k.table_name AS \`table\`,
      tc.constraint_type,
      GROUP_CONCAT(
        CONCAT(
          '\`',
          REPLACE(k.column_name, '\`', '\`\`'),
          '\`'
        )
        ORDER BY k.ordinal_position
        SEPARATOR ', '
      ) AS columns,
      MAX(k.referenced_table_schema) AS ref_schema,
      MAX(k.referenced_table_name) AS ref_table,
      GROUP_CONCAT(
        CASE
          WHEN k.referenced_column_name IS NOT NULL
          THEN CONCAT(
            '\`',
            REPLACE(k.referenced_column_name, '\`', '\`\`'),
            '\`'
          )
        END
        ORDER BY k.ordinal_position
        SEPARATOR ', '
      ) AS ref_columns
    FROM information_schema.key_column_usage k
    JOIN information_schema.table_constraints tc
      ON tc.constraint_schema = k.constraint_schema
      AND tc.table_name = k.table_name
      AND tc.constraint_name = k.constraint_name
    WHERE tc.constraint_type IN ('PRIMARY KEY', 'FOREIGN KEY')
      AND (${where
        .replaceAll("table_schema", "k.table_schema")
        .replaceAll("table_name", "k.table_name")})
    GROUP BY
      k.table_schema,
      k.table_name,
      k.constraint_name,
      tc.constraint_type;
  `;

    const [columnRes, constraintRes] = await Promise.all([
      this.query<ColumnRow>(columnsSQL, values),
      this.query<ConstraintRow>(constraintsSQL, values),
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
        nullable: row.nullable === "YES",
        comment: row.comment || undefined,
      });
    }

    for (const row of constraintRes.rows) {
      const table = tables.get(`${row.schema}.${row.table}`);

      if (!table) continue;

      let definition: string;

      if (row.constraint_type === "PRIMARY KEY") {
        definition = `PRIMARY KEY (${row.columns})`;
      } else {
        definition =
          `FOREIGN KEY (${row.columns}) ` +
          `REFERENCES \`${row.ref_schema}\`.\`${row.ref_table}\` ` +
          `(${row.ref_columns})`;
      }

      table.constraints.push(definition);
    }

    return [...tables.values()];
  }

  async getTables(): Promise<string[]> {
    const query = `
    SELECT
      CONCAT(table_schema, '.', table_name) AS full_name
    FROM information_schema.tables
    WHERE table_type = 'BASE TABLE'
      AND table_schema = DATABASE()
    ORDER BY full_name;
  `;

    const result = await this.query<TableRow>(query);

    return result.rows.map((row) => row.full_name);
  }

  public async disconnect(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}
