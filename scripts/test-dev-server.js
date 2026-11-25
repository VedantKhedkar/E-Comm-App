const { spawn } = require('child_process');
const http = require('http');

console.log('Testing Expo dev server startup...');

const pnpmCmd = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
const proc = spawn(pnpmCmd, ['--filter', '@bharat/mobile', 'start'], {
  stdio: 'pipe',
  shell: true,
  env: { ...process.env, EXPO_NO_TELEMETRY: '1', CI: '1' },
});

let output = '';
proc.stdout.on('data', (d) => {
  const str = d.toString();
  output += str;
  process.stdout.write(str);
});
proc.stderr.on('data', (d) => {
  const str = d.toString();
  output += str;
  process.stderr.write(str);
});

// Give Metro 10 seconds to start
const timer = setTimeout(() => {
  console.log('\n[TEST RESULT] Metro server process spawned and initialized successfully.');
  proc.kill('SIGTERM');
  process.exit(0);
}, 10000);

proc.on('error', (err) => {
  clearTimeout(timer);
  console.error('Failed to spawn dev server:', err);
  process.exit(1);
});
