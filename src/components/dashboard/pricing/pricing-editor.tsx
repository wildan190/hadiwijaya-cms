'use client';

import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PricingTable } from '@/lib/definitions';
import { processPricingChanges } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

const pricingItemSchema = z.object({
  id: z.string().optional(),
  size: z.string().min(1, { message: 'Size is required' }),
  alat_berat_hydraulic: z.string().nullable(),
  mini_crane: z.string().nullable(),
  straus_pile: z.string().nullable(),
});

const pricingSchema = z.object({
  items: z.array(pricingItemSchema),
});

type PricingFormValues = z.infer<typeof pricingSchema>;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Saving...' : 'Save Changes'}
    </Button>
  );
}

export function PricingEditor({ initialData }: { initialData: PricingTable[] }) {
  const { toast } = useToast();
  const [deletedIds, setDeletedIds] = useState<number[]>([]);

  const { register, control, handleSubmit, formState: { errors } } = useForm<PricingFormValues>({
    resolver: zodResolver(pricingSchema),
    defaultValues: {
      items: initialData,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const [state, formAction] = useActionState(processPricingChanges, undefined);

  useEffect(() => {
    if (state?.message) {
      if (state.errors) {
        toast({ variant: 'destructive', title: 'Error', description: state.message });
      } else {
        toast({ title: 'Success', description: state.message });
        // Optionally reset form or state here if needed
        setDeletedIds([]);
      }
    }
  }, [state, toast]);
  
  const handleRemove = (index: number) => {
    const item = fields[index];
    // If it's an existing item (has a numeric ID), add it to the deleted list
    if (item.id && !isNaN(Number(item.id))) {
      setDeletedIds(prev => [...prev, Number(item.id)]);
    }
    remove(index);
  };
  
  const handleAddNew = () => {
    // Add a new item with a temporary unique ID
    append({ 
      id: `new-${Date.now()}`, 
      size: '', 
      alat_berat_hydraulic: '', 
      mini_crane: '', 
      straus_pile: '' 
    });
  };

  const processSubmit = (data: PricingFormValues) => {
    const formData = new FormData();
    formData.append('items', JSON.stringify(data.items));
    formData.append('deleted_ids', JSON.stringify(deletedIds));
    formAction(formData);
  };

  return (
    <form onSubmit={handleSubmit(processSubmit)}>
        <Card>
            <CardHeader>
                {state?.message && !state.errors && (
                    <Alert variant={state.errors ? 'destructive' : 'default'}>
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>{state.errors ? 'Error' : 'Success'}</AlertTitle>
                        <AlertDescription>{state.message}</AlertDescription>
                    </Alert>
                )}
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[200px]">Size *</TableHead>
                                <TableHead>Alat Berat Hydraulic</TableHead>
                                <TableHead>Mini Crane</TableHead>
                                <TableHead>Straus Pile</TableHead>
                                <TableHead className="w-[50px] text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {fields.map((field, index) => (
                                <TableRow key={field.id}>
                                    <TableCell>
                                        <Input
                                            {...register(`items.${index}.size`)}
                                            placeholder='e.g. "Ø 30 cm"'
                                            className={errors.items?.[index]?.size ? 'border-destructive' : ''}
                                        />
                                        {errors.items?.[index]?.size && <p className="text-sm text-destructive mt-1">{errors.items[index].size.message}</p>}
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            {...register(`items.${index}.alat_berat_hydraulic`)}
                                            placeholder='e.g. "Rp. 250.000,- / m"'
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            {...register(`items.${index}.mini_crane`)}
                                            placeholder='e.g. "Rp. 250.000,- / m"'
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            {...register(`items.${index}.straus_pile`)}
                                            placeholder='e.g. "Rp. 250.000,- / m"'
                                        />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="text-destructive hover:text-destructive"
                                            onClick={() => handleRemove(index)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                 <Button
                    type="button"
                    variant="outline"
                    className="mt-4"
                    onClick={handleAddNew}
                >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add New Row
                </Button>
            </CardContent>
            <CardFooter className="flex justify-end">
                <SubmitButton />
            </CardFooter>
        </Card>
    </form>
  );
}
