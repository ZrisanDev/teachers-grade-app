import type { Nivel } from './types';

// Courses preloaded by level (checked by default on Screen 1)
export const CURSOS_POR_NIVEL: Record<Nivel, string[]> = {
  primaria: [
    'Comunicación',
    'Matemáticas',
    'Ciencias Naturales',
    'Personal Social',
    'Arte',
    'Educación Física',
    'Religión',
    'Inglés',
  ],
  secundaria: [
    'Comunicación',
    'Matemáticas',
    'Historia',
    'Geografía',
    'Economía',
    'Ciencias',
    'Física',
    'Química',
    'Biología',
    'Arte',
    'Educación Física',
    'Religión',
    'Inglés',
  ],
};

// Grade options by level
export const GRADOS_POR_NIVEL: Record<Nivel, string[]> = {
  primaria: [
    '1er Grado',
    '2do Grado',
    '3er Grado',
    '4to Grado',
    '5to Grado',
    '6to Grado',
  ],
  secundaria: [
    '1er Año',
    '2do Año',
    '3er Año',
    '4to Año',
    '5to Año',
  ],
};

// Section options
export const SECCIONES = ['A', 'B', 'C', 'D', 'Único'];

// Validation error messages (plain Spanish)
export const ERRORES = {
  nombreVacio: 'Falta el nombre del alumno',
  telefonoInvalido: 'El teléfono debe tener 9 dígitos',
  alumnoDuplicado: 'Este alumno ya está en la lista',
  columnasInvalidas: 'La plantilla debe tener las columnas: Nombre, Teléfono',
} as const;

// Phone regex: exactly 9 digits (Peru)
export const PHONE_REGEX = /^\d{9}$/;

// Current academic year
export const ANIO_ACTUAL = new Date().getFullYear();
