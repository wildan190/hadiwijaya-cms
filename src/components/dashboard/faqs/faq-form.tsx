'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Faq } from '@/lib/definitions';
import { saveFaq } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';

type FormState = {
    message?: string;
    errors?: {
        category?: string[];
        question?: string[];
        answer?: string[];
        _form?: string[];
    };
};

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (isEditing ? 'Saving...' : 'Creating...') : (isEditing ? 'Save Changes' : 'Create FAQ')}
    </Button>
  );
}

export function FaqForm({ faq }: { faq?: Faq | null }) {
  const isEditing = !!faq;
  const action = saveFaq.bind(null, faq?.id || null);
  const [state, formAction] = useActionState(action, undefined);

  return (
    <form action={formAction}>
        <Card>
            <CardHeader>
                <CardTitle>{isEditing ? 'Edit FAQ' : 'Create New FAQ'}</CardTitle>
                <CardDescription>Fill in the details below.</CardDescription>
                {state?.message && !state.errors && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Action Failed</AlertTitle>
                        <AlertDescription>{state.message}</AlertDescription>
                    </Alert>
                )}
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input id="category" name="category" defaultValue={faq?.category} required />
                    {state?.errors?.category && <p className="text-sm text-destructive">{state.errors.category.join(', ')}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="question">Question</Label>
                    <Input id="question" name="question" defaultValue={faq?.question} required />
                    {state?.errors?.question && <p className="text-sm text-destructive">{state.errors.question.join(', ')}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="answer">Answer</Label>
                    <Textarea id="answer" name="answer" defaultValue={faq?.answer} required rows={5} />
                    {state?.errors?.answer && <p className="text-sm text-destructive">{state.errors.answer.join(', ')}</p>}
                </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
                <Button variant="outline" asChild>
                    <Link href="/dashboard/faqs">Cancel</Link>
                </Button>
                <SubmitButton isEditing={isEditing} />
            </CardFooter>
        </Card>
    </form>
  );
}
