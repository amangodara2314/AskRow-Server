import { userDatabaseConnections } from "../../database/user-database-connections.js";
import { say } from "../../utils/agent.utils.js";
import { GraphState, GraphStateUpdate } from "../state.js";

export const getTables = async (
  state: GraphState,
): Promise<GraphStateUpdate> => {
  if (!state.databaseId) {
    return {
      ...say("Database ID is missing."),
      error: "Database ID is missing.",
      errorKind: "invalid_state",
    };
  }

  const adapter = await userDatabaseConnections.get(state.databaseId);

  const tables = await adapter.getTables();

  return { tables };
};
