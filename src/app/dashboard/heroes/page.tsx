import { getSession } from "@/lib/session";
import { getHeroes } from "@/lib/data";
import { redirect } from "next/navigation";
import { HeroEditor } from "@/components/dashboard/heroes/hero-editor";

export const dynamic = 'force-dynamic';

export default async function HeroesPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  // Fetch all heroes, but we will assume we only edit the first one.
  const heroes = await getHeroes(session.token);
  const heroToEdit = heroes[0] || null;

  return (
    <div className="flex flex-col gap-6">
      <h2 className="font-headline text-2xl font-bold tracking-tight">Manage Hero Section</h2>
      <HeroEditor hero={heroToEdit} />
    </div>
  );
}
