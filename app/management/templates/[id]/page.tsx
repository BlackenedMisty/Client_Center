import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { db } from '@/src/prisma/db';
import TemplateForm, { type TemplateFormData } from '@/app/_components/TemplateForm';
import StartProjectForm from '@/app/_components/StartProjectForm';
import { TEMPLATE_ROOT, normalizeModules } from '@/app/lib/template-config';

type Props = { params: Promise<{ id: string }> };

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading template...</div>}>
      <TemplateDetail params={params} />
    </Suspense>
  );
}

async function TemplateDetail({ params }: Props) {
  await connection();

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  const template = await db.orm.public.ProjectTemplate.where({ id: numericId }).first();
  if (!template) notFound();

  const initial: TemplateFormData = {
    id: template.id,
    name: template.name,
    description: template.description ?? '',
    templatePath: template.templatePath ?? TEMPLATE_ROOT,
    modules: normalizeModules(template.modules ?? {}),
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/management" className="text-sm font-medium text-blue-600 hover:text-blue-900">
          ← Back to management
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">{template.name}</h1>
        <p className="mt-1 text-sm text-gray-600">Edit module toggles or start a new project from this template.</p>

        <div className="mt-6">
          <TemplateForm mode="edit" initial={initial} defaultTemplatePath={TEMPLATE_ROOT} />
        </div>

        <section className="mt-10 rounded-lg bg-white p-6 shadow">
          <h2 className="text-lg font-semibold text-gray-900">Start a new project</h2>
          <p className="mt-1 text-sm text-gray-600">Copies the template directory and seeds the enabled modules.</p>
          <div className="mt-4">
            <StartProjectForm templateId={template.id} defaultPath="" />
          </div>
        </section>
      </div>
    </main>
  );
}
