'use client';

import { Suspense } from 'react';
import { AsistenciaPage } from '@/components/asistencia/asistencia-page';

export default function AsistenciaRoute() {
  return (
    <Suspense>
      <AsistenciaPage />
    </Suspense>
  );
}
