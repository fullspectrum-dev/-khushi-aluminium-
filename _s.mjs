import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
const srv = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--outDir', 'out', '--port=4188', '--host=127.0.0.1', '--bypass-lock']);
await new Promise((r) => setTimeout(r, 2500));
const b = await chromium.launch();
for (const [w, reducedMotion] of [[1280, 'no-preference'], [390, 'no-preference'], [1280, 'reduce']]) {
  const pg = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion });
  await pg.goto('http://127.0.0.1:4188/', { waitUntil: 'networkidle' });
  const t = pg.locator('#work .track-scroll'), x = () => t.evaluate((e) => e.scrollLeft);
  const a = await x(); await pg.waitForTimeout(1000); const moved = (await x()) - a;
  await t.evaluate((e) => (e.scrollLeft = e.children[e.children.length / 2].offsetLeft - e.children[0].offsetLeft - 20));
  await pg.waitForTimeout(800); const wrapped = await x();
  await t.hover(); const h = await x(); await pg.waitForTimeout(500);
  console.log(w, reducedMotion, { movedPerSec: moved, afterWrap: wrapped, movedWhileHover: (await x()) - h });
  await pg.close();
}
await b.close(); srv.kill();
