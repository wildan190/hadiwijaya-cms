import { FaqForm } from '@/components/dashboard/faqs/faq-form';
import { getFaqById } from '@/lib/data';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { notFound } from 'next/navigation';

export default async function EditFaqPage({ params }: { params: { id: string } }) {
    const id = Number(params.id);
    if (isNaN(id)) {
        notFound();
    }
    
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const faq = await getFaqById(session.token, id);

    if (!faq) {
        notFound();
    }

    return (
        <div className="flex flex-col gap-6">
            <FaqForm faq={faq} />
        </div>
    );
}
