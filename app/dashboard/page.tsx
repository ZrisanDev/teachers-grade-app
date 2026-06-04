'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/auth/auth-provider';
import {
  getClassroomsByTeacher,
  type ClassroomWithCounts,
} from '@/lib/salon/get-classrooms';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  UsersIcon,
  BookOpenIcon,
  PlusIcon,
  GraduationCapIcon,
  Loader2Icon,
} from 'lucide-react';

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const [classrooms, setClassrooms] = useState<ClassroomWithCounts[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile?.id) return;

    getClassroomsByTeacher(profile.id).then((result) => {
      if (result.error) {
        setError(result.error);
      } else {
        setClassrooms(result.data ?? []);
      }
      setLoading(false);
    });
  }, [profile?.id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2Icon className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-lg text-destructive">{error}</p>
        </div>
      </div>
    );
  }

  const firstName = profile?.full_name?.split(' ')[0] ?? '';

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Hola, {firstName || 'docente'}
            </h1>
            <p className="mt-1 text-lg text-muted-foreground">
              {classrooms.length === 0
                ? 'Empezá creando tu primer salón'
                : `${classrooms.length} ${classrooms.length === 1 ? 'salón' : 'salones'} activos`}
            </p>
          </div>
          <Link href="/dashboard/salon/nuevo">
            <Button size="lg" className="h-12 gap-2 px-5 text-base font-semibold">
              <PlusIcon className="size-5" />
              Nuevo Salón
            </Button>
          </Link>
        </div>

        {/* Empty state */}
        {classrooms.length === 0 && (
          <div className="mt-16 text-center">
            <GraduationCapIcon className="mx-auto size-16 text-muted-foreground/40" />
            <p className="mt-6 text-lg text-muted-foreground">
              Acá van a aparecer tus salones con alumnos y calificaciones.
            </p>
          </div>
        )}

        {/* Classroom cards */}
        {classrooms.length > 0 && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {classrooms.map((classroom) => (
              <ClassroomCard key={classroom.id} classroom={classroom} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ClassroomCard({ classroom }: { classroom: ClassroomWithCounts }) {
  return (
    <Link href={`/dashboard/salon/${classroom.id}`}>
      <Card className="transition-colors hover:border-primary/40 hover:bg-muted/50">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <CardTitle className="text-xl font-bold">{classroom.name}</CardTitle>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              {classroom.year}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6 text-base text-muted-foreground">
            <span className="flex items-center gap-2">
              <UsersIcon className="size-5" />
              {classroom.student_count} {classroom.student_count === 1 ? 'alumno' : 'alumnos'}
            </span>
            <span className="flex items-center gap-2">
              <BookOpenIcon className="size-5" />
              {classroom.subject_count} {classroom.subject_count === 1 ? 'curso' : 'cursos'}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
