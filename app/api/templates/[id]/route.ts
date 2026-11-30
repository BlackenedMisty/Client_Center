import { NextResponse } from 'next/server';
import { db } from '@/src/prisma/db';
import { emptyModules, normalizeModules, TEMPLATE_ROOT } from '@/app/lib/template-config';

type Context = { params: Promise<{ id: string }> };

async function findTemplate(id: string) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;
  return db.orm.public.ProjectTemplate.where({ id: numericId }).first();
}

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const template = await findTemplate(id);
    if (!template) return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    return NextResponse.json(template);
  } catch (error) {
    console.error('Error fetching template:', error);
    return NextResponse.json({ error: 'Failed to fetch template' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const existing = await findTemplate(id);
    if (!existing) return NextResponse.json({ error: 'Template not found' }, { status: 404 });

    const body = await request.json();
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 });
    }
    const input = body as Record<string, unknown>;

    const update: Record<string, unknown> = {};
    if (input.name !== undefined) {
      if (typeof input.name !== 'string' || input.name.trim() === '') {
        return NextResponse.json({ error: 'name must be a non-empty string' }, { status: 400 });
      }
      update.name = input.name.trim();
    }
    if (input.description !== undefined) {
      if (input.description !== null && typeof input.description !== 'string') {
        return NextResponse.json({ error: 'description must be a string' }, { status: 400 });
      }
      update.description = typeof input.description === 'string' ? input.description.trim() : null;
    }
    if (input.templatePath !== undefined) {
      if (typeof input.templatePath !== 'string' || input.templatePath.trim() === '') {
        return NextResponse.json({ error: 'templatePath must be a non-empty string' }, { status: 400 });
      }
      update.templatePath = input.templatePath.trim();
    } else {
      update.templatePath = existing.templatePath ?? TEMPLATE_ROOT;
    }
    if (input.modules !== undefined) {
      update.modules = normalizeModules(input.modules);
    } else {
      update.modules = normalizeModules(existing.modules ?? emptyModules());
    }

    const template = await db.orm.public.ProjectTemplate.where({ id: Number(id) }).update(update);
    return NextResponse.json(template);
  } catch (error) {
    console.error('Error updating template:', error);
    return NextResponse.json({ error: 'Failed to update template' }, { status: 500 });
  }
}
