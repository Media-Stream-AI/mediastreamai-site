#!/usr/bin/env node
/**
 * Smoke test against a running instance.
 *   BASE_URL=https://modular.mediastreamai.com node scripts/smoke.mjs
 * Checks every route returns 200 with no console errors, the WebGL scenes
 * render, APIs respond and security headers are present.
 * Set SMOKE_SUBMIT=1 to also submit a test enquiry (local/staging only).
 * Set SHOTS_DIR to save screenshots.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:3100').replace(/\/$/, '');
const SHOTS = process.env.SHOTS_DIR;
const ROUTES = ['/', '/modular-systems', '/products/sofc', '/products/power-pod', '/products/gpu-pod', '/products/cooling-pod', '/explorer', '/configurator', '/engineering', '/sustainability', '/deployment', '/sentinel', '/resources', '/contact', '/about', '/privacy'];
const failures = [];
const fail = (m) => {
  failures.push(m);
  console.error('FAIL', m);
};
const ok = (m) => console.log('ok  ', m);

async function api() {
  const h = await fetch(`${BASE}/api/health`);
  const hj = await h.json();
  h.status === 200 && hj.status === 'ok' ? ok(`/api/health ${hj.version} ${hj.registry}`) : fail(`/api/health ${h.status}`);
  const hh = await fetch(`${BASE}/health`);
  hh.status === 200 && (await hh.json()).status === 'ok' ? ok('/health (MSAI HOST probe)') : fail(`/health ${hh.status}`);
  const r = await fetch(`${BASE}/api/ready`);
  r.status === 200 ? ok('/api/ready') : fail(`/api/ready ${r.status}`);
  const home = await fetch(`${BASE}/`);
  for (const k of ['content-security-policy', 'strict-transport-security', 'x-content-type-options', 'referrer-policy', 'permissions-policy']) {
    home.headers.get(k) ? ok(`header ${k}`) : fail(`missing header ${k}`);
  }
  if ((home.headers.get('set-cookie') ?? '') !== '') fail('home page sets a cookie');
  for (const id of ['sofc', 'power-pod', 'gpu-pod', 'system-2mw', 'system-4mw']) {
    const d = await fetch(`${BASE}/api/datasheets/${id}`);
    const b = new Uint8Array(await d.arrayBuffer());
    d.status === 200 && String.fromCharCode(...b.slice(0, 5)) === '%PDF-' ? ok(`datasheet ${id} (${b.length} B)`) : fail(`datasheet ${id} ${d.status}`);
  }
  for (const path of ['/api/datasheets/power-pod-48','/api/datasheets/power-pod-2','/models/gpu.glb','/models/pod.glb','/models/sofc.glb','/images/msai-modular-gpu-compute-pod-1536.webp','/images/msai-modular-4mw-system-1600.webp']) {
    const retired = await fetch(BASE + path);
    retired.status === 404 ? ok('retired ' + path) : fail('obsolete endpoint or asset still accessible ' + path);
  }
  const cfg = { blocks: 8 };
  const p = await fetch(`${BASE}/api/configurator/pdf`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cfg) });
  p.status === 200 && p.headers.get('content-type') === 'application/pdf' ? ok('configurator pdf') : fail(`configurator pdf ${p.status}`);
  const bad = await fetch(`${BASE}/api/enquiries`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"name":"x"}' });
  bad.status === 422 ? ok('enquiry validation rejects bad input') : fail(`enquiry validation ${bad.status}`);
  const ob = await fetch(`${BASE}/api/internal/outbox`);
  ob.status === 404 ? ok('internal outbox hidden without token') : fail(`outbox exposed ${ob.status}`);
  const nf = await fetch(`${BASE}/definitely-not-a-page`);
  nf.status === 404 ? ok('404 page') : fail(`404 status ${nf.status}`);
}

async function pages() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: process.env.SMOKE_MOTION === '1' ? 'no-preference' : 'reduce' });
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  for (const route of ROUTES) {
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    const res = await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle', timeout: 60_000 });
    if (!res || res.status() !== 200) fail(`${route} status ${res?.status()}`);
    if (route === '/explorer') {
      await page.getByRole('button', { name: 'Load 3D explorer' }).click();
      await page.waitForFunction(() => !!document.querySelector('canvas'), null, { timeout: 30_000 }).catch(() => fail('P11 explorer no canvas'));
    }
    if (route === '/configurator') {
      await page.getByRole('button', { name: '4 MW IT', exact: true }).click();
      if (!(await page.getByRole('heading', { name: '4 MW IT', exact: true }).isVisible())) fail('P11 configurator wrong capacity');
    }
    const h1 = await page.locator('h1').first().textContent();
    if (!h1) fail(`${route} missing h1`);
    const body = await page.locator('body').innerText();
    if (/1\.88 MW|3\.76 MW|230 kW per GPU rack|4\.8 MW IT Power POD/i.test(body)) fail(`${route} contains superseded specifications`);
    errors.length ? fail(`${route} console errors: ${errors.slice(0, 3).join(' | ')}`) : ok(`${route} "${h1?.trim().slice(0, 50)}"`);
    if (SHOTS) await page.screenshot({ timeout: 90_000, path: `${SHOTS}/${route === '/' ? 'home' : route.slice(1).replace(/\//g, '-')}.png` });
    await page.close();
  }
  if (process.env.SMOKE_SUBMIT === '1') {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/contact`, { waitUntil: 'networkidle' });
    await page.fill('#name', 'Smoke Test');
    await page.fill('#email', 'smoke-test@example.com');
    await page.fill('#organisation', 'MSAI smoke test');
    await page.selectOption('#interest', '4mw-system');
    await page.fill('#message', 'Automated smoke test submission — please ignore.');
    await page.check('input[name=consent]');
    await page.waitForTimeout(3200);
    await page.click('button[type=submit]');
    const ref = await page.locator('text=/MSM-\\d{8}-[0-9A-Z]{6}/').first().textContent({ timeout: 15_000 }).catch(() => null);
    ref ? ok(`enquiry submitted ${ref}`) : fail('enquiry submission did not return a reference');
    await page.close();
  }
  // Each route must fit narrow touch screens without page-level horizontal scrolling.
  for (const width of [320, 390, 768]) {
    const mobile = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    const page = await mobile.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('crash', () => errors.push('page crashed'));
    for (const route of ROUTES) {
      const res = await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 60000 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      if (res?.status() !== 200 || overflow) fail(`mobile ${width} ${route}: status ${res?.status()}, overflow ${overflow}`);
      else ok(`mobile ${width} ${route}`);
      if (route === '/') {
        if (await page.locator('canvas').count()) fail('mobile hero automatically created a canvas');
        await page.getByRole('button', { name: 'MENU', exact: true }).click();
        if (!(await page.getByRole('navigation', { name: 'Primary' }).isVisible())) fail('mobile menu did not open');
        await page.getByRole('button', { name: 'CLOSE', exact: true }).click();
      }
      if (route === '/explorer') {
        const load = page.getByRole('button', { name: 'Load 3D explorer' });
        await load.waitFor({ timeout: 15000 });
        if (await page.locator('canvas').count()) fail('mobile explorer created canvas without consent');
        if (width === 390) {
          await load.click();
          await page.waitForFunction(() => !!document.querySelector('canvas'), null, { timeout: 30000 }).catch(() => fail('mobile explorer could not activate'));
        }
      }
    }
    if (errors.length) fail(`mobile ${width}: ${errors.join(' | ')}`);
    await mobile.close();
  }
  await browser.close();
}

await api();
await pages();
if (failures.length) {
  console.error(`\n${failures.length} smoke failure(s)`);
  process.exit(1);
}
console.log('\nSmoke test passed');
