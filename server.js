import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ENTRY_FILE = path.join(
  __dirname,
  'AgriProfit AI - Frontend & Persistent Database Platform.html'
);

app.disable('x-powered-by');

app.use((req, res) => {
  if (req.method === 'GET' || req.method === 'HEAD') {
    return res.sendFile(ENTRY_FILE);
  }
  return res.status(404).end();
});

app.listen(PORT, HOST, () => {
  console.log(`AgriProfit AI running at http://${HOST}:${PORT}`);
});
