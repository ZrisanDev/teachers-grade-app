import * as XLSX from 'xlsx';
import type { AlumnoRow, AlumnoValidationResult } from './types';
import { ERRORES, PHONE_REGEX } from './constants';

/**
 * Parse textarea input into student rows.
 * Format: "Nombre - 999888777" or just "Nombre" (phone optional).
 * Blank lines are ignored.
 */
export function parseTextarea(text: string): AlumnoRow[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const separatorIndex = line.lastIndexOf(' - ');
      if (separatorIndex === -1) {
        return { nombre: line.trim(), telefono: '' };
      }
      return {
        nombre: line.slice(0, separatorIndex).trim(),
        telefono: line.slice(separatorIndex + 3).trim(),
      };
    });
}

/**
 * Parse an Excel file (.xlsx) into student rows.
 * Expects columns: "Nombre" and "Teléfono".
 * Returns null with an error message if columns are wrong.
 */
export async function parseExcel(
  file: File,
): Promise<{ rows: AlumnoRow[] | null; error: string | null }> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json<Record<string, string>>(sheet, {
    defval: '',
  });

  if (json.length === 0) {
    return { rows: [], error: null };
  }

  // Validate column headers
  const headers = Object.keys(json[0]);
  const hasNombre = headers.some(
    (h) => h.trim().toLowerCase() === 'nombre',
  );
  const hasTelefono = headers.some(
    (h) => h.trim().toLowerCase() === 'teléfono' || h.trim().toLowerCase() === 'telefono',
  );

  if (!hasNombre || !hasTelefono) {
    return { rows: null, error: ERRORES.columnasInvalidas };
  }

  // Map columns (case-insensitive match)
  const nombreKey = headers.find((h) => h.trim().toLowerCase() === 'nombre')!;
  const telefonoKey = headers.find(
    (h) => h.trim().toLowerCase() === 'teléfono' || h.trim().toLowerCase() === 'telefono',
  )!;

  const rows: AlumnoRow[] = json
    .map((row) => ({
      nombre: String(row[nombreKey] ?? '').trim(),
      telefono: String(row[telefonoKey] ?? '').trim(),
    }))
    .filter((row) => row.nombre.length > 0 || row.telefono.length > 0);

  return { rows, error: null };
}

/**
 * Validate a list of student rows.
 * Checks: empty name, phone format (9 digits if provided), duplicates.
 */
export function validateStudents(rows: AlumnoRow[]): AlumnoValidationResult[] {
  const seen = new Set<string>();

  return rows.map((row, index) => {
    const result: AlumnoValidationResult = {
      fila: index + 1,
      nombre: row.nombre,
      telefono: row.telefono,
      valido: true,
    };

    // Check empty name
    if (!row.nombre || row.nombre.trim().length === 0) {
      result.valido = false;
      result.error = ERRORES.nombreVacio;
      return result;
    }

    // Check phone format (only if phone is provided)
    if (row.telefono && !validatePhone(row.telefono)) {
      result.valido = false;
      result.error = ERRORES.telefonoInvalido;
      return result;
    }

    // Check duplicates (by nombre + telefono combo)
    const key = `${row.nombre.trim().toLowerCase()}|${row.telefono.trim()}`;
    if (seen.has(key)) {
      result.valido = false;
      result.error = ERRORES.alumnoDuplicado;
      return result;
    }
    seen.add(key);

    return result;
  });
}

/**
 * Validate a Peru phone number: exactly 9 digits.
 * Empty/missing phone is valid (it's optional).
 */
export function validatePhone(phone: string): boolean {
  if (!phone || phone.trim().length === 0) return true;
  return PHONE_REGEX.test(phone.trim());
}

/**
 * Generate an Excel template file for student import.
 * Columns: "Nombre", "Teléfono".
 */
export function generateTemplate(): ArrayBuffer {
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet([
    ['Nombre', 'Teléfono'],
    ['María López', '987654321'],
    ['Juan Pérez', ''],
  ]);

  // Set column widths
  worksheet['!cols'] = [{ wch: 25 }, { wch: 15 }];

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Alumnos');
  return XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
}
