import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

export interface PokemonRow {
  id: number;
  name: string;
}

const EXCEL_FILE_NAME = 'Challenge automation - Datos-pruebas.xlsx';

/**
 * Resolves the path to the Excel file.
 * Checks project root first, then src/data folder, then data folder.
 */
function resolveExcelPath(): string {
  const projectRoot = process.cwd();
  const possiblePaths = [
    path.join(projectRoot, EXCEL_FILE_NAME),
    path.join(projectRoot, 'src', 'data', EXCEL_FILE_NAME),
    path.join(projectRoot, 'data', EXCEL_FILE_NAME),
  ];

  for (const filePath of possiblePaths) {
    if (fs.existsSync(filePath)) return filePath;
  }

  throw new Error(
    `Excel file "${EXCEL_FILE_NAME}" not found. Searched in:\n${possiblePaths
      .map((p) => `  - ${p}`)
      .join('\n')}\n\nPlease ensure the file exists in one of these locations.`,
  );
}

/**
 * Validates that the Excel sheet has the expected headers.
 * Uses safe normalization to avoid crashes when header cells are empty/null.
 */
function validateHeaders(headers: unknown[]): void {
  const expectedHeaders = ['id', 'name'];
  const normalizedHeaders = headers.map((h) =>
    String(h ?? '').toLowerCase().trim(),
  );

  for (const expected of expectedHeaders) {
    if (!normalizedHeaders.includes(expected)) {
      throw new Error(
        `Invalid Excel headers. Expected columns: ${expectedHeaders.join(
          ', ',
        )}. Found: ${headers.map((h) => String(h ?? '')).join(', ')}`,
      );
    }
  }
}

/**
 * Reads the Excel file and returns typed Pokemon data rows.
 * Skips the header row (row 1).
 */
export function readPokemonData(): PokemonRow[] {
  const filePath = resolveExcelPath();

  try {
    const workbook = XLSX.readFile(filePath, { type: 'file' });

    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) throw new Error('Excel file contains no sheets.');

    const worksheet = workbook.Sheets[firstSheetName];

    const jsonData = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: null,
    }) as unknown[][];

    if (jsonData.length === 0) throw new Error('Excel file is empty.');

    const headerRow = (jsonData[0] ?? []) as unknown[];
    validateHeaders(headerRow);

    const headerMap: Record<string, number> = {};
    headerRow.forEach((header, index) => {
      const normalized = String(header ?? '').toLowerCase().trim();
      if (normalized) headerMap[normalized] = index;
    });

    const idIndex = headerMap['id'];
    const nameIndex = headerMap['name'];

    if (idIndex === undefined || nameIndex === undefined) {
      throw new Error(
        `Unable to locate required columns. Found headers: ${headerRow
          .map((h) => String(h ?? ''))
          .join(', ')}`,
      );
    }

    const rows: PokemonRow[] = [];

    for (let i = 1; i < jsonData.length; i++) {
      const row = jsonData[i];
      if (!row || row.length === 0) continue;

      const idValue = row[idIndex];
      const nameValue = row[nameIndex];

      // Validate and convert id
      if (idValue === null || idValue === undefined || idValue === '') {
        throw new Error(
          `Row ${i + 1}: Missing or invalid "id" value. Found: ${String(
            idValue,
          )}`,
        );
      }

      const id = typeof idValue === 'number' ? idValue : Number(idValue);
      if (!Number.isFinite(id)) {
        throw new Error(
          `Row ${i + 1}: Invalid "id" value. Expected a number, found: ${String(
            idValue,
          )}`,
        );
      }
      if (!Number.isInteger(id)) {
        throw new Error(
          `Row ${i + 1}: "id" must be an integer. Found: ${String(idValue)}`,
        );
      }

      // Validate name (accept any type from Excel and stringify)
      const name = String(nameValue ?? '').trim();
      if (!name) {
        throw new Error(
          `Row ${i + 1}: Missing or invalid "name" value. Found: ${String(
            nameValue,
          )}`,
        );
      }

      rows.push({ id, name });
    }

    if (rows.length === 0) {
      throw new Error(
        'No valid data rows found in Excel file (after skipping header).',
      );
    }

    return rows;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to read Excel file "${filePath}": ${error.message}`);
    }
    throw error;
  }
}
