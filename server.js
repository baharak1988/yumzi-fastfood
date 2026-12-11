import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use(express.static(path.join(__dirname, 'public'), { maxAge: '7d' }));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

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

app.listen(PORT, HOST, () => {
  console.log(`YUMZI static server running at http://${HOST}:${PORT}`);
});
