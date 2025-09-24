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
    
    const headers = await getAuthHeaders(false); 
    const url = id
      ? `${API_BASE_URL}/api/v1/admin/heroes/${id}`
      : `${API_BASE_URL}/api/v1/admin/heroes`;
    
    const method = id ? 'PUT' : 'POST';
    
    const response = await fetch(url, {
      method: method,
      headers: headers,
      body: JSON.stringify(validatedFields.data),
    });
    
    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || `Failed to ${id ? 'update' : 'create'} hero.` };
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
      await fetch(`${API_BASE_URL}/api/v1/admin/faqs/${id}`, {
          method: 'DELETE',
          headers,
      });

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
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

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

      if (data.headline_img && typeof data.headline_img !== 'object' || (data.headline_img as File).size === 0) {
          delete (data as any).headline_img;
          formData.delete('headline_img');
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
        await fetch(`${API_BASE_URL}/api/v1/admin/blogs/${id}`, {
            method: 'DELETE',
            headers,
        });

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
      
      if (data.picture_upload && typeof data.picture_upload !== 'object' || (data.picture_upload as File).size === 0) {
        delete (data as any).picture_upload;
        formData.delete('picture_upload');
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
        await fetch(`${API_BASE_URL}/api/v1/admin/projects/${id}`, {
            method: 'DELETE',
            headers,
        });

    } catch (error) {
        if (error instanceof Error) {
            return { message: error.message };
        }
        return { message: 'An unexpected error occurred' };
    }

    revalidatePath('/dashboard/projects');
}

// --- PRICING TABLE ACTIONS ---

const pricingTableSchema = z.object({
    size: z.string().min(1, { message: 'Size is required' }),
    alat_berat_hydraulic: z.string().nullable(),
    mini_crane: z.string().nullable(),
    straus_pile: z.string().nullable(),
});

// For the dynamic create form
const createMultiplePricingSchema = z.object({
  items: z.array(pricingTableSchema).min(1, "You must add at least one pricing item."),
});


export async function createMultiplePricingTables(prevState: any, formData: FormData) {
  const jsonItems = formData.get('items') as string;
  
  if (!jsonItems) {
    return {
      message: "No items to create.",
    };
  }
  
  try {
    const items = JSON.parse(jsonItems);
    const validatedFields = createMultiplePricingSchema.safeParse({ items });

    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: "Invalid data provided.",
      };
    }
    
    const headers = await getAuthHeaders();
    const errors: string[] = [];

    for (const item of validatedFields.data.items) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/pricing-tables`, {
          method: 'POST',
          headers,
          body: JSON.stringify(item),
        });

        if (!response.ok) {
          const result = await response.json();
          errors.push(`Failed to create item "${item.size}": ${result.message}`);
        }
      } catch (e) {
        if (e instanceof Error) {
          errors.push(`An error occurred for item "${item.size}": ${e.message}`);
        }
      }
    }

    if (errors.length > 0) {
      return { message: errors.join('; ') };
    }

  } catch (e) {
    return { message: 'Failed to parse pricing items.' };
  }

  revalidatePath('/dashboard/pricing');
  redirect('/dashboard/pricing');
}


export async function savePricingTable(id: number | null, prevState: any, formData: FormData) {
    try {
      const validatedFields = pricingTableSchema.safeParse(Object.fromEntries(formData.entries()));

      if (!validatedFields.success) {
          return {
              errors: validatedFields.error.flatten().fieldErrors,
              message: 'Invalid data provided.',
          };
      }

      const headers = await getAuthHeaders();
      const url = id ? `${API_BASE_URL}/api/v1/admin/pricing-tables/${id}` : `${API_BASE_URL}/api/v1/admin/pricing-tables`;
      const method = id ? 'PUT' : 'POST';

      const response = await fetch(url, {
          method: method,
          headers: headers,
          body: JSON.stringify(validatedFields.data),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
          return { message: result.message || `Failed to ${id ? 'update' : 'create'} pricing tier.` };
      }

    } catch (e) {
        if (e instanceof Error) return { message: e.message };
        return { message: 'An unexpected error occurred.' };
    }

    revalidatePath('/dashboard/pricing');
    redirect('/dashboard/pricing');
}


export async function deletePricingTable(id: number) {
    try {
        const headers = await getAuthHeaders();
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/pricing-tables/${id}`, {
            method: 'DELETE',
            headers,
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Failed to delete pricing tier.');
        }
    } catch (error) {
        if (error instanceof Error) {
            return { message: error.message };
        }
        return { message: 'An unexpected error occurred' };
    }

    revalidatePath('/dashboard/pricing');
}

// --- LAYANAN ACTIONS ---
const MAX_IMAGE_SIZE_2MB = 2 * 1024 * 1024;

const imageSchema = z
    .any()
    .refine((file) => !file || typeof file === 'string' || file.size === 0 || file.size <= MAX_IMAGE_SIZE_2MB, `Max image size is 2MB.`)
    .refine(
        (file) => !file || typeof file === 'string' || file.size === 0 || ACCEPTED_IMAGE_TYPES.includes(file.type),
        'Only .jpg, .jpeg, .png and .webp formats are supported.'
    )
    .optional();

const layananSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    subtitle: z.string().min(1, 'Subtitle is required'),
    price: z.coerce.number().min(0, 'Price must be a positive number'),
    location: z.string().min(1, 'Location is required'),
    description: z.string().min(1, 'Description is required'),
    picture1: imageSchema,
    picture2: imageSchema,
    picture3: imageSchema,
    picture4: imageSchema,
});


export async function saveLayanan(id: number | null, prevState: any, formData: FormData) {
    try {
        const headers = await getAuthHeaders(true);
        const data = Object.fromEntries(formData.entries());

        const fieldsToDelete: (keyof typeof data)[] = ['picture1', 'picture2', 'picture3', 'picture4'];
        for (const field of fieldsToDelete) {
            if (data[field] && (typeof data[field] !== 'object' || (data[field] as File).size === 0)) {
                delete data[field];
                formData.delete(field);
            }
        }

        const validatedFields = layananSchema.safeParse(data);

        if (!validatedFields.success) {
            return {
                errors: validatedFields.error.flatten().fieldErrors,
            };
        }
        
        const url = id ? `${API_BASE_URL}/api/v1/admin/layanans/${id}` : `${API_BASE_URL}/api/v1/admin/layanans`;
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
            return { message: result.message || `Failed to ${id ? 'update' : 'create'} layanan.` };
        }

    } catch (e) {
        if (e instanceof Error) return { message: e.message };
        return { message: 'An unexpected error occurred.' };
    }

    revalidatePath('/dashboard/layanans');
    redirect('/dashboard/layanans');
}

export async function deleteLayanan(id: number) {
    try {
        const headers = await getAuthHeaders();
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/layanans/${id}`, {
            method: 'DELETE',
            headers,
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Failed to delete layanan.');
        }

    } catch (error) {
        if (error instanceof Error) {
            return { message: error.message };
        }
        return { message: 'An unexpected error occurred' };
    }

    revalidatePath('/dashboard/layanans');
}
