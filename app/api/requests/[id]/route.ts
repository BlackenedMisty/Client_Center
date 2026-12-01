import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const request = await db.orm.public.Request.where({ id: Number(id) }).first();
    if (!request) return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    const [client, jobs, communications] = await Promise.all([
      db.orm.public.Client.where({ id: request.clientId }).first(),
      db.orm.public.Job.where({ requestId: request.id }).all(),
      db.orm.public.Communication.where({ requestId: request.id }).all(),
    ]);
    return NextResponse.json({ request, client, jobs, communications });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
