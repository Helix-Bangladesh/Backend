/**
 * Local development launcher: API + admin OTP mail catcher in one command.
 *
 * `npm run dev` used to start only `tsx watch src/main.ts`, while the SMTP
 * catcher was a separate process that could disappear — and then admin login
 * answered the 503 "We could not send the verification email" because no OTP
 * could be delivered. This launcher keeps both alive together, and restarts the
 * catcher if it ever exits unexpectedly.
 *
 * Local only. Production runs `dist/main.js` / `api/index.ts` and never imports
 * this file.
 */

import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tsx = path.join(root, 'node_modules', '.bin', 'tsx');

const children = new Set();
let shuttingDown = false;

const start = (label, command, args) => {
  const child = spawn(command, args, { cwd: root, stdio: 'inherit', env: process.env });
  children.add(child);
  console.log(`[dev] started ${label} (pid ${child.pid})`);

  child.on('exit', (code, signal) => {
    children.delete(child);
    if (shuttingDown) return;

    const reason = code === null ? signal : code;

    if (label === 'mail') {
      console.error(`[dev] mail catcher exited (${reason}) — restarting in 2s`);
      setTimeout(() => start(label, command, args), 2000);
    } else {
      console.error(`[dev] API exited (${reason}) — stopping everything`);
      shutdown(code ?? 1);
    }
  });

  child.on('error', (error) => {
    console.error(`[dev] could not start ${label}: ${error.message}`);
    if (label === 'api') shutdown(1);
  });
};

const shutdown = (code) => {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of children) child.kill('SIGTERM');
  setTimeout(() => process.exit(code), 800);
};

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

start('mail', process.execPath, ['scripts/local-mail-catcher.mjs']);
start('api', tsx, ['watch', 'src/main.ts']);
