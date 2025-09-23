'use client';

import { useState, useActionState, useEffect, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { HeroForm } from './hero-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { saveHero } from '@/lib/actions';

export function AddHeroButton() {
  const [isOpen, setIsOpen] = useState(false);
  const action = saveHero.bind(null, null);
  const [state, formAction] = useActionState(action, undefined);
  const [isPending, startTransition] = useTransition();

  // When the form submission is successful (no errors), close the dialog
  useEffect(() => {
    if (state?.message && !state?.errors) {
      setIsOpen(false);
    }
  }, [state]);

  // Reset form state when dialog is closed
  useEffect(() => {
    if (!isOpen) {
      startTransition(() => {
         // A little trick to reset the useActionState
        formAction(new FormData());
      });
    }
  }, [isOpen, formAction]);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        <PlusCircle className="mr-2 h-4 w-4" />
        Add Hero
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Hero</DialogTitle>
            <DialogDescription>
              Fill in the details for the new hero section.
            </DialogDescription>
          </DialogHeader>
          {/* Pass the form action and state down to the form */}
          <HeroForm
            onClose={() => setIsOpen(false)}
            state={{...state, __formAction: formAction}}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
