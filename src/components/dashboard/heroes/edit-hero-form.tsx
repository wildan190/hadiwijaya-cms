'use client';

import { Hero } from '@/lib/definitions';
import { HeroForm } from './hero-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

type EditHeroFormProps = {
  hero: Hero;
  isOpen: boolean;
  onClose: () => void;
};

export function EditHeroForm({ hero, isOpen, onClose }: EditHeroFormProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Hero</DialogTitle>
          <DialogDescription>
            Update the details for this hero section.
          </DialogDescription>
        </DialogHeader>
        <HeroForm hero={hero} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
