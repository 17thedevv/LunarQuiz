import { apiDirectory, completed, nodeProcess, stop, vite, webDirectory, wrangler } from './processes.mjs';

const children = [];
let closing = false;

function close() {
  closing = true;
  for (const child of children) stop(child);
}
process.on('SIGINT', close);
process.on('SIGTERM', close);

try {
  await completed(nodeProcess(vite, ['build'], { cwd: webDirectory, stdio: 'inherit' }));
  await completed(nodeProcess(wrangler, [
    'd1', 'migrations', 'apply', 'lunarquiz-local', '--local', '--config', 'wrangler.local.jsonc',
  ], { cwd: apiDirectory, stdio: 'inherit' }));
  if (!closing) {
    children.push(
      nodeProcess('scripts/phase-1/idp.mjs', [], { stdio: 'inherit' }),
      nodeProcess(wrangler, ['dev', '--local', '--config', 'wrangler.local.jsonc', '--ip', '127.0.0.1',
        '--port', '8788', '--log-level', 'error'], { cwd: apiDirectory, stdio: 'inherit' }),
    );
    console.log('LunarQuiz local: http://127.0.0.1:8788');
    await Promise.race(children.map(completed));
  }
} catch (error) {
  if (!closing) {
    console.error(error instanceof Error ? error.message : 'Local startup failed');
    process.exitCode = 1;
  }
} finally {
  close();
}
