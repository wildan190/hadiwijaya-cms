import { ProjectForm } from '@/components/dashboard/projects/project-form';
import { getProjectById } from '@/lib/data';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { notFound } from 'next/navigation';

export default async function EditProjectPage({ params }: { params: { id: string } }) {
    const id = Number(params.id);
    if (isNaN(id)) {
        notFound();
    }
    
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const project = await getProjectById(session.token, id);

    if (!project) {
        notFound();
    }

    return (
        <div className="flex flex-col gap-6">
            <ProjectForm project={project} />
        </div>
    );
}
