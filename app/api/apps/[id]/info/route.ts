import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';
import { appRequest } from '@/app/lib/managed-apps';

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const app = await db.orm.public.ManagedApp.where({ id: Number(id) }).first();
    if (!app) return NextResponse.json({ error: 'App not found' }, { status: 404 });
    const info = await appRequest(app, '/api/developer/info');
    return NextResponse.json(info);
  } catch (error) {
    console.error('Error fetching app info:', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}
