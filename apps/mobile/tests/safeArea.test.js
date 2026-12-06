import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mobileRoot = path.resolve(__dirname, '..');

function collectJsxFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectJsxFiles(full));
    } else if (entry.name.endsWith('.jsx')) {
      results.push(full);
    }
  }
  return results;
}

describe('Mobile Safe-Area Compliance Tests', () => {
  it('RootLayout wraps app in SafeAreaProvider with initialWindowMetrics', () => {
    const content = fs.readFileSync(path.join(mobileRoot, 'app/_layout.jsx'), 'utf8');
    assert.match(content, /import\s*\{[^}]*SafeAreaProvider[^}]*initialWindowMetrics[^}]*\}\s*from\s*'react-native-safe-area-context'/);
    assert.match(content, /<SafeAreaProvider\s+initialMetrics=\{initialWindowMetrics\}>/);
  });

  it('ScreenContainer uses useSafeAreaInsets and expo-status-bar', () => {
    const content = fs.readFileSync(
      path.join(mobileRoot, 'src/components/ScreenContainer.jsx'),
      'utf8'
    );
    assert.match(content, /from 'react-native-safe-area-context'/);
    assert.match(content, /from 'expo-status-bar'/);
    assert.match(content, /useSafeAreaInsets\(\)/);
  });

  it('Header uses useSafeAreaInsets for top inset', () => {
    const content = fs.readFileSync(
      path.join(mobileRoot, 'src/components/Header.jsx'),
      'utf8'
    );
    assert.match(content, /useSafeAreaInsets\(\)/);
    assert.match(content, /paddingTop:\s*topPad/);
  });

  it('BottomSheet and ConfirmDialog use statusBarTranslucent for Android modals', () => {
    for (const rel of ['src/components/BottomSheet.jsx', 'src/components/ConfirmDialog.jsx']) {
      const content = fs.readFileSync(path.join(mobileRoot, rel), 'utf8');
      assert.match(content, /statusBarTranslucent=\{Platform\.OS === 'android'\}/);
    }
  });

  it('Tab layouts include insets.bottom in tabBarStyle', () => {
    for (const rel of ['app/(tabs)/_layout.jsx', 'app/(delivery)/_layout.jsx']) {
      const content = fs.readFileSync(path.join(mobileRoot, rel), 'utf8');
      assert.match(content, /useSafeAreaInsets\(\)/);
      assert.match(content, /insets\.bottom/);
    }
  });

  it('No screen or component uses RN SafeAreaView or RN StatusBar', () => {
    const files = [
      ...collectJsxFiles(path.join(mobileRoot, 'app')),
      ...collectJsxFiles(path.join(mobileRoot, 'src')),
    ];
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      const rel = path.relative(mobileRoot, file);
      assert.equal(
        /SafeAreaView/.test(content) && /from 'react-native'/.test(content) && /import[\s\S]*SafeAreaView[\s\S]*from 'react-native'/.test(content),
        false,
        `${rel} imports RN SafeAreaView`
      );
      assert.equal(
        /import\s*\{[\s\S]*\bStatusBar\b[\s\S]*\}\s*from\s*'react-native'/.test(content),
        false,
        `${rel} imports RN StatusBar`
      );
    }
  });

  it('No delivery screen or screen-index has hardcoded paddingTop: 48', () => {
    const files = [
      ...collectJsxFiles(path.join(mobileRoot, 'app/(delivery)')),
      path.join(mobileRoot, 'app/screen-index.jsx'),
    ];
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      const rel = path.relative(mobileRoot, file);
      assert.equal(/paddingTop:\s*48\b/.test(content), false, `${rel} has hardcoded paddingTop: 48`);
    }
  });

  it('All non-layout screens use ScreenContainer or shared Header', () => {
    const files = collectJsxFiles(path.join(mobileRoot, 'app'));
    const skip = new Set([
      '_layout.jsx',
      'index.jsx',
      'design-system.jsx',
    ]);
    for (const file of files) {
      const base = path.basename(file);
      if (skip.has(base)) continue;
      const content = fs.readFileSync(file, 'utf8');
      const rel = path.relative(mobileRoot, file);
      const hasSafeAreaHandling =
        content.includes('ScreenContainer') || content.includes('<Header');
      assert.equal(hasSafeAreaHandling, true, `${rel} is missing ScreenContainer or Header`);
    }
  });
});
