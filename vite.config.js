import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  build: {
    outDir:               'dist',
    sourcemap:            false,
    chunkSizeWarningLimit: 1000,   // kB — suppress advisory for Firebase + xlsx bundles
    rollupOptions: {
      output: {
        manualChunks: {
          firebase: ['firebase/app', 'firebase/firestore'],
          vendor:   ['react', 'react-dom', 'react-router-dom'],
          table:    ['@tanstack/react-table'],
          export:   ['xlsx', 'papaparse'],
        },
      },
    },
  },
  server: {
    port: 5173,
    open: true,
  },
});
