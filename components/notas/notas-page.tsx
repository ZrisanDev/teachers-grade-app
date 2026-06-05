'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { client } from '@/lib/insforge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowLeftIcon, GraduationCapIcon, Loader2Icon } from 'lucide-react';
import { toast } from 'sonner';
import { NotasMatrix } from './notas-matrix';
import { currentBimestre } from '@/lib/notas/current-bimestre';
import { validateGradeValue } from '@/lib/notas/validate-grade-value';
import { upsertGrade } from '@/lib/notas/upsert-grade';
import { getGradesForClassroom } from '@/lib/notas/get-grades';
import type { Period } from '@/lib/notas/types';

interface Student {
  id: string;
  full_name: string;
}

interface Subject {
  id: string;
  name: string;
}

interface ClassroomData {
  id: string;
  name: string;
  grade: string;
  section: string | null;
  year: number;
}

/** Build a lookup map from flat grade rows. Key: `${studentId}|${subjectId}` */
function buildGradeMap(
  rows: Array<{ student_id: string; subject_id: string; value: number }>,
): Map<string, number> {
  const map = new Map<string, number>();
  for (const row of rows) {
    map.set(`${row.student_id}|${row.subject_id}`, row.value);
  }
  return map;
}

export function NotasPage() {
  const searchParams = useSearchParams();
  const classroomId = searchParams.get('classroomId');

  const [classroom, setClassroom] = useState<ClassroomData | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [grades, setGrades] = useState<Map<string, number>>(new Map());
  const [pending, setPending] = useState<Map<string, number>>(new Map());
  const [activePeriod, setActivePeriod] = useState<Period>(
    currentBimestre(new Date()),
  );
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Ref for the debounce timer used by onCellCommit
  const commitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Buffer for pending commits: key → { studentId, subjectId, value }
  const commitBuffer = useRef<
    Map<string, { studentId: string; subjectId: string; value: number }>
  >(new Map());

  // Fetch classroom + students + subjects + grades
  const fetchAll = useCallback(
    async (period: Period) => {
      if (!classroomId) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setLoading(true);

      // Fetch classroom (ownership check — RLS returns 0 rows if not owner)
      const { data: classroomData, error: classroomErr } = await client.database
        .from('classroom')
        .select('id, name, grade, section, year')
        .eq('id', classroomId)
        .single();

      if (classroomErr || !classroomData) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setClassroom(classroomData as unknown as ClassroomData);

      // Parallel fetch: students, subjects, grades
      const [studentsRes, subjectsRes, gradesRes] = await Promise.all([
        client.database
          .from('student')
          .select('id, full_name')
          .eq('classroom_id', classroomId)
          .order('full_name'),
        client.database
          .from('subject')
          .select('id, name')
          .eq('classroom_id', classroomId)
          .order('name'),
        getGradesForClassroom(classroomId, period),
      ]);

      if (studentsRes.data) {
        setStudents(studentsRes.data as unknown as Student[]);
      }
      if (subjectsRes.data) {
        setSubjects(subjectsRes.data as unknown as Subject[]);
      }
      if (gradesRes.data) {
        setGrades(buildGradeMap(gradesRes.data));
      } else if (gradesRes.error) {
        toast.error(gradesRes.error);
      }

      setPending(new Map());
      setLoading(false);
    },
    [classroomId],
  );

  useEffect(() => {
    fetchAll(activePeriod);
  }, [fetchAll, activePeriod]);

  // Flush all buffered commits
  const flushCommits = useCallback(async () => {
    const buffer = commitBuffer.current;
    if (buffer.size === 0) return;

    const entries = Array.from(buffer.entries());
    buffer.clear();

    for (const [key, { studentId, subjectId, value }] of entries) {
      if (!validateGradeValue(value)) {
        toast.error('La nota debe ser un número entre 0 y 20.');
        setPending((prev) => {
          const next = new Map(prev);
          next.delete(key);
          return next;
        });
        continue;
      }

      const { data, error } = await upsertGrade({
        studentId,
        subjectId,
        period: activePeriod,
        value,
      });

      if (error || !data) {
        toast.error(error ?? 'No se pudo guardar la nota.');
        setPending((prev) => {
          const next = new Map(prev);
          next.delete(key);
          return next;
        });
      } else {
        // Commit to grades map, remove from pending
        setGrades((prev) => {
          const next = new Map(prev);
          next.set(key, value);
          return next;
        });
        setPending((prev) => {
          const next = new Map(prev);
          next.delete(key);
          return next;
        });
        toast.success('Nota guardada.');
      }
    }
  }, [activePeriod]);

  const handleCellCommit = useCallback(
    (studentId: string, subjectId: string, value: number) => {
      const key = `${studentId}|${subjectId}`;

      // Show optimistic value immediately
      setPending((prev) => {
        const next = new Map(prev);
        next.set(key, value);
        return next;
      });

      // Buffer the commit
      commitBuffer.current.set(key, { studentId, subjectId, value });

      // Debounce: reset 600ms timer
      if (commitTimer.current) clearTimeout(commitTimer.current);
      commitTimer.current = setTimeout(() => {
        flushCommits();
      }, 600);
    },
    [flushCommits],
  );

  const handlePeriodChange = useCallback(
    (p: Period) => {
      // Cancel any pending commits
      if (commitTimer.current) clearTimeout(commitTimer.current);
      commitBuffer.current.clear();
      setPending(new Map());
      setActivePeriod(p);
    },
    [],
  );

  // Not found / missing classroomId
  if (notFound || !classroomId) {
    return (
      <div className="container mx-auto px-4 py-10 text-center">
        <GraduationCapIcon className="mx-auto size-16 text-muted-foreground/40" />
        <h1 className="mt-6 text-2xl font-bold">Salón no encontrado</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Este salón no existe o no tenés acceso.
        </p>
        <Link href="/dashboard">
          <Button size="lg" className="mt-6 h-12 px-6 text-base">
            Volver al Panel
          </Button>
        </Link>
      </div>
    );
  }

  // Empty state: no students
  if (!loading && students.length === 0) {
    return (
      <div className="container mx-auto px-4 py-10">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <button
                className="flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-accent"
                aria-label="Volver"
              >
                <ArrowLeftIcon className="size-5" />
              </button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {classroom?.name ?? 'Notas'}
              </h1>
              {classroom && (
                <p className="mt-1 text-lg text-muted-foreground">
                  {classroom.grade}
                  {classroom.section ? ` — Sección ${classroom.section}` : ''} —{' '}
                  {classroom.year}
                </p>
              )}
            </div>
          </div>

          <Card className="mt-8">
            <CardContent className="py-12 text-center">
              <p className="text-lg text-muted-foreground">
                Todavía no hay alumnos en este salón. Importá alumnos primero.
              </p>
              <Link
                href={`/dashboard/salon/${classroomId}`}
              >
                <Button
                  variant="outline"
                  size="lg"
                  className="mt-4 h-14 gap-2 px-6 text-lg font-semibold"
                >
                  Ir al salón
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Back + Title */}
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <button
              className="flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-accent"
              aria-label="Volver al panel"
            >
              <ArrowLeftIcon className="size-5" />
            </button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Notas — {classroom?.name ?? ''}
            </h1>
            {classroom && (
              <p className="mt-1 text-lg text-muted-foreground">
                {classroom.grade}
                {classroom.section ? ` — Sección ${classroom.section}` : ''} —{' '}
                {classroom.year}
              </p>
            )}
          </div>
        </div>

        {/* Matrix */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-xl">
              Bimestre {activePeriod}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <NotasMatrix
              students={students}
              subjects={subjects}
              grades={grades}
              pending={pending}
              activePeriod={activePeriod}
              onPeriodChange={handlePeriodChange}
              onCellCommit={handleCellCommit}
              isLoading={loading}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
