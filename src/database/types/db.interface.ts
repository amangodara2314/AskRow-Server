export interface DatabaseAdapter {
  connect(): Promise<void>;
  query(sql: string): Promise<unknown>;
  disconnect(): Promise<void>;
}
