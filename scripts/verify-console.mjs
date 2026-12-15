// CI gate: every route must load with zero console errors/warnings, page errors,
// failed requests, or HTTP >= 400 responses. Runs against a production preview.
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium } from 'playwright';
import { studyLessons, lessonTabs, lessonHref } from '../src/app/study-catalog.ts';

const port = Number(process.env.CONSOLE_GATE_PORT || 5199);
const base = `http://127.0.0.1:${port}/algorithm-visual-learning/`;
const server = await preview({ preview: { host: '127.0.0.1', port, strictPort: true } });
const browser = await chromium.launch({ headless: true });
const problems = [];
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const note = (kind, text) => problems.push(`${kind} @ ${page.url()} :: ${text}`);
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && note(`console.${m.type()}`, m.text()));
  page.on('pageerror', (e) => note('pageerror', e.message));
  page.on('requestfailed', (r) => note('requestfailed', `${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => r.status() >= 400 && note('http', `${r.status()} ${r.url()}`));

  const routes = ['#/home', '#/home/resources', '#/algorithms/sorting', '#/discrete', '#/complexity', '#/structures'];
  for (const lesson of Object.values(studyLessons)) for (const tab of lessonTabs) routes.push(lessonHref(lesson, tab.id));
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(base + route, { waitUntil: 'networkidle' });
      await page.locator('main').waitFor();
    }
  }
  assert.deepEqual(problems, [], `Console gate found ${problems.length} problem(s):\n${problems.join('\n')}`);
  console.log(`Console gate: ${routes.length} routes x 2 widths, 0 console errors/warnings, page errors, or bad requests.`);
} finally {
  await browser.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
