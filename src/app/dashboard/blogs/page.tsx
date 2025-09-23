import { getSession } from "@/lib/session";
import { getBlogs } from "@/lib/data";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { ActionButtons } from "@/components/dashboard/blogs/action-buttons";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';

export const dynamic = 'force-dynamic';

export default async function BlogsPage({ searchParams }: { searchParams?: { page?: string } }) {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const currentPage = Number(searchParams?.page) || 1;
    const blogsData = await getBlogs(session.token, currentPage);

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="font-headline text-2xl font-bold tracking-tight">Manage Blogs</h2>
                    <p className="text-muted-foreground">A list of all blog posts.</p>
                </div>
                <Button asChild>
                    <Link href="/dashboard/blogs/create">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add New Blog
                    </Link>
                </Button>
            </div>
            {blogsData ? (
                <Card>
                    <CardContent className="pt-6">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="w-[100px] text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {blogsData.data.length > 0 ? (
                                    blogsData.data.map((blog) => (
                                        <TableRow key={blog.id}>
                                            <TableCell className="font-medium max-w-sm truncate">{blog.title}</TableCell>
                                            <TableCell>{blog.category}</TableCell>
                                            <TableCell>
                                                <Badge variant={blog.status === 'published' ? 'default' : 'secondary'}>
                                                    {blog.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{format(new Date(blog.date), 'PPP')}</TableCell>
                                            <TableCell className="text-right">
                                                <ActionButtons blogId={blog.id} />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center">
                                            No blogs found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            ) : (
                 <Card>
                    <CardContent className="pt-6">
                        <p className="text-center text-muted-foreground">Failed to load blogs. Please try again later.</p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
