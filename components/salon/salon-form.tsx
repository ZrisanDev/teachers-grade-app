'use client';

import { useState, useCallback } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { GraduationCap, BookOpen, Plus, X, Loader2 } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { createClassroomWithSubjects } from '@/lib/salon/create-classroom';
import {
  CURSOS_POR_NIVEL,
  GRADOS_POR_NIVEL,
  SECCIONES,
  ANIO_ACTUAL,
} from '@/lib/salon/constants';
import type { Nivel, SalonFormData } from '@/lib/salon/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

// ── Validation Schema ──────────────────────────────────────────────

const salonSchema = Yup.object({
  nivel: Yup.string()
    .oneOf(['primaria', 'secundaria'], 'Seleccioná un nivel educativo')
    .required('Seleccioná un nivel educativo'),
  grado: Yup.string().required('Seleccioná un grado'),
  seccion: Yup.string().required('Seleccioná una sección'),
  anio: Yup.number()
    .min(2020, 'El año no puede ser menor a 2020')
    .max(2040, 'El año no puede ser mayor a 2040')
    .required('Ingresá el año académico'),
  cursos: Yup.array()
    .of(Yup.string().required())
    .min(1, 'Seleccioná al menos un curso'),
});

// ── Component ──────────────────────────────────────────────────────

export function SalonForm() {
  const router = useRouter();
  const { profile } = useAuth();
  const [customCurso, setCustomCurso] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const formik = useFormik<SalonFormData>({
    initialValues: {
      nivel: 'primaria',
      grado: '',
      seccion: '',
      anio: ANIO_ACTUAL,
      cursos: CURSOS_POR_NIVEL.primaria,
    },
    validationSchema: salonSchema,
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: handleSubmit,
  });

  const nivel = formik.values.nivel as Nivel;
  const cursosDisponibles = CURSOS_POR_NIVEL[nivel];
  const gradosDisponibles = GRADOS_POR_NIVEL[nivel];

  // When level changes, reset grade and update courses
  const handleNivelChange = useCallback(
    (nuevoNivel: Nivel) => {
      formik.setValues({
        ...formik.values,
        nivel: nuevoNivel,
        grado: '',
        cursos: [...CURSOS_POR_NIVEL[nuevoNivel]],
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [formik.values],
  );

  // Toggle a course in the selection
  const toggleCurso = useCallback(
    (curso: string) => {
      const current = formik.values.cursos;
      const next = current.includes(curso)
        ? current.filter((c) => c !== curso)
        : [...current, curso];
      formik.setFieldValue('cursos', next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [formik.values.cursos],
  );

  // Add custom course
  const addCustomCurso = useCallback(() => {
    const trimmed = customCurso.trim();
    if (!trimmed) return;
    if (formik.values.cursos.includes(trimmed)) {
      setCustomCurso('');
      return;
    }
    formik.setFieldValue('cursos', [...formik.values.cursos, trimmed]);
    setCustomCurso('');
  }, [customCurso, formik]);

  // Submit handler
  async function handleSubmit(values: SalonFormData) {
    if (!profile?.id) {
      toast.error('No se encontró tu perfil de docente.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createClassroomWithSubjects(values, profile.id);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.data?.classroomId) {
        toast.success('Salón creado correctamente');
        router.push(
          `/dashboard/salon/nuevo/alumnos?id=${result.data.classroomId}`,
        );
      }
    } catch {
      toast.error('No se pudo crear el salón. Intentá de nuevo.');
    } finally {
      setSubmitting(false);
    }
  }

  // Merge available courses with any custom ones the user added
  const allCursos = Array.from(
    new Set([...cursosDisponibles, ...formik.values.cursos]),
  );

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-10">
      {/* ── Nivel Educativo ─────────────────────────────────── */}
      <fieldset>
        <legend className="mb-3 text-lg font-semibold text-foreground">
          Nivel educativo
        </legend>
        <div className="grid grid-cols-2 gap-4">
          <LevelTile
            label="Primaria"
            icon={<GraduationCap className="size-7" />}
            selected={nivel === 'primaria'}
            onClick={() => handleNivelChange('primaria')}
          />
          <LevelTile
            label="Secundaria"
            icon={<BookOpen className="size-7" />}
            selected={nivel === 'secundaria'}
            onClick={() => handleNivelChange('secundaria')}
          />
        </div>
        {formik.touched.nivel && formik.errors.nivel && (
          <p className="mt-2 text-sm text-destructive">{formik.errors.nivel}</p>
        )}
      </fieldset>

      {/* ── Grado ──────────────────────────────────────────── */}
      <fieldset>
        <legend className="mb-3 text-lg font-semibold text-foreground">
          Grado
        </legend>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {gradosDisponibles.map((g) => (
            <GradeTile
              key={g}
              label={g}
              selected={formik.values.grado === g}
              onClick={() => formik.setFieldValue('grado', g)}
            />
          ))}
        </div>
        {formik.touched.grado && formik.errors.grado && (
          <p className="mt-2 text-sm text-destructive">{formik.errors.grado}</p>
        )}
      </fieldset>

      {/* ── Sección ────────────────────────────────────────── */}
      <fieldset>
        <legend className="mb-3 text-lg font-semibold text-foreground">
          Sección
        </legend>
        <div className="flex flex-wrap gap-3">
          {SECCIONES.map((s) => (
            <GradeTile
              key={s}
              label={s}
              selected={formik.values.seccion === s}
              onClick={() => formik.setFieldValue('seccion', s)}
            />
          ))}
        </div>
        {formik.touched.seccion && formik.errors.seccion && (
          <p className="mt-2 text-sm text-destructive">
            {formik.errors.seccion}
          </p>
        )}
      </fieldset>

      {/* ── Año Académico ──────────────────────────────────── */}
      <fieldset>
        <label
          htmlFor="anio"
          className="mb-3 block text-lg font-semibold text-foreground"
        >
          Año académico
        </label>
        <Input
          id="anio"
          name="anio"
          type="number"
          min={2020}
          max={2040}
          value={formik.values.anio}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className="h-14 w-32 text-lg"
        />
        {formik.touched.anio && formik.errors.anio && (
          <p className="mt-2 text-sm text-destructive">{formik.errors.anio}</p>
        )}
      </fieldset>

      {/* ── Cursos ─────────────────────────────────────────── */}
      <fieldset>
        <legend className="mb-3 text-lg font-semibold text-foreground">
          Cursos
        </legend>
        <p className="mb-4 text-base text-muted-foreground">
          Los cursos preseleccionados son los más comunes. Podés desmarcar los
          que no necesites o agregar otros.
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {allCursos.map((curso) => {
            const checked = formik.values.cursos.includes(curso);
            const isCustom = !cursosDisponibles.includes(curso);
            return (
              <CourseCheckbox
                key={curso}
                label={curso}
                checked={checked}
                isCustom={isCustom}
                onToggle={() => toggleCurso(curso)}
                onRemove={
                  isCustom
                    ? () =>
                        formik.setFieldValue(
                          'cursos',
                          formik.values.cursos.filter((c) => c !== curso),
                        )
                    : undefined
                }
              />
            );
          })}
        </div>

        {/* Add custom course */}
        <div className="mt-4 flex gap-2">
          <Input
            value={customCurso}
            onChange={(e) => setCustomCurso(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomCurso();
              }
            }}
            placeholder="Agregar curso personalizado"
            className="h-12 flex-1 text-base"
          />
          <Button
            type="button"
            variant="outline"
            onClick={addCustomCurso}
            className="h-12 gap-2 px-4 text-base"
          >
            <Plus className="size-5" />
            Agregar
          </Button>
        </div>
        {formik.touched.cursos && formik.errors.cursos && (
          <p className="mt-2 text-sm text-destructive">
            {formik.errors.cursos}
          </p>
        )}
      </fieldset>

      {/* ── Actions ────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          className="h-14 min-h-14 px-8 text-lg"
          disabled={submitting}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          className="h-14 min-h-14 px-8 text-lg font-semibold"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 className="size-5 animate-spin" />
              Creando...
            </>
          ) : (
            'Crear Salón'
          )}
        </Button>
      </div>
    </form>
  );
}

// ── Sub-components ─────────────────────────────────────────────────

function LevelTile({
  label,
  icon,
  selected,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-[72px] flex-col items-center justify-center gap-2 rounded-xl border-2 px-4 py-4 text-lg font-semibold transition-colors ${
        selected
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border bg-background text-foreground hover:border-primary/40 hover:bg-muted'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function GradeTile({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-14 rounded-lg border-2 px-3 py-3 text-base font-semibold transition-colors ${
        selected
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border bg-background text-foreground hover:border-primary/40 hover:bg-muted'
      }`}
    >
      {label}
    </button>
  );
}

function CourseCheckbox({
  label,
  checked,
  isCustom,
  onToggle,
  onRemove,
}: {
  label: string;
  checked: boolean;
  isCustom: boolean;
  onToggle: () => void;
  onRemove?: () => void;
}) {
  return (
    <div className="group relative flex items-center gap-3">
      <button
        type="button"
        onClick={onToggle}
        className={`flex min-h-14 w-full items-center gap-3 rounded-lg border-2 px-4 py-2 text-left text-base transition-colors ${
          checked
            ? 'border-primary bg-primary/10 text-primary'
            : 'border-border bg-background text-foreground hover:border-primary/40'
        }`}
        aria-pressed={checked}
      >
        {/* Checkmark indicator */}
        <span
          className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
            checked
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-muted-foreground/40 bg-background'
          }`}
        >
          {checked && (
            <svg
              className="size-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={3}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </span>
        <span className="flex-1">{label}</span>
      </button>
      {isCustom && onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:border-destructive hover:text-destructive"
          aria-label={`Eliminar ${label}`}
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
