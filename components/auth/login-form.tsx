'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { signInWithPassword } from '@/lib/auth';
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const loginSchema = Yup.object({
  email: Yup.string()
    .email('El email no es válido')
    .required('El email es obligatorio'),
  password: Yup.string().required('La contraseña es obligatoria'),
});

export function LoginForm() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      setSubmitError(null);

      const { data, error } = await signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error || !data) {
        setSubmitError('Usuario o contraseña incorrectos');
        return;
      }

      if (!data.user.emailVerified) {
        // Store email so /verify-email can pre-fill it
        localStorage.setItem(
          'pending_registration',
          JSON.stringify({ email: values.email })
        );
        setSubmitError(
          'Primero verificá tu correo. Te mandamos un código.'
        );
        router.push('/verify-email');
        return;
      }

      window.location.href = '/dashboard';
    },
  });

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
        data-invalid={formik.touched.password && !!formik.errors.password}
      >
        <FieldLabel htmlFor="password">Contraseña</FieldLabel>
        <FieldContent>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Tu contraseña"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
          <FieldError>
            {formik.touched.password && formik.errors.password
              ? formik.errors.password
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
        {formik.isSubmitting ? 'Ingresando...' : 'Iniciar sesión'}
      </Button>
    </form>
  );
}
