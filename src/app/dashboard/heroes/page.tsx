import { getSession } from "@/lib/session";
import { getHeroes } from "@/lib/data";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { HeroEditor } from "@/components/dashboard/heroes/hero-editor";
import { Hero } from "@/lib/definitions";
import { AddHeroForm } from "@/components/dashboard/heroes/add-hero-form";
import { Separator } from "@/components/ui/separator";

export const dynamic = 'force-dynamic';

export default async function HeroesPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const heroes = await getHeroes(session.token);

  return (
    <div className="flex flex-col gap-6">
      <AddHeroForm />

      <Separator />

      <Card>
        <CardHeader>
            <div>
                <CardTitle className="font-headline">Manage Existing Heroes</CardTitle>
                <CardDescription>Edit or delete your existing hero sections below.</CardDescription>
            </div>
        </CardHeader>
        <CardContent>
            <Suspense fallback={<Skeleton className="h-64 w-full" />}>
                <div className="space-y-6">
                    {heroes.length > 0 ? (
                        heroes.map((hero: Hero) => (
                            <HeroEditor key={hero.id} hero={hero} />
                        ))
                    ) : (
                        <div className="flex items-center justify-center h-48 rounded-md border border-dashed">
                            <p className="text-muted-foreground">No heroes found. Add one using the form above.</p>
                        </div>
                    )}
                </div>
            </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
