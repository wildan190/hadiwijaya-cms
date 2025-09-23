'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { Hero } from '@/lib/definitions';
import { HeroForm } from './hero-form';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { saveHero } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Saving...' : 'Save Changes'}
    </Button>
  );
}

export function HeroEditor({ hero }: { hero: Hero | null }) {
  const { toast } = useToast();
  
  // We assume we are creating a new hero if one doesn't exist, or editing hero with id.
  const action = saveHero.bind(null, hero?.id || null);
  const [state, formAction] = useActionState(action, undefined);

  useEffect(() => {
    if (state?.message) {
      if (state.errors) {
         toast({
          variant: "destructive",
          title: "Error",
          description: state.message,
        });
      } else {
        toast({
          title: "Success",
          description: state.message,
        });
      }
    }
  }, [state, toast]);

  return (
    <Card>
      <form action={formAction}>
         <CardHeader>
           <CardTitle className="font-headline">Manage Hero Section</CardTitle>
           <CardDescription>Update the title and subtitle for the main hero section of your website.</CardDescription>
           {state?.errors?._form && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Action Failed</AlertTitle>
                <AlertDescription>{state.errors._form.join(', ')}</AlertDescription>
              </Alert>
           )}
        </CardHeader>
        <CardContent>
          <HeroForm hero={hero} state={state} />
        </CardContent>
        <CardFooter className="flex justify-end">
          <SubmitButton />
        </CardFooter>
      </form>
    </Card>
  );
}
