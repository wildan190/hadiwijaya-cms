import { LayananForm } from '@/components/dashboard/layanans/layanan-form';
import { getLayananById } from '@/lib/data';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { notFound } from 'next/navigation';

export default async function EditLayananPage({ params }: { params: { id: string } }) {
    const id = Number(params.id);
    if (isNaN(id)) {
        notFound();
    }
    
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const layanan = await getLayananById(session.token, id);

    if (!layanan) {
        notFound();
    }

    return (
        <div className="flex flex-col gap-6">
            <LayananForm layanan={layanan} />
        </div>
    );
}
