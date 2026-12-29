// Shared: headless Chromium with the software renderer
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
export async function open(file, { onLog = console.log } = {}) {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text())) onLog('[page]', m.type(), m.text().slice(0, 1200)); });
  page.on('pageerror', (e) => onLog('[pageerror]', e.message));
  await page.goto('file://' + file);
  await page.evaluate(() => window.__ready);
  return { browser, page };
}
