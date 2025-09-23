'use client';

import { useActionState, useState, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { Project } from '@/lib/definitions';
import { saveProject } from '@/lib/actions';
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
      {pending ? (isEditing ? 'Saving...' : 'Creating...') : (isEditing ? 'Save Changes' : 'Create Project')}
    </Button>
  );
}

const API_DOMAIN = 'https://opposed-eddie-roll-next.trycloudflare.com';

export function ProjectForm({ project }: { project?: Project | null }) {
  const isEditing = !!project;
  const action = saveProject.bind(null, project?.id || null);
  const [state, formAction] = useActionState(action, undefined);

  const [imagePreview, setImagePreview] = useState<string | null>(project?.picture_upload || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB
        alert('File is too big! Max size is 1MB.');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  return (
    <form action={formAction}>
        <Card>
            <CardHeader>
                <CardTitle>{isEditing ? 'Edit Project' : 'Create New Project'}</CardTitle>
                <CardDescription>Fill in the project details below.</CardDescription>
                {state?.message && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Action Failed</AlertTitle>
                        <AlertDescription>{state.message}</AlertDescription>
                    </Alert>
                )}
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input id="title" name="title" defaultValue={project?.title} required />
                    {state?.errors?.title && <p className="text-sm text-destructive">{state.errors.title.join(', ')}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" defaultValue={project?.description || ''} rows={5} />
                    {state?.errors?.description && <p className="text-sm text-destructive">{state.errors.description.join(', ')}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" name="location" defaultValue={project?.location || ''} />
                    {state?.errors?.location && <p className="text-sm text-destructive">{state.errors.location.join(', ')}</p>}
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="picture_upload">Project Picture</Label>
                    <Input id="picture_upload" name="picture_upload" type="file" accept="image/*" onChange={handleImageChange} ref={fileInputRef} />
                     {imagePreview && (
                        <div className="mt-4 relative aspect-video w-full max-w-sm overflow-hidden rounded-md">
                            <Image 
                                src={imagePreview.startsWith('data:') ? imagePreview : `${API_DOMAIN}/storage/${imagePreview}`} 
                                alt="Image Preview" 
                                fill 
                                className="object-cover" 
                            />
                        </div>
                    )}
                    {state?.errors?.picture_upload && <p className="text-sm text-destructive">{state.errors.picture_upload.join(', ')}</p>}
                </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
                <Button variant="outline" asChild>
                    <Link href="/dashboard/projects">Cancel</Link>
                </Button>
                <SubmitButton isEditing={isEditing} />
            </CardFooter>
        </Card>
    </form>
  );
}
