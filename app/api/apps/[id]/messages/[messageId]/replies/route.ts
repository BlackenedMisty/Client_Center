import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';
import { appRequest } from '@/app/lib/managed-apps';

type Context = { params: Promise<{ id: string; messageId: string }> };

export async function POST(request: Request, { params }: Context) {
  try {
    const { id, messageId } = await params;
    const app = await db.orm.public.ManagedApp.where({ id: Number(id) }).first();
    if (!app) return NextResponse.json({ error: 'App not found' }, { status: 404 });
    const payload = await request.json();
    return NextResponse.json(await appRequest(app, `/api/developer/messages/${encodeURIComponent(messageId)}/replies`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }), { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}
