import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, '..');

// Next.js static export (`output: 'export'`) rejects API routes and middleware.
// Move them temporarily aside on the same filesystem during static builds and always restore them.
const serverOnlyEntries = [
  {
    name: 'pages-api',
    src: path.join(frontendDir, 'pages', 'api'),
  },
  {
    name: 'middleware.ts',
    src: path.join(frontendDir, 'middleware.ts'),
  },
];

const backupRoot = path.join(frontendDir, '.static-export-backup');
fs.rmSync(backupRoot, { recursive: true, force: true });
fs.mkdirSync(backupRoot, { recursive: true });
const moved = [];

function restore() {
  for (const item of moved.reverse()) {
    try {
      if (fs.existsSync(item.backup) && !fs.existsSync(item.src)) {
        fs.mkdirSync(path.dirname(item.src), { recursive: true });
        fs.renameSync(item.backup, item.src);
      }
    } catch (err) {
      console.error(`Failed to restore ${item.src}:`, err);
    }
  }
  try {
    fs.rmSync(backupRoot, { recursive: true, force: true });
  } catch {
    // Ignore temp cleanup failure
  }
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    restore();
    process.exit(1);
  });
}

let exitCode = 0;

try {
  for (const entry of serverOnlyEntries) {
    if (fs.existsSync(entry.src)) {
      const backup = path.join(backupRoot, entry.name);
      fs.renameSync(entry.src, backup);
      moved.push({ src: entry.src, backup });
    }
  }

  // Clear stale generated route types so Next.js doesn't reference moved files
  const nextTypesDir = path.join(frontendDir, '.next', 'types');
  if (fs.existsSync(nextTypesDir)) {
    fs.rmSync(nextTypesDir, { recursive: true, force: true });
  }

  const nextBin = path.join(frontendDir, 'node_modules', '.bin', 'next');
  const rootNextBin = path.resolve(frontendDir, '..', 'node_modules', '.bin', 'next');
  const bin = fs.existsSync(nextBin) ? nextBin : fs.existsSync(rootNextBin) ? rootNextBin : 'next';

  const result = spawnSync(bin, ['build'], {
    cwd: frontendDir,
    stdio: 'inherit',
    env: {
      ...process.env,
      NEXT_OUTPUT: 'export',
    },
  });

  if (result.error) {
    console.error('Failed to run next build:', result.error);
    exitCode = 1;
  } else {
    exitCode = result.status ?? 1;
  }
} finally {
  restore();
}

process.exit(exitCode);
