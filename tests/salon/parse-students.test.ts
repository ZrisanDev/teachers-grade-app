import { describe, it, expect, beforeAll } from 'vitest';
import * as XLSX from 'xlsx';
import {
  parseTextarea,
  validateStudents,
  validatePhone,
  generateTemplate,
  parseExcel,
} from '@/lib/salon/parse-students';
import { ERRORES } from '@/lib/salon/constants';
import type { AlumnoRow } from '@/lib/salon/types';

// ---------------------------------------------------------------------------
// parseTextarea
// ---------------------------------------------------------------------------
describe('parseTextarea', () => {
  it('parses valid input with name and phone', () => {
    const input = 'María López - 987654321\nJuan Pérez - 912345678';
    const result = parseTextarea(input);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ nombre: 'María López', telefono: '987654321' });
    expect(result[1]).toEqual({ nombre: 'Juan Pérez', telefono: '912345678' });
  });

  it('returns empty array for empty input', () => {
    expect(parseTextarea('')).toEqual([]);
    expect(parseTextarea('   ')).toEqual([]);
    expect(parseTextarea('\n\n')).toEqual([]);
  });

  it('handles mixed format (some with phone, some without)', () => {
    const input = 'María López - 987654321\nCarlos García';
    const result = parseTextarea(input);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ nombre: 'María López', telefono: '987654321' });
    expect(result[1]).toEqual({ nombre: 'Carlos García', telefono: '' });
  });

  it('trims leading/trailing spaces on each line', () => {
    const input = '  María López - 987654321  \n  Juan Pérez  ';
    const result = parseTextarea(input);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ nombre: 'María López', telefono: '987654321' });
    expect(result[1]).toEqual({ nombre: 'Juan Pérez', telefono: '' });
  });

  it('ignores blank lines', () => {
    const input = 'María López - 987654321\n\n\nJuan Pérez - 912345678';
    const result = parseTextarea(input);

    expect(result).toHaveLength(2);
  });

  it('uses last dash separator when multiple dashes exist', () => {
    const input = 'Ana María - López - 987654321';
    const result = parseTextarea(input);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({ nombre: 'Ana María - López', telefono: '987654321' });
  });
});

// ---------------------------------------------------------------------------
// validateStudents
// ---------------------------------------------------------------------------
describe('validateStudents', () => {
  it('marks all students as valid when data is correct', () => {
    const rows: AlumnoRow[] = [
      { nombre: 'María López', telefono: '987654321' },
      { nombre: 'Juan Pérez', telefono: '912345678' },
    ];

    const results = validateStudents(rows);

    expect(results).toHaveLength(2);
    expect(results.every((r) => r.valido)).toBe(true);
    expect(results[0].fila).toBe(1);
    expect(results[1].fila).toBe(2);
  });

  it('flags invalid phone number', () => {
    const rows: AlumnoRow[] = [
      { nombre: 'María López', telefono: '12345678' }, // 8 digits
    ];

    const results = validateStudents(rows);

    expect(results[0].valido).toBe(false);
    expect(results[0].error).toBe(ERRORES.telefonoInvalido);
  });

  it('flags empty name', () => {
    const rows: AlumnoRow[] = [
      { nombre: '', telefono: '987654321' },
    ];

    const results = validateStudents(rows);

    expect(results[0].valido).toBe(false);
    expect(results[0].error).toBe(ERRORES.nombreVacio);
  });

  it('handles mixed valid and invalid students', () => {
    const rows: AlumnoRow[] = [
      { nombre: 'María López', telefono: '987654321' },   // valid
      { nombre: '', telefono: '912345678' },                // empty name
      { nombre: 'Juan Pérez', telefono: '1234' },           // invalid phone
      { nombre: 'Carlos García', telefono: '' },            // valid (phone optional)
    ];

    const results = validateStudents(rows);

    expect(results[0].valido).toBe(true);
    expect(results[1].valido).toBe(false);
    expect(results[1].error).toBe(ERRORES.nombreVacio);
    expect(results[2].valido).toBe(false);
    expect(results[2].error).toBe(ERRORES.telefonoInvalido);
    expect(results[3].valido).toBe(true);
  });

  it('flags duplicate students', () => {
    const rows: AlumnoRow[] = [
      { nombre: 'María López', telefono: '987654321' },
      { nombre: 'María López', telefono: '987654321' },
    ];

    const results = validateStudents(rows);

    expect(results[0].valido).toBe(true);
    expect(results[1].valido).toBe(false);
    expect(results[1].error).toBe(ERRORES.alumnoDuplicado);
  });

  it('allows same name with different phone', () => {
    const rows: AlumnoRow[] = [
      { nombre: 'María López', telefono: '987654321' },
      { nombre: 'María López', telefono: '912345678' },
    ];

    const results = validateStudents(rows);

    expect(results.every((r) => r.valido)).toBe(true);
  });

  it('duplicate check is case-insensitive', () => {
    const rows: AlumnoRow[] = [
      { nombre: 'María López', telefono: '987654321' },
      { nombre: 'maría lópez', telefono: '987654321' },
    ];

    const results = validateStudents(rows);

    expect(results[0].valido).toBe(true);
    expect(results[1].valido).toBe(false);
    expect(results[1].error).toBe(ERRORES.alumnoDuplicado);
  });
});

// ---------------------------------------------------------------------------
// validatePhone
// ---------------------------------------------------------------------------
describe('validatePhone', () => {
  it('accepts a valid 9-digit number', () => {
    expect(validatePhone('987654321')).toBe(true);
    expect(validatePhone('123456789')).toBe(true);
  });

  it('rejects an 8-digit number', () => {
    expect(validatePhone('12345678')).toBe(false);
  });

  it('rejects a number with letters', () => {
    expect(validatePhone('98765abc')).toBe(false);
    expect(validatePhone('abc')).toBe(false);
  });

  it('accepts empty string (phone is optional)', () => {
    expect(validatePhone('')).toBe(true);
    expect(validatePhone('   ')).toBe(true);
  });

  it('rejects 10-digit number', () => {
    expect(validatePhone('9876543210')).toBe(false);
  });

  it('trims whitespace before validating', () => {
    expect(validatePhone('  987654321  ')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// generateTemplate
// ---------------------------------------------------------------------------
describe('generateTemplate', () => {
  it('returns an ArrayBuffer with content', () => {
    const result = generateTemplate();

    expect(result).toBeInstanceOf(ArrayBuffer);
    expect(result.byteLength).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// parseExcel
// ---------------------------------------------------------------------------
describe('parseExcel', () => {
  let templateBuffer: ArrayBuffer;

  beforeAll(() => {
    templateBuffer = generateTemplate();
  });

  function bufferToFile(buffer: ArrayBuffer, name = 'alumnos.xlsx'): File {
    return new File([buffer], name, {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
  }

  it('parses a valid Excel file from the generated template', async () => {
    const file = bufferToFile(templateBuffer);
    const result = await parseExcel(file);

    expect(result.error).toBeNull();
    expect(result.rows).not.toBeNull();
    expect(result.rows!.length).toBeGreaterThanOrEqual(2);
    expect(result.rows![0].nombre).toBe('María López');
    expect(result.rows![0].telefono).toBe('987654321');
  });

  it('returns error when columns are missing', async () => {
    // Create a workbook with wrong columns
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ['Nombre', 'Edad'],
      ['Juan', '30'],
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'Alumnos');
    const badBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;

    const file = bufferToFile(badBuffer, 'bad.xlsx');
    const result = await parseExcel(file);

    expect(result.rows).toBeNull();
    expect(result.error).toBe(ERRORES.columnasInvalidas);
  });

  it('handles case-insensitive column headers', async () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ['NOMBRE', 'TELÉFONO'],
      ['Ana Pérez', '987654321'],
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'Alumnos');
    const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;

    const file = bufferToFile(buffer);
    const result = await parseExcel(file);

    expect(result.error).toBeNull();
    expect(result.rows).toHaveLength(1);
    expect(result.rows![0].nombre).toBe('Ana Pérez');
  });

  it('returns empty array for an empty sheet (headers only)', async () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([['Nombre', 'Teléfono']]);
    XLSX.utils.book_append_sheet(wb, ws, 'Alumnos');
    const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;

    const file = bufferToFile(buffer);
    const result = await parseExcel(file);

    expect(result.error).toBeNull();
    expect(result.rows).toEqual([]);
  });

  it('trims whitespace from cell values', async () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ['Nombre', 'Teléfono'],
      ['  Carlos Ruiz  ', '  987654321  '],
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'Alumnos');
    const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;

    const file = bufferToFile(buffer);
    const result = await parseExcel(file);

    expect(result.error).toBeNull();
    expect(result.rows![0].nombre).toBe('Carlos Ruiz');
    expect(result.rows![0].telefono).toBe('987654321');
  });
});
