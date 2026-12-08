import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // В dev-режиме запросы /api проксируются на бэкенд
    proxy: { '/api': 'http://localhost:4000' },
  },
});
