import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';

type AppData = {
  clientId: number | null;
  name: string;
  baseUrl: string;
  tokenEnvName: string;
  tier: string;
  enabled: boolean;
  cadenceHours: { quick: number; daily: number };
};

function validate(body: unknown): { data?: AppData; error?: string } {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { error: 'Request body must be a JSON object' };
  }
  const input = body as Record<string, unknown>;
  for (const field of ['name', 'baseUrl', 'tokenEnvName']) {
    if (typeof input[field] !== 'string' || (input[field] as string).trim() === '') {
      return { error: `${field} is required` };
    }
  }
  const cadence = input.cadenceHours as { quick?: number; daily?: number } | undefined;
  const quickHours = Number(cadence?.quick);
  const dailyHours = Number(cadence?.daily);
  return {
    data: {
      clientId: Number.isInteger(Number(input.clientId)) && Number(input.clientId) > 0 ? Number(input.clientId) : null,
      name: (input.name as string).trim(),
      baseUrl: (input.baseUrl as string).trim().replace(/\/$/, ''),
      tokenEnvName: (input.tokenEnvName as string).trim(),
      tier: typeof input.tier === 'string' && input.tier.trim() ? input.tier.trim() : 'standard',
      enabled: input.enabled !== false,
      cadenceHours: {
        quick: quickHours > 0 ? quickHours : 4,
        daily: dailyHours > 0 ? dailyHours : 24,
      },
    },
  };
}

export async function GET() {
  try {
    const apps = await db.orm.public.ManagedApp.orderBy((a) => a.id.asc()).all();
    return NextResponse.json(apps);
  } catch (error) {
    console.error('Error listing managed apps:', error);
    return NextResponse.json({ error: 'Failed to list apps' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { data, error } = validate(body);
    if (error || !data) return NextResponse.json({ error }, { status: 400 });
    const app = await db.orm.public.ManagedApp.create(data);
    return NextResponse.json(app, { status: 201 });
  } catch (error) {
    console.error('Error creating managed app:', error);
    return NextResponse.json({ error: 'Failed to create app' }, { status: 500 });
  }
}
