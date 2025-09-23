import { getSession } from "@/lib/session";
import { getHeroes } from "@/lib/data";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import HeroesTable from "@/components/dashboard/heroes/heroes-table";
import { AddHeroButton } from "@/components/dashboard/heroes/add-hero-button";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export const dynamic = 'force-dynamic';

export default async function HeroesPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const heroes = await getHeroes(session.token);

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-headline">Manage Heroes</CardTitle>
          <AddHeroButton />
        </CardHeader>
        <CardContent>
            <Suspense fallback={<Skeleton className="h-64 w-full" />}>
                <HeroesTable data={heroes} />
            </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
