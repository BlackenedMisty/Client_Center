import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const state = searchParams.get('state');
    const clientId = searchParams.get('clientId');
    let query = db.orm.public.Request.orderBy((r) => r.createdAt.desc());
    if (state) query = query.where({ state });
    if (clientId && Number.isInteger(Number(clientId))) query = query.where({ clientId: Number(clientId) });
    return NextResponse.json(await query.all());
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
