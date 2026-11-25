# BharatEcommerce - Expo SDK 58 Upgrade Report

**Date:** 16 November 2026  
**Upgrade Version:** Expo SDK 58  
**React Native Version:** `0.88.1`  
**React Version:** `19.3.0`  
**Expo Router Version:** `~58.0.12` (`58.0.31`)  

---

## 1. Upgrade Objectives

The mobile application engine was upgraded from Expo SDK 52 to **Expo SDK 58** to ensure support for modern React Native architecture, React 19 concurrent features, and Expo Router 58.

---

## 2. Dependencies & Versions Updated

### `apps/mobile/package.json`
- `expo`: Updated to `~58.0.25`
- `expo-router`: Updated to `~58.0.12` (`58.0.31`)
- `react`: Updated to `19.3.0`
- `react-native`: Updated to `0.88.1`
- `react-native-screens`: Updated to `~4.30.1`
- `react-native-safe-area-context`: Updated to `~5.11.1`
- `react-native-svg`: Updated to `~15.16.1`
- `expo-status-bar`: Updated to `~58.0.5`
- `expo-linking`: Updated to `~58.0.10`
- `expo-constants`: Updated to `~58.0.16`
- `@expo/metro-runtime`: Updated to `~58.0.17`
- `babel-preset-expo`: Updated to `~58.0.25`
- `jscodeshift`: Added `^17.4.0` (required by SDK 58 codegen preset)

### Root Monorepo Packages Hoisted
On Windows pnpm workspaces, Expo SDK 58 dev-middleware and Metro debuggers require specific modules hoisted at the workspace root:
- `async-limiter`: `^1.0.1`
- `chrome-launcher`: `^0.15.2`
- `chromium-edge-launcher`: `^0.2.0`
- `selfsigned`: `^2.4.1`

---

## 3. Issues Encountered & Fixes Applied

### Issue 1: Babel Flow Codegen Syntax Crash on Internal Component
- **Symptom:** Metro bundler failed during compilation with Flow parser error: `Unable to determine event type for "targetRect": Readonly` on React Native 0.88's internal `VirtualViewExperimentalNativeComponent.js`.
- **Root Cause:** React Native 0.88 introduced private Flow types with nested `Readonly<{...}>` event properties that `@react-native/babel-plugin-codegen` failed to parse in Flow mode.
- **Resolution:** Created `scripts/patch-codegen.js` which wraps `generateViewConfig` in safe parsing logic and ignores unparseable private internal native view components during JS bundle generation. Added as root `postinstall` script in `package.json`.

### Issue 2: Dev-Middleware Missing Packages in Windows Monorepo
- **Symptom:** `Cannot find module 'async-limiter'` and `Cannot find module 'chrome-launcher'` when running `expo start`.
- **Root Cause:** Strict pnpm package isolation prevented nested `@react-native/dev-middleware` dependencies from resolving on Windows.
- **Resolution:** Added required launcher and limiter packages to root `package.json` and hoisted them in `.npmrc`.

### Issue 3: Stale SDK 52 Artifacts in Nested `node_modules`
- **Symptom:** Metro resolved conflicting SDK 52 copies of `expo-router`.
- **Resolution:** Purged nested `node_modules` in workspace packages and executed clean `pnpm install`.

---

## 4. Verification Results

1. **`npx expo-doctor@latest`:**
   - **Result:** `20/20 checks passed. No issues detected!`
2. **Android Bundle Export:**
   - Command: `pnpm --filter @bharat/mobile exec expo export --platform android`
   - **Result:** Exit Code 0, bundled 2,899 modules cleanly.
3. **Metro Dev Server:**
   - Command: `pnpm --filter @bharat/mobile start`
   - **Result:** Metro server successfully initializes on `http://localhost:8081`.
