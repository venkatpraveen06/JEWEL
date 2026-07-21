const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3001; // Run on port 3001 to prevent conflict with port 3000

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webp': 'image/webp'
};

const server = http.createServer((req, res) => {
  // Decode URL in case of spaces/special characters
  let decodedUrl = decodeURIComponent(req.url);

  // Strip query parameters
  const qIndex = decodedUrl.indexOf('?');
  if (qIndex !== -1) {
    decodedUrl = decodedUrl.substring(0, qIndex);
  }

  // Set default homepage
  if (decodedUrl === '/') {
    decodedUrl = '/index.html';
  }

  let filePath = path.join(__dirname, 'Abharana', decodedUrl);
  let ext = path.extname(filePath);

  // Handle extensionless paths (e.g. /about -> /about.html)
  if (!ext && !fs.existsSync(filePath)) {
    filePath += '.html';
    ext = '.html';
  }

  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end(`404 Not Found: File "${decodedUrl}" does not exist in Abharana directory.`);
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(`500 Internal Server Error: ${err.code}`);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log('========================================================================');
  console.log(`  Abharana Luxury Frontend Server running at: http://localhost:${PORT}`);
  console.log(`  Serving folder: ${path.join(__dirname, 'Abharana')}`);
  console.log('  Press Ctrl+C to stop the server.');
  console.log('========================================================================');
});
