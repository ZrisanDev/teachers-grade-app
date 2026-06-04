'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CompletionSummary } from '@/components/salon/completion-summary';

function ListaContent() {
  const searchParams = useSearchParams();
  const classroomId = searchParams.get('id');

  if (!classroomId) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-lg text-destructive">
          No se encontró el salón. Volvé a crear uno nuevo.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <CompletionSummary classroomId={classroomId} />
    </div>
  );
}

export default function ListaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <ListaContent />
    </Suspense>
  );
}
