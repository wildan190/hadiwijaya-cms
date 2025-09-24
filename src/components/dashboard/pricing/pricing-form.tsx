'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import Link from 'next/link';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { PricingTable } from '@/lib/definitions';
import { createMultiplePricingTables, savePricingTable } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Trash2, PlusCircle } from 'lucide-react';

// --- SCHEMAS ---
const pricingItemSchema = z.object({
  size: z.string().min(1, { message: 'Size is required' }),
  alat_berat_hydraulic: z.string().nullable(),
  mini_crane: z.string().nullable(),
  straus_pile: z.string().nullable(),
});

const multiplePricingSchema = z.object({
  items: z.array(pricingItemSchema).min(1, "You must add at least one pricing item."),
});

type MultiplePricingValues = z.infer<typeof multiplePricingSchema>;

// --- SUBMIT BUTTON ---
function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (isEditing ? 'Saving...' : 'Creating...') : (isEditing ? 'Save Changes' : 'Create Pricing Tiers')}
    </Button>
  );
}

// --- MAIN FORM COMPONENT ---
export function PricingForm({ pricing }: { pricing?: PricingTable | null }) {
  const isEditing = !!pricing;

  if (isEditing) {
    return <EditForm pricing={pricing} />;
  }
  return <CreateForm />;
}

// --- CREATE FORM (DYNAMIC) ---
function CreateForm() {
  const [state, formAction] = useActionState(createMultiplePricingTables, undefined);

  const { register, control, handleSubmit, formState: { errors } } = useForm<MultiplePricingValues>({
    resolver: zodResolver(multiplePricingSchema),
    defaultValues: {
      items: [{ size: '', alat_berat_hydraulic: '', mini_crane: '', straus_pile: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const onFormSubmit = (data: MultiplePricingValues) => {
    const formData = new FormData();
    formData.append('items', JSON.stringify(data.items));
    formAction(formData);
  };

  return (
     <form action={formAction} onSubmit={handleSubmit(onFormSubmit)}>
       <input type="hidden" name="items" value={JSON.stringify(control._getWatch('items'))} />
       <Card>
         <CardHeader>
           <CardTitle>Create New Pricing Tiers</CardTitle>
           <CardDescription>Add one or more pricing tiers below. All fields are optional except Size.</CardDescription>
           {state?.message && (
             <Alert variant="destructive">
               <AlertCircle className="h-4 w-4" />
               <AlertTitle>Action Failed</AlertTitle>
               <AlertDescription>{state.message}</AlertDescription>
             </Alert>
           )}
           {errors.items?.root && <p className="text-sm text-destructive">{errors.items.root.message}</p>}
         </CardHeader>
         <CardContent className="space-y-4">
           {fields.map((field, index) => (
             <div key={field.id} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start p-4 border rounded-lg relative">
                <div className="space-y-2 md:col-span-1">
                    <Label htmlFor={`items.${index}.size`}>Size *</Label>
                    <Input
                        id={`items.${index}.size`}
                        {...register(`items.${index}.size`)}
                        placeholder='e.g. "Ø 30 cm"'
                    />
                    {errors.items?.[index]?.size && <p className="text-sm text-destructive mt-1">{errors.items?.[index]?.size?.message}</p>}
                </div>
                <div className="space-y-2 md:col-span-1">
                    <Label htmlFor={`items.${index}.alat_berat_hydraulic`}>Alat Berat Hydraulic</Label>
                    <Input
                        id={`items.${index}.alat_berat_hydraulic`}
                        {...register(`items.${index}.alat_berat_hydraulic`)}
                        placeholder='e.g. "Rp. 250.000,- / m"'
                    />
                </div>
                <div className="space-y-2 md:col-span-1">
                    <Label htmlFor={`items.${index}.mini_crane`}>Mini Crane</Label>
                    <Input
                        id={`items.${index}.mini_crane`}
                        {...register(`items.${index}.mini_crane`)}
                        placeholder='e.g. "Rp. 250.000,- / m"'
                    />
                </div>
                 <div className="space-y-2 md:col-span-1">
                    <Label htmlFor={`items.${index}.straus_pile`}>Straus Pile</Label>
                    <Input
                        id={`items.${index}.straus_pile`}
                        {...register(`items.${index}.straus_pile`)}
                        placeholder='e.g. "Rp. 250.000,- / m"'
                    />
                </div>
                <div className="md:col-span-1 flex items-center justify-end md:h-full">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive self-center"
                    onClick={() => remove(index)}
                    disabled={fields.length <= 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
             </div>
           ))}
            <Button
                type="button"
                variant="outline"
                onClick={() => append({ size: '', alat_berat_hydraulic: '', mini_crane: '', straus_pile: '' })}
            >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Row
            </Button>
         </CardContent>
         <CardFooter className="flex justify-end gap-2">
           <Button variant="outline" asChild>
             <Link href="/dashboard/pricing">Cancel</Link>
           </Button>
           <SubmitButton isEditing={false} />
         </CardFooter>
       </Card>
     </form>
  );
}


// --- EDIT FORM (STANDARD) ---
function EditForm({ pricing }: { pricing: PricingTable }) {
  const action = savePricingTable.bind(null, pricing.id);
  const [state, formAction] = useActionState(action, undefined);

  return (
    <form action={formAction}>
        <Card>
            <CardHeader>
                <CardTitle>Edit Pricing Tier</CardTitle>
                <CardDescription>Update the details for this pricing tier.</CardDescription>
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
                    <Input id="size" name="size" defaultValue={pricing.size} required />
                    {state?.errors?.size && <p className="text-sm text-destructive">{state.errors.size.join(', ')}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="alat_berat_hydraulic">Alat Berat Hydraulic</Label>
                    <Input id="alat_berat_hydraulic" name="alat_berat_hydraulic" defaultValue={pricing.alat_berat_hydraulic || ''} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="mini_crane">Mini Crane</Label>
                    <Input id="mini_crane" name="mini_crane" defaultValue={pricing.mini_crane || ''} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="straus_pile">Straus Pile</Label>
                    <Input id="straus_pile" name="straus_pile" defaultValue={pricing.straus_pile || ''} />
                </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
                <Button variant="outline" asChild>
                    <Link href="/dashboard/pricing">Cancel</Link>
                </Button>
                <SubmitButton isEditing={true} />
            </CardFooter>
        </Card>
    </form>
  );
}
