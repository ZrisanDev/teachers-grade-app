'use client';

import { Suspense } from 'react';
import { NotasPage } from '@/components/notas/notas-page';

export default function NotasRoute() {
  return (
    <Suspense>
      <NotasPage />
    </Suspense>
  );
}
