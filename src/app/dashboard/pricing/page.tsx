import { getSession } from "@/lib/session";
import { getPricingTables } from "@/lib/data";
import { redirect } from "next/navigation";
import { PricingEditor } from "@/components/dashboard/pricing/pricing-form";
import { PricingTable } from "@/lib/definitions";

export const dynamic = 'force-dynamic';

export default async function PricingPage() {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    const pricingData: PricingTable[] = await getPricingTables(session.token) || [];

    return (
        <div className="flex flex-col gap-6">
            <h2 className="font-headline text-2xl font-bold tracking-tight">Manage Pricing</h2>
            <PricingEditor pricing={pricingData} />
        </div>
    );
}

    