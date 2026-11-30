import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { db } from '@/src/prisma/db';
import { normalizeModules } from '@/app/lib/template-config';

type Props = { params: Promise<{ id: string }> };

function StatusBadge({ status }: { status: string }) {
  const isActive = status === 'active';
  return (
    <span
      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
        isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
      }`}
    >
      {status}
    </span>
  );
}

function DetailField({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="border-b border-gray-100 py-3 last:border-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-1 text-sm text-gray-900">{value || <span className="text-gray-400">Not set</span>}</dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-24 rounded bg-gray-200" />
          <div className="h-8 w-64 rounded bg-gray-200" />
          <div className="h-64 rounded-lg bg-gray-200" />
        </div>
      </div>
    </main>
  );
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ClientDetail params={params} />
    </Suspense>
  );
}

async function ClientDetail({ params }: Props) {
  await connection();

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  const client = await db.orm.public.Client.where({ id: numericId }).first();
  if (!client) notFound();

  const template = client.templateId
    ? await db.orm.public.ProjectTemplate.where({ id: client.templateId }).first()
    : null;
  const enabled = normalizeModules(template?.modules ?? {});

  const [requests, workLogs, healthChecks, communications] = await Promise.all([
    enabled.requests ? db.orm.public.Request.where({ clientId: numericId }).all() : Promise.resolve([]),
    enabled.workLogs ? db.orm.public.WorkLog.where({ clientId: numericId }).all() : Promise.resolve([]),
    enabled.healthChecks ? db.orm.public.HealthCheck.where({ clientId: numericId }).all() : Promise.resolve([]),
    enabled.communications ? db.orm.public.Communication.where({ clientId: numericId }).all() : Promise.resolve([]),
  ]);

  const stats = [
    ...(enabled.requests ? [{ label: 'Requests', value: requests.length }] : []),
    ...(enabled.workLogs ? [{ label: 'Work logs', value: workLogs.length }] : []),
    ...(enabled.healthChecks ? [{ label: 'Health checks', value: healthChecks.length }] : []),
    ...(enabled.communications ? [{ label: 'Messages', value: communications.length }] : []),
    { label: 'Client ID', value: `#${client.id}` },
  ];

  const formatDate = (date: Date) =>
    new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(date);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/" className="text-sm font-medium text-blue-600 hover:text-blue-900">
          ← Back to clients
        </Link>

        <div className="mt-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{client.name}</h1>
            <p className="mt-1 text-sm text-gray-600">Client details and current status</p>
          </div>
          <StatusBadge status={client.status} />
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-lg bg-white p-5 shadow">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        {template && (
          <p className="mt-3 text-xs text-gray-500">
            Template: <span className="font-medium text-gray-700">{template.name}</span>
          </p>
        )}

        <section className="mt-6 rounded-lg bg-white p-6 shadow">
          <h2 className="text-lg font-semibold text-gray-900">Project &amp; contact</h2>
          <dl className="mt-2">
            <DetailField label="Project name" value={client.projectName} />
            <DetailField label="Project path" value={client.projectPath} />
            <DetailField label="Description" value={client.description} />
            <DetailField label="Website" value={client.websiteUrl} />
            <DetailField label="Contact email" value={client.contactEmail} />
            <DetailField label="Contact phone" value={client.contactPhone} />
            <DetailField label="Created" value={formatDate(new Date(client.createdAt))} />
            <DetailField label="Last updated" value={formatDate(new Date(client.updatedAt))} />
          </dl>
        </section>
      </div>
    </main>
  );
}
