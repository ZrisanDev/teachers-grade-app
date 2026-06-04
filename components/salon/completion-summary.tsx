'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  BookOpen,
  Users,
  ClipboardList,
  CalendarCheck,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { client } from '@/lib/insforge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface CompletionSummaryProps {
  classroomId: string;
}

interface ClassroomSummary {
  name: string;
  grade: string;
  section: string;
  year: number;
  subjectCount: number;
  studentCount: number;
}

export function CompletionSummary({ classroomId }: CompletionSummaryProps) {
  const router = useRouter();
  const [data, setData] = useState<ClassroomSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSummary() {
      try {
        // Fetch classroom
        const { data: classroom, error: classroomErr } = await client.database
          .from('classroom')
          .select('id, name, grade, section, year')
          .eq('id', classroomId)
          .single();

        if (classroomErr || !classroom) {
          setError('No se pudo cargar la información del salón.');
          return;
        }

        // Count subjects
        const { data: subjects } = await client.database
          .from('subject')
          .select('id')
          .eq('classroom_id', classroomId);

        // Count students
        const { data: students } = await client.database
          .from('student')
          .select('id')
          .eq('classroom_id', classroomId);

        setData({
          name: classroom.name as string,
          grade: classroom.grade as string,
          section: classroom.section as string,
          year: classroom.year as number,
          subjectCount: subjects?.length ?? 0,
          studentCount: students?.length ?? 0,
        });
      } catch {
        setError('Error al cargar los datos del salón.');
      } finally {
        setLoading(false);
      }
    }

    fetchSummary();
  }, [classroomId]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="py-12 text-center">
        <p className="text-lg text-destructive">
          {error ?? 'Error desconocido.'}
        </p>
        <Button
          onClick={() => router.push('/dashboard/salon/nuevo')}
          className="mt-6 h-14 min-h-14 px-8 text-lg"
        >
          Crear otro salón
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-8 text-center">
      {/* ── Success icon ────────────────────────────────────── */}
      <div className="flex justify-center">
        <div className="flex size-24 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
          <CheckCircle2 className="size-14 text-emerald-600 dark:text-emerald-400" />
        </div>
      </div>

      {/* ── Title ───────────────────────────────────────────── */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">
          ¡Salón creado con éxito!
        </h2>
        <p className="mt-2 text-lg text-muted-foreground">
          {data.name} — {data.year}
        </p>
      </div>

      {/* ── Stats card ──────────────────────────────────────── */}
      <Card className="text-left">
        <CardHeader>
          <CardTitle className="text-lg">Resumen del salón</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <StatItem
              icon={<ClipboardList className="size-5 text-primary" />}
              label="Grado"
              value={data.grade}
            />
            <StatItem
              icon={<CalendarCheck className="size-5 text-primary" />}
              label="Sección"
              value={data.section}
            />
            <StatItem
              icon={<BookOpen className="size-5 text-primary" />}
              label="Cursos"
              value={`${data.subjectCount} curso${data.subjectCount !== 1 ? 's' : ''}`}
            />
            <StatItem
              icon={<Users className="size-5 text-primary" />}
              label="Alumnos"
              value={
                data.studentCount > 0
                  ? `${data.studentCount} alumno${data.studentCount !== 1 ? 's' : ''}`
                  : 'Sin alumnos'
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* ── Action buttons ──────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        <Button
          onClick={() =>
            router.push(`/dashboard/notas?classroomId=${classroomId}`)
          }
          className="h-14 min-h-14 gap-2 px-8 text-lg font-semibold"
        >
          Ir a Notas
          <ArrowRight className="size-5" />
        </Button>
        <Button
          onClick={() =>
            router.push(`/dashboard/asistencia?classroomId=${classroomId}`)
          }
          variant="outline"
          className="h-14 min-h-14 gap-2 px-8 text-lg font-semibold"
        >
          Ir a Asistencia
          <ArrowRight className="size-5" />
        </Button>
        <Button
          onClick={() => router.push('/dashboard/salon/nuevo')}
          variant="ghost"
          className="h-14 min-h-14 gap-2 px-8 text-lg"
        >
          <Plus className="size-5" />
          Crear otro salón
        </Button>
      </div>
    </div>
  );
}

function StatItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5">{icon}</div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-base font-semibold text-foreground">{value}</p>
      </div>
    </div>
  );
}
