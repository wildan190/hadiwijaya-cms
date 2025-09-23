'use client';

import { useActionState, useState, useRef, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Blog } from '@/lib/definitions';
import { saveBlog } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { RichTextEditor } from './rich-text-editor';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import Image from 'next/image';

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (isEditing ? 'Saving...' : 'Creating...') : (isEditing ? 'Save Changes' : 'Create Blog')}
    </Button>
  );
}

export function BlogForm({ blog }: { blog?: Blog | null }) {
  const isEditing = !!blog;
  const action = saveBlog.bind(null, blog?.id || null);
  const [state, formAction] = useActionState(action, undefined);

  const [content, setContent] = useState(blog?.content || '');
  const [date, setDate] = useState<Date | undefined>(blog ? new Date(blog.date) : new Date());
  
  const [imagePreview, setImagePreview] = useState<string | null>(blog?.headline_img || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        alert('File is too big! Max size is 1MB.');
        // reset file input
        if(fileInputRef.current) {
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

  const API_DOMAIN = 'https://opposed-eddie-roll-next.trycloudflare.com';

  return (
    <form action={formAction}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>{isEditing ? 'Edit Blog' : 'Create New Blog'}</CardTitle>
                    <CardDescription>Fill in the details below. Fields marked with * are required.</CardDescription>
                    {state?.message && !state.errors && (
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
                        <Input id="title" name="title" defaultValue={blog?.title} required />
                        {state?.errors?.title && <p className="text-sm text-destructive">{state.errors.title.join(', ')}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="content">Content *</Label>
                        <input type="hidden" name="content" value={content} />
                        <RichTextEditor content={content} onChange={setContent} />
                        {state?.errors?.content && <p className="text-sm text-destructive">{state.errors.content.join(', ')}</p>}
                    </div>
                </CardContent>
            </Card>
        </div>
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <Label htmlFor="status">Status *</Label>
                        <Select name="status" defaultValue={blog?.status || 'draft'} required>
                           <SelectTrigger>
                             <SelectValue placeholder="Select a status" />
                           </SelectTrigger>
                           <SelectContent>
                             <SelectItem value="draft">Draft</SelectItem>
                             <SelectItem value="published">Published</SelectItem>
                           </SelectContent>
                         </Select>
                        {state?.errors?.status && <p className="text-sm text-destructive">{state.errors.status.join(', ')}</p>}
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="date">Date *</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full justify-start text-left font-normal",
                                !date && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {date ? format(date, "PPP") : <span>Pick a date</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={date}
                              onSelect={setDate}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <Input type="hidden" name="date" value={date ? format(date, 'yyyy-MM-dd') : ''} />
                         {state?.errors?.date && <p className="text-sm text-destructive">{state.errors.date.join(', ')}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="category">Category *</Label>
                        <Input id="category" name="category" defaultValue={blog?.category} required />
                        {state?.errors?.category && <p className="text-sm text-destructive">{state.errors.category.join(', ')}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="keywords">Keywords</Label>
                        <Input id="keywords" name="keywords" defaultValue={blog?.keywords || ''} placeholder="e.g. tech, news, updates" />
                        {state?.errors?.keywords && <p className="text-sm text-destructive">{state.errors.keywords.join(', ')}</p>}
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Headline Image</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* The name here is important for the backend */}
                    <Input id="headline_img_upload" name="headline_img" type="file" accept="image/*" onChange={handleImageChange} ref={fileInputRef} />
                    {imagePreview && (
                        <div className="mt-4 relative aspect-video w-full overflow-hidden rounded-md">
                            <Image src={imagePreview.startsWith('data:') ? imagePreview : `${API_DOMAIN}/storage/${imagePreview}`} alt="Image Preview" fill className="object-cover" />
                        </div>
                    )}
                     {state?.errors?.headline_img && <p className="text-sm text-destructive">{state.errors.headline_img.join(', ')}</p>}
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Button variant="outline" asChild>
                    <Link href="/dashboard/blogs">Cancel</Link>
                </Button>
                <SubmitButton isEditing={isEditing} />
            </div>
        </div>
      </div>
    </form>
  );
}
