import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { db } from '@/src/prisma/db';

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading management...</div>}>
      <Management />
    </Suspense>
  );
}

async function Management() {
  await connection();
  const templates = await db.orm.public.ProjectTemplate.orderBy((t) => t.id.asc()).all();

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Management</h1>
            <p className="mt-1 text-sm text-gray-600">Project templates and module toggles</p>
          </div>
          <div className="flex gap-3">
            <Link href="/" className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white">
              Back to clients
            </Link>
            <Link href="/requests" className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white">
              Requests
            </Link>
            <Link href="/management/apps" className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white">
              Managed apps
            </Link>
            <Link href="/management/templates/new" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
              + New template
            </Link>
          </div>
        </div>

        {templates.length === 0 ? (
          <div className="mt-8 rounded-lg bg-white p-12 text-center shadow">
            <p className="text-gray-500">No templates yet. Create one to define which modules new projects get.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => (
              <Link
                key={template.id}
                href={`/management/templates/${template.id}`}
                className="block rounded-lg bg-white p-5 shadow hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">{template.name}</h2>
                  <span className="text-xs text-gray-400">#{template.id}</span>
                </div>
                <p className="mt-1 text-sm text-gray-600">{template.description || 'No description'}</p>
                <p className="mt-3 truncate font-mono text-xs text-gray-400">{template.templatePath}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
