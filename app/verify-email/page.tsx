import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { VerifyCodeForm } from '@/components/auth/verify-code-form';

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Verificá tu email</CardTitle>
          <CardDescription>
            Ingresá el código que te mandamos por email.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <VerifyCodeForm />
        </CardContent>
      </Card>
    </div>
  );
}
