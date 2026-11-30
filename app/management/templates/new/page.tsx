import Link from 'next/link';
import TemplateForm from '@/app/_components/TemplateForm';
import { TEMPLATE_ROOT } from '@/app/lib/template-config';

export default function NewTemplatePage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/management" className="text-sm font-medium text-blue-600 hover:text-blue-900">
          ← Back to management
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">New project template</h1>
        <p className="mt-1 text-sm text-gray-600">Choose which modules are seeded when a project starts from this template.</p>
        <div className="mt-6">
          <TemplateForm mode="new" defaultTemplatePath={TEMPLATE_ROOT} />
        </div>
      </div>
    </main>
  );
}
