import { PricingForm } from '@/components/dashboard/pricing/pricing-form';
import { getPricingTableById } from '@/lib/data';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { notFound } from 'next/navigation';

export default async function EditPricingPage({ params }: { params: { id: string } }) {
    const id = Number(params.id);
    if (isNaN(id)) {
        notFound();
    }
    
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const pricingTable = await getPricingTableById(session.token, id);

    if (!pricingTable) {
        notFound();
    }

    return (
        <div className="flex flex-col gap-6">
            <PricingForm pricingTable={pricingTable} />
        </div>
    );
}
