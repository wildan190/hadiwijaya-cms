import { BlogForm } from '@/components/dashboard/blogs/blog-form';
import { getBlogById } from '@/lib/data';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { notFound } from 'next/navigation';

export default async function EditBlogPage({ params }: { params: { id: string } }) {
    const id = Number(params.id);
    if (isNaN(id)) {
        notFound();
    }
    
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const blog = await getBlogById(session.token, id);

    if (!blog) {
        notFound();
    }

    return (
        <div className="flex flex-col gap-6">
            <BlogForm blog={blog} />
        </div>
    );
}
