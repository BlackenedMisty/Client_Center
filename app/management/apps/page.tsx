import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { db } from '@/src/prisma/db';
import AppForm from '@/app/_components/AppForm';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading apps...</div>}>
      <Apps />
    </Suspense>
  );
}

async function Apps() {
  await connection();
  const apps = await db.orm.public.ManagedApp.orderBy((a) => a.id.asc()).all();

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/management" className="text-sm font-medium text-blue-600 hover:text-blue-900">
          ← Back to management
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Managed apps</h1>
        <p className="mt-1 text-sm text-gray-600">Applications we monitor and support, with per-app check cadence.</p>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            {apps.length ? apps.map((app) => (
              <Link key={app.id} href={`/management/apps/${app.id}`} className="block rounded-lg bg-white p-5 shadow hover:shadow-md">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">{app.name}</h2>
                  <span className="text-xs text-gray-400">#{app.id}</span>
                </div>
                <p className="mt-1 truncate font-mono text-xs text-gray-500">{app.baseUrl}</p>
                <p className="mt-2 text-xs text-gray-400">Tier: {app.tier} · Token: {app.tokenEnvName}</p>
              </Link>
            )) : <div className="rounded-lg bg-white p-8 text-center text-sm text-gray-500 shadow">No managed apps yet.</div>}
          </div>
          <AppForm />
        </div>
      </div>
    </main>
  );
}
