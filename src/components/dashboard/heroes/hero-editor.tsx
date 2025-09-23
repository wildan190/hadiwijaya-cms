'use client';

import { useState, useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { Hero } from '@/lib/definitions';
import { HeroForm } from './hero-form';
import { DeleteHeroAlert } from './delete-hero-alert';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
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

export function HeroEditor({ hero }: { hero: Hero }) {
  const { toast } = useToast();
  const [isDeleteAlertOpen, setDeleteAlertOpen] = useState(false);
  
  const action = saveHero.bind(null, hero.id);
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
    <>
      <Card className="bg-muted/30">
        <form action={formAction}>
           <CardHeader>
             <CardTitle>{hero.title}</CardTitle>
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
          <CardFooter className="flex justify-between bg-muted/50 py-3 px-6 rounded-b-lg -mx-6 -mb-6">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setDeleteAlertOpen(true)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>

      <DeleteHeroAlert
        hero={hero}
        isOpen={isDeleteAlertOpen}
        onClose={() => setDeleteAlertOpen(false)}
      />
    </>
  );
}
