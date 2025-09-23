'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createSession, deleteSession, getSession } from '@/lib/session';

const API_BASE_URL = 'https://opposed-eddie-roll-next.trycloudflare.com';

// --- HELPERS ---
async function getAuthHeaders(token: string, multipart: boolean = false) {
    const headers: HeadersInit = {
        'Authorization': `Bearer ${token}`,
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
      await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
        method: 'POST',
        headers: await getAuthHeaders(session.token),
      });
    } catch (error) {
      console.error('API logout failed:', error);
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
  const session = await getSession();
  if (!session) {
      return { message: "Not authenticated. Please log in." };
  }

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

    const method = 'POST';
    const url = id
      ? `${API_BASE_URL}/api/v1/admin/heroes/${id}`
      : `${API_BASE_URL}/api/v1/admin/heroes`;

    const headers = await getAuthHeaders(session.token);
    const response = await fetch(url, {
      method,
      headers,
      body: JSON.stringify(validatedFields.data),
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || `Failed to ${id ? 'update' : 'create'} hero.` };
    }

    if (result.token) {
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

export async function deleteHero(id: number) {
    const session = await getSession();
    if (!session) {
      return { message: "Not authenticated. Please log in." };
    }
    
    try {
        const headers = await getAuthHeaders(session.token);
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/heroes/${id}`, {
            method: 'DELETE',
            headers,
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Failed to delete hero.');
        }

        const result = await response.json();
        if (result.token) {
          await createSession({ user: session.user, token: result.token });
        }
    } catch (error) {
        if (error instanceof Error) {
            return { message: error.message };
        }
        return { message: 'An unexpected error occurred' };
    }

    revalidatePath('/dashboard/heroes');
}

// --- FAQ ACTIONS ---
const faqSchema = z.object({
    category: z.string().min(1, 'Category is required'),
    question: z.string().min(1, 'Question is required'),
    answer: z.string().min(1, 'Answer is required'),
});

export async function saveFaq(id: number | null, prevState: any, formData: FormData) {
    const session = await getSession();
    if (!session) {
        return { message: "Not authenticated. Please log in." };
    }
    
    try {
      const validatedFields = faqSchema.safeParse(Object.fromEntries(formData.entries()));

      if (!validatedFields.success) {
          return {
              errors: validatedFields.error.flatten().fieldErrors,
              message: 'Invalid data provided.',
          };
      }

      const method = id ? 'PUT' : 'POST';
      const url = id ? `${API_BASE_URL}/api/v1/admin/faqs/${id}` : `${API_BASE_URL}/api/v1/admin/faqs`;

      const headers = await getAuthHeaders(session.token);
      const response = await fetch(url, {
          method,
          headers,
          body: JSON.stringify(validatedFields.data),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
          return { message: result.message || `Failed to ${id ? 'update' : 'create'} FAQ.` };
      }

      if (result.token) {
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
  const session = await getSession();
  if (!session) {
      return { message: "Not authenticated. Please log in." };
  }

  try {
      const headers = await getAuthHeaders(session.token);
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/faqs/${id}`, {
          method: 'DELETE',
          headers,
      });

      if (!response.ok) {
          const result = await response.json();
          throw new Error(result.message || 'Failed to delete FAQ.');
      }
      
      const result = await response.json();
      if (result.token) {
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
    const session = await getSession();
    if (!session) {
        return { message: "Not authenticated. Please log in." };
    }

    try {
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

      const headers = await getAuthHeaders(session.token, true); // multipart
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
      
      if (result.token) {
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
    const session = await getSession();
    if (!session) {
        return { message: "Not authenticated. Please log in." };
    }

    try {
        const headers = await getAuthHeaders(session.token);
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/blogs/${id}`, {
            method: 'DELETE',
            headers,
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Failed to delete blog.');
        }

        const result = await response.json();
        if (result.token) {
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
    const session = await getSession();
    if (!session) {
        return { message: "Not authenticated. Please log in." };
    }

    try {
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

      const headers = await getAuthHeaders(session.token, true); // multipart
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
      
      if (result.token) {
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
    const session = await getSession();
    if (!session) {
        return { message: "Not authenticated. Please log in." };
    }
    
    try {
        const headers = await getAuthHeaders(session.token);
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/projects/${id}`, {
            method: 'DELETE',
            headers,
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Failed to delete project.');
        }

        const result = await response.json();
        if (result.token) {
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
