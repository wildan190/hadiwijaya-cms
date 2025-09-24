import { LayananForm } from '@/components/dashboard/layanans/layanan-form';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';

export default async function CreateLayananPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }
  
  return (
    <div className="flex flex-col gap-6">
      <LayananForm />
    </div>
  );
}
