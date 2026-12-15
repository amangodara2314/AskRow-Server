import { MySQLAdapter, MySQLConfig } from "./adapters/mysql.adapter";
import { PostgresAdapter, PostgresConfig } from "./adapters/postgres.adapter";

export type Provider = "postgres" | "mysql";

export class DatabaseManager implements DatabaseAdapter {
  public provider: Provider;
  private adapter: DatabaseAdapter;
  constructor(
    provider: "postgres" | "mysql",
    config: PostgresConfig | MySQLConfig,
  ) {
    this.provider = provider;

    switch (provider) {
      case "postgres":
        this.adapter = new PostgresAdapter(config);
        break;
      case "mysql":
        this.adapter = new MySQLAdapter(config);
        break;
      default: {
        const exhaustiveCheck: never = provider;
        throw new Error(
          `Unsupported database provider: ${JSON.stringify(exhaustiveCheck)}`,
        );
      }
    }
  }
  async connect(): Promise<void> {
    await this.adapter.connect();
  }

  async query(sql: string): Promise<unknown> {
    return this.adapter.query(sql);
  }

  async disconnect(): Promise<void> {
    await this.adapter.disconnect();
  }
}
