import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The built client goes straight into ../static, which app.py serves.
export default defineConfig({
  plugins: [react()],
  build: { outDir: '../static', emptyOutDir: true, assetsDir: 'assets', chunkSizeWarningLimit: 700 },
  server: { proxy: { '/ws': { target: 'ws://localhost:8000', ws: true } } },
});
