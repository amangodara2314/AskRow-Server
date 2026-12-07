export type TableSchema = {
  name: string;
  comment?: string;
  columns: {
    name: string;
    type: string;
    nullable: boolean;
    comment?: string;
  }[];
  constraints: string[];
};
