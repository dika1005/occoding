export type CsvImportErrorCode =
  | "EMPTY_FILE"
  | "FILE_TOO_LARGE"
  | "INVALID_UTF8"
  | "INVALID_HEADER"
  | "DUPLICATE_HEADER"
  | "TOO_MANY_COLUMNS"
  | "TOO_MANY_ROWS"
  | "INVALID_ROW"
  | "INVALID_CSV"
  | "READ_FAILED"
  | "SAMPLE_UNAVAILABLE";

export class CsvImportError extends Error {
  constructor(
    public readonly code: CsvImportErrorCode,
    message: string,
    public readonly recordIndex?: number,
  ) {
    super(message);
    this.name = "CsvImportError";
  }
}
