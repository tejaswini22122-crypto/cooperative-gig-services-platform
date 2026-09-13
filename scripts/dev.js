// Co-op Connect — Concurrent Development Server Runner
// Launches both the Express Backend (port 5000) and Vite Frontend (port 3000)

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '..');
const viteBin = path.resolve(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');

console.log('====================================================');
console.log(' Starting Co-op Connect Fullstack Development Suite');
console.log(' Backend:  http://localhost:5000 (Express + Supabase)');
console.log(' Frontend: http://localhost:3000 (React + Vite PWA)');
console.log('====================================================\n');

// Prefix styling
const colors = {
  reset: '\x1b[0m',
  backend: '\x1b[36m[Backend]\x1b[0m', // Cyan
  frontend: '\x1b[32m[Frontend]\x1b[0m', // Green
  system: '\x1b[33m[System]\x1b[0m',   // Yellow
};

function pipeOutput(child, prefix) {
  child.stdout.on('data', (data) => {
    const lines = data.toString().trimEnd().split('\n');
    lines.forEach((line) => console.log(`${prefix} ${line}`));
  });

  child.stderr.on('data', (data) => {
    const lines = data.toString().trimEnd().split('\n');
    lines.forEach((line) => console.error(`${prefix} ${line}`));
  });
}

// 1. Spawn Backend
const backend = spawn(process.execPath, [path.resolve(rootDir, 'backend', 'index.js')], {
  cwd: path.resolve(rootDir, 'backend'),
  env: { ...process.env, PORT: '5000' }
});
pipeOutput(backend, colors.backend);

// 2. Spawn Frontend
const frontend = spawn(process.execPath, [viteBin, '--port=3000', '--host=0.0.0.0'], {
  cwd: rootDir,
  env: { ...process.env }
});
pipeOutput(frontend, colors.frontend);

function cleanup() {
  console.log(`\n${colors.system} Shutting down servers gracefully...`);
  try {
    backend.kill();
  } catch (e) {}
  try {
    frontend.kill();
  } catch (e) {}
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

backend.on('close', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`${colors.backend} Backend exited with code ${code}`);
  }
});

frontend.on('close', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`${colors.frontend} Frontend exited with code ${code}`);
  }
});
