import { spawn } from 'child_process';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = __dirname;
const backendDir = path.resolve(frontendDir, '../backend');

function isPortOpen(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(2000);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function waitForPort(port, host = '127.0.0.1', timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await isPortOpen(port, host)) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`Timed out waiting for ${host}:${port}`);
}

function startServer(command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.stdout.on('data', (data) => {
    process.stdout.write(`[${path.basename(cwd)}] ${data}`);
  });
  child.stderr.on('data', (data) => {
    process.stderr.write(`[${path.basename(cwd)} ERROR] ${data}`);
  });

  child.on('exit', (code, signal) => {
    if (code !== 0 && signal !== 'SIGTERM') {
      console.error(`[${path.basename(cwd)}] exited with code ${code} signal ${signal}`);
    }
  });

  return child;
}

const childProcesses = [];
let browser;

async function cleanup() {
  if (browser) {
    await browser.close().catch(() => {});
  }
  for (const child of childProcesses) {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  }
}

process.on('SIGINT', async () => {
  await cleanup();
  process.exit(0);
});
process.on('SIGTERM', async () => {
  await cleanup();
  process.exit(0);
});
process.on('exit', async () => {
  await cleanup();
});

async function main() {
  const backendPort = 5000;
  const frontendPort = 5173;
  const frontendUrl = `http://127.0.0.1:${frontendPort}/`;

  if (!(await isPortOpen(backendPort))) {
    console.log('Starting backend on port', backendPort);
    const backendProcess = startServer('npm', ['start'], backendDir);
    childProcesses.push(backendProcess);
    await waitForPort(backendPort);
  } else {
    console.log('Backend already listening on port', backendPort);
  }

  if (!(await isPortOpen(frontendPort))) {
    console.log('Starting frontend on port', frontendPort);
    const frontendProcess = startServer('npx', ['vite', '--host', '127.0.0.1', '--port', String(frontendPort)], frontendDir);
    childProcesses.push(frontendProcess);
    await waitForPort(frontendPort);
  } else {
    console.log('Frontend already listening on port', frontendPort);
  }

  console.log('Launching browser for automated verification...');
  browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(frontendUrl, { waitUntil: 'networkidle', timeout: 15000 });

  const title = await page.title();
  if (!title.toLowerCase().includes('notifyhub')) {
    throw new Error(`Unexpected page title: ${title}`);
  }

  const rootExists = await page.$('#root');
  if (!rootExists) {
    throw new Error('The frontend root element (#root) was not found.');
  }

  const unreadResponse = await page.evaluate(async () => {
    const res = await fetch('http://127.0.0.1:5000/api/v1/notifications/unread-count');
    return { status: res.status, text: await res.text() };
  });

  if (unreadResponse.status !== 200) {
    throw new Error(`Unread count API returned ${unreadResponse.status}: ${unreadResponse.text}`);
  }

  const priorityResponse = await page.evaluate(async () => {
    const res = await fetch('http://127.0.0.1:5000/api/v1/notifications/priority?limit=5');
    return res.status;
  });

  if (priorityResponse !== 200) {
    throw new Error(`Priority notifications API returned ${priorityResponse}`);
  }

  console.log('✅ Automated browser verification passed.');
  console.log(`Frontend verified at ${frontendUrl}`);
  await browser.close();
  browser = null;
  await cleanup();
}

main().catch(async (error) => {
  console.error('Browser verification failed:', error);
  await cleanup();
  process.exit(1);
});
