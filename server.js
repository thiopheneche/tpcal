/**
 * 生产环境静态文件服务器
 * 用法：npm run build && node server.js
 * 默认监听 0.0.0.0:8086，对外开放
 */

import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8086;
const HOST = process.env.HOST || '0.0.0.0';

// 静态文件服务（Vite 构建产物）
app.use(express.static(join(__dirname, 'dist')));

// SPA 回退：所有路由返回 index.html
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`✅ Texas Hold'em Calculator 已启动`);
  console.log(`   地址: http://${HOST}:${PORT}`);
  console.log(`   环境: production`);
});
