'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { client } from '@/lib/insforge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ArrowLeftIcon,
  UsersIcon,
  BookOpenIcon,
  TrashIcon,
  Loader2Icon,
  GraduationCapIcon,
  CalendarCheckIcon,
  PlusIcon,
} from 'lucide-react';
import { toast } from 'sonner';

interface Student {
  id: string;
  full_name: string;
  phone: string | null;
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

export default function SalonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const classroomId = params.id as string;

  const [classroom, setClassroom] = useState<ClassroomData | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const [classroomRes, studentsRes, subjectsRes] = await Promise.all([
      client.database
        .from('classroom')
        .select('id, name, grade, section, year')
        .eq('id', classroomId)
        .single(),
      client.database
        .from('student')
        .select('id, full_name, phone')
        .eq('classroom_id', classroomId)
        .order('full_name'),
      client.database
        .from('subject')
        .select('id, name')
        .eq('classroom_id', classroomId)
        .order('name'),
    ]);

    if (classroomRes.data) {
      setClassroom(classroomRes.data as unknown as ClassroomData);
    }
    if (studentsRes.data) {
      setStudents(studentsRes.data as unknown as Student[]);
    }
    if (subjectsRes.data) {
      setSubjects(subjectsRes.data as unknown as Subject[]);
    }

    setLoading(false);
  }, [classroomId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDeleteStudent = async (studentId: string, studentName: string) => {
    setDeleting(studentId);
    const { error } = await client.database
      .from('student')
      .delete()
      .eq('id', studentId);

    if (error) {
      toast.error('No se pudo eliminar al alumno.');
    } else {
      toast.success(`${studentName} fue eliminado.`);
      setStudents((prev) => prev.filter((s) => s.id !== studentId));
    }
    setDeleting(null);
  };

  const importUrl = `/dashboard/salon/nuevo/alumnos?id=${classroomId}`;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2Icon className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!classroom) {
    return (
      <div className="container mx-auto px-4 py-10 text-center">
        <GraduationCapIcon className="mx-auto size-16 text-muted-foreground/40" />
        <h1 className="mt-6 text-2xl font-bold">Salón no encontrado</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Este salón no existe o fue eliminado.
        </p>
        <Link href="/dashboard">
          <Button size="lg" className="mt-6 h-12 px-6 text-base">
            Volver al Panel
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mx-auto max-w-4xl">
        {/* Back + Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-accent"
            aria-label="Volver"
          >
            <ArrowLeftIcon className="size-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{classroom.name}</h1>
            <p className="mt-1 text-lg text-muted-foreground">
              {classroom.grade}
              {classroom.section ? ` — Sección ${classroom.section}` : ''} — {classroom.year}
            </p>
          </div>
        </div>

        {/* Subjects */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <BookOpenIcon className="size-5" />
              Cursos ({subjects.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {subjects.length === 0 ? (
              <p className="text-base text-muted-foreground">No hay cursos cargados.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {subjects.map((subject) => (
                  <span
                    key={subject.id}
                    className="rounded-full bg-primary/10 px-4 py-2 text-base font-medium text-primary"
                  >
                    {subject.name}
                  </span>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Students */}
        <Card className="mt-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-xl">
              <UsersIcon className="size-5" />
              Alumnos ({students.length})
            </CardTitle>
            <div className="flex gap-2">
              <Link href={`/dashboard/notas?classroomId=${classroomId}`}>
                <Button
                  variant="outline"
                  className="h-10 gap-2 px-4 text-base font-semibold"
                >
                  <GraduationCapIcon className="size-4" />
                  Ir a Notas
                </Button>
              </Link>
              <Link href={`/dashboard/asistencia?classroomId=${classroomId}`}>
                <Button
                  variant="outline"
                  className="h-10 gap-2 px-4 text-base font-semibold"
                >
                  <CalendarCheckIcon className="size-4" />
                  Ir a Asistencia
                </Button>
              </Link>
              <Link href={importUrl}>
                <Button className="h-10 gap-2 px-4 text-base font-semibold">
                  <PlusIcon className="size-4" />
                  Agregar alumnos
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {students.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-lg text-muted-foreground">
                  No hay alumnos todavía.
                </p>
                <Link href={importUrl}>
                  <Button
                    variant="outline"
                    size="lg"
                    className="mt-4 h-14 gap-2 px-6 text-lg font-semibold"
                  >
                    <UsersIcon className="size-5" />
                    Importar alumnos
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12 text-base">#</TableHead>
                      <TableHead className="text-base">Nombre</TableHead>
                      <TableHead className="text-base">Teléfono</TableHead>
                      <TableHead className="w-16" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student, index) => (
                      <TableRow key={student.id}>
                        <TableCell className="text-base text-muted-foreground">
                          {index + 1}
                        </TableCell>
                        <TableCell className="text-base font-medium">
                          {student.full_name}
                        </TableCell>
                        <TableCell className="text-base text-muted-foreground">
                          {student.phone || '—'}
                        </TableCell>
                        <TableCell>
                          <button
                            onClick={() =>
                              handleDeleteStudent(student.id, student.full_name)
                            }
                            disabled={deleting === student.id}
                            className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                            aria-label={`Eliminar ${student.full_name}`}
                          >
                            {deleting === student.id ? (
                              <Loader2Icon className="size-4 animate-spin" />
                            ) : (
                              <TrashIcon className="size-4" />
                            )}
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
