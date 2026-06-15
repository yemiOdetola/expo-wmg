const { spawn } = require('child_process');
const net = require('net');

const PORT = process.env.PORT || '3001';
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

let serverProc = null;
let tunnelProc = null;
let expoProc = null;
let startedExpo = false;
let triedLanFallback = false;

function log(prefix, message) {
  process.stdout.write(`[${prefix}] ${message}`);
}

function spawnProc(cmd, args, options = {}) {
  return spawn(cmd, args, {
    cwd: process.cwd(),
    env: process.env,
    stdio: ['inherit', 'pipe', 'pipe'],
    ...options,
  });
}

function isPortAvailable(port) {
  return new Promise((resolve) => {
    const tester = net.createServer();

    tester.once('error', () => resolve(false));
    tester.once('listening', () => {
      tester.close(() => resolve(true));
    });

    tester.listen(port, '0.0.0.0');
  });
}

async function findOpenPort(startPort = 8081, maxTries = 50) {
  for (let i = 0; i < maxTries; i += 1) {
    const candidate = startPort + i;
    // eslint-disable-next-line no-await-in-loop
    const available = await isPortAvailable(candidate);
    if (available) return candidate;
  }
  throw new Error('Could not find an open Metro port.');
}

function pipeOutput(proc, prefix, onStdout) {
  proc.stdout.on('data', (chunk) => {
    const text = chunk.toString();
    log(prefix, text);
    if (onStdout) onStdout(text);
  });

  proc.stderr.on('data', (chunk) => {
    log(prefix, chunk.toString());
  });
}

function shutdown(exitCode = 0) {
  for (const p of [expoProc, tunnelProc, serverProc]) {
    if (p && !p.killed) {
      p.kill('SIGINT');
    }
  }
  setTimeout(() => process.exit(exitCode), 250);
}

async function startExpo(apiUrl, mode = 'tunnel') {
  if (startedExpo) return;
  startedExpo = true;

  let expoPort = 8081;
  try {
    expoPort = await findOpenPort(8081, 100);
  } catch (error) {
    log('orchestrator', `${error.message}\n`);
  }

  log('orchestrator', `Using API URL: ${apiUrl}\n`);
  log('orchestrator', `Starting Expo ${mode} on port ${expoPort}...\n`);

  expoProc = spawnProc(npxCmd, ['expo', 'start', `--${mode}`, '--port', String(expoPort)], {
    env: {
      ...process.env,
      EXPO_PUBLIC_API_URL: apiUrl,
    },
    // Keep Expo attached to the terminal so QR/URL rendering and prompts work.
    stdio: 'inherit',
  });

  expoProc.on('exit', (code) => {
    const exitCode = code ?? 0;
    log('orchestrator', `Expo exited with code ${exitCode}.\n`);

    if (mode === 'tunnel' && exitCode !== 0 && !triedLanFallback) {
      triedLanFallback = true;
      startedExpo = false;
      log('orchestrator', 'Expo tunnel exited with an error, retrying automatically with LAN mode...\n');
      startExpo(apiUrl, 'lan').catch((error) => {
        log('orchestrator', `Failed to start Expo LAN fallback: ${error.message}\n`);
        shutdown(1);
      });
      return;
    }

    shutdown(exitCode);
  });
}

function startTunnel() {
  log('orchestrator', 'Starting API tunnel...\n');
  tunnelProc = spawnProc(npxCmd, ['localtunnel', '--port', PORT]);

  pipeOutput(tunnelProc, 'tunnel', (text) => {
    const match = text.match(/https:\/\/[\w.-]+\.loca\.lt/);
    if (match) {
      startExpo(match[0]).catch((error) => {
        log('orchestrator', `Failed to start Expo: ${error.message}\n`);
        shutdown(1);
      });
    }
  });

  tunnelProc.on('exit', (code) => {
    log('orchestrator', `Tunnel exited with code ${code ?? 0}.\n`);
    if (!startedExpo) {
      shutdown(code ?? 1);
    }
  });
}

function startServer() {
  log('orchestrator', `Starting mock API on port ${PORT}...\n`);
  serverProc = spawnProc('node', ['server/server.js'], {
    env: {
      ...process.env,
      PORT,
    },
  });

  pipeOutput(serverProc, 'server', (text) => {
    if (text.includes('WMG API Server running') || text.includes('Existing WMG API server detected')) {
      startTunnel();
    }
  });

  serverProc.on('exit', (code) => {
    log('orchestrator', `Server process exited with code ${code ?? 0}.\n`);
    if (!startedExpo && !tunnelProc) {
      shutdown(code ?? 1);
    }
  });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

startServer();
