import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173,
    // Dev proxy — forwards /api requests to backend so no CORS in development
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },

  build: {
    outDir: 'dist',
    sourcemap: false,
    // Warn if any chunk exceeds 1MB
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'animation':    ['gsap', 'framer-motion'],
          'lenis':        ['lenis'],
          'ui':           ['zustand', 'react-hot-toast', 'axios'],
        },
      },
    },
  },

  optimizeDeps: {
    include: ['gsap', 'lenis', 'framer-motion'],
  },
});
