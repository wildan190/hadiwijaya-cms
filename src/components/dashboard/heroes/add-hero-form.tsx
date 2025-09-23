'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { saveHero } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HeroForm } from './hero-form';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Creating...' : 'Create Hero'}
    </Button>
  );
}

export function AddHeroForm() {
  const { toast } = useToast();
  const action = saveHero.bind(null, null);
  const [state, formAction] = useActionState(action, undefined);

  useEffect(() => {
    if (state?.message) {
      if (state.errors) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: state.message,
        });
      } else {
        toast({
          title: 'Success',
          description: state.message,
        });
        // This is a bit of a hack to reset the form by targeting the parent form
        const form = document.getElementById('add-hero-form') as HTMLFormElement | null;
        form?.reset();
      }
    }
  }, [state, toast]);

  return (
    <Card>
        <CardHeader>
            <CardTitle className="font-headline">Add New Hero</CardTitle>
            <CardDescription>Fill in the details for the new hero section.</CardDescription>
        </CardHeader>
        <CardContent>
            <form id="add-hero-form" action={formAction} className="space-y-4">
                {state?.errors?._form && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Action Failed</AlertTitle>
                        <AlertDescription>{state.errors._form.join(', ')}</AlertDescription>
                    </Alert>
                )}
                <HeroForm state={state} />
                <div className="flex justify-end">
                    <SubmitButton />
                </div>
            </form>
        </CardContent>
    </Card>
  );
}
