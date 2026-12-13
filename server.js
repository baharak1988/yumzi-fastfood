import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT =
  process.env.NODE_ENV === 'production' ? Number(process.env.PORT) || 3000 : 3000;
const HOST = '0.0.0.0';

app.use(
  '/assets',
  express.static(path.join(__dirname, 'assets'), {
    setHeaders: (res, filePath) => {
      if (
        filePath.endsWith('.js') ||
        filePath.endsWith('.css') ||
        filePath.includes(`${path.sep}ingredients${path.sep}`)
      ) {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=604800');
      }
    }
  })
);

const htmlPages = [
  'index.html',
  'about.html',
  'cart.html',
  'contact.html',
  'offers.html',
  'order.html',
  'product.html',
  'products.html'
];

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

for (const page of htmlPages) {
  app.get(`/${page}`, (_req, res) => {
    res.sendFile(path.join(__dirname, page));
  });
}

const server = app.listen(PORT, HOST, () => {
  console.log(`YUMZI static server running at http://${HOST}:${PORT}`);
});

function shutdown() {
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 1500).unref();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
