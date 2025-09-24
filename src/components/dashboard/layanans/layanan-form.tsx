'use client';

import { useActionState, useState, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { Layanan } from '@/lib/definitions';
import { saveLayanan } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (isEditing ? 'Saving...' : 'Creating...') : (isEditing ? 'Save Changes' : 'Create Layanan')}
    </Button>
  );
}

const API_DOMAIN = 'https://opposed-eddie-roll-next.trycloudflare.com';

const ImageInputField = ({ name, label, defaultImage, error, isEditing }: { name: string, label: string, defaultImage?: string | null, error?: string[], isEditing: boolean }) => {
    const [preview, setPreview] = useState<string | null>(defaultImage || null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB
                alert('File is too big! Max size is 2MB.');
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        } else {
            setPreview(isEditing ? defaultImage || null : null);
        }
    };
    
    const getSrc = () => {
        if (!preview) return null;
        if (preview.startsWith('data:')) return preview;
        return `${API_DOMAIN}/storage/${preview}`;
    }

    const imageSrc = getSrc();

    return (
        <div className="space-y-2">
            <Label htmlFor={name}>{label}</Label>
            <Input id={name} name={name} type="file" accept="image/*" onChange={handleImageChange} ref={fileInputRef} />
            {imageSrc && (
                <div className="mt-4 relative aspect-video w-full max-w-sm overflow-hidden rounded-md">
                    <Image 
                        src={imageSrc}
                        alt="Image Preview" 
                        fill 
                        className="object-cover" 
                    />
                </div>
            )}
            {error && <p className="text-sm text-destructive">{error.join(', ')}</p>}
        </div>
    );
};

export function LayananForm({ layanan }: { layanan?: Layanan | null }) {
  const isEditing = !!layanan;
  const action = saveLayanan.bind(null, layanan?.id || null);
  const [state, formAction] = useActionState(action, undefined);

  return (
    <form action={formAction}>
        <Card>
            <CardHeader>
                <CardTitle>{isEditing ? 'Edit Layanan' : 'Create New Layanan'}</CardTitle>
                <CardDescription>Fill in the service details below. All fields are required except images.</CardDescription>
                {state?.message && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Action Failed</AlertTitle>
                        <AlertDescription>{state.message}</AlertDescription>
                    </Alert>
                )}
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="name">Name *</Label>
                        <Input id="name" name="name" defaultValue={layanan?.name} required />
                        {state?.errors?.name && <p className="text-sm text-destructive">{state.errors.name.join(', ')}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="subtitle">Subtitle *</Label>
                        <Input id="subtitle" name="subtitle" defaultValue={layanan?.subtitle} required />
                        {state?.errors?.subtitle && <p className="text-sm text-destructive">{state.errors.subtitle.join(', ')}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="price">Price *</Label>
                        <Input id="price" name="price" type="number" defaultValue={layanan?.price} required />
                        {state?.errors?.price && <p className="text-sm text-destructive">{state.errors.price.join(', ')}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="location">Location *</Label>
                        <Input id="location" name="location" defaultValue={layanan?.location} required />
                        {state?.errors?.location && <p className="text-sm text-destructive">{state.errors.location.join(', ')}</p>}
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="description">Description *</Label>
                        <Textarea id="description" name="description" defaultValue={layanan?.description || ''} rows={5} required />
                        {state?.errors?.description && <p className="text-sm text-destructive">{state.errors.description.join(', ')}</p>}
                    </div>
                </div>
                <div className="space-y-6">
                   <ImageInputField name="picture1" label="Picture 1" defaultImage={layanan?.picture1} error={state?.errors?.picture1} isEditing={isEditing} />
                   <ImageInputField name="picture2" label="Picture 2" defaultImage={layanan?.picture2} error={state?.errors?.picture2} isEditing={isEditing} />
                   <ImageInputField name="picture3" label="Picture 3" defaultImage={layanan?.picture3} error={state?.errors?.picture3} isEditing={isEditing} />
                   <ImageInputField name="picture4" label="Picture 4" defaultImage={layanan?.picture4} error={state?.errors?.picture4} isEditing={isEditing} />
                </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
                <Button variant="outline" asChild>
                    <Link href="/dashboard/layanans">Cancel</Link>
                </Button>
                <SubmitButton isEditing={isEditing} />
            </CardFooter>
        </Card>
    </form>
  );
}
