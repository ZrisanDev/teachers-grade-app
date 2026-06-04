'use client';

import { SalonForm } from '@/components/salon/salon-form';

export default function NuevoSalonPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground">
          Crear Nuevo Salón
        </h1>
        <p className="mb-8 text-base text-muted-foreground">
          Completá los datos de tu nuevo salón. Después vas a poder agregar
          alumnos.
        </p>
        <SalonForm />
      </div>
    </div>
  );
}
