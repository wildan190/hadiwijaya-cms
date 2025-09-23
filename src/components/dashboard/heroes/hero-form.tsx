'use client';

import { useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { Hero } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { useActionState } from 'react';

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update Hero' : 'Create Hero')}
    </Button>
  );
}

type HeroFormState = {
    message?: string;
    errors?: {
        title?: string[];
        subtitle?: string[];
        _form?: string[];
    };
};

type HeroFormProps = {
    hero?: Hero;
    onClose?: () => void;
    className?: string;
    showSubmitButton?: boolean;
    state?: HeroFormState,
};

export function HeroForm({ hero, onClose, className, showSubmitButton = true, state }: HeroFormProps) {
  const { toast } = useToast();
  const isEditing = !!hero;
  
  useEffect(() => {
    // This effect is for the "Add Hero" dialog form
    if (state?.message && onClose) {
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
        onClose();
      }
    }
  }, [state, toast, onClose]);

  const content = (
      <>
        {state?.errors?._form && !onClose && (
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
      </>
  );

  // If onClose is provided, it means this form is in a dialog, and needs its own form tag.
  if (onClose) {
      return (
          <form
              action={state?.__formAction}
              className={cn("space-y-4", className)}
          >
              {content}
          </form>
      )
  }

  // Otherwise, it's part of a larger form (HeroEditor)
  return <div className={cn("space-y-4", className)}>{content}</div>;
}