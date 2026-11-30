import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';

type ClientInput = {
  name: string;
  projectName: string;
  projectPath: string;
  description?: string | null;
  websiteUrl?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  status?: string;
};

const OPTIONAL_STRING_FIELDS = [
  'description',
  'websiteUrl',
  'contactEmail',
  'contactPhone',
] as const;

function validateClientInput(body: unknown): { data?: ClientInput; error?: string } {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { error: 'Request body must be a JSON object' };
  }

  const input = body as Record<string, unknown>;
  const required = ['name', 'projectName', 'projectPath'] as const;

  for (const field of required) {
    const value = input[field];
    if (typeof value !== 'string' || value.trim() === '') {
      return { error: `${field} is required and must be a non-empty string` };
    }
  }

  const data: ClientInput = {
    name: (input.name as string).trim(),
    projectName: (input.projectName as string).trim(),
    projectPath: (input.projectPath as string).trim(),
  };

  for (const field of OPTIONAL_STRING_FIELDS) {
    const value = input[field];
    if (value === undefined || value === null || value === '') continue;
    if (typeof value !== 'string') {
      return { error: `${field} must be a string` };
    }
    data[field] = value.trim();
  }

  const status = input.status === undefined || input.status === '' ? 'active' : input.status;
  if (status !== 'active' && status !== 'inactive') {
    return { error: 'status must be either "active" or "inactive"' };
  }
  data.status = status;

  return { data };
}

export async function GET() {
  try {
    const clients = await db.orm.public.Client.orderBy((c) => c.id.asc()).all();
    return NextResponse.json(clients);
  } catch (error) {
    console.error('Error fetching clients:', error);
    return NextResponse.json(
      { error: 'Failed to fetch clients' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { data, error } = validateClientInput(body);

    if (error || !data) {
      return NextResponse.json({ error: error ?? 'Invalid client data' }, { status: 400 });
    }

    const client = await db.orm.public.Client.create(data);
    return NextResponse.json(client, { status: 201 });
  } catch (error) {
    console.error('Error creating client:', error);
    return NextResponse.json(
      { error: 'Failed to create client' },
      { status: 500 }
    );
  }
}
