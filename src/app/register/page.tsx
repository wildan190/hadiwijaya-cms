import Link from 'next/link';
import AuthLayout from '@/components/auth/auth-layout';
import { RegisterForm } from '@/components/auth/register-form';
import { Button } from '@/components/ui/button';

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create an Account"
      description="Fill in the details below to get started."
    >
      <div className="space-y-4">
        <RegisterForm />
        <p className="text-center text-sm text-muted-foreground">
          {'Already have an account? '}
          <Button variant="link" asChild className="px-0.5">
            <Link href="/login">Sign in</Link>
          </Button>
        </p>
      </div>
    </AuthLayout>
  );
}
