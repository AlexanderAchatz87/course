// Startet den Vite-Entwicklungsserver und öffnet Electron darauf.
import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import electron from 'electron';

const server = await createServer();
await server.listen();
const url = server.resolvedUrls.local[0];
const proc = spawn(electron, ['.'], {
  stdio: 'inherit',
  env: { ...process.env, VITE_DEV_SERVER_URL: url },
});
proc.on('close', async () => {
  await server.close();
  process.exit(0);
});
