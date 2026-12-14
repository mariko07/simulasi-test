import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': import.meta.dirname,
      },
    },
    server: {
      port: 3000,
      strictPort: true,
      // The member site (localhost:3000) and the backoffice (backoffice.localhost:3000) call the API on their own
      // origin, as they do in production through Nginx. Each domain then gets its own session cookie, and the API
      // tells the two apart by the Host header. changeOrigin must stay false (the string shorthand turns it on).
      proxy: { '/api': { target: 'http://localhost:4000', changeOrigin: false } },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
