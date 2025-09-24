import { PricingForm } from '@/components/dashboard/pricing/pricing-form';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';

export default async function CreatePricingPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }
  
  return (
    <div className="flex flex-col gap-6">
      <PricingForm />
    </div>
  );
}