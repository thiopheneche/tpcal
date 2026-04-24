import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8086,
    host: '0.0.0.0',   // 允许外部访问
    open: false,
  },
  preview: {
    port: 8086,
    host: '0.0.0.0',   // 生产预览同样开放外部
  },
});
