import { FaqForm } from '@/components/dashboard/faqs/faq-form';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';

export default async function CreateFaqPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  return (
    <div className="flex flex-col gap-6">
      <FaqForm />
    </div>
  );
}
