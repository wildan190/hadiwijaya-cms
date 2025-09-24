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

    const renderPrice = (price: string | null) => {
        if (!price || price.trim() === '') {
            return <X className="h-5 w-5 text-red-500 mx-auto" />;
        }
        return price;
    };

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
                        Add New Pricing
                    </Link>
                </Button>
            </div>
            <Card>
                <CardContent className="pt-6">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]">No.</TableHead>
                                <TableHead>Size</TableHead>
                                <TableHead className="text-center">Alat Berat Hydraulic</TableHead>
                                <TableHead className="text-center">Mini Crane</TableHead>
                                <TableHead className="text-center">Straus Pile</TableHead>
                                <TableHead className="w-[100px] text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pricingData && pricingData.length > 0 ? (
                                pricingData.map((item, index) => (
                                    <TableRow key={item.id}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell className="font-medium">{item.size}</TableCell>
                                        <TableCell className="text-center">{renderPrice(item.alat_berat_hydraulic)}</TableCell>
                                        <TableCell className="text-center">{renderPrice(item.mini_crane)}</TableCell>
                                        <TableCell className="text-center">{renderPrice(item.straus_pile)}</TableCell>
                                        <TableCell className="text-right">
                                            <ActionButtons pricingId={item.id} />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center">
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
