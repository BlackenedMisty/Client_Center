import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { db } from '@/src/prisma/db';
import AppControl from '@/app/_components/AppControl';

type Props = { params: Promise<{ id: string }> };

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading app...</div>}>
      <AppDetail params={params} />
    </Suspense>
  );
}

async function AppDetail({ params }: Props) {
  await connection();
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  const app = await db.orm.public.ManagedApp.where({ id: numericId }).first();
  if (!app) notFound();

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/management/apps" className="text-sm font-medium text-blue-600 hover:text-blue-900">
          ← Back to managed apps
        </Link>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{app.name}</h1>
            <p className="mt-1 font-mono text-xs text-gray-500">{app.baseUrl}</p>
          </div>
          <span className="text-xs text-gray-400">Token: {app.tokenEnvName}</span>
        </div>
        <div className="mt-6">
          <AppControl appId={app.id} appName={app.name} />
        </div>
      </div>
    </main>
  );
}
