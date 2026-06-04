'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'sonner';
import { signUp } from '@/lib/auth';
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const PENDING_REGISTRATION_KEY = 'pending_registration';

const registerSchema = Yup.object({
  full_name: Yup.string().required('El nombre es obligatorio'),
  email: Yup.string()
    .email('El email no es válido')
    .required('El email es obligatorio'),
  phone: Yup.string().optional(),
  password: Yup.string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .required('La contraseña es obligatoria'),
});

export function RegisterForm() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const formik = useFormik({
    initialValues: {
      full_name: '',
      email: '',
      phone: '',
      password: '',
    },
    validationSchema: registerSchema,
    onSubmit: async (values) => {
      setSubmitError(null);

      const { data, error } = await signUp({
        email: values.email,
        password: values.password,
        name: values.full_name,
      });

      if (error || !data) {
        setSubmitError(error || 'No se pudo crear la cuenta. Revisá los datos.');
        return;
      }

      // Store registration data for the verify step
      localStorage.setItem(
        PENDING_REGISTRATION_KEY,
        JSON.stringify({
          email: values.email,
          full_name: values.full_name,
          phone: values.phone || null,
        })
      );

      toast.success('Te mandamos un código de verificación. Revisá tu correo.');
      router.push('/verify-email');
    },
  });

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4">
      <Field
        data-invalid={formik.touched.full_name && !!formik.errors.full_name}
      >
        <FieldLabel htmlFor="full_name">Nombre completo</FieldLabel>
        <FieldContent>
          <Input
            id="full_name"
            name="full_name"
            type="text"
            placeholder="Tu nombre completo"
            value={formik.values.full_name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
          <FieldError>
            {formik.touched.full_name && formik.errors.full_name
              ? formik.errors.full_name
              : null}
          </FieldError>
        </FieldContent>
      </Field>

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
        data-invalid={formik.touched.phone && !!formik.errors.phone}
      >
        <FieldLabel htmlFor="phone">Teléfono (opcional)</FieldLabel>
        <FieldContent>
          <Input
            id="phone"
            name="phone"
            type="tel"
            placeholder="Tu teléfono"
            value={formik.values.phone}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
          <FieldError>
            {formik.touched.phone && formik.errors.phone
              ? formik.errors.phone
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
            placeholder="Mínimo 6 caracteres"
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
        {formik.isSubmitting ? 'Creando cuenta...' : 'Crear cuenta'}
      </Button>
    </form>
  );
}
