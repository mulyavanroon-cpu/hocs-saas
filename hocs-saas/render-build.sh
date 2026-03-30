#!/bin/bash
set -e

# Install pnpm
npm install -g pnpm

# Install dependencies
pnpm install --no-frozen-lockfile

# Manually run esbuild's postinstall to get the native binary
node node_modules/esbuild/install.js 2>/dev/null || true
node node_modules/@tailwindcss/oxide/postinstall.js 2>/dev/null || true

# Build the app
pnpm run build
