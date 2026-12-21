import { userDatabaseConnections } from "../../database/user-database-connections.js";
import { say } from "../../utils/agent.utils.js";
import { GraphState, GraphStateUpdate } from "../state.js";

type TableRow = {
  full_name: string;
};

const getTables = async (state: GraphState): Promise<GraphStateUpdate> => {
  if (!state.databaseId) {
    return {
      ...say("Database ID is missing. Please provide a valid database ID."),
      error: "Database ID is missing.",
      errorKind: "invalid_state",
    };
  }

  const query = `
    SELECT CONCAT(table_schema, '.', table_name) AS full_name
    FROM information_schema.tables
    WHERE table_type = 'BASE TABLE'
      AND table_schema NOT IN ('pg_catalog', 'information_schema')
      AND table_schema = DATABASE()
    ORDER BY full_name;
  `;

  const adapter = await userDatabaseConnections.get(state.databaseId);

  const result = await adapter.query<TableRow>(query);

  return {
    tables: result.rows.map((table) => table.full_name),
  };
};

export { getTables };
