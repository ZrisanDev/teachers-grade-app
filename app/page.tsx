'use client';

import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Home() {
  const { user, isVerified, isLoading } = useAuth();

  if (isLoading) return null;

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Grades
        </h1>
        <p className="max-w-md text-lg text-muted-foreground">
          Gestión de calificaciones para docentes.
          Llevá un registro simple y claro de tus alumnos.
        </p>

        {user && isVerified ? (
          <Button asChild size="lg">
            <Link href="/dashboard">Ir al Panel</Link>
          </Button>
        ) : (
          <div className="flex gap-4">
            <Button asChild size="lg">
              <Link href="/register">Crear cuenta</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/login">Iniciar sesión</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
