import { getSession } from "@/lib/session";
import { getPricingTables } from "@/lib/data";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, X } from "lucide-react";
import Link from "next/link";
import { ActionButtons } from "@/components/dashboard/pricing/action-buttons";

export const dynamic = 'force-dynamic';

export default async function PricingPage() {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const pricingData = await getPricingTables(session.token);

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                 <div>
                    <h2 className="font-headline text-2xl font-bold tracking-tight">Manage Pricing</h2>
                    <p className="text-muted-foreground">A list of all pricing tiers.</p>
                </div>
                <Button asChild>
                    <Link href="/dashboard/pricing/create">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add New Price
                    </Link>
                </Button>
            </div>
            <Card>
                <CardContent className="pt-6">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Size</TableHead>
                                <TableHead>Alat Berat Hydraulic</TableHead>
                                <TableHead>Mini Crane</TableHead>
                                <TableHead>Straus Pile</TableHead>
                                <TableHead className="w-[100px] text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pricingData && pricingData.length > 0 ? (
                                pricingData.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="font-medium">{item.size}</TableCell>
                                        <TableCell>
                                            {item.alat_berat_hydraulic ? item.alat_berat_hydraulic : <X className="h-4 w-4 text-destructive" />}
                                        </TableCell>
                                        <TableCell>
                                            {item.mini_crane ? item.mini_crane : <X className="h-4 w-4 text-destructive" />}
                                        </TableCell>
                                        <TableCell>
                                            {item.straus_pile ? item.straus_pile : <X className="h-4 w-4 text-destructive" />}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <ActionButtons pricingId={item.id} />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center">
                                        No pricing data found.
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