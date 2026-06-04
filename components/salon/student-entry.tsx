'use client';

import { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  FileText,
  FileSpreadsheet,
  Download,
  Upload,
  Loader2,
  Users,
  SkipForward,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ValidationTable } from './validation-table';
import {
  parseTextarea,
  parseExcel,
  validateStudents,
  generateTemplate,
} from '@/lib/salon/parse-students';
import { createStudents } from '@/lib/salon/create-classroom';
import type { AlumnoValidationResult } from '@/lib/salon/types';

type InputTab = 'textarea' | 'excel';

interface StudentEntryProps {
  classroomId: string;
}

export function StudentEntry({ classroomId }: StudentEntryProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<InputTab>('textarea');
  const [textInput, setTextInput] = useState('');
  const [results, setResults] = useState<AlumnoValidationResult[]>([]);
  const [excelError, setExcelError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [validated, setValidated] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validCount = results.filter((r) => r.valido).length;

  // ── Textarea validation ────────────────────────────────────────────
  const handleValidateText = useCallback(() => {
    if (!textInput.trim()) {
      toast.error('Escribí al menos un alumno.');
      return;
    }
    const rows = parseTextarea(textInput);
    const validationResult = validateStudents(rows);
    setResults(validationResult);
    setValidated(true);
    setExcelError(null);
  }, [textInput]);

  // ── Excel upload & validation ──────────────────────────────────────
  const handleFileUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setExcelError(null);
      setValidated(false);

      const { rows, error } = await parseExcel(file);
      if (error) {
        setExcelError(error);
        setResults([]);
        return;
      }
      if (rows && rows.length > 0) {
        const validationResult = validateStudents(rows);
        setResults(validationResult);
        setValidated(true);
      } else {
        setResults([]);
        toast.info('El archivo está vacío.');
      }

      // Reset file input so the same file can be re-uploaded
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    [],
  );

  // ── Download Excel template ────────────────────────────────────────
  const handleDownloadTemplate = useCallback(() => {
    const buffer = generateTemplate();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plantilla_alumnos.xlsx';
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  // ── Save valid students ────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    if (validCount === 0) return;
    setSaving(true);
    try {
      const result = await createStudents(classroomId, results);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(
        `${result.data?.count ?? validCount} alumno${(result.data?.count ?? validCount) !== 1 ? 's' : ''} guardado${(result.data?.count ?? validCount) !== 1 ? 's' : ''} correctamente`,
      );
      router.push(`/dashboard/salon/nuevo/lista?id=${classroomId}`);
    } catch {
      toast.error('No se pudieron guardar los alumnos. Intentá de nuevo.');
    } finally {
      setSaving(false);
    }
  }, [classroomId, results, validCount, router]);

  // ── Skip (no students) ─────────────────────────────────────────────
  const handleSkip = useCallback(() => {
    router.push(`/dashboard/salon/nuevo/lista?id=${classroomId}`);
  }, [classroomId, router]);

  return (
    <div className="space-y-8">
      {/* ── Tab Selector ────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => {
            setActiveTab('textarea');
            setValidated(false);
            setResults([]);
          }}
          className={`flex min-h-[72px] flex-col items-center justify-center gap-2 rounded-xl border-2 px-4 py-4 text-lg font-semibold transition-colors ${
            activeTab === 'textarea'
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-border bg-background text-foreground hover:border-primary/40 hover:bg-muted'
          }`}
        >
          <FileText className="size-7" />
          Escribir alumnos
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('excel');
            setValidated(false);
            setResults([]);
          }}
          className={`flex min-h-[72px] flex-col items-center justify-center gap-2 rounded-xl border-2 px-4 py-4 text-lg font-semibold transition-colors ${
            activeTab === 'excel'
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-border bg-background text-foreground hover:border-primary/40 hover:bg-muted'
          }`}
        >
          <FileSpreadsheet className="size-7" />
          Subir Excel
        </button>
      </div>

      {/* ── Textarea Tab ───────────────────────────────────── */}
      {activeTab === 'textarea' && (
        <div className="space-y-4">
          {/* Example */}
          <div className="rounded-lg bg-muted/50 p-4">
            <p className="text-base font-medium text-foreground">
              Escribí un alumno por línea:
            </p>
            <p className="mt-1 text-base text-muted-foreground">
              María García - 999888777
            </p>
            <p className="text-base text-muted-foreground">
              Juan Pérez - 987654321
            </p>
            <p className="text-base text-muted-foreground">Carlos García</p>
            <p className="mt-2 text-sm text-muted-foreground">
              (El teléfono es opcional. Si lo ponés, debe tener 9 dígitos.)
            </p>
          </div>

          <Textarea
            value={textInput}
            onChange={(e) => {
              setTextInput(e.target.value);
              setValidated(false);
            }}
            placeholder={'María García - 999888777\nJuan Pérez - 987654321\nCarlos García'}
            className="min-h-[200px] text-lg leading-relaxed"
          />

          <Button
            type="button"
            onClick={handleValidateText}
            className="h-14 min-h-14 px-8 text-lg font-semibold"
            disabled={!textInput.trim()}
          >
            Validar
          </Button>
        </div>
      )}

      {/* ── Excel Tab ──────────────────────────────────────── */}
      {activeTab === 'excel' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleDownloadTemplate}
              className="h-14 min-h-14 gap-2 px-6 text-lg"
            >
              <Download className="size-5" />
              Descargar plantilla
            </Button>

            <label className="flex h-14 min-h-14 cursor-pointer items-center gap-2 rounded-md border-2 border-dashed border-border px-6 text-lg font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted">
              <Upload className="size-5" />
              Subir Excel
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          </div>

          {excelError && (
            <div className="rounded-lg border-2 border-destructive/30 bg-destructive/10 p-4 text-base text-destructive">
              {excelError}
            </div>
          )}
        </div>
      )}

      {/* ── Validation Results ──────────────────────────────── */}
      {validated && results.length > 0 && (
        <ValidationTable results={results} />
      )}

      {/* ── Actions ─────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 pt-4">
        {validated && (
          <Button
            type="button"
            onClick={handleSave}
            className="h-14 min-h-14 gap-2 px-8 text-lg font-semibold"
            disabled={saving || validCount === 0}
          >
            {saving ? (
              <>
                <Loader2 className="size-5 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Users className="size-5" />
                Guardar alumnos ({validCount})
              </>
            )}
          </Button>
        )}

        <button
          type="button"
          onClick={handleSkip}
          className="mx-auto flex items-center gap-2 py-2 text-base text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
        >
          <SkipForward className="size-4" />
          Omitir — crear salón sin alumnos
        </button>
      </div>
    </div>
  );
}
