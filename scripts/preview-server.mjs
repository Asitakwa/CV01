import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const HOST = '127.0.0.1';
const BASE_PORT = 5173;
const noOpen = process.argv.includes('--no-open');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function openBrowser(url) {
  if (noOpen) return;
  exec(`cmd /c start "" "${url}"`);
}

function probeExistingServer(port) {
  return new Promise((resolve) => {
    const req = http.get({ host: HOST, port, path: '/', timeout: 600 }, (res) => {
      res.resume();
      resolve(res.headers['x-portfolio-preview'] === '1');
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

function createServer() {
  return http.createServer((req, res) => {
    const rawUrl = (req.url || '/').split('?')[0];
    const relPath = rawUrl === '/' ? 'index.html' : decodeURIComponent(rawUrl).replace(/^\/+/, '');
    const filePath = path.resolve(distDir, relPath);

    if (!filePath.startsWith(distDir)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.stat(filePath, (err, stat) => {
      if (err || !stat.isFile()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const isHeavyTexture = rawUrl.startsWith('/textures/');
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Content-Length': stat.size,
        'Cache-Control': isHeavyTexture ? 'public, max-age=3600' : 'no-cache',
        'X-Portfolio-Preview': '1',
      });
      fs.createReadStream(filePath).pipe(res);
    });
  });
}

async function start(port) {
  if (!fs.existsSync(path.join(distDir, 'index.html'))) {
    console.error('找不到 dist/index.html，請先執行 npm run build。');
    process.exit(1);
  }

  const server = createServer();
  server.on('error', async (err) => {
    if (err.code === 'EADDRINUSE') {
      const isOurs = await probeExistingServer(port);
      if (isOurs) {
        const url = `http://${HOST}:${port}/`;
        console.log(`預覽服務已在運行中，正在開啟瀏覽器：${url}`);
        openBrowser(url);
        process.exit(0);
      }
      if (port < BASE_PORT + 20) {
        start(port + 1);
        return;
      }
    }
    console.error('啟動預覽服務失敗：', err.message);
    process.exit(1);
  });

  server.listen(port, HOST, () => {
    const url = `http://${HOST}:${port}/`;
    console.log('');
    console.log('====================================================');
    console.log('  張睿淼 3D 個人主頁 · 本地預覽服務已啟動');
    console.log(`  預覽網址：${url}`);
    console.log('  提示：瀏覽完畢後直接關閉此視窗即可停止服務。');
    console.log('====================================================');
    console.log('');
    openBrowser(url);
  });
}

start(BASE_PORT);
