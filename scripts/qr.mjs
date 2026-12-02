// Make QR codes for /meet?e=<event>: `npm run qr -- <event-slug>`
// Writes qr-codes/meet-<event>.svg and .png (gitignored).
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const event = process.argv[2];
if (!event || !/^[a-z0-9][a-z0-9-]{0,62}$/.test(event)) {
  console.error('Usage: npm run qr -- <event-slug>   (lowercase letters, digits and hyphens, e.g. eagx-berlin)');
  process.exit(1);
}

const url = `https://harryturnbull.com/meet?e=${event}`;
const options = { errorCorrectionLevel: 'M', margin: 4 }; // 4-module quiet zone, as the QR spec asks
const outDir = new URL('../qr-codes/', import.meta.url);
mkdirSync(outDir, { recursive: true });

const svgPath = fileURLToPath(new URL(`meet-${event}.svg`, outDir));
const pngPath = fileURLToPath(new URL(`meet-${event}.png`, outDir));
await QRCode.toFile(svgPath, url, { ...options, type: 'svg' });
await QRCode.toFile(pngPath, url, { ...options, type: 'png', width: 1200 });

console.log(url);
console.log(svgPath);
console.log(pngPath);
