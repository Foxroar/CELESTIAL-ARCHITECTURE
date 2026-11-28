import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import handler from './api/reading.js';

const assets = {
  '/': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/styles.css': ['styles.css', 'text/css'],
  '/basalt.webp': ['basalt.webp', 'image/webp'],
};

createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (path === '/api/reading') {
    await handler(req, res);
    return;
  }
  if (!Object.hasOwn(assets, path)) {
    res.writeHead(404).end('Page unavailable.');
    return;
  }
  const [file, type] = assets[path];
  try {
    const bytes = await readFile(new URL('./public/' + file, import.meta.url));
    res.writeHead(200, { 'Content-Type': type.startsWith('image/') ? type : type + '; charset=utf-8' }).end(bytes);
  } catch {
    res.writeHead(500).end('Page unavailable.');
  }
}).listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
