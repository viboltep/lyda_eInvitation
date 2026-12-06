import React from 'react';
import AdminLayoutClient from './AdminLayoutClient';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  return <AdminLayoutClient currentUser={user}>{children}</AdminLayoutClient>;
}
