import Link from 'next/link';
import AuthLayout from '@/components/auth/auth-layout';
import { LoginForm } from '@/components/auth/login-form';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome Back"
      description="Enter your credentials to access your dashboard."
    >
      <div className="space-y-4">
        <LoginForm />
        <p className="text-center text-sm text-muted-foreground">
          {"Don't have an account? "}
          <Button variant="link" asChild className="px-0.5">
            <Link href="/register">Sign up</Link>
          </Button>
        </p>
      </div>
    </AuthLayout>
  );
}
