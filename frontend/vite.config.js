import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/kaso-solve/frontend/',
  server: {
    port: 3001,
    proxy: {
      '/kaso-solve/backend': {
        target: 'http://localhost',
        changeOrigin: true,
      },
    },
  },
});
