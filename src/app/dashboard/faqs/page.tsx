import { getSession } from "@/lib/session";
import { getFaqs } from "@/lib/data";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { ActionButtons } from "@/components/dashboard/faqs/action-buttons";

export const dynamic = 'force-dynamic';

export default async function FaqsPage() {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const faqs = await getFaqs(session.token);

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
                                <TableHead className="w-[50px]">No.</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Question</TableHead>
                                <TableHead className="w-[100px] text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {faqs && faqs.length > 0 ? (
                                faqs.map((faq, index) => (
                                    <TableRow key={faq.id}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell className="font-medium">{faq.category}</TableCell>
                                        <TableCell>{faq.question}</TableCell>
                                        <TableCell className="text-right">
                                            <ActionButtons faqId={faq.id} />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center">
                                        No FAQs found.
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
