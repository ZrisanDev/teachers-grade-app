'use client';

import { Switch } from '@/components/ui/switch';
import { Loader2Icon } from 'lucide-react';
import type { AttendanceStatus } from '@/lib/asistencia/types';

interface AsistenciaListProps {
  students: Array<{ id: string; full_name: string }>;
  /** Map from student ID → status. Missing key = Presente default. */
  attendance: Map<string, AttendanceStatus>;
  onToggle: (studentId: string, newStatus: 'Presente' | 'Ausente') => void;
  isLoading: boolean;
  date: string; // ISO YYYY-MM-DD
  onDateChange: (d: string) => void;
}

export function AsistenciaList({
  students,
  attendance,
  onToggle,
  isLoading,
  date,
  onDateChange,
}: AsistenciaListProps) {
  if (isLoading) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center">
        <Loader2Icon className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-lg text-muted-foreground">
          No hay alumnos en este salón.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Date picker */}
      <div>
        <label htmlFor="attendance-date" className="sr-only">
          Fecha de asistencia
        </label>
        <input
          id="attendance-date"
          type="date"
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
          className="h-12 w-full max-w-[220px] rounded-lg border bg-background px-3 text-base outline-none focus:ring-2 focus:ring-ring"
          aria-label="Seleccionar fecha de asistencia"
        />
      </div>

      {/* Student list */}
      <div className="space-y-2">
        {students.map((student) => {
          const status = attendance.get(student.id);
          const isPresente = status === 'Presente' || status === null || status === undefined;

          return (
            <div
              key={student.id}
              className="flex items-center justify-between rounded-lg border px-4 py-3"
            >
              <span className="text-base font-medium">{student.full_name}</span>
              <div className="flex items-center gap-3">
                <span
                  className={`text-sm font-semibold ${
                    isPresente ? 'text-green-600' : 'text-red-500'
                  }`}
                  aria-hidden="true"
                >
                  {isPresente ? 'Presente' : 'Ausente'}
                </span>
                <Switch
                  checked={isPresente}
                  onCheckedChange={(checked) =>
                    onToggle(student.id, checked ? 'Presente' : 'Ausente')
                  }
                  aria-label={`Asistencia para ${student.full_name} el ${date}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
