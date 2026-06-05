'use client';

import { useEffect, useState, useCallback } from 'react';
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
import { AsistenciaList } from './asistencia-list';
import { getAttendanceForDate } from '@/lib/asistencia/get-attendance';
import { upsertAttendance } from '@/lib/asistencia/upsert-attendance';
import type { AttendanceStatus } from '@/lib/asistencia/types';

interface Student {
  id: string;
  full_name: string;
}

interface ClassroomData {
  id: string;
  name: string;
  grade: string;
  section: string | null;
  year: number;
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function AsistenciaPage() {
  const searchParams = useSearchParams();
  const classroomId = searchParams.get('classroomId');

  const [classroom, setClassroom] = useState<ClassroomData | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Map<string, AttendanceStatus>>(
    new Map(),
  );
  const [date, setDate] = useState(todayISO);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Fetch classroom + students + attendance for date
  const fetchAll = useCallback(
    async (targetDate: string) => {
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

      // Parallel fetch: students, attendance
      const [studentsRes, attendanceRes] = await Promise.all([
        client.database
          .from('student')
          .select('id, full_name')
          .eq('classroom_id', classroomId)
          .order('full_name'),
        getAttendanceForDate(classroomId, targetDate),
      ]);

      if (studentsRes.data) {
        setStudents(studentsRes.data as unknown as Student[]);
      }

      if (attendanceRes.data) {
        // Build map from rows; missing students default to Presente (handled by component)
        const map = new Map<string, AttendanceStatus>();
        for (const row of attendanceRes.data) {
          map.set(row.student_id, row.status);
        }
        setAttendance(map);
      } else if (attendanceRes.error) {
        toast.error(attendanceRes.error);
      }

      setLoading(false);
    },
    [classroomId],
  );

  useEffect(() => {
    fetchAll(date);
  }, [fetchAll, date]);

  const handleToggle = useCallback(
    async (studentId: string, newStatus: 'Presente' | 'Ausente') => {
      if (!classroomId) return;

      // Optimistic update
      const prevStatus = attendance.get(studentId) ?? null;
      setAttendance((prev) => {
        const next = new Map(prev);
        next.set(studentId, newStatus);
        return next;
      });

      const { error } = await upsertAttendance({
        studentId,
        classroomId,
        date,
        status: newStatus,
      });

      if (error) {
        // Revert on error
        setAttendance((prev) => {
          const next = new Map(prev);
          if (prevStatus === null || prevStatus === undefined) {
            next.delete(studentId);
          } else {
            next.set(studentId, prevStatus);
          }
          return next;
        });
        toast.error(error);
      }
    },
    [attendance, classroomId, date],
  );

  const handleDateChange = useCallback((newDate: string) => {
    setDate(newDate);
  }, []);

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
                Asistencia — {classroom?.name ?? ''}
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
              <Link href={`/dashboard/salon/${classroomId}`}>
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
      <div className="mx-auto max-w-4xl">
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
              Asistencia — {classroom?.name ?? ''}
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

        {/* Attendance list */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-xl">
              Asistencia del {date}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AsistenciaList
              students={students}
              attendance={attendance}
              onToggle={handleToggle}
              isLoading={loading}
              date={date}
              onDateChange={handleDateChange}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
