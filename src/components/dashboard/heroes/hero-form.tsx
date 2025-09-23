'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { saveHero } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { Hero } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update Hero' : 'Create Hero')}
    </Button>
  );
}

type HeroFormProps = {
    hero?: Hero;
    onClose?: () => void;
    className?: string;
    showSubmitButton?: boolean;
};

export function HeroForm({ hero, onClose, className, showSubmitButton = true }: HeroFormProps) {
  const { toast } = useToast();
  const isEditing = !!hero;
  
  const action = saveHero.bind(null, hero?.id || null);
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
        if (onClose) {
          onClose();
        }
      }
    }
  }, [state, toast, onClose]);

  return (
    <form action={formAction} className={cn("space-y-4", className)}>
      {state?.errors?._form && (
         <Alert variant="destructive">
           <AlertCircle className="h-4 w-4" />
           <AlertTitle>Action Failed</AlertTitle>
           <AlertDescription>{state.errors._form.join(', ')}</AlertDescription>
         </Alert>
      )}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
            <Label htmlFor={`title-${hero?.id || 'new'}`}>Title</Label>
            <Input
            id={`title-${hero?.id || 'new'}`}
            name="title"
            defaultValue={hero?.title}
            required
            />
            {state?.errors?.title && (
            <p className="text-sm text-destructive">{state.errors.title.join(', ')}</p>
            )}
        </div>
        <div className="space-y-2">
            <Label htmlFor={`subtitle-${hero?.id || 'new'}`}>Subtitle</Label>
            <Input
                id={`subtitle-${hero?.id || 'new'}`}
                name="subtitle"
                defaultValue={hero?.subtitle || ''}
                placeholder="Enter a subtitle (optional)"
            />
            {state?.errors?.subtitle && (
            <p className="text-sm text-destructive">{state.errors.subtitle.join(', ')}</p>
            )}
        </div>
      </div>
      {showSubmitButton && (
        <div className="flex justify-end">
            <SubmitButton isEditing={isEditing} />
        </div>
      )}
    </form>
  );
}
