export type ColumnKind = "TEXT" | "NUMBER";

export interface Column {
  readonly id: string;
  readonly name: string;
  readonly kind: ColumnKind;
}

export interface DataRow {
  /** One-based CSV record, including the header; ignored blank lines do not count. */
  readonly sourceRecordIndex: number;
  readonly cells: readonly string[];
}

export interface TableData {
  readonly columns: readonly Column[];
  readonly rows: readonly DataRow[];
}

export interface NumericSummary {
  readonly min: number;
  readonly max: number;
  readonly mean: number;
}

export interface ColumnSummary {
  readonly columnId: string;
  readonly missingCount: number;
  readonly uniqueCount: number;
  readonly numeric: NumericSummary | null;
}

export interface DatasetSummary {
  readonly rowCount: number;
  readonly columnCount: number;
  readonly missingCellCount: number;
  readonly duplicateRowCount: number;
  readonly columns: readonly ColumnSummary[];
}

export interface SourceCandidate {
  readonly name: string;
  readonly sizeBytes: number;
  readonly origin: "file" | "sample";
  readonly table: TableData;
  readonly summary: DatasetSummary;
}

export interface DatasetSource extends SourceCandidate {
  readonly id: string;
  readonly sourceVersion: number;
}
