import { userDatabaseConnections } from "../../database/user-database-connections.js";
import type { TableSchema } from "../../types/index.js";
import { GraphState } from "../state.js";

type ColumnRow = {
  schema: string;
  table: string;
  column: string;
  type: string;
  nullable: boolean;
  comment: string | null;
};

type ConstraintRow = {
  schema: string;
  table: string;
  def: string;
};

const COLUMNS_SQL = `
  SELECT n.nspname AS schema, c.relname AS table, a.attname AS column,
         format_type(a.atttypid, a.atttypmod) AS type,
         NOT a.attnotnull AS nullable,
         col_description(c.oid, a.attnum) AS comment
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
  WHERE c.relkind IN ('r', 'p')
    AND (n.nspname || '.' || c.relname) = ANY($1)
  ORDER BY n.nspname, c.relname, a.attnum;
`;

const CONSTRAINTS_SQL = `
  SELECT n.nspname AS schema, c.relname AS table,
         pg_get_constraintdef(con.oid) AS def
  FROM pg_constraint con
  JOIN pg_class c ON c.oid = con.conrelid
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE con.contype IN ('p', 'f')
    AND (n.nspname || '.' || c.relname) = ANY($1);
`;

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
  const { selectedTables } = state;

  const adapter = await userDatabaseConnections.get(state.databaseId);

  const [columnRes, constraintRes] = await Promise.all([
    adapter.query<ColumnRow>(COLUMNS_SQL, [selectedTables]),
    adapter.query<ConstraintRow>(CONSTRAINTS_SQL, [selectedTables]),
  ]);

  const tables = new Map<string, TableSchema>();

  for (const r of columnRes.rows) {
    const key = `${r.schema}.${r.table}`;
    if (!tables.has(key))
      tables.set(key, { name: key, columns: [], constraints: [] });
    tables.get(key)!.columns.push({
      name: r.column,
      type: r.type,
      nullable: r.nullable,
      comment: r.comment ?? undefined,
    });
  }

  for (const r of constraintRes.rows) {
    tables.get(`${r.schema}.${r.table}`)?.constraints.push(r.def);
  }

  const output = [...tables.values()].map(toPromptText).join("\n\n");

  return { selectedTablesSchema: output };
};
