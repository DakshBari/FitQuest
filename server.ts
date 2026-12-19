import http from 'http';
import path from 'path';
import { createRequire } from 'module';
import backendApp, { ensureDatabaseConnection } from './backend/server';

const requireFromRoot = createRequire(path.join(process.cwd(), 'package.json'));
const nextResolvedPath = requireFromRoot.resolve('next', {
  paths: [path.join(process.cwd(), 'Frontend'), process.cwd()],
});
const nextModule = requireFromRoot(nextResolvedPath);
const next = nextModule.default ?? nextModule;

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const dev = process.env.NODE_ENV !== 'production';

const WARMUP_ROUTES = [
  '/',
  '/login',
  '/signup',
  '/dashboard',
  '/kitchen',
  '/arena',
  '/guilds',
  '/settings',
  '/ai-coach',
];

function isApiPath(url?: string): boolean {
  if (!url) return false;
  return url === '/api' || url.startsWith('/api/') || url.startsWith('/api?');
}

async function start() {
  const nextApp = next({
    dev,
    dir: path.join(process.cwd(), 'Frontend'),
    hostname: HOST,
    port: PORT,
    ...(dev ? { turbopack: true } : {}),
  });

  const handle = nextApp.getRequestHandler();

  // Start database connection in parallel with Next.js preparation
  const dbPromise = ensureDatabaseConnection().catch((err) => {
    console.warn('Database connection failed during startup:', err?.message || err);
  });

  await Promise.all([nextApp.prepare(), dbPromise]);

  const server = http.createServer((req, res) => {
    if (isApiPath(req.url)) {
      return backendApp(req as any, res as any);
    }
    return handle(req, res);
  });

  server.listen(PORT, HOST, () => {
    console.log(`Unified FitQuest server running at http://${HOST}:${PORT} (${dev ? 'dev + turbopack' : 'production'})`);

    // Pre-warm core routes in the background so first user visits are instant
    void (async () => {
      for (const route of WARMUP_ROUTES) {
        try {
          await fetch(`http://127.0.0.1:${PORT}${route}`);
        } catch {
          // Ignore individual warmup errors
        }
      }
    })();
  });
}

start().catch((err) => {
  console.error('Failed to start unified server:', err);
  process.exit(1);
});
