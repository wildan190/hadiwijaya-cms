import { ProjectForm } from '@/components/dashboard/projects/project-form';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';

export default async function CreateProjectPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }
  
  return (
    <div className="flex flex-col gap-6">
      <ProjectForm />
    </div>
  );
}
