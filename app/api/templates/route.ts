import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';
import { emptyModules, normalizeModules, TEMPLATE_ROOT } from '@/app/lib/template-config';

function validateTemplate(body: unknown): { data?: { name: string; description?: string; templatePath: string; modules: Record<string, boolean> }; error?: string } {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { error: 'Request body must be a JSON object' };
  }
  const input = body as Record<string, unknown>;
  if (typeof input.name !== 'string' || input.name.trim() === '') {
    return { error: 'name is required and must be a non-empty string' };
  }
  if (input.description !== undefined && input.description !== null && typeof input.description !== 'string') {
    return { error: 'description must be a string' };
  }
  const templatePath = typeof input.templatePath === 'string' && input.templatePath.trim() !== ''
    ? input.templatePath.trim()
    : TEMPLATE_ROOT;

  return {
    data: {
      name: input.name.trim(),
      description: typeof input.description === 'string' ? input.description.trim() : undefined,
      templatePath,
      modules: normalizeModules(input.modules ?? emptyModules()),
    },
  };
}

export async function GET() {
  try {
    const templates = await db.orm.public.ProjectTemplate.orderBy((t) => t.id.asc()).all();
    return NextResponse.json(templates);
  } catch (error) {
    console.error('Error fetching templates:', error);
    return NextResponse.json({ error: 'Failed to fetch templates' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { data, error } = validateTemplate(body);
    if (error || !data) {
      return NextResponse.json({ error: error ?? 'Invalid template data' }, { status: 400 });
    }

    const template = await db.orm.public.ProjectTemplate.create(data);
    return NextResponse.json(template, { status: 201 });
  } catch (error) {
    console.error('Error creating template:', error);
    return NextResponse.json({ error: 'Failed to create template' }, { status: 500 });
  }
}
