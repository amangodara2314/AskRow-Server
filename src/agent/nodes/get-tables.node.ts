import pool from "../../config/pg.config.js";
import { GraphState, GraphStateUpdate } from "../state.js";

const getTables = async (state: GraphState): Promise<GraphStateUpdate> => {
  const query = `
    SELECT table_schema || '.' || table_name AS full_name
    FROM information_schema.tables
    WHERE table_type = 'BASE TABLE'
      AND table_schema NOT IN ('pg_catalog', 'information_schema')
    ORDER BY 1
`;

  const result = await pool.query(query);
  const output = result.rows.map((t) => t.full_name);

  return { tables: output };
};

export { getTables };
