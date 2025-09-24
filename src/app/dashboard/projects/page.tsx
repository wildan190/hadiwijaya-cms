import { getSession } from "@/lib/session";
import { getProjects } from "@/lib/data";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { ActionButtons } from "@/components/dashboard/projects/action-buttons";
import Image from 'next/image';

export const dynamic = 'force-dynamic';
const API_DOMAIN = 'https://opposed-eddie-roll-next.trycloudflare.com';

export default async function ProjectsPage() {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }
    
    const projects = await getProjects(session.token);

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="font-headline text-2xl font-bold tracking-tight">Manage Projects</h2>
                    <p className="text-muted-foreground">A list of all your projects.</p>
                </div>
                <Button asChild>
                    <Link href="/dashboard/projects/create">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add New Project
                    </Link>
                </Button>
            </div>
            <Card>
                <CardContent className="pt-6">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]">No.</TableHead>
                                <TableHead className="w-[100px]">Image</TableHead>
                                <TableHead>Title</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead className="w-[100px] text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {projects && projects.length > 0 ? (
                                projects.map((project, index) => (
                                    <TableRow key={project.id}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>
                                            {project.picture_upload ? (
                                                <div className="relative h-16 w-16 overflow-hidden rounded-md">
                                                     <Image
                                                        src={`${API_DOMAIN}/storage/${project.picture_upload}`}
                                                        alt={project.title}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                </div>

                                            ) : (
                                                <div className="h-16 w-16 rounded-md bg-secondary flex items-center justify-center text-muted-foreground text-xs">
                                                    No Image
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-medium max-w-sm truncate">{project.title}</TableCell>
                                        <TableCell>{project.location || 'N/A'}</TableCell>
                                        <TableCell className="text-right">
                                            <ActionButtons projectId={project.id} />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center">
                                        No projects found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
