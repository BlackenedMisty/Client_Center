import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { db } from '@/src/prisma/db';
import RequestActions from '@/app/_components/RequestActions';

type Props = { params: Promise<{ id: string }> };

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading request...</div>}>
      <RequestDetail params={params} />
    </Suspense>
  );
}

async function RequestDetail({ params }: Props) {
  await connection();
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();
  const request = await db.orm.public.Request.where({ id: numericId }).first();
  if (!request) notFound();
  const [client, app, jobs, communications] = await Promise.all([
    db.orm.public.Client.where({ id: request.clientId }).first(),
    request.managedAppId ? db.orm.public.ManagedApp.where({ id: request.managedAppId }).first() : null,
    db.orm.public.Job.where({ requestId: request.id }).all(),
    db.orm.public.Communication.where({ requestId: request.id }).all(),
  ]);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/requests" className="text-sm font-medium text-blue-600 hover:text-blue-900">← Back to requests</Link>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{request.title}</h1>
            <p className="mt-1 text-sm text-gray-500">{client?.name ?? `Client #${request.clientId}`} · {app?.name ?? 'Manual'} · {request.externalRef ?? 'local'}</p>
          </div>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold uppercase text-gray-700">{request.state}</span>
        </div>

        <section className="mt-6 rounded-lg bg-white p-6 shadow">
          <h2 className="text-lg font-semibold text-gray-900">Request</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">{request.description || 'No description'}</p>
          <p className="mt-3 text-xs text-gray-400">Created {request.createdAt.toISOString()} · Updated {request.updatedAt.toISOString()}</p>
        </section>

        <section className="mt-6 rounded-lg bg-white p-6 shadow">
          <h2 className="text-lg font-semibold text-gray-900">Actions</h2>
          <RequestActions requestId={request.id} state={request.state} />
        </section>

        <section className="mt-6 rounded-lg bg-white p-6 shadow">
          <h2 className="text-lg font-semibold text-gray-900">Job</h2>
          {jobs.length === 0 ? <p className="mt-2 text-sm text-gray-500">No job yet.</p> : jobs.map((job) => (
            <div key={job.id} className="mt-3 rounded-md border border-gray-200 p-3 text-sm">
              <div className="flex justify-between"><b>Job #{job.id}</b><span>{job.phase}</span></div>
              <p className="mt-1 text-gray-500">Branch: {job.branch ?? '—'} · Commit: {job.commitSha ?? '—'} · Pushed: {job.pushed ? 'yes' : 'no'}</p>
              {job.testResult ? <pre className="mt-2 overflow-auto rounded bg-gray-50 p-2 text-xs">{JSON.stringify(job.testResult, null, 2)}</pre> : null}
            </div>
          ))}
        </section>

        <section className="mt-6 rounded-lg bg-white p-6 shadow">
          <h2 className="text-lg font-semibold text-gray-900">Communications</h2>
          {communications.length === 0 ? <p className="mt-2 text-sm text-gray-500">No messages yet.</p> : communications.map((communication) => (
            <div key={communication.id} className="mt-3 border-l-2 border-blue-500 pl-3 text-sm">
              <b>{communication.direction} · {communication.messageType}</b>
              <p className="whitespace-pre-wrap text-gray-700">{communication.content}</p>
              <p className="text-xs text-gray-400">{communication.sentAt.toISOString()}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
