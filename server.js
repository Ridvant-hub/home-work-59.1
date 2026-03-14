'use strict';

const http = require('http');
const url = require('url');
const path = require('path');
const fs = require('fs').promises;
const routes = require('./lib/routes.js');
const html = require('./lib/html.js');
const fileApi = require('./lib/fileApi.js');

const PORT = parseInt(process.env.PORT, 10) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.ico': 'image/x-icon',
};
const DEFAULT_HEADERS = {
  'Content-Type': html.CONTENT_TYPE,
  'X-Content-Type-Options': 'nosniff',
};

/**
 * Відправка HTML-відповіді з обов'язковими заголовками.
 */
function sendResponse(res, statusCode, body) {
  const buf = Buffer.from(body, 'utf8');
  res.writeHead(statusCode, {
    ...DEFAULT_HEADERS,
    'Content-Length': buf.length,
  });
  res.end(buf);
}

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  const buf = Buffer.from(body, 'utf8');
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Content-Length': buf.length,
  });
  res.end(buf);
}

function sendBuffer(res, statusCode, data, contentType) {
  res.writeHead(statusCode, {
    'Content-Type': contentType,
    'X-Content-Type-Options': 'nosniff',
    'Content-Length': data.length,
  });
  res.end(data);
}

/**
 * Зчитування тіла POST-запиту з обмеженням розміру (1 MB).
 */
function readBody(req, maxSize) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    const onData = (chunk) => {
      size += chunk.length;
      if (size > maxSize) {
        req.removeListener('data', onData);
        req.removeListener('end', onEnd);
        req.resume(); // drain body so connection can close cleanly
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(chunk);
    };

    const onEnd = () => {
      resolve(Buffer.concat(chunks).toString('utf8'));
    };

    req.on('data', onData);
    req.on('end', onEnd);
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname || '/';
    const method = req.method || 'GET';

    if (method === 'POST') {
      let body;
      try {
        body = await readBody(req, routes.MAX_BODY_SIZE);
      } catch (err) {
        if (err.message === 'PAYLOAD_TOO_LARGE') {
          sendResponse(res, 413, html.errorPage('Payload Too Large', 'Payload Too Large'));
          return;
        }
        throw err;
      }

      if (pathname === '/api/files') {
        try {
          const { name, content } = JSON.parse(body);
          const saved = await fileApi.writeFile(name || '', content || '');
          sendJson(res, 201, { success: true, name: saved });
        } catch (e) {
          sendJson(res, 400, { error: e.message || 'Invalid request' });
        }
        return;
      }
      if (pathname === '/api/files/compress') {
        try {
          const { name } = JSON.parse(body);
          if (!name || typeof name !== 'string') {
            sendJson(res, 400, { error: 'Потрібне поле name' });
            return;
          }
          const outName = await fileApi.compressFile(name);
          sendJson(res, 200, { success: true, name: outName });
        } catch (e) {
          const code = e.code === 'ENOENT' ? 404 : 400;
          sendJson(res, code, { error: e.message || 'Помилка стиснення' });
        }
        return;
      }
      if (pathname === '/api/files/decompress') {
        try {
          const { name } = JSON.parse(body);
          if (!name || typeof name !== 'string') {
            sendJson(res, 400, { error: 'Потрібне поле name (файл .gz)' });
            return;
          }
          const outName = await fileApi.decompressFile(name);
          sendJson(res, 200, { success: true, name: outName });
        } catch (e) {
          const code = e.code === 'ENOENT' ? 404 : e.code === 'INVALID_INPUT' ? 400 : 400;
          sendJson(res, code, { error: e.message || 'Помилка розпакування' });
        }
        return;
      }
      if (pathname === '/submit') {
        const result = routes.handleRequest('POST', pathname, body);
        sendResponse(res, result.statusCode, result.body);
        return;
      }
      sendResponse(res, 404, html.notFoundPage());
      return;
    }

    if (method === 'GET') {
      if (pathname === '/api/files') {
        try {
          const files = await fileApi.listFiles();
          sendJson(res, 200, { files });
        } catch (e) {
          sendJson(res, 500, { error: e.message });
        }
        return;
      }
      if (pathname.startsWith('/api/files/')) {
        const name = decodeURIComponent(pathname.slice('/api/files/'.length));
        try {
          const content = await fileApi.readFile(name);
          sendJson(res, 200, { name: path.basename(name), content });
        } catch (e) {
          sendJson(res, e.code === 'ENOENT' ? 404 : 500, { error: e.message });
        }
        return;
      }

      if (pathname === '/about' || pathname === '/contact') {
        const result = routes.handleRequest('GET', pathname, '');
        sendResponse(res, result.statusCode, result.body);
        return;
      }

      const staticFile = await serveStatic(pathname);
      if (staticFile) {
        sendBuffer(res, 200, staticFile.body, staticFile.contentType);
        return;
      }
      sendResponse(res, 404, html.notFoundPage());
      return;
    }

    sendResponse(res, 404, html.notFoundPage());
  } catch (err) {
    sendResponse(res, 500, html.errorPage('Server Error', 'Server Error'));
  }
});

async function serveStatic(pathname) {
  const filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
  if (!filePath.startsWith(PUBLIC_DIR)) return null;
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath);
    return { body: data, contentType: MIME[ext] || 'application/octet-stream' };
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
}

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
