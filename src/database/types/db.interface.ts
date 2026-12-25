import type { TableSchema } from "../../types/index.js";

export interface DatabaseAdapter {
  connect(): Promise<void>;

  query<T>(
    sql: string,
    values?: any | any[] | { [param: string]: any },
  ): Promise<{ rows: T[]; rowCount: number }>;

  getTables(): Promise<string[]>;

  getSchema(selectedTables: string[]): Promise<TableSchema[]>;

  disconnect(): Promise<void>;
}
