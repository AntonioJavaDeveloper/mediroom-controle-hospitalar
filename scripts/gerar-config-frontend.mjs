import 'dotenv/config';

import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const valorBruto = process.env.MEDIROOM_API_URL?.trim() || 'http://localhost:3001';

if (!/^https?:\/\//i.test(valorBruto)) {
  throw new Error('MEDIROOM_API_URL deve começar com http:// ou https://.');
}

if (process.env.VERCEL === '1') {
  if (!process.env.MEDIROOM_API_URL) {
    throw new Error('Defina MEDIROOM_API_URL nas variáveis de ambiente da Vercel.');
  }

  if (!valorBruto.startsWith('https://')) {
    throw new Error('Em produção na Vercel, MEDIROOM_API_URL precisa usar https://.');
  }
}

const apiUrl = valorBruto.replace(/\/+$/, '');
const destino = resolve(process.cwd(), 'frontend', 'config.js');
const conteudo = `window.MEDIROOM_CONFIG = ${JSON.stringify({ apiUrl }, null, 2)};\n`;

writeFileSync(destino, conteudo, 'utf8');

console.log(`frontend/config.js gerado com API_URL=${apiUrl}`);
