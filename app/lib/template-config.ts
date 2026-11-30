import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const TEMPLATE_ROOT = '/opt/dev/VibeCoding/system/template';

export const MODULE_KEYS = [
  'requests',
  'workLogs',
  'healthChecks',
  'communications',
] as const;

export type ModuleKey = (typeof MODULE_KEYS)[number];

export type ModuleDefinition = {
  label: string;
  description: string;
  enabled: boolean;
  path: string;
  prefix: string;
};

export type TemplateManifest = {
  name: string;
  version: string;
  description: string;
  paths: { frontend: string; backend: string; docs: string };
  modules: Record<ModuleKey, ModuleDefinition>;
};

const FALLBACK: TemplateManifest = {
  name: 'Project Template',
  version: '1.0.0',
  description: 'Fallback module manifest',
  paths: { frontend: 'frontend', backend: 'backend', docs: 'docs/vibe_docs' },
  modules: {
    requests: { label: 'Requests', description: 'Feature requests and tasks', enabled: false, path: '', prefix: '/api/requests' },
    workLogs: { label: 'Work logs', description: 'Time and model tracking', enabled: false, path: '', prefix: '/api/work-logs' },
    healthChecks: { label: 'Health checks', description: 'Monitoring', enabled: false, path: '', prefix: '/api/health-checks' },
    communications: { label: 'Communications', description: 'Messages and notes', enabled: false, path: '', prefix: '/api/communications' },
  },
};

export function emptyModules(): Record<ModuleKey, boolean> {
  return { requests: false, workLogs: false, healthChecks: false, communications: false };
}

export function getTemplateManifest(): TemplateManifest {
  try {
    const raw = readFileSync(join(TEMPLATE_ROOT, 'config', 'template.config.json'), 'utf8');
    return { ...FALLBACK, ...(JSON.parse(raw) as Partial<TemplateManifest>) };
  } catch {
    return FALLBACK;
  }
}

export function normalizeModules(input: unknown): Record<ModuleKey, boolean> {
  const result = emptyModules();
  if (typeof input !== 'object' || input === null) return result;
  for (const key of MODULE_KEYS) {
    result[key] = (input as Record<string, unknown>)[key] === true;
  }
  return result;
}
