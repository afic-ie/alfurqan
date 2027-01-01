// Builds ready-made A4 PDFs of the published timetable into dist/pdf, so a
// phone prints the same full page as a computer. Run after `npm run build`.
//   pdf/2027-01.pdf  January and February 2027 (every pair, this year and next)
//   pdf/ramadan.pdf  Ramadan and the month it ends in
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { preview } from 'vite';

const server = await preview({ preview: { port: 4188, strictPort: false } });
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch();
const page = await browser.newPage();
// A date long past, so no row is highlighted as "today" in the saved file.
await page.clock.setFixedTime(new Date('2000-01-01T12:00:00'));
mkdirSync('dist/pdf', { recursive: true });

async function save(query, name, pages) {
  await page.goto(`${base}admin/?${query}`);
  await page.waitForSelector('.page .foot');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const found = await page.locator('.page').count();
  if (found !== pages) throw new Error(`${name}: expected ${pages} pages, got ${found}`);
  const pdf = await page.pdf({ path: `dist/pdf/${name}.pdf`, preferCSSPageSize: true, printBackground: true });
  const printed = (pdf.toString('latin1').match(/\/Type \/Page\b/g) ?? []).length;
  if (printed !== pages) throw new Error(`${name}: ${printed} printed pages instead of ${pages}`);
  console.log(`dist/pdf/${name}.pdf`);
}

try {
  const year = new Date().getFullYear();
  for (const y of [year, year + 1]) {
    for (let m = 1; m <= 11; m += 2) await save(`y=${y}&m=${m}&n=2`, `${y}-${String(m).padStart(2, '0')}`, 2);
  }
  const { config } = await (await fetch(`${base}data/published.json`)).json();
  if (config.ramadan?.start) await save('view=ramadan', 'ramadan', 2);
} finally {
  await browser.close();
  await server.close();
}
