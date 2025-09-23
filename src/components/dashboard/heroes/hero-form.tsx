'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Hero } from '@/lib/definitions';
import { cn } from '@/lib/utils';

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
    className?: string;
    state?: HeroFormState,
};

export function HeroForm({ hero, className, state }: HeroFormProps) {
  const content = (
      <>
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
      </>
  );

  return <div className={cn("space-y-4", className)}>{content}</div>;
}
