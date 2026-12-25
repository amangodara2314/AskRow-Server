import { DatabaseAdapter } from "./types/db.interface";

type Entry = { adapter: DatabaseAdapter; lastUsed: number };

export class ConnectionRegistry<R> {
  private entries = new Map<string, Entry>();
  private pending = new Map<string, Promise<Entry>>();
  private sweeper: NodeJS.Timeout;
  private idleMs: number;
  private maxEntries: number;
  constructor(
    private load: (databaseId: string) => Promise<R>,
    private create: (config: R) => Promise<DatabaseAdapter>,
    opts: {
      idleMs: number;
      maxEntries: number;
    },
  ) {
    this.maxEntries = opts.maxEntries ?? 200;
    this.idleMs = opts.idleMs ?? 10 * 60_000;
    this.sweeper = setInterval(async () => this.sweep(), this.idleMs).unref();
  }

  async get(id: string) {
    let entry = this.entries.get(id);
    if (entry) {
      entry.lastUsed = Date.now();
      return entry.adapter;
    }

    let pendingEntry = this.pending.get(id);

    if (!pendingEntry) {
      pendingEntry = this.build(id).finally(() => {
        this.pending.delete(id);
      });
      this.pending.set(id, pendingEntry);
    }

    return (await pendingEntry).adapter;
  }

  private async build(id: string) {
    const adapter = await this.create(await this.load(id));

    const entry: Entry = { adapter, lastUsed: Date.now() };

    this.entries.set(id, entry);

    this.enforceLimit();

    return entry;
  }

  private enforceLimit() {
    if (this.entries.size > this.maxEntries) {
      let oldest = Infinity;
      let oldestId = null;
      for (let [id, entry] of this.entries.entries()) {
        if (entry.lastUsed < oldest) {
          oldest = entry.lastUsed;
          oldestId = id;
        }
      }
      if (oldestId === null) return;
      this.evict(oldestId);
    }
  }

  private sweep() {
    const cutOff = Date.now() - this.idleMs;
    for (let [id, entry] of this.entries.entries()) {
      if (entry.lastUsed < cutOff) {
        this.evict(id);
      }
    }
  }

  private async evict(id: string) {
    const entry = this.entries.get(id);
    if (!entry) return;
    this.entries.delete(id);
    await entry.adapter.disconnect().catch(() => {});
  }
}
