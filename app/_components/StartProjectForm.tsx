'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function StartProjectForm({
  templateId,
  defaultPath,
}: {
  templateId: number;
  defaultPath: string;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formRef.current) return;

    setIsStarting(true);
    setError(null);

    const data = new FormData(formRef.current);
    const payload = {
      name: data.get('name'),
      projectName: data.get('projectName'),
      projectPath: data.get('projectPath'),
      description: data.get('description') || undefined,
      contactEmail: data.get('contactEmail') || undefined,
    };

    try {
      const response = await fetch(`/api/templates/${templateId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error ?? 'Failed to start project');
        return;
      }

      router.push(`/clients/${result.client.id}`);
      router.refresh();
    } catch {
      setError('Network error - could not reach the server');
    } finally {
      setIsStarting(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="start-name" className="block text-sm font-medium text-gray-700 mb-1">
            Client name <span className="text-red-600">*</span>
          </label>
          <input id="start-name" name="name" required placeholder="Acme Corp" className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
        </div>
        <div>
          <label htmlFor="start-project-name" className="block text-sm font-medium text-gray-700 mb-1">
            Project name <span className="text-red-600">*</span>
          </label>
          <input id="start-project-name" name="projectName" required placeholder="Acme Portal" className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
        </div>
      </div>
      <div>
        <label htmlFor="start-path" className="block text-sm font-medium text-gray-700 mb-1">
          Destination path <span className="text-red-600">*</span>
        </label>
        <input id="start-path" name="projectPath" required defaultValue={defaultPath} placeholder="/opt/dev/VibeCoding/acme" className="w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-xs focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
        <p className="mt-1 text-xs text-gray-500">Must not already exist. The template directory will be copied here.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="start-email" className="block text-sm font-medium text-gray-700 mb-1">Contact email</label>
          <input id="start-email" name="contactEmail" type="email" placeholder="ops@example.com" className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
        </div>
        <div>
          <label htmlFor="start-description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <input id="start-description" name="description" placeholder="Short description" className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
        </div>
      </div>

      {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="flex justify-end">
        <button type="submit" disabled={isStarting} className="rounded-md bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50">
          {isStarting ? 'Starting...' : 'Start project'}
        </button>
      </div>
    </form>
  );
}
