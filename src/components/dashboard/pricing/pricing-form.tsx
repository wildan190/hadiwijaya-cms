'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { PricingTable } from '@/lib/definitions';
import { savePricingTable } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (isEditing ? 'Saving...' : 'Creating...') : (isEditing ? 'Save Changes' : 'Create Price')}
    </Button>
  );
}

export function PricingForm({ pricing }: { pricing?: PricingTable | null }) {
  const isEditing = !!pricing;
  const action = savePricingTable.bind(null, pricing?.id || null);
  const [state, formAction] = useActionState(action, undefined);

  return (
    <form action={formAction}>
        <Card>
            <CardHeader>
                <CardTitle>{isEditing ? 'Edit Price Tier' : 'Create New Price Tier'}</CardTitle>
                <CardDescription>Fill in the details below. Size is required.</CardDescription>
                {state?.message && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Action Failed</AlertTitle>
                        <AlertDescription>{state.message}</AlertDescription>
                    </Alert>
                )}
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="size">Size *</Label>
                    <Input id="size" name="size" defaultValue={pricing?.size} required placeholder='e.g. "Ø 30 cm"' />
                    {state?.errors?.size && <p className="text-sm text-destructive">{state.errors.size.join(', ')}</p>}
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="alat_berat_hydraulic">Alat Berat Hydraulic</Label>
                        <Input id="alat_berat_hydraulic" name="alat_berat_hydraulic" defaultValue={pricing?.alat_berat_hydraulic || ''} placeholder='e.g. "Rp. 250.000,- / m"' />
                        {state?.errors?.alat_berat_hydraulic && <p className="text-sm text-destructive">{state.errors.alat_berat_hydraulic.join(', ')}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="mini_crane">Mini Crane</Label>
                        <Input id="mini_crane" name="mini_crane" defaultValue={pricing?.mini_crane || ''} placeholder='e.g. "Rp. 250.000,- / m"' />
                        {state?.errors?.mini_crane && <p className="text-sm text-destructive">{state.errors.mini_crane.join(', ')}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="straus_pile">Straus Pile</Label>
                        <Input id="straus_pile" name="straus_pile" defaultValue={pricing?.straus_pile || ''} placeholder='e.g. "Rp. 250.000,- / m"' />
                        {state?.errors?.straus_pile && <p className="text-sm text-destructive">{state.errors.straus_pile.join(', ')}</p>}
                    </div>
                </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
                <Button variant="outline" asChild>
                    <Link href="/dashboard/pricing">Cancel</Link>
                </Button>
                <SubmitButton isEditing={isEditing} />
            </CardFooter>
        </Card>
    </form>
  );
}