const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

// 1. Patch @react-native/babel-plugin-codegen index.js
const codegenPluginPaths = [
  path.join(root, 'node_modules/babel-preset-expo/node_modules/@react-native/babel-plugin-codegen/index.js'),
  path.join(root, 'node_modules/@react-native/babel-plugin-codegen/index.js'),
];

for (const p of codegenPluginPaths) {
  if (fs.existsSync(p)) {
    let content = fs.readFileSync(p, 'utf8');
    if (!content.includes('catch (err) {')) {
      content = content.replace(
        'const viewConfig = generateViewConfig(this.filename, this.code);',
        'let viewConfig;\ntry {\n  viewConfig = generateViewConfig(this.filename, this.code);\n} catch (err) {\n  return;\n}\nif (!viewConfig) return;'
      );
      fs.writeFileSync(p, content, 'utf8');
      console.log(`[patch-codegen] Patched ${p}`);
    }
  }
}

// 2. Patch @react-native/codegen events.js
const eventsPaths = [
  path.join(root, 'node_modules/babel-preset-expo/node_modules/@react-native/codegen/lib/parsers/flow/components/events.js'),
  path.join(root, 'node_modules/@react-native/codegen/lib/parsers/flow/components/events.js'),
];

for (const p of eventsPaths) {
  if (fs.existsSync(p)) {
    let content = fs.readFileSync(p, 'utf8');
    if (content.includes("if (name === '$ReadOnly')")) {
      content = content.replace("if (name === '$ReadOnly')", "if (name === '$ReadOnly' || name === 'Readonly')");
      fs.writeFileSync(p, content, 'utf8');
      console.log(`[patch-codegen] Patched ${p}`);
    }
  }
}
