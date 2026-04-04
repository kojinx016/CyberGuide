const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const port = Number(process.env.PORT || 5000);

function probeHealth() {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: '/api/health',
        method: 'GET',
        timeout: 1500,
      },
      (res) => {
        let body = '';

        res.on('data', (chunk) => {
          body += chunk;
        });

        res.on('end', () => {
          resolve({ statusCode: res.statusCode, body });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('Request timed out'));
    });

    req.on('error', reject);
    req.end();
  });
}

function isHealthyResponse(result) {
  if (!result || result.statusCode !== 200) {
    return false;
  }

  try {
    const parsed = JSON.parse(result.body || '{}');
    return parsed.status === 'ok';
  } catch (error) {
    return false;
  }
}

function startNodemon() {
  const nodemonBin = require.resolve('nodemon/bin/nodemon.js');
  const child = spawn(process.execPath, [nodemonBin, 'index.js'], {
    cwd: path.resolve(__dirname, '..'),
    env: process.env,
    stdio: 'inherit',
  });

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });

  child.on('error', (error) => {
    console.error(`[dev-server] Failed to start nodemon: ${error.message}`);
    process.exit(1);
  });
}

async function main() {
  try {
    const healthResult = await probeHealth();

    if (isHealthyResponse(healthResult)) {
      console.log(`[dev-server] Backend already running on port ${port}; reusing existing instance.`);
      process.exit(0);
    }

    console.error(`[dev-server] Port ${port} is already in use by another service. Stop that process or set PORT to another value.`);
    process.exit(1);
  } catch (error) {
    if (error && error.code === 'ECONNREFUSED') {
      startNodemon();
      return;
    }

    console.error(`[dev-server] Unable to probe port ${port}: ${error.message}`);
    process.exit(1);
  }
}

main();