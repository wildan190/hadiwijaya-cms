import { getSession } from "@/lib/session";
import { getLayanans } from "@/lib/data";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { ActionButtons } from "@/components/dashboard/layanans/action-buttons";
import Image from 'next/image';

export const dynamic = 'force-dynamic';
const API_DOMAIN = 'https://opposed-eddie-roll-next.trycloudflare.com';

export default async function LayanansPage() {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }
    
    const layanans = await getLayanans(session.token);

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="font-headline text-2xl font-bold tracking-tight">Manage Layanan</h2>
                    <p className="text-muted-foreground">A list of all your services.</p>
                </div>
                <Button asChild>
                    <Link href="/dashboard/layanans/create">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add New Layanan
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
                                <TableHead>Name</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead className="w-[100px] text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {layanans && layanans.length > 0 ? (
                                layanans.map((layanan, index) => (
                                    <TableRow key={layanan.id}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>
                                            {layanan.picture1 ? (
                                                <div className="relative h-16 w-16 overflow-hidden rounded-md">
                                                     <Image
                                                        src={`${API_DOMAIN}/storage/${layanan.picture1}`}
                                                        alt={layanan.name}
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
                                        <TableCell className="font-medium max-w-sm truncate">{layanan.name}</TableCell>
                                        <TableCell>{layanan.location || 'N/A'}</TableCell>
                                        <TableCell>{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(layanan.price)}</TableCell>
                                        <TableCell className="text-right">
                                            <ActionButtons layananId={layanan.id} />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center">
                                        No layanans found.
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
