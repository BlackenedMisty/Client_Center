'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...(options?.headers ?? {}) } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error((body as { error?: string }).error ?? `HTTP ${response.status}`);
  return body as T;
}

export default function RequestActions({ requestId, state }: { requestId: number; state: string }) {
  const router = useRouter();
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function approve() {
    setBusy(true); setError(null);
    try { await api(`/api/requests/${requestId}/approve`, { method: 'POST', body: '{}' }); router.refresh(); }
    catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  async function sendReply() {
    if (!reply.trim()) return;
    setBusy(true); setError(null);
    try { await api(`/api/requests/${requestId}/replies`, { method: 'POST', body: JSON.stringify({ body: reply }) }); setReply(''); router.refresh(); }
    catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="space-y-3">
      {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {state === 'new' && <button onClick={approve} disabled={busy} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">Approve request</button>}
      <div>
        <label htmlFor="request-reply" className="block text-sm font-medium text-gray-700">Reply to client</label>
        <textarea id="request-reply" value={reply} onChange={(e) => setReply(e.target.value)} rows={3} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" placeholder="Collected — I’ll start work…" />
        <button onClick={sendReply} disabled={busy || !reply.trim()} className="mt-2 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Send reply</button>
      </div>
    </div>
  );
}
