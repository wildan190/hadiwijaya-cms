import { getSession } from "@/lib/session";
import { getFaqs } from "@/lib/data";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { ActionButtons } from "@/components/dashboard/faqs/action-buttons";
import { CardFooter } from "@/components/ui/card";

export const dynamic = 'force-dynamic';

export default async function FaqsPage({ searchParams }: { searchParams?: { page?: string } }) {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const currentPage = Number(searchParams?.page) || 1;
    const faqsData = await getFaqs(session.token, currentPage);

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="font-headline text-2xl font-bold tracking-tight">Manage FAQs</h2>
                    <p className="text-muted-foreground">A list of all frequently asked questions.</p>
                </div>
                <Button asChild>
                    <Link href="/dashboard/faqs/create">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add New FAQ
                    </Link>
                </Button>
            </div>
            <Card>
                <CardContent className="pt-6">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Category</TableHead>
                                <TableHead>Question</TableHead>
                                <TableHead className="w-[100px] text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {faqsData && faqsData.data && faqsData.data.length > 0 ? (
                                faqsData.data.map((faq) => (
                                    <TableRow key={faq.id}>
                                        <TableCell className="font-medium">{faq.category}</TableCell>
                                        <TableCell>{faq.question}</TableCell>
                                        <TableCell className="text-right">
                                            <ActionButtons faqId={faq.id} />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center">
                                        No FAQs found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
                {faqsData && faqsData.last_page > 1 && (
                    <CardFooter>
                        <div className="flex w-full items-center justify-between pt-6">
                            <div className="text-xs text-muted-foreground">
                                Showing page {faqsData.current_page} of {faqsData.last_page}
                            </div>
                            <div className="flex items-center gap-2">
                                <Button asChild variant="outline" disabled={faqsData.current_page === 1}>
                                    <Link href={`/dashboard/faqs?page=${faqsData.current_page - 1}`}>Previous</Link>
                                </Button>
                                <Button asChild variant="outline" disabled={faqsData.current_page === faqsData.last_page}>
                                    <Link href={`/dashboard/faqs?page=${faqsData.current_page + 1}`}>Next</Link>
                                </Button>
                            </div>
                        </div>
                    </CardFooter>
                )}
            </Card>
        </div>
    );
}
