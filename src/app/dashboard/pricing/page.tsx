import { getSession } from "@/lib/session";
import { getPricingTables } from "@/lib/data";
import { redirect } from "next/navigation";
import { PricingEditor } from "@/components/dashboard/pricing/pricing-editor";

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
                    <p className="text-muted-foreground">Add, edit, or remove pricing tiers dynamically.</p>
                </div>
            </div>
            <PricingEditor initialData={pricingData || []} />
        </div>
    );
}
