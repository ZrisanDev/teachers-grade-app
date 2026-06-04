'use client';

import { CheckCircle2, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { AlumnoValidationResult } from '@/lib/salon/types';

interface ValidationTableProps {
  results: AlumnoValidationResult[];
}

export function ValidationTable({ results }: ValidationTableProps) {
  if (results.length === 0) return null;

  const validos = results.filter((r) => r.valido).length;
  const conError = results.length - validos;

  return (
    <div className="space-y-4">
      {/* Summary counter */}
      <div className="flex items-center gap-3 text-base">
        <span className="font-semibold text-foreground">
          {validos} alumno{validos !== 1 ? 's' : ''} válido{validos !== 1 ? 's' : ''}
        </span>
        {conError > 0 && (
          <span className="text-muted-foreground">
            de {results.length} total — {conError} con error{conError !== 1 ? 'es' : ''}
          </span>
        )}
      </div>

      {/* Results table */}
      <div className="max-h-[400px] overflow-y-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14 text-base">#</TableHead>
              <TableHead className="text-base">Nombre</TableHead>
              <TableHead className="text-base">Teléfono</TableHead>
              <TableHead className="text-base">Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((row) => (
              <TableRow key={row.fila}>
                <TableCell className="text-base text-muted-foreground">
                  {row.fila}
                </TableCell>
                <TableCell className="text-base font-medium">
                  {row.nombre || '—'}
                </TableCell>
                <TableCell className="text-base text-muted-foreground">
                  {row.telefono || '—'}
                </TableCell>
                <TableCell>
                  {row.valido ? (
                    <Badge className="gap-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                      <CheckCircle2 className="size-3.5" />
                      Válido
                    </Badge>
                  ) : (
                    <div className="flex flex-col gap-1">
                      <Badge variant="destructive" className="w-fit gap-1">
                        <XCircle className="size-3.5" />
                        Error
                      </Badge>
                      <span className="text-sm text-destructive">
                        Fila {row.fila}: {row.error}
                      </span>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
