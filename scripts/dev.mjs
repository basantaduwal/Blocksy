import { spawn } from 'node:child_process';

/**
 * Starts Next.js 16 dev server on port 3000 while gracefully mapping any
 * runner-supplied `--host=<addr>` flag to Next.js's `--hostname <addr>`.
 */
const args = process.argv.slice(2);
let port = process.env.PORT || '3000';
let hostname = '0.0.0.0';

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg.startsWith('--port=')) {
    port = arg.slice('--port='.length);
  } else if (arg === '--port' && args[i + 1]) {
    port = args[i + 1];
    i += 1;
  } else if (arg.startsWith('--host=')) {
    hostname = arg.slice('--host='.length);
  } else if (arg === '--host' && args[i + 1]) {
    hostname = args[i + 1];
    i += 1;
  } else if (arg.startsWith('--hostname=')) {
    hostname = arg.slice('--hostname='.length);
  } else if (arg === '--hostname' && args[i + 1]) {
    hostname = args[i + 1];
    i += 1;
  }
}

const child = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['next', 'dev', '--port', port, '--hostname', hostname],
  { stdio: 'inherit', env: process.env, shell: process.platform === 'win32' }
);

const forwardSignal = (signal) => {
  if (!child.killed) {
    child.kill(signal);
  }
};

process.on('SIGINT', () => forwardSignal('SIGINT'));
process.on('SIGTERM', () => forwardSignal('SIGTERM'));

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
