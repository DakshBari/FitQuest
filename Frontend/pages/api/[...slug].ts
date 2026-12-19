import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

export const config = {
  api: {
    bodyParser: false,
    externalResolver: true,
  },
};

type BackendModule = {
  default: (req: any, res: any) => any;
  ensureDatabaseConnection: () => Promise<unknown>;
};

let cachedBackend: BackendModule | null = null;

function loadBackend(): BackendModule {
  if (cachedBackend) return cachedBackend;

  const candidates = [
    path.resolve(process.cwd(), '../backend/dist/server.js'),
    path.resolve(process.cwd(), 'backend/dist/server.js'),
  ];
  const entry = candidates.find((candidate) => fs.existsSync(candidate));
  if (!entry) {
    throw new Error('Compiled backend server (backend/dist/server.js) not found.');
  }

  const runtimeRequire = createRequire(entry);
  const mod = runtimeRequire(/* turbopackIgnore: true */ entry);
  cachedBackend = {
    default: mod.default ?? mod,
    ensureDatabaseConnection: mod.ensureDatabaseConnection,
  };
  return cachedBackend;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const backend = loadBackend();
  await backend.ensureDatabaseConnection();
  return backend.default(req, res);
}
