import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { db } from '@/src/prisma/db';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading requests...</div>}>
      <Requests />
    </Suspense>
  );
}

async function Requests() {
  await connection();
  const [requests, clients, apps] = await Promise.all([
    db.orm.public.Request.orderBy((r) => r.createdAt.desc()).all(),
    db.orm.public.Client.all(),
    db.orm.public.ManagedApp.all(),
  ]);
  const clientNames = new Map(clients.map((c) => [c.id, c.name]));
  const appNames = new Map(apps.map((a) => [a.id, a.name]));

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Client requests</h1>
            <p className="mt-1 text-sm text-gray-600">Requests collected from client developer APIs.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/" className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white">Clients</Link>
            <Link href="/management/apps" className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white">Managed apps</Link>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-lg bg-white shadow">
          {requests.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-gray-500">No requests yet. Sync a managed app to collect them.</div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['When', 'Client', 'App', 'Request', 'State', ''].map((h) => <th key={h} className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {requests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-500">{request.createdAt.toISOString()}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{clientNames.get(request.clientId) ?? `#${request.clientId}`}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{request.managedAppId ? appNames.get(request.managedAppId) ?? `#${request.managedAppId}` : '—'}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="font-medium text-gray-900">{request.title}</div>
                      <div className="max-w-md truncate text-gray-500">{request.description}</div>
                    </td>
                    <td className="px-6 py-4"><span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">{request.state}</span></td>
                    <td className="px-6 py-4 text-right text-sm"><Link href={`/requests/${request.id}`} className="text-blue-600 hover:text-blue-900">Open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}
