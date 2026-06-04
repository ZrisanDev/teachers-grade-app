// Types for the classroom creation flow (Crear Salón)

export type Nivel = 'primaria' | 'secundaria';

export type Grado = string; // "1er Grado", "2do Año", etc.

export interface Curso {
  id: string;
  nombre: string;
  porDefecto: boolean;
}

export interface SalonFormData {
  nivel: Nivel;
  grado: Grado;
  seccion: string;
  anio: number;
  cursos: string[]; // selected course names
}

export interface AlumnoRow {
  nombre: string;
  telefono: string;
}

export interface AlumnoValidationResult {
  fila: number;
  nombre: string;
  telefono: string;
  valido: boolean;
  error?: string;
}
