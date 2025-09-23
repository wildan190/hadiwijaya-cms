'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createSession, deleteSession, getSession } from '@/lib/session';

const API_BASE_URL = 'https://opposed-eddie-roll-next.trycloudflare.com';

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

    await createSession(result.user, result.token);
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
    
    await createSession(result.user, result.token);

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
        headers: {
          'Authorization': `Bearer ${session.token}`,
          'Accept': 'application/json',
        },
      });
    } catch (error) {
      // Log error but still proceed with client-side logout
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

async function getAuthHeaders() {
    const session = await getSession();
    if (!session?.token) {
        throw new Error("Not authenticated");
    }
    return {
        'Authorization': `Bearer ${session.token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    };
}

export async function createHero(prevState: HeroFormState, formData: FormData): Promise<HeroFormState> {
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

  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/heroes`, {
      method: 'POST',
      headers,
      body: JSON.stringify(validatedFields.data),
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Failed to create hero.' };
    }

  } catch (error) {
    return { message: 'An unexpected error occurred.' };
  }

  revalidatePath('/dashboard/heroes');
  return { message: 'Hero created successfully.' };
}

export async function updateHero(id: number, prevState: HeroFormState, formData: FormData): Promise<HeroFormState> {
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
  
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/heroes/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(validatedFields.data),
    });

     const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Failed to update hero.' };
    }
  } catch (e) {
    return { message: 'An unexpected error occurred.' };
  }

  revalidatePath('/dashboard/heroes');
  return { message: 'Hero updated successfully.' };
}

export async function deleteHero(id: number) {
    try {
        const headers = await getAuthHeaders();
        const response = await fetch(`${API_BASE_URL}/api/v1/admin/heroes/${id}`, {
            method: 'DELETE',
            headers: {
                ...headers,
                'Content-Type': 'application/json' // Not strictly needed for DELETE but good practice
            },
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message || 'Failed to delete hero.');
        }

    } catch (error) {
        if (error instanceof Error) {
            return { message: error.message };
        }
        return { message: 'An unexpected error occurred' };
    }

    revalidatePath('/dashboard/heroes');
}
