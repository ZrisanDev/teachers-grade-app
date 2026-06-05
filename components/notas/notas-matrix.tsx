'use client';

import { useRef, useCallback } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2Icon } from 'lucide-react';
import type { Period } from '@/lib/notas/types';
import { PERIODS } from '@/lib/notas/types';

interface NotasMatrixProps {
  students: Array<{ id: string; full_name: string }>;
  subjects: Array<{ id: string; name: string }>;
  /** key format: `${studentId}|${subjectId}` → grade value */
  grades: Map<string, number>;
  /** Per-cell pending values while upsert is in flight */
  pending: Map<string, number>;
  activePeriod: Period;
  onPeriodChange: (p: Period) => void;
  onCellCommit: (studentId: string, subjectId: string, value: number) => void;
  isLoading: boolean;
}

export function NotasMatrix({
  students,
  subjects,
  grades,
  pending,
  activePeriod,
  onPeriodChange,
  onCellCommit,
  isLoading,
}: NotasMatrixProps) {
  // Per-cell debounce timers: key `${studentId}|${subjectId}` → timeout
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

  const handleChange = useCallback(
    (
      studentId: string,
      subjectId: string,
      raw: string,
    ) => {
      const key = `${studentId}|${subjectId}`;

      // Clear existing timer for this cell
      const existing = timers.current.get(key);
      if (existing) clearTimeout(existing);

      const parsed = parseFloat(raw);

      // Schedule commit after 600ms
      const timer = setTimeout(() => {
        onCellCommit(studentId, subjectId, parsed);
        timers.current.delete(key);
      }, 600);

      timers.current.set(key, timer);
    },
    [onCellCommit],
  );

  if (isLoading) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center">
        <Loader2Icon className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (students.length === 0 || subjects.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-lg text-muted-foreground">
          {students.length === 0
            ? 'No hay alumnos en este salón.'
            : 'No hay cursos asignados a este salón.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Period selector */}
      <div className="flex gap-2">
        {PERIODS.map((p) => (
          <Button
            key={p}
            variant={activePeriod === p ? 'default' : 'outline'}
            size="lg"
            className="h-12 min-w-16 px-4 text-base font-semibold"
            onClick={() => onPeriodChange(p)}
            aria-label={`Seleccionar bimestre ${p}`}
            aria-pressed={activePeriod === p}
          >
            {p}
          </Button>
        ))}
      </div>

      {/* Grade matrix */}
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="sticky left-0 z-10 min-w-[180px] bg-background text-base font-semibold">
                Alumno
              </TableHead>
              {subjects.map((subject) => (
                <TableHead
                  key={subject.id}
                  className="min-w-[100px] text-center text-base font-semibold"
                >
                  {subject.name}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id}>
                <TableCell className="sticky left-0 z-10 bg-background font-medium text-base">
                  {student.full_name}
                </TableCell>
                {subjects.map((subject) => {
                  const key = `${student.id}|${subject.id}`;
                  const isPending = pending.has(key);
                  const cellValue = pending.get(key) ?? grades.get(key) ?? '';

                  return (
                    <TableCell key={subject.id} className="p-1 text-center">
                      <Input
                        type="number"
                        step="0.5"
                        min="0"
                        max="20"
                        value={cellValue === '' ? '' : cellValue}
                        onChange={(e) =>
                          handleChange(student.id, subject.id, e.target.value)
                        }
                        disabled={isPending}
                        className={`h-10 w-20 text-center text-base ${isPending ? 'opacity-60' : ''}`}
                        aria-label={`Nota para ${student.full_name} en ${subject.name} bimestre ${activePeriod}`}
                      />
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
