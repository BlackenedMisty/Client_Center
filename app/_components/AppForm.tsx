'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AppForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clients, setClients] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    fetch('/api/clients').then((r) => r.json()).then((rows) => setClients(Array.isArray(rows) ? rows : [])).catch(() => setClients([]));
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formRef.current) return;
    setIsSaving(true);
    setError(null);

    const data = new FormData(formRef.current);
    const payload = {
      name: data.get('name'),
      baseUrl: data.get('baseUrl'),
      tokenEnvName: data.get('tokenEnvName'),
      clientId: data.get('clientId') ? Number(data.get('clientId')) : null,
      tier: data.get('tier') || 'standard',
      cadenceHours: { quick: 4, daily: 24 },
    };

    try {
      const response = await fetch('/api/apps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) { setError(result.error ?? 'Failed to add app'); return; }
      router.push(`/management/apps/${result.id}`);
      router.refresh();
    } catch {
      setError('Network error - could not reach the server');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="rounded-lg bg-white p-6 shadow">
      <h2 className="text-lg font-semibold text-gray-900">Register a managed app</h2>
      <div className="mt-4 space-y-4">
        <div>
          <label htmlFor="app-name" className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
          <input id="app-name" name="name" required placeholder="Beluchis Pizza" className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
        </div>
        <div>
          <label htmlFor="app-client" className="block text-sm font-medium text-gray-700 mb-1">Client</label>
          <select id="app-client" name="clientId" defaultValue="" className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm">
            <option value="">No client linked</option>
            {clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="app-url" className="block text-sm font-medium text-gray-700 mb-1">Base URL *</label>
          <input id="app-url" name="baseUrl" required placeholder="http://localhost:3100" className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
        </div>
        <div>
          <label htmlFor="app-token" className="block text-sm font-medium text-gray-700 mb-1">Token environment variable *</label>
          <input id="app-token" name="tokenEnvName" required placeholder="BELUCHIS_DEV_TOKEN" className="w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-xs focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          <p className="mt-1 text-xs text-gray-500">Store the actual token in this application .env under that name. The token value is never saved to the database.</p>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex justify-end">
        <button type="submit" disabled={isSaving} className="rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {isSaving ? 'Adding...' : 'Add app'}
        </button>
      </div>
    </form>
  );
}
