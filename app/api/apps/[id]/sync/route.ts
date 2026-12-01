import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';
import { appRequest } from '@/app/lib/managed-apps';

type Context = { params: Promise<{ id: string }> };
type RemoteRequest = { notice_id?: string; request_ref?: string; title?: string; message?: string; payload?: unknown; created_at?: string; type?: string };

export async function POST(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const app = await db.orm.public.ManagedApp.where({ id: Number(id) }).first();
    if (!app) return NextResponse.json({ error: 'App not found' }, { status: 404 });
    if (!app.clientId) return NextResponse.json({ error: 'Managed app has no client linked' }, { status: 409 });

    const remote = await appRequest(app, '/api/developer/requests') as { items?: RemoteRequest[] };
    let imported = 0;
    for (const item of remote.items ?? []) {
      const externalRef = String(item.notice_id || item.request_ref || '');
      if (!externalRef) continue;
      const exists = await db.orm.public.Request.where({ managedAppId: app.id, externalRef }).first();
      if (exists) continue;
      await db.orm.public.Request.create({
        clientId: app.clientId,
        managedAppId: app.id,
        source: app.name,
        externalRef,
        title: String(item.title || 'Client request').slice(0, 200),
        description: String(item.message || '').slice(0, 10000),
        state: 'new',
        status: 'pending',
        clientCreatedAt: item.created_at ? new Date(item.created_at) : new Date(),
        lastSyncedAt: new Date(),
      });
      imported += 1;
    }

    let health = null;
    try {
      const status = await appRequest(app, '/api/developer/status') as { server_healthy?: boolean; time_date_stamp?: string; errors?: string[] };
      health = status;
      await db.orm.public.HealthCheck.create({
        clientId: app.clientId,
        checkType: 'developer_status',
        status: status.server_healthy ? 'ok' : 'error',
        details: JSON.stringify(status).slice(0, 10000),
      });
    } catch {
      // Status failure must not block request intake.
    }

    await db.orm.public.ManagedApp.where({ id: app.id }).update({ lastPolledAt: new Date() });
    return NextResponse.json({ ok: true, imported, health });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}
