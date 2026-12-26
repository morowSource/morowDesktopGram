import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const OUT_DIR = path.resolve(process.cwd(), 'screenshots');
const PORT = 4173;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.wasm': 'application/wasm',
  '.binobj': 'application/octet-stream',
  '.tgs': 'application/octet-stream',
  '.ico': 'image/x-icon',
};

const SHOTS = [
  {
    file: 'screenshot-01-morow-dark.png',
    query: '/?morowPreview=1&theme=morow_dark&view=chat',
  },
  {
    file: 'screenshot-02-supporter-modal.png',
    query: '/?morowPreview=1&theme=morow_dark&view=chat&modal=supporter',
  },
  {
    file: 'screenshot-03-ocean-glass.png',
    query: '/?morowPreview=1&theme=ocean_glass&view=chat',
  },
  {
    file: 'screenshot-04-amoled-settings.png',
    query: '/?morowPreview=1&theme=amoled_black&view=settings',
  },
  {
    file: 'screenshot-05-dev-badge.png',
    query: '/?morowPreview=1&theme=secret_neon&view=chat&modal=developer',
  },
];

function createStaticServer() {
  return http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
    let filePath = path.join(DIST_DIR, decodeURIComponent(reqUrl.pathname));

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const server = createStaticServer();

  await new Promise((resolve) => server.listen(PORT, '127.0.0.1', resolve));
  console.log(`Preview server running at http://127.0.0.1:${PORT}`);

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
    ],
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();

    page.on('pageerror', (err) => {
      console.warn('Page error:', err.message);
    });

    for (const shot of SHOTS) {
      const targetUrl = `http://127.0.0.1:${PORT}${shot.query}`;
      console.log(`Capturing ${shot.file} <- ${targetUrl}`);
      await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForSelector('.morow-preview-root', { timeout: 30000 });
      await page.waitForTimeout(2000);
      const outPath = path.join(OUT_DIR, shot.file);
      await page.screenshot({ path: outPath, fullPage: false });
      const size = fs.statSync(outPath).size;
      if (size === 0) {
        throw new Error(`Empty screenshot generated: ${shot.file}`);
      }
      console.log(`Saved ${shot.file} (${size} bytes)`);
    }
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((err) => {
  console.error('Screenshot generation failed:', err);
  process.exit(1);
});
