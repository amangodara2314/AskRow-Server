import { createAdapter, loadDatabase } from "./adapters/helper.adapter";
import { ConnectionRegistry } from "./connectionRegistery";

export const userDatabaseConnections = new ConnectionRegistry(
  loadDatabase,
  async (record) => {
    const adapter = await createAdapter(record);
    await adapter.connect();
    return adapter;
  },
  { idleMs: 10 * 60_000, maxEntries: 200 },
);
