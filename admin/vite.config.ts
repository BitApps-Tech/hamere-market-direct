import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  if (mode === 'production') {
    const v = (loadEnv(mode, __dirname, 'VITE').VITE_API_URL || '').trim();
    // Empty is OK: src/config/apiBaseUrl.ts falls back to the live API in production builds.
    if (v && /\b(localhost|127\.0\.0\.1)\b/i.test(v)) {
      throw new Error(
        `admin: VITE_API_URL for production build points at a dev host (${v}). ` +
          'Remove or fix admin/.env.production.local, set https://api.hananeelpastry.com/api/v1 in admin/.env.production, then build again.'
      );
    }
  }

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 3001,
      proxy: {
        '/api': {
          target: 'http://localhost:8000',
          changeOrigin: true,
        },
      },
    },
  };
});

