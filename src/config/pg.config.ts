import { Pool } from "pg";

const connectionString = "postgres://localhost:5432";

// if (!connectionString) {
//   throw new Error("PG_DATABASE_URL is required for SQL queries.");
// }

const pool = new Pool({ connectionString });

export default pool;
