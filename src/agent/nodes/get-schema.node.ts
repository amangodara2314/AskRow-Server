import { userDatabaseConnections } from "../../database/user-database-connections.js";
import type { TableSchema } from "../../types/index.js";
import { GraphState } from "../state.js";

const q = (s: string) => `"${s.replace(/"/g, '""')}"`;

const toPromptText = (t: TableSchema) => {
  const [schema, ...rest] = t.name.split(".");
  const table = `${q(schema)}.${q(rest.join("."))}`;

  const cols = t.columns
    .map(
      (c) =>
        `${q(c.name)} ${c.type}${c.nullable ? "" : " NOT NULL"}${c.comment ? ` -- ${c.comment}` : ""}`,
    )
    .join(",\n  ");

  const cons = t.constraints.map((c) => `  ${c}`).join("\n");

  return `${table}(\n  ${cols}\n)${cons ? `\n${cons}` : ""}`;
};

export const getSchema = async (state: GraphState) => {
  const { databaseId, selectedTables } = state;

  if (!databaseId || !selectedTables?.length) {
    return { selectedTablesSchema: "" };
  }

  const adapter = await userDatabaseConnections.get(databaseId);

  const tables = await adapter.getSchema(selectedTables);

  return {
    selectedTablesSchema: tables.map(toPromptText).join("\n\n"),
  };
};
