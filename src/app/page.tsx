import { redirect } from 'next/navigation';

export default function HomePage() {
  // Middleware will handle the redirection based on auth state.
  // This redirect is no longer needed and can cause conflicts.
  return null;
}
