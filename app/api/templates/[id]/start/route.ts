import { NextResponse } from 'next/server';
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { db } from '@/src/prisma/db';
import { MODULE_KEYS, normalizeModules, type ModuleKey } from '@/app/lib/template-config';

type Context = { params: Promise<{ id: string }> };

const SEEDED: Record<ModuleKey, (clientId: number) => Promise<unknown>> = {
  requests: (clientId) =>
    db.orm.public.Request.create({ clientId, title: 'Initial project setup', description: 'Created from project template' }),
  workLogs: (clientId) =>
    db.orm.public.WorkLog.create({ clientId, description: 'Project scaffolded from template', workType: 'setup', modelUsed: 'manual' }),
  healthChecks: (clientId) =>
    db.orm.public.HealthCheck.create({ clientId, checkType: 'setup', status: 'healthy', details: 'Initial check from project template' }),
  communications: (clientId) =>
    db.orm.public.Communication.create({ clientId, direction: 'outbound', messageType: 'note', subject: 'Project kickoff', content: 'Project created from template' }),
  developer: async () => ({ ok: true }),
  delivery: async () => ({ ok: true }),
  social: async () => ({ ok: true }),
};

export async function POST(request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: 'Invalid template id' }, { status: 400 });
    }

    const template = await db.orm.public.ProjectTemplate.where({ id: numericId }).first();
    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    const body = await request.json();
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 });
    }
    const input = body as Record<string, unknown>;
    for (const field of ['name', 'projectName', 'projectPath']) {
      if (typeof input[field] !== 'string' || (input[field] as string).trim() === '') {
        return NextResponse.json({ error: `${field} is required` }, { status: 400 });
      }
    }

    const projectPath = (input.projectPath as string).trim();
    if (existsSync(projectPath)) {
      return NextResponse.json({ error: `Destination already exists: ${projectPath}` }, { status: 409 });
    }

    const sourcePath = (input.templatePath as string | undefined)?.trim() || template.templatePath;
    if (!existsSync(sourcePath)) {
      return NextResponse.json({ error: `Template directory not found: ${sourcePath}` }, { status: 400 });
    }

    mkdirSync(dirname(projectPath), { recursive: true });
    cpSync(sourcePath, projectPath, {
      recursive: true,
      filter: (source) => !/\/(?:__pycache__|\.git|node_modules|\.next)$/.test(source),
    });

    const client = await db.orm.public.Client.create({
      name: (input.name as string).trim(),
      projectName: (input.projectName as string).trim(),
      projectPath,
      description: typeof input.description === 'string' ? input.description.trim() : undefined,
      contactEmail: typeof input.contactEmail === 'string' ? input.contactEmail.trim() : undefined,
      status: 'active',
      templateId: numericId,
    });

    const enabled = normalizeModules(template.modules ?? {});
    const seeded: string[] = [];
    for (const key of MODULE_KEYS) {
      if (!enabled[key]) continue;
      await SEEDED[key](client.id);
      seeded.push(key);
    }

    return NextResponse.json({ client, copiedTo: projectPath, seeded }, { status: 201 });
  } catch (error) {
    console.error('Error starting project:', error);
    return NextResponse.json({ error: 'Failed to start project' }, { status: 500 });
  }
}
