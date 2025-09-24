'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { useFieldArray, useForm, Controller, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PricingTable } from '@/lib/definitions';
import { batchUpdatePricingTables } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, PlusCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const pricingItemSchema = z.object({
    id: z.number().optional(),
    size: z.string().min(1, { message: 'Size is required' }),
    alat_berat_hydraulic: z.string().optional().nullable(),
    mini_crane: z.string().optional().nullable(),
    straus_pile: z.string().optional().nullable(),
});

const schema = z.object({
    items: z.array(pricingItemSchema),
});

type FormData = z.infer<typeof schema>;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Saving...' : 'Save Changes'}
    </Button>
  );
}

export function PricingEditor({ pricing }: { pricing: PricingTable[] }) {
    const { toast } = useToast();
    const [deletedIds, setDeletedIds] = useState<number[]>([]);

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset
    } = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: {
            items: pricing,
        },
    });

    useEffect(() => {
        reset({ items: pricing });
    }, [pricing, reset]);

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'items',
    });

    const [state, formAction] = useActionState(batchUpdatePricingTables, undefined);
    
    useEffect(() => {
        if (state?.message) {
            const variant = state.errors ? 'destructive' : 'default';
            toast({
                title: state.errors ? 'Error' : 'Success',
                description: state.message,
                variant: variant,
            });
            if (!state.errors) {
                setDeletedIds([]);
            }
        }
    }, [state, toast]);

    const handleRemove = (index: number) => {
        const item = fields[index];
        if (item.id) {
            setDeletedIds((prev) => [...prev, item.id]);
        }
        remove(index);
    };

    const processSubmit: SubmitHandler<FormData> = (data) => {
        const formData = new FormData();
        formData.append('items', JSON.stringify(data.items));
        formData.append('deleted_ids', JSON.stringify(deletedIds));
        formAction(formData);
    }

    return (
        <form onSubmit={handleSubmit(processSubmit)}>
            <Card>
                <CardHeader>
                    <CardTitle>Pricing Editor</CardTitle>
                    <CardDescription>Add, edit, or remove pricing tiers. Click "Save Changes" when you're done.</CardDescription>
                    {state?.errors?._form && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Save Failed</AlertTitle>
                            <AlertDescription>{state.errors._form.join(', ')}</AlertDescription>
                        </Alert>
                    )}
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[200px]">Size</TableHead>
                                    <TableHead>Alat Berat Hydraulic</TableHead>
                                    <TableHead>Mini Crane</TableHead>
                                    <TableHead>Straus Pile</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {fields.map((field, index) => (
                                    <TableRow key={field.id}>
                                        <TableCell>
                                            <Controller
                                                name={`items.${index}.size`}
                                                control={control}
                                                render={({ field }) => <Input {...field} placeholder='e.g., "Ø 30 cm"' />}
                                            />
                                            {errors.items?.[index]?.size && <p className="text-sm text-destructive mt-1">{errors.items[index]?.size?.message}</p>}
                                        </TableCell>
                                        <TableCell>
                                            <Controller
                                                name={`items.${index}.alat_berat_hydraulic`}
                                                control={control}
                                                render={({ field }) => <Input {...field} value={field.value ?? ''} placeholder='e.g., "Rp. 250.000,- / m"' />}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Controller
                                                name={`items.${index}.mini_crane`}
                                                control={control}
                                                render={({ field }) => <Input {...field} value={field.value ?? ''} placeholder='e.g., "Rp. 250.000,- / m"' />}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Controller
                                                name={`items.${index}.straus_pile`}
                                                control={control}
                                                render={({ field }) => <Input {...field} value={field.value ?? ''} placeholder='e.g., "Rp. 250.000,- / m"' />}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Button type="button" variant="ghost" size="icon" onClick={() => handleRemove(index)}>
                                                <Trash2 className="h-4 w-4 text-destructive" />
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
                        size="sm"
                        className="mt-4"
                        onClick={() => append({ size: '', alat_berat_hydraulic: '', mini_crane: '', straus_pile: '' })}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Row
                    </Button>
                </CardContent>
                <CardFooter className="flex justify-end">
                   {/* The SubmitButton is not part of the main form element, but it will trigger the form submission */}
                   <SubmitButton />
                </CardFooter>
            </Card>
        </form>
    );
}