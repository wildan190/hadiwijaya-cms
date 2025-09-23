import * as React from 'react';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { DashboardClientLayout } from '@/components/dashboard/dashboard-client-layout';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  return (
    <DashboardClientLayout session={session}>{children}</DashboardClientLayout>
  );
}
