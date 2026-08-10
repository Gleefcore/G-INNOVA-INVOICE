import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 3000, host: '0.0.0.0', allowedHosts: ['terminal.local'] },
  preview: { port: 3000 },
  build: { sourcemap: true, target: 'es2022' },
});
