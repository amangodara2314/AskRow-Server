export interface DatabaseAdapter {
  connect(): Promise<void>;
  query<T>(
    sql: string,
    values?: any | any[] | { [param: string]: any },
  ): Promise<{ rows: T[]; rowCount: number }>;
  disconnect(): Promise<void>;
}
