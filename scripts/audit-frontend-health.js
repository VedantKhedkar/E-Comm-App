const fs = require('fs');
const path = require('path');

function searchFiles(dir, exts) {
  let results = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory() && !['node_modules', '.next', '.git', '.expo', 'dist', 'build'].includes(item.name)) {
      results = results.concat(searchFiles(full, exts));
    } else if (item.isFile() && exts.some(e => item.name.endsWith(e))) {
      results.push(full);
    }
  }
  return results;
}

const adminFiles = searchFiles('apps/admin/src', ['.js', '.jsx']);
const mobileFiles = [
  ...searchFiles('apps/mobile/app', ['.js', '.jsx']),
  ...searchFiles('apps/mobile/src', ['.js', '.jsx'])
];

const todos = [];
const consoleLogs = [];
const deadButtons = [];

[...adminFiles, ...mobileFiles].forEach(f => {
  const norm = f.replace(/\\/g, '/');
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');

  lines.forEach((l, idx) => {
    const lineNum = idx + 1;
    if (l.match(/\b(TODO|FIXME)\b/i)) {
      todos.push(`${norm}:${lineNum} - ${l.trim()}`);
    }
    if (l.includes('console.log(')) {
      consoleLogs.push(`${norm}:${lineNum} - ${l.trim()}`);
    }
  });

  // Check multiline button opening tags
  const buttonTags = content.match(/<button\b[\s\S]*?>/g) || [];
  buttonTags.forEach(b => {
    const hasClick = b.includes('onClick');
    const isSubmit = b.includes('type="submit"');
    const isDisabled = b.includes('disabled');
    if (!hasClick && !isSubmit && !isDisabled) {
      deadButtons.push(`${norm} (admin button): ${b.replace(/\s+/g, ' ').slice(0, 80)}`);
    }
  });

  // Check multiline TouchableOpacity / Pressable opening tags
  const touchables = content.match(/<(TouchableOpacity|Pressable)\b[\s\S]*?>/g) || [];
  touchables.forEach(t => {
    const hasPress = t.includes('onPress');
    const isDisabled = t.includes('disabled');
    if (!hasPress && !isDisabled) {
      deadButtons.push(`${norm} (mobile pressable): ${t.replace(/\s+/g, ' ').slice(0, 80)}`);
    }
  });
});

console.log('=== ACCURATE HEALTH AUDIT RESULTS ===');
console.log('TODO/FIXME count:', todos.length);
console.log('console.log count:', consoleLogs.length);
console.log('Dead buttons/touchables count:', deadButtons.length);
deadButtons.forEach((d, i) => console.log(`  [${i + 1}] ${d}`));

fs.writeFileSync('scripts/health-audit-report.json', JSON.stringify({
  todos,
  consoleLogs,
  deadButtons
}, null, 2));
