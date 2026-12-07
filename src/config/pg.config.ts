import { Pool } from "pg";

const connectionString =
  "postgresql://postgres:postgres@localhost:5432/postgres";

const pool = new Pool({ connectionString });

export default pool;
