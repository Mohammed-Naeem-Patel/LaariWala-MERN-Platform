import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // Exposes the dev server across your local LAN network
    port: 5173,
    hmr: {
      host: '10.247.87.187', // Forces Vite HMR to connect directly to your local IP
      port: 5173,
    },
  },
});