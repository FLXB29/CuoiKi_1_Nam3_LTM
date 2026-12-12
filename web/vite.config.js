import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    // Chỉ nạp phần lõi của Monaco (không kèm trình phân tích TypeScript/CSS/HTML) để trang nhẹ hơn.
    alias: [{ find: /^monaco-editor$/, replacement: 'monaco-editor/esm/vs/editor/edcore.main.js' }],
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:8080',
      '/ws': { target: 'ws://127.0.0.1:8080', ws: true },
    },
  },
  build: { chunkSizeWarningLimit: 5000 },
});
