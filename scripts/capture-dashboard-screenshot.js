const { spawn, execSync } = require('child_process');
const http = require('http');
const path = require('path');
const fs = require('fs');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 3099;
const OUT_PATH = path.resolve('docs/design/compare/dashboard-built.png');

function checkHttp(host, port, pathUrl) {
  return new Promise((resolve, reject) => {
    const req = http.get({ host, port, path: pathUrl, timeout: 2000 }, (res) => {
      resolve(res.statusCode);
    });
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('timeout'));
    });
  });
}

async function run() {
  console.log('Starting next start on 127.0.0.1:3099...');
  const server = spawn(
    'node',
    [
      path.resolve('node_modules/next/dist/bin/next'),
      'start',
      'apps/admin',
      '-H',
      '127.0.0.1',
      '-p',
      String(PORT),
    ],
    { stdio: 'pipe' }
  );

  server.stdout.on('data', (d) => process.stdout.write(d.toString()));
  server.stderr.on('data', (d) => process.stderr.write(d.toString()));

  let ready = false;
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    try {
      const code = await checkHttp('127.0.0.1', PORT, '/dashboard');
      console.log(`Probe returned HTTP ${code}`);
      if (code === 200) {
        ready = true;
        break;
      }
    } catch (e) {
      console.log(`Probe attempt ${i + 1} failed: ${e.message}`);
    }
  }

  if (ready) {
    console.log('Capturing screenshot using Edge...');
    const cmd = `"${EDGE_PATH}" --headless=new --hide-scrollbars --window-size=1440,1100 --screenshot="${OUT_PATH}" "http://127.0.0.1:${PORT}/dashboard"`;
    try {
      execSync(cmd, { stdio: 'inherit', timeout: 15000 });
      if (fs.existsSync(OUT_PATH)) {
        console.log(`SUCCESS! Screenshot created at ${OUT_PATH} (${fs.statSync(OUT_PATH).size} bytes)`);
      } else {
        console.log('File not found after command.');
      }
    } catch (err) {
      console.error('Edge screenshot command error:', err.message);
    }
  } else {
    console.log('Server never became ready.');
  }

  server.kill('SIGINT');
  process.exit(0);
}

run();
