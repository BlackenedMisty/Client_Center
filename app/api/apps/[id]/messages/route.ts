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
    return NextResponse.json(await appRequest(app, '/api/developer/messages'));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}

export async function POST(request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const app = await loadApp(id);
    if (!app) return NextResponse.json({ error: 'App not found' }, { status: 404 });
    const payload = await request.json();
    return NextResponse.json(await appRequest(app, '/api/developer/messages', {
      method: 'POST',
      body: JSON.stringify(payload),
    }), { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}
