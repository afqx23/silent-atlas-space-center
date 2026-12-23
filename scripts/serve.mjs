import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.env.PORT ?? 4173);
const types = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.jpg', 'image/jpeg'],
  ['.mp4', 'video/mp4'],
  ['.m4v', 'video/mp4'],
  ['.glb', 'model/gltf-binary']
]);

const server = http.createServer((request, response) => {
  const rawPath = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname);
  const requestPath = rawPath === '/' ? '/index.html' : rawPath;
  const absolute = path.resolve(root, `.${requestPath}`);
  if (!absolute.startsWith(root)) {
    response.writeHead(403).end('Forbidden');
    return;
  }
  fs.stat(absolute, (statError, stats) => {
    if (statError || !stats.isFile()) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
      return;
    }
    response.writeHead(200, { 'Content-Type': types.get(path.extname(absolute)) ?? 'application/octet-stream' });
    fs.createReadStream(absolute).pipe(response);
  });
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Silent Atlas preview: http://127.0.0.1:${port}`);
});
