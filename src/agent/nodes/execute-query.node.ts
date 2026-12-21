import { userDatabaseConnections } from "../../database/user-database-connections.js";
import { GraphState } from "../state.js";

const executeQuery = async (state: GraphState) => {
  try {
    const { sql } = state;

    const adapter = await userDatabaseConnections.get(state.databaseId);

    const result = await adapter.query(sql);

    return {
      result: JSON.stringify(result.rows),
      error: "",
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    msg.replace(/postgres(?:ql)?:\/\/\S+/gi, "[redacted]").slice(0, 500);
    return {
      error: msg,
      retryCount: state.retryCount + 1,
    };
  }
};

export { executeQuery };
