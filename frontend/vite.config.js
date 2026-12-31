import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // localhost only: the UI will control a scanner, so never expose it to the network
  server: { host: '127.0.0.1', port: 5173 },
});
