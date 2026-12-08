import { beforeAll, afterAll, afterEach } from "vitest";

import {
  connectTestDatabase,
  clearTestDatabase,
  disconnectTestDatabase,
} from "./database.js";

beforeAll(async () => {
  await connectTestDatabase();
});

afterEach(async () => {
  await clearTestDatabase();
});

afterAll(async () => {
  await disconnectTestDatabase();
});
