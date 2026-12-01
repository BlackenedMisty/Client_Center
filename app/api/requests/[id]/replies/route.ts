import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';
import { appRequest } from '@/app/lib/managed-apps';

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const body = await request.json() as { body?: string };
    const content = String(body.body || '').trim();
    if (!content) return NextResponse.json({ error: 'body is required' }, { status: 400 });
    const requestRow = await db.orm.public.Request.where({ id: Number(id) }).first();
    if (!requestRow) return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    if (!requestRow.managedAppId) return NextResponse.json({ error: 'Request has no managed app' }, { status: 409 });
    const app = await db.orm.public.ManagedApp.where({ id: requestRow.managedAppId }).first();
    if (!app || !requestRow.externalRef) return NextResponse.json({ error: 'Managed app not found' }, { status: 409 });

    await appRequest(app, `/api/developer/requests/${encodeURIComponent(requestRow.externalRef)}/replies`, {
      method: 'POST',
      body: JSON.stringify({ body: content }),
    });
    const communication = await db.orm.public.Communication.create({
      clientId: requestRow.clientId,
      requestId: requestRow.id,
      direction: 'outbound',
      messageType: 'developer_reply',
      subject: requestRow.title,
      content,
      deliveryStatus: 'sent',
      deliveredAt: new Date(),
    });
    return NextResponse.json({ ok: true, communication }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}
