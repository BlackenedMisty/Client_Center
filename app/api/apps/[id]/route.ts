import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const app = await db.orm.public.ManagedApp.where({ id: Number(id) }).first();
    if (!app) return NextResponse.json({ error: 'App not found' }, { status: 404 });
    return NextResponse.json(app);
  } catch (error) {
    console.error('Error fetching app:', error);
    return NextResponse.json({ error: 'Failed to fetch app' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const numericId = Number(id);
    const existing = await db.orm.public.ManagedApp.where({ id: numericId }).first();
    if (!existing) return NextResponse.json({ error: 'App not found' }, { status: 404 });

    const body = await request.json();
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: 'body must be an object' }, { status: 400 });
    }
    const input = body as Record<string, unknown>;
    const update: Record<string, unknown> = {};

    for (const field of ['name', 'baseUrl', 'tokenEnvName'] as const) {
      if (input[field] !== undefined) {
        if (typeof input[field] !== 'string' || (input[field] as string).trim() === '') {
          return NextResponse.json({ error: `${field} must be a non-empty string` }, { status: 400 });
        }
        update[field] = field === 'baseUrl'
          ? (input[field] as string).trim().replace(/\/$/, '')
          : (input[field] as string).trim();
      }
    }
    if (input.clientId !== undefined) {
      if (input.clientId === null || input.clientId === '') update.clientId = null;
      else if (Number.isInteger(Number(input.clientId)) && Number(input.clientId) > 0) update.clientId = Number(input.clientId);
      else return NextResponse.json({ error: 'clientId must be a positive integer or null' }, { status: 400 });
    }
    if (input.tier !== undefined) {
      if (typeof input.tier !== 'string') return NextResponse.json({ error: 'tier must be a string' }, { status: 400 });
      update.tier = input.tier.trim() || 'standard';
    }
    if (input.enabled !== undefined) {
      if (typeof input.enabled !== 'boolean') return NextResponse.json({ error: 'enabled must be boolean' }, { status: 400 });
      update.enabled = input.enabled;
    }
    if (input.cadenceHours !== undefined) {
      if (typeof input.cadenceHours !== 'object' || input.cadenceHours === null || Array.isArray(input.cadenceHours)) {
        return NextResponse.json({ error: 'cadenceHours must be an object' }, { status: 400 });
      }
      update.cadenceHours = input.cadenceHours;
    }

    const app = await db.orm.public.ManagedApp.where({ id: numericId }).update(update);
    return NextResponse.json(app);
  } catch (error) {
    console.error('Error updating app:', error);
    return NextResponse.json({ error: 'Failed to update app' }, { status: 500 });
  }
}
