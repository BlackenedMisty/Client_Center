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
    return NextResponse.json(await appRequest(app, '/api/system/checks'));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}

export async function POST(request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const app = await loadApp(id);
    if (!app) return NextResponse.json({ error: 'App not found' }, { status: 404 });
    const body = await request.json().catch(() => ({}));
    const kind = (body as { kind?: string }).kind === 'daily' ? 'daily' : 'quick';
    return NextResponse.json(await appRequest(app, '/api/system/checks/run', {
      method: 'POST',
      body: JSON.stringify({ kind }),
    }));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}
