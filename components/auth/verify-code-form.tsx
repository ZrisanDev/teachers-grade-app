'use client';

import { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'sonner';
import {
  verifyEmail,
  resendVerificationEmail,
  createTeacher,
} from '@/lib/auth';
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const PENDING_REGISTRATION_KEY = 'pending_registration';

type PendingRegistration = {
  email: string;
  full_name: string;
  phone: string | null;
};

const verifySchema = Yup.object({
  email: Yup.string()
    .email('El email no es válido')
    .required('El email es obligatorio'),
  otp: Yup.string()
    .required('El código es obligatorio')
    .matches(/^\d{6}$/, 'El código debe tener 6 dígitos'),
});

export function VerifyCodeForm() {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  // Pre-fill email from localStorage
  const getInitialEmail = (): string => {
    if (typeof window === 'undefined') return '';
    try {
      const stored = localStorage.getItem(PENDING_REGISTRATION_KEY);
      if (stored) {
        const data: PendingRegistration = JSON.parse(stored);
        return data.email || '';
      }
    } catch {
      // Ignore parse errors
    }
    return '';
  };

  const formik = useFormik({
    initialValues: {
      email: '',
      otp: '',
    },
    validationSchema: verifySchema,
    onSubmit: async (values) => {
      setSubmitError(null);

      const { data, error } = await verifyEmail({
        email: values.email,
        otp: values.otp,
      });

      if (error || !data) {
        setSubmitError('Código inválido. Pedí otro.');
        return;
      }

      // Create teacher row after verification
      try {
        const stored = localStorage.getItem(PENDING_REGISTRATION_KEY);
        if (stored) {
          const pending: PendingRegistration = JSON.parse(stored);
          const result = await createTeacher({
            authUserId: data.user.id,
            fullName: pending.full_name,
            email: pending.email,
            phone: pending.phone,
          });
          if (result.error) {
            console.error('Error creating teacher row:', result.error);
            toast.error('La cuenta se verificó, pero hubo un error al crear el perfil.');
          }
        }
      } catch (err) {
        console.error('Error creating teacher row:', err);
        toast.error('La cuenta se verificó, pero hubo un error al crear el perfil.');
      }

      // Clean up pending registration data
      localStorage.removeItem(PENDING_REGISTRATION_KEY);

      toast.success('¡Email verificado! Redirigiendo...');
      window.location.href = '/dashboard';
    },
  });

  // Pre-fill email on mount
  useEffect(() => {
    const email = getInitialEmail();
    if (email) {
      formik.setFieldValue('email', email);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleResend = async () => {
    const email = formik.values.email;
    if (!email) return;

    setResending(true);
    const { success } = await resendVerificationEmail(email);
    setResending(false);

    if (success) {
      toast.success('Te reenviamos el código. Revisá tu correo.');
    } else {
      toast.error('Algo salió mal. Intentá de nuevo.');
    }
  };

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4">
      <Field
        data-invalid={formik.touched.email && !!formik.errors.email}
      >
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <FieldContent>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="tu@email.com"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
          <FieldError>
            {formik.touched.email && formik.errors.email
              ? formik.errors.email
              : null}
          </FieldError>
        </FieldContent>
      </Field>

      <Field
        data-invalid={formik.touched.otp && !!formik.errors.otp}
      >
        <FieldLabel htmlFor="otp">Código de verificación</FieldLabel>
        <FieldContent>
          <Input
            id="otp"
            name="otp"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            value={formik.values.otp}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
          <FieldError>
            {formik.touched.otp && formik.errors.otp
              ? formik.errors.otp
              : null}
          </FieldError>
        </FieldContent>
      </Field>

      {submitError && (
        <div role="alert" className="text-sm text-destructive">
          {submitError}
        </div>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={formik.isSubmitting}
      >
        {formik.isSubmitting ? 'Verificando...' : 'Verificar email'}
      </Button>

      <div className="text-center">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={resending || !formik.values.email}
          onClick={handleResend}
        >
          {resending ? 'Reenviando...' : 'Reenviar código'}
        </Button>
      </div>
    </form>
  );
}
