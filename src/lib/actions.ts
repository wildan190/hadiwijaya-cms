'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createSession, deleteSession, getSession } from '@/lib/session';

const API_BASE_URL = 'https://opposed-eddie-roll-next.trycloudflare.com';

// --- HELPERS ---
async function getAuthHeaders(multipart: boolean = false) {
    const session = await getSession();
    if (!session || !session.token) {
        throw new Error("Not authenticated. Please log in.");
    }

    const headers: HeadersInit = {
        'Authorization': `Bearer ${session.token}`,
        'Accept': 'application/json',
    };

    if (!multipart) {
        headers['Content-Type'] = 'application/json';
    }

    return headers;
}

// --- AUTH ACTIONS ---
const registerSchema = z
  .object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    password_confirmation: z.string(),
  })
  .refine(data => data.password === data.password_confirmation, {
    message: "Passwords don't match",
    path: ['password_confirmation'],
  });

export async function register(prevState: any, formData: FormData) {
  const validatedFields = registerSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Invalid data provided.',
    };
  }
  
  const { name, email, password, password_confirmation } = validatedFields.data;

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ name, email, password, password_confirmation }),
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Registration failed.' };
    }

    await createSession({ user: result.user, token: result.token });
  } catch (error) {
    return { message: 'An unexpected error occurred.' };
  }

  redirect('/dashboard');
}

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export async function login(prevState: any, formData: FormData) {
  const validatedFields = loginSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Invalid data provided.',
    };
  }
  
  const { email, password } = validatedFields.data;
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Login failed.' };
    }
    
    await createSession({ user: result.user, token: result.token });

  } catch (error) {
    return { message: 'Could not connect to the server.' };
  }

  redirect('/dashboard');
}

export async function logout() {
  const session = await getSession();
  if (session?.token) {
    try {
      const headers = await getAuthHeaders();
      await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
        method: 'POST',
        headers: headers,
      });
    } catch (error) {
      console.error('API logout failed, but session will be cleared:', error);
    }
  }
  await deleteSession();
  redirect('/login');
}


// --- HERO ACTIONS ---
const heroSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  subtitle: z.string().max(255).nullable(),
});

type HeroFormState = {
  message?: string;
  errors?: {
    title?: string[];
    subtitle?: string[];
    _form?: string[];
  };
};

export async function saveHero(
  id: number | null,
  prevState: HeroFormState,
  formData: FormData
): Promise<HeroFormState> {
  try {
    const validatedFields = heroSchema.safeParse({
      title: formData.get('title'),
      subtitle: formData.get('subtitle'),
    });

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Invalid data provided.',
      };
    }
    
    const headers = await getAuthHeaders(true);
    const url = id
      ? `${API_BASE_URL}/api/v1/admin/heroes/${id}`
      : `${API_BASE_URL}/api/v1/admin/heroes`;
    
    const body = new FormData();
    body.append('title', validatedFields.data.title);
    if (validatedFields.data.subtitle) {
      body.append('subtitle', validatedFields.data.subtitle);
    }

    if (id) {
        body.append('_method', 'PUT');
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: headers,
      body: body,
    });
    
    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || `Failed to ${id ? 'update' : 'create'} hero.` };
    }
    
    const session = await getSession();
    if (result.token && session) {
      await createSession({ user: session.user, token: result.token });
    }

    revalidatePath('/dashboard/heroes');
    return { message: `Hero ${id ? 'updated' : 'created'} successfully.` };

  } catch (error) {
      if (error instanceof Error) {
        return { message: error.message };
      }
      return { message: 'An unexpected error occurred.' };
  }
}

// --- FAQ ACTIONS ---
const faqSchema = z.object({
    category: z.string().min(1, 'Category is required'),
    question: z.string().min(1, 'Question is required'),
    answer: z.string().min(1, 'Answer is required'),
});

export async function saveFaq(id: number | null, prevState: any, formData: FormData) {
    try {
      const validatedFields = faqSchema.safeParse(Object.fromEntries(formData.entries()));

      if (!validatedFields.success) {
          return {
              errors: validatedFields.error.flatten().fieldErrors,
              message: 'Invalid data provided.',
          };
      }

      const headers = await getAuthHeaders();
      const url = id ? `${API_BASE_URL}/api/v1/admin/faqs/${id}` : `${API_BASE_URL}/api/v1/admin/faqs`;
      const method = id ? 'PUT' : 'POST';

      const response = await fetch(url, {
          method: method,
          headers: headers,
          body: JSON.stringify(validatedFields.data),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
          return { message: result.message || `Failed to ${id ? 'update' : 'create'} FAQ.` };
      }

      const session = await getSession();
      if (result.token && session) {
        await createSession({ user: session.user, token: result.token });
      }
    } catch (e) {
        if (e instanceof Error) return { message: e.message };
        return { message: 'An unexpected error occurred.' };
    }

    revalidatePath('/dashboard/faqs');
    redirect('/dashboard/faqs');
}


export async function deleteFaq(id: number) {
  try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/faqs/${id}`, {
          method: 'DELETE',
          headers,
      });

      if (!response.ok) {
          const result = await response.json();
          throw new Error(result.message || 'Failed to delete FAQ.');
      }
      
      const result = await response.json();
      const session = await getSession();
      if (result.token && session) {
        await createSession({ user: session.user, token: result.token });
      }

  } catch (error) {
      if (error instanceof Error) {
          return { message: error.message };
      }
      return { message: 'An unexpected error occurred' };
  }

  revalidatePath('/dashboard/faqs');
}

// --- BLOG ACTIONS ---
const MAX_FILE_SIZE = 1024 * 1024; // 1MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];

const blogSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    category: z.string().min(1, 'Category is required'),
    content: z.string().min(1, 'Content is required'),
    keywords: z.string().nullable(),
    date: z.string().min(1, 'Date is required'),
    status: z.enum(['draft', 'published']),
    headline_img: z
        .any()
        .refine((file) => !file || typeof file === 'string' || file.size === 0 || file.size <= MAX_FILE_SIZE, `Max image size is 1MB.`)
        .refine(
            (file) => !file || typeof file === 'string' || file.size === 0 || ACCEPTED_IMAGE_TYPES.includes(file.type),
            'Only .jpg, .jpeg, .png and .gif formats are supported.'
        )
        .optional(),
});

export async function saveBlog(id: number | null, prevState: any, formData: FormData) {
    try {
      const headers = await getAuthHeaders(true);
      const data = Object.fromEntries(formData.entries());

      if (data.headline_img && typeof data.headline_img !== 'object') {
          delete (data as any).headline_img;
      }
      
      const validatedFields = blogSchema.safeParse(data);

      if (!validatedFields.success) {
          return {
              errors: validatedFields.error.flatten().fieldErrors,
          };
      }
      
      const url = id ? `${API_BASE_URL}/api/v1/admin/blogs/${id}` : `${API_BASE_URL}/api/v1/admin/blogs`;
      if (id) {
          formData.append('_method', 'PUT');
      }

      const response = await fetch(url, {
          method: 'POST', 
          headers,
          body: formData,
      });

      const result = await response.json();
      
      if (!response.ok) {
          console.error('API Error:', result);
          return { message: result.message || `Failed to ${id ? 'update' : 'create'} blog.` };
      }
      
      const session = await getSession();
      if (result.token && session) {
          await createSession({ user: session.user, token: result.token });
      }
    } catch (e) {
        if (e instanceof Error) return { message: e.message };
        return { message: 'An unexpected error occurred.' };
    }

    revalidatePath('/dashboard/blogs');
    redirect('/dashboard/blogs');
}


export async function deleteBlog(id: number) {
    try {
        const headers = await getAuthHeaders();
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/blogs/${id}`, {
            method: 'DELETE',
            headers,
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Failed to delete blog.');
        }

        const result = await response.json();
        const session = await getSession();
        if (result.token && session) {
            await createSession({ user: session.user, token: result.token });
        }
    } catch (error) {
        if (error instanceof Error) {
            return { message: error.message };
        }
        return { message: 'An unexpected error occurred' };
    }

    revalidatePath('/dashboard/blogs');
}

// --- PROJECT ACTIONS ---
const projectSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().nullable(),
    location: z.string().nullable(),
    picture_upload: z
        .any()
        .refine((file) => !file || typeof file === 'string' || file.size === 0 || file.size <= MAX_FILE_SIZE, `Max image size is 1MB.`)
        .refine(
            (file) => !file || typeof file === 'string' || file.size === 0 || ACCEPTED_IMAGE_TYPES.includes(file.type),
            'Only .jpg, .jpeg, .png formats are supported.'
        )
        .optional(),
});

export async function saveProject(id: number | null, prevState: any, formData: FormData) {
    try {
      const headers = await getAuthHeaders(true);
      const data = Object.fromEntries(formData.entries());
      
      if (data.picture_upload && typeof data.picture_upload !== 'object') {
        delete (data as any).picture_upload;
      }

      const validatedFields = projectSchema.safeParse(data);

      if (!validatedFields.success) {
          return {
              errors: validatedFields.error.flatten().fieldErrors,
          };
      }

      const url = id ? `${API_BASE_URL}/api/v1/admin/projects/${id}` : `${API_BASE_URL}/api/v1/admin/projects`;
      if (id) {
          formData.append('_method', 'PUT');
      }

      const response = await fetch(url, {
          method: 'POST',
          headers,
          body: formData,
      });

      const result = await response.json();
      
      if (!response.ok) {
          console.error('API Error:', result);
          return { message: result.message || `Failed to ${id ? 'update' : 'create'} project.` };
      }
      
      const session = await getSession();
      if (result.token && session) {
          await createSession({ user: session.user, token: result.token });
      }
    } catch (e) {
        if (e instanceof Error) return { message: e.message };
        return { message: 'An unexpected error occurred.' };
    }

    revalidatePath('/dashboard/projects');
    redirect('/dashboard/projects');
}

export async function deleteProject(id: number) {
    try {
        const headers = await getAuthHeaders();
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/projects/${id}`, {
            method: 'DELETE',
            headers,
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Failed to delete project.');
        }

        const result = await response.json();
        const session = await getSession();
        if (result.token && session) {
            await createSession({ user: session.user, token: result.token });
        }
    } catch (error) {
        if (error instanceof Error) {
            return { message: error.message };
        }
        return { message: 'An unexpected error occurred' };
    }

    revalidatePath('/dashboard/projects');
}

// --- PRICING TABLE ACTIONS ---
const pricingItemSchema = z.object({
    id: z.string().optional(), // Can be a number string or a temporary UUID string for new items
    size: z.string().min(1, 'Size is required'),
    alat_berat_hydraulic: z.string().nullable(),
    mini_crane: z.string().nullable(),
    straus_pile: z.string().nullable(),
});

const pricingFormSchema = z.object({
    items: z.array(pricingItemSchema),
    deleted_ids: z.array(z.number()),
});

type PricingFormState = {
    message?: string;
    errors?: any;
};

export async function processPricingChanges(prevState: PricingFormState, formData: FormData): Promise<PricingFormState> {
    try {
        const session = await getSession();
        if (!session) throw new Error('Not authenticated.');

        const jsonItems = formData.get('items') as string;
        const jsonDeletedIds = formData.get('deleted_ids') as string;

        const items = JSON.parse(jsonItems);
        const deleted_ids = JSON.parse(jsonDeletedIds);

        const validatedForm = pricingFormSchema.safeParse({ items, deleted_ids });

        if (!validatedForm.success) {
            return {
                errors: validatedForm.error.flatten().fieldErrors,
                message: 'Invalid data provided.',
            };
        }

        const headers = await getAuthHeaders();
        const errors: any[] = [];
        let sessionToUpdate = session.token;

        // Process deletions
        for (const id of validatedForm.data.deleted_ids) {
            const response = await fetch(`${API_BASE_URL}/api/v1/admin/pricing-tables/${id}`, {
                method: 'DELETE',
                headers,
            });
            if (!response.ok) {
                const res = await response.json();
                errors.push(`Failed to delete item ${id}: ${res.message}`);
            }
        }

        // Process creations and updates
        for (const item of validatedForm.data.items) {
            // New items have a temporary UUID, existing ones have a numeric ID
            const isNew = isNaN(Number(item.id));
            const url = isNew
                ? `${API_BASE_URL}/api/v1/admin/pricing-tables`
                : `${API_BASE_URL}/api/v1/admin/pricing-tables/${item.id}`;
            
            const method = isNew ? 'POST' : 'PUT';
            
            const itemPayload = {
                size: item.size,
                alat_berat_hydraulic: item.alat_berat_hydraulic,
                mini_crane: item.mini_crane,
                straus_pile: item.straus_pile,
            };

            const response = await fetch(url, {
                method: method,
                headers: headers,
                body: JSON.stringify(itemPayload),
            });

            if (!response.ok) {
                const res = await response.json();
                errors.push(`Failed to save item "${item.size}": ${res.message}`);
            }
        }
        
        // After all operations, revalidate and handle session/redirect
        if (errors.length > 0) {
            return { message: errors.join('; ') };
        }

        revalidatePath('/dashboard/pricing');
        return { message: 'Pricing table updated successfully.' };

    } catch (e) {
        if (e instanceof Error) return { message: e.message };
        return { message: 'An unexpected error occurred.' };
    }
}