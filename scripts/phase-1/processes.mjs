import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as pause } from 'node:timers/promises';

const apiRequire = createRequire(new URL('../../apps/api/package.json', import.meta.url));
const webRequire = createRequire(new URL('../../apps/web/package.json', import.meta.url));
export const apiDirectory = fileURLToPath(new URL('../../apps/api', import.meta.url));
export const webDirectory = fileURLToPath(new URL('../../apps/web', import.meta.url));
export const wrangler = join(dirname(apiRequire.resolve('wrangler/package.json')), 'bin/wrangler.js');
export const vite = join(dirname(webRequire.resolve('vite/package.json')), 'bin/vite.js');
export const environment = { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true' };

export function nodeProcess(script, args, options) {
  return spawn(process.execPath, [script, ...args], { env: environment, windowsHide: true, ...options });
}

export function completed(child) {
  return new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', code => code === 0 ? resolve() : reject(new Error('Process exited with code ' + code)));
  });
}

export function stop(child) {
  if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
  } else {
    child.kill('SIGTERM');
  }
}

export async function waitForHttp(url) {
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1000) });
      if (response.ok) return;
    } catch { /* Wait for the child listener. */ }
    await pause(250);
  }
  throw new Error('Local readiness timeout: ' + url);
}
