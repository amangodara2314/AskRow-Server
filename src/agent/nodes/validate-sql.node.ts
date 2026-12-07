import { parse } from "libpg-query";
import { GraphState, GraphStateUpdate } from "../state.js";

const FORBIDDEN_NODES = new Set([
  "InsertStmt",
  "UpdateStmt",
  "DeleteStmt",
  "MergeStmt",
  "CopyStmt",
  "DoStmt",
  "CallStmt",
  "VariableSetStmt",
  "TransactionStmt",
]);

const FORBIDDEN_FUNCS = new Set([
  "pg_sleep",
  "pg_read_file",
  "pg_read_binary_file",
  "pg_ls_dir",
  "pg_stat_file",
  "lo_import",
  "lo_export",
  "dblink",
  "dblink_exec",
  "set_config",
  "pg_terminate_backend",
  "pg_cancel_backend",
  "nextval",
  "setval",
  "pg_advisory_lock",
  "pg_advisory_xact_lock",
]);

type Ref = { schema: string | null; name: string };

type Validation = { ok: true; sql: string } | { ok: false; error: string };

const quoted = (full: string) => {
  const i = full.indexOf(".");
  return `"${full.slice(0, i)}"."${full.slice(i + 1)}"`;
};

function buildResolver(tables: string[]) {
  const full = new Set(tables);
  const byBare = new Map<string, string[]>();
  for (const t of tables) {
    const bare = t.slice(t.indexOf(".") + 1);
    byBare.set(bare, [...(byBare.get(bare) ?? []), t]);
  }

  return (ref: Ref): string | null => {
    if (ref.schema) {
      if (full.has(`${ref.schema}.${ref.name}`)) return null;
      const hint = byBare.get(ref.name);
      return hint?.length
        ? `Unknown table "${ref.schema}"."${ref.name}". Did you mean ${hint.map(quoted).join(" or ")}?`
        : `Unknown table "${ref.schema}"."${ref.name}". Available tables: ${tables.map(quoted).join(", ")}.`;
    }
    const matches = byBare.get(ref.name) ?? [];
    if (matches.length === 1) return null;
    if (matches.length === 0)
      return `Unknown table "${ref.name}". Available tables: ${tables.map(quoted).join(", ")}.`;
    return `Table "${ref.name}" exists in several schemas. Use one of: ${matches.map(quoted).join(" or ")}.`;
  };
}

async function validateSql(
  rawSql: string,
  selectedTables: string[],
): Promise<Validation> {
  const sql = rawSql.trim().replace(/;+\s*$/, "");
  if (!sql) return { ok: false, error: "Empty query." };

  let ast: any;
  try {
    ast = await parse(sql);
  } catch (e: any) {
    return { ok: false, error: `Syntax error: ${e.message}` };
  }

  if (ast.stmts.length !== 1)
    return { ok: false, error: "Exactly one statement is allowed." };
  if (!ast.stmts[0].stmt.SelectStmt)
    return { ok: false, error: "Only SELECT queries are allowed." };

  const allowedSchemas = new Set(selectedTables.map((t) => t.split(".")[0]));
  const refs: Ref[] = [];
  const cteNames = new Set<string>();
  let violation: string | null = null;

  const walk = (node: unknown): void => {
    if (violation || node === null || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(walk);

    for (const [key, value] of Object.entries(node as Record<string, any>)) {
      if (violation) return;
      if (FORBIDDEN_NODES.has(key)) {
        violation = `${key} is not allowed.`;
        return;
      }
      if (key === "SelectStmt") {
        if (value.intoClause) violation = "SELECT INTO is not allowed.";
        else if (value.lockingClause?.length)
          violation = "Row locking (FOR UPDATE/SHARE) is not allowed.";
      }
      if (key === "CommonTableExpr") cteNames.add(value.ctename);
      if (key === "RangeVar") {
        if (value.schemaname && !allowedSchemas.has(value.schemaname))
          violation = `Schema "${value.schemaname}" is not allowed.`;
        refs.push({ schema: value.schemaname ?? null, name: value.relname });
      }
      if (key === "FuncCall") {
        const name = value.funcname
          ?.map((n: any) => n.String?.sval ?? n.String?.str)
          .pop()
          ?.toLowerCase();
        if (name && FORBIDDEN_FUNCS.has(name))
          violation = `Function ${name}() is not allowed.`;
      }
      walk(value);
    }
  };
  walk(ast.stmts[0].stmt);

  if (violation) return { ok: false, error: violation };

  const realRefs = refs.filter((r) => r.schema || !cteNames.has(r.name));
  const check = buildResolver(selectedTables);
  const problems = [
    ...new Set(realRefs.map(check).filter((p): p is string => p !== null)),
  ];

  if (problems.length) return { ok: false, error: problems.join(" ") };

  return { ok: true, sql };
}

export const validateSqlNode = async (
  state: GraphState,
): Promise<GraphStateUpdate> => {
  const result = await validateSql(state.sql, state.selectedTables);

  if (result.ok) return { sql: result.sql, error: "", errorKind: undefined };

  return {
    error: result.error,
    errorKind: "sql",
    retryCount: state.retryCount + 1,
  };
};
