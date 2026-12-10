import { readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig({
  plugins: [react(), viteSingleFile(), { name: 'woff2-only', closeBundle() { const f = 'dist/index.html', html = readFileSync(f, 'utf8'); writeFileSync(f, html.replace(/,\s*url\(("?)data:(?:application\/)?(?:x-)?font[-\/]woff;[^)]*\)\s*format\(["']woff["']\)/g, '')); } }],
  build: { assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 5000 },
});
