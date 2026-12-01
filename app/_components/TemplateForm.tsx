'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

const MODULES = [
  { key: 'requests', label: 'Requests', description: 'Feature requests and tasks' },
  { key: 'workLogs', label: 'Work logs', description: 'Time and AI-model tracking' },
  { key: 'healthChecks', label: 'Health checks', description: 'Uptime, database and error monitoring' },
  { key: 'communications', label: 'Communications', description: 'Email, meetings and notes' },
  { key: 'developer', label: 'Developer', description: 'Admin portal, health and requests' },
  { key: 'delivery', label: 'Delivery map', description: 'Leaflet zones, address wizard and street data' },
  { key: 'social', label: 'Social poster', description: 'Facebook Page and Instagram posting' },
] as const;

export type TemplateFormData = {
  id?: number;
  name: string;
  description: string;
  templatePath: string;
  modules: Record<string, boolean>;
};

export default function TemplateForm({
  mode,
  initial,
  defaultTemplatePath,
}: {
  mode: 'new' | 'edit';
  initial?: TemplateFormData;
  defaultTemplatePath: string;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formRef.current) return;

    setIsSaving(true);
    setError(null);

    const data = new FormData(formRef.current);
    const modules: Record<string, boolean> = {};
    for (const item of MODULES) {
      modules[item.key] = data.get(`module_${item.key}`) === 'on';
    }

    const payload = {
      name: data.get('name'),
      description: data.get('description') || undefined,
      templatePath: data.get('templatePath') || defaultTemplatePath,
      modules,
    };

    try {
      const url = mode === 'new' ? '/api/templates' : `/api/templates/${initial?.id}`;
      const response = await fetch(url, {
        method: mode === 'new' ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error ?? 'Failed to save template');
        return;
      }

      router.push(`/management/templates/${result.id}`);
      router.refresh();
    } catch {
      setError('Network error - could not reach the server');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="text-lg font-semibold text-gray-900">Template details</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="template-name" className="block text-sm font-medium text-gray-700 mb-1">
              Name <span className="text-red-600">*</span>
            </label>
            <input
              id="template-name"
              name="name"
              required
              defaultValue={initial?.name ?? ''}
              placeholder="Standard client project"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="template-description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="template-description"
              name="description"
              rows={2}
              defaultValue={initial?.description ?? ''}
              placeholder="What this template is for"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="template-path" className="block text-sm font-medium text-gray-700 mb-1">
              Template directory
            </label>
            <input
              id="template-path"
              name="templatePath"
              defaultValue={initial?.templatePath ?? defaultTemplatePath}
              className="w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-xs focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="text-lg font-semibold text-gray-900">Modules to seed on start</h2>
        <p className="mt-1 text-sm text-gray-600">Only enabled modules are queried and seeded for new projects.</p>
        <div className="mt-4 space-y-3">
          {MODULES.map((module) => (
            <label key={module.key} className="flex items-start gap-3 rounded-md border border-gray-200 p-3">
              <input
                type="checkbox"
                name={`module_${module.key}`}
                defaultChecked={initial?.modules?.[module.key] === true}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span>
                <span className="block text-sm font-medium text-gray-900">{module.label}</span>
                <span className="block text-sm text-gray-500">{module.description}</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : mode === 'new' ? 'Create template' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
