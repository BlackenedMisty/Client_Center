import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';
import { appRequest } from '@/app/lib/managed-apps';

type Context = { params: Promise<{ id: string }> };

async function loadApp(id: string) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;
  return db.orm.public.ManagedApp.where({ id: numericId }).first();
}

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const app = await loadApp(id);
    if (!app) return NextResponse.json({ error: 'App not found' }, { status: 404 });
    return NextResponse.json(await appRequest(app, '/api/system/config'));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const app = await loadApp(id);
    if (!app) return NextResponse.json({ error: 'App not found' }, { status: 404 });
    const payload = await request.json();
    // Replace the nested app key with the remote app id (defaults to beluchis).
    const remoteId = typeof (payload as { appId?: string }).appId === 'string'
      ? (payload as { appId: string }).appId
      : 'beluchis';
    const rest = { ...(payload as Record<string, unknown>) };
    delete rest.appId;
    return NextResponse.json(await appRequest(app, '/api/system/config', {
      method: 'PATCH',
      body: JSON.stringify({ apps: { [remoteId]: rest } }),
    }));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}
