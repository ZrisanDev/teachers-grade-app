'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { StudentEntry } from '@/components/salon/student-entry';

function AlumnosContent() {
  const searchParams = useSearchParams();
  const classroomId = searchParams.get('id');

  if (!classroomId) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-3xl">
          <p className="text-lg text-destructive">
            No se encontró el salón. Volvé a crear uno nuevo.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground">
          Agregar Alumnos
        </h1>
        <p className="mb-8 text-base text-muted-foreground">
          Podés escribir los alumnos o subir un archivo Excel. También podés
          omitir este paso y agregar alumnos después.
        </p>
        <StudentEntry classroomId={classroomId} />
      </div>
    </div>
  );
}

export default function AlumnosPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <AlumnosContent />
    </Suspense>
  );
}
