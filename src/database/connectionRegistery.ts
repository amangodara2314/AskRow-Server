import { DatabaseAdapter } from "./types/db.interface";

export class ConnectionRegistry<R> {
  constructor(
    load: () => Promise<R>,
    create: (config: R) => Promise<DatabaseAdapter>,
  ) {
    // yet to implement
  }
}
