import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';

type Context = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const request = await db.orm.public.Request.where({ id: Number(id) }).first();
    if (!request) return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    if (request.state !== 'new') return NextResponse.json({ error: `Request is ${request.state}, not new` }, { status: 409 });
    await db.orm.public.Request.where({ id: request.id }).update({ state: 'approved', status: 'approved' });
    const existing = await db.orm.public.Job.where({ requestId: request.id }).first();
    const job = existing ?? await db.orm.public.Job.create({ clientId: request.clientId, requestId: request.id, phase: 'planning' });
    return NextResponse.json({ ok: true, job });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
