import { MessagesValue, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

const State = new StateSchema({
  messages: MessagesValue,
  intent: z.enum(["DATABASE_QUERY", "IRRELEVANT"]),
  databaseId: z.string(),
  tables: z.array(z.string()),
  selectedTables: z.array(z.string()),
  selectedTablesSchema: z.string(),
  sql: z.string(),
  error: z.string(),
  errorKind: z.enum(["sql", "invalid_state"]).nullish(),
  result: z.string(),
  retryCount: z.number(),
});

export type GraphState = typeof State.State;
export type GraphStateUpdate = typeof State.Update;
export type GraphStateNode = typeof State.Node;

export default State;
