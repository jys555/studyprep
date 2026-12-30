import { defineConfig } from 'vite';

export default defineConfig({
  esbuild: {
    drop: ['console', 'debugger']
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      external: [/^https:\/\//],
      output: {
        manualChunks(id) {
          if (id.includes('/src/admin/')) return 'admin';
          if (id.includes('/src/desktop/views.js')) return 'shared';
          if (id.includes('/src/desktop/')) return 'desktop';
          if (id.includes('/src/mobile/')) return 'mobile';
          if (id.includes('/src/shared/')) return 'shared';
        }
      }
    }
  }
});
