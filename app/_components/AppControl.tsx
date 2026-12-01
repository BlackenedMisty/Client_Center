'use client';

import { useEffect, useState } from 'react';

type Reply = { id: string; from: string; body: string; createdAt: string };
type DevMessage = {
  id: string;
  from: string;
  subject: string;
  body: string;
  status: string;
  createdAt: string;
  replies: Reply[];
};
type RemoteRequest = { notice_id?: string; request_ref?: string; title?: string; message?: string; type?: string; status?: string; created_at?: string; replies?: { from: string; body: string; created_at: string }[] };
type Info = {
  app: string;
  at: string;
  requests?: RemoteRequest[];
  messages: { messages: DevMessage[] };
  checks: {
    lastQuickAt?: string | null;
    lastDailyAt?: string | null;
    results?: {
      quick?: { errors?: { count?: number; lines?: string[] }; db?: { ok?: boolean; latencyMs?: number }; paygate?: { enabled?: boolean } };
      daily?: { uptime?: { processUptimeSeconds?: number }; resources?: { averages?: { cpuPct?: number; ramPct?: number; diskUsedPct?: number }; diskFreeGb?: number } };
    };
  };
  config: { apps: Record<string, { name?: string; enabled?: boolean; tier?: string; cadenceHours?: { quick?: number; daily?: number } }> };
};

async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options?.headers ?? {}) },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error((body as { error?: string }).error ?? `HTTP ${response.status}`);
  return body as T;
}

export default function AppControl({ appId, appName }: { appId: number; appName: string }) {
  const [info, setInfo] = useState<Info | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api<Info>(`/api/apps/${appId}/info`)
      .then((data) => { if (!cancelled) setInfo(data); })
      .catch((err: Error) => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, [appId, refreshKey]);

  const load = () => {
    setError(null);
    setRefreshKey((key) => key + 1);
  };

  const remoteId = info?.app || 'beluchis';
  const remoteConfig = info?.config?.apps?.[remoteId];
  const quick = info?.checks?.results?.quick;
  const daily = info?.checks?.results?.daily;
  const messages = info?.messages?.messages ?? [];

  async function saveConfig() {
    const quickHours = Number((document.getElementById('cfg-quick') as HTMLInputElement)?.value);
    const dailyHours = Number((document.getElementById('cfg-daily') as HTMLInputElement)?.value);
    const tier = (document.getElementById('cfg-tier') as HTMLInputElement)?.value || 'standard';
    const enabled = (document.getElementById('cfg-enabled') as HTMLInputElement)?.checked ?? true;
    setBusy(true);
    try {
      await api(`/api/apps/${appId}/config`, {
        method: 'PATCH',
        body: JSON.stringify({ appId: remoteId, cadenceHours: { quick: quickHours, daily: dailyHours }, tier, enabled }),
      });
      await load();
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }

  async function runCheck(kind: 'quick' | 'daily') {
    setBusy(true);
    try {
      await api(`/api/apps/${appId}/checks`, { method: 'POST', body: JSON.stringify({ kind }) });
      await load();
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }

  async function syncRequests() {
    setBusy(true); setError(null);
    try { await api(`/api/apps/${appId}/sync`, { method: 'POST', body: '{}' }); await load(); }
    catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  async function reply(messageId: string) {
    const body = window.prompt('Reply to the app owner:');
    if (!body?.trim()) return;
    setBusy(true);
    try {
      await api(`/api/apps/${appId}/messages/${encodeURIComponent(messageId)}/replies`, {
        method: 'POST',
        body: JSON.stringify({ body }),
      });
      await load();
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {!info && !error && <p className="text-sm text-gray-500">Connecting to {appName}...</p>}

      {info && (
        <>
          <section className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold text-gray-900">Check cadence</h2>
            <p className="mt-1 text-sm text-gray-600">Intervals are editable here and take effect on the next scheduler tick.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="cfg-quick" className="block text-sm font-medium text-gray-700 mb-1">Quick checks (hours)</label>
                <input id="cfg-quick" type="number" min="1" max="8760" defaultValue={remoteConfig?.cadenceHours?.quick ?? 4} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="cfg-daily" className="block text-sm font-medium text-gray-700 mb-1">Daily report (hours)</label>
                <input id="cfg-daily" type="number" min="1" max="8760" defaultValue={remoteConfig?.cadenceHours?.daily ?? 24} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label htmlFor="cfg-tier" className="block text-sm font-medium text-gray-700 mb-1">Tier</label>
                <input id="cfg-tier" defaultValue={remoteConfig?.tier ?? 'standard'} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm text-gray-700">
              <input id="cfg-enabled" type="checkbox" defaultChecked={remoteConfig?.enabled !== false} /> Checks enabled
            </label>
            <div className="mt-4 flex gap-3">
              <button onClick={saveConfig} disabled={busy} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">Save cadence</button>
              <button onClick={() => runCheck('quick')} disabled={busy} className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Run quick check</button>
              <button onClick={() => runCheck('daily')} disabled={busy} className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Run daily check</button>
              <button onClick={load} className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Refresh</button>
            </div>
          </section>

          <section className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold text-gray-900">Latest system check</h2>
            <p className="mt-1 text-xs text-gray-500">Quick: {info.checks?.lastQuickAt ?? 'never'} · Daily: {info.checks?.lastDailyAt ?? 'never'}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Database" value={quick?.db?.ok ? 'OK' : 'DOWN'} detail={quick?.db?.latencyMs != null ? `${quick.db.latencyMs}ms` : undefined} good={quick?.db?.ok === true} />
              <Stat label="PayGate" value={quick?.paygate?.enabled ? 'Enabled' : 'Disabled'} good={quick?.paygate?.enabled === true} />
              <Stat label="Log errors" value={String(quick?.errors?.count ?? 0)} good={(quick?.errors?.count ?? 0) === 0} />
              <Stat label="Uptime" value={daily?.uptime?.processUptimeSeconds != null ? `${Math.round(daily.uptime.processUptimeSeconds / 3600)}h` : '—'} />
              <Stat label="CPU avg" value={daily?.resources?.averages?.cpuPct != null ? `${daily.resources.averages.cpuPct}%` : '—'} />
              <Stat label="RAM avg" value={daily?.resources?.averages?.ramPct != null ? `${daily.resources.averages.ramPct}%` : '—'} />
              <Stat label="Disk free" value={daily?.resources?.diskFreeGb != null ? `${daily.resources.diskFreeGb} GB` : '—'} />
            </div>
            {quick?.errors?.lines?.length ? (
              <pre className="mt-4 max-h-64 overflow-auto whitespace-pre-wrap rounded bg-gray-50 p-3 text-xs text-gray-700">{quick.errors.lines.join('\n')}</pre>
            ) : null}
          </section>

          <section className="rounded-lg bg-white p-6 shadow">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Client requests</h2>
                <p className="mt-1 text-xs text-gray-500">Collected from the app’s DevDir notices.</p>
              </div>
              <button onClick={syncRequests} disabled={busy} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">Sync requests</button>
            </div>
            {(info.requests ?? []).length ? (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="text-xs uppercase text-gray-500"><tr><th className="py-2">When</th><th>Type</th><th>Subject</th><th>Message</th><th>Status</th></tr></thead>
                  <tbody>
                    {(info.requests ?? []).map((item) => (
                      <tr key={item.notice_id || item.request_ref} className="border-t border-gray-100 align-top">
                        <td className="py-2 text-gray-500">{item.created_at ?? '—'}</td>
                        <td>{item.type ?? 'request'}</td>
                        <td className="font-medium">{item.title ?? '—'}</td>
                        <td>{item.message ?? ''}{(item.replies ?? []).map((r) => <div key={r.created_at} className="mt-1 text-gray-500"><b>{r.from}</b>: {r.body}</div>)}</td>
                        <td>{item.status ?? 'new'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="mt-3 text-sm text-gray-500">No client requests yet.</p>}
          </section>

          <section className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold text-gray-900">Developer messages</h2>
            {messages.length ? (
              <div className="mt-4 space-y-3">
                {messages.map((message) => (
                  <div key={message.id} className="rounded-md border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                      <b className="text-sm text-gray-900">{message.subject}</b>
                      <span className="text-xs text-gray-500">{message.status}</span>
                    </div>
                    <p className="mt-1 text-sm text-gray-700">{message.body}</p>
                    <p className="mt-1 text-xs text-gray-400">From {message.from} · {message.createdAt}</p>
                    {(message.replies || []).map((replyItem) => (
                      <div key={replyItem.id} className="mt-2 border-l-2 border-blue-500 pl-3 text-sm text-gray-700">
                        <b className="text-xs">{replyItem.from}</b> · <span className="text-xs text-gray-400">{replyItem.createdAt}</span>
                        <p>{replyItem.body}</p>
                      </div>
                    ))}
                    <button onClick={() => reply(message.id)} disabled={busy} className="mt-3 rounded border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Reply</button>
                  </div>
                ))}
              </div>
            ) : <p className="mt-3 text-sm text-gray-500">No messages from this app yet.</p>}
          </section>
        </>
      )}
    </div>
  );
}

function Stat({ label, value, detail, good }: { label: string; value: string; detail?: string; good?: boolean }) {
  const tone = good === undefined ? 'text-gray-900' : good ? 'text-green-700' : 'text-red-700';
  return (
    <div className="rounded-md bg-gray-50 p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${tone}`}>{value}</p>
      {detail && <p className="text-xs text-gray-400">{detail}</p>}
    </div>
  );
}
