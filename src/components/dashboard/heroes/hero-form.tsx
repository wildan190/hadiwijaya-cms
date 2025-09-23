'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { createHero, updateHero } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { Hero } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update Hero' : 'Create Hero')}
    </Button>
  );
}

type HeroFormProps = {
    hero?: Hero;
    onClose: () => void;
};

export function HeroForm({ hero, onClose }: HeroFormProps) {
  const { toast } = useToast();
  const isEditing = !!hero;
  
  const action = isEditing ? updateHero.bind(null, hero.id) : createHero;
  const [state, formAction] = useActionState(action, undefined);

  useEffect(() => {
    if (state?.message) {
      if (state.errors) {
        // This is an error message
         toast({
          variant: "destructive",
          title: "Error",
          description: state.message,
        });
      } else {
        // This is a success message
        toast({
          title: "Success",
          description: state.message,
        });
        onClose();
      }
    }
  }, [state, toast, onClose]);

  return (
    <form action={formAction} className="space-y-4">
      {state?.errors?._form && (
         <Alert variant="destructive">
           <AlertCircle className="h-4 w-4" />
           <AlertTitle>Action Failed</AlertTitle>
           <AlertDescription>{state.errors._form.join(', ')}</AlertDescription>
         </Alert>
      )}
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          defaultValue={hero?.title}
          required
        />
        {state?.errors?.title && (
          <p className="text-sm text-destructive">{state.errors.title.join(', ')}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="subtitle">Subtitle</Label>
        <Textarea
            id="subtitle"
            name="subtitle"
            defaultValue={hero?.subtitle || ''}
            placeholder="Enter a subtitle (optional)"
        />
        {state?.errors?.subtitle && (
          <p className="text-sm text-destructive">{state.errors.subtitle.join(', ')}</p>
        )}
      </div>
      <SubmitButton isEditing={isEditing} />
    </form>
  );
}
