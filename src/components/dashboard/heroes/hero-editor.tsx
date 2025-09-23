'use client';

import { useState } from 'react';
import { Hero } from '@/lib/definitions';
import { HeroForm } from './hero-form';
import { DeleteHeroAlert } from './delete-hero-alert';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { useFormStatus } from 'react-dom';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Saving...' : 'Save Changes'}
    </Button>
  );
}

export function HeroEditor({ hero }: { hero: Hero }) {
  const [isDeleteAlertOpen, setDeleteAlertOpen] = useState(false);

  return (
    <>
      <Card>
        <form action={(formData) => saveHero(hero.id, undefined, formData)}>
          <CardHeader>
            {/* The form lives here but fields are in content/footer */}
          </CardHeader>
          <CardContent>
            <HeroForm hero={hero} showSubmitButton={false} />
          </CardContent>
          <CardFooter className="flex justify-between bg-muted/50 py-3 px-6 rounded-b-lg -mx-6 -mb-6">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setDeleteAlertOpen(true)}
            >
              <Trash2 className="mr-2" />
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

// We need to re-import saveHero here because it's used inside the form action which is
// a server action and we can't pass functions from server to client components.
import { saveHero } from '@/lib/actions';
