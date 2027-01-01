#!/usr/bin/env node
// Read-only browser acceptance test; run on GB10 (no GitHub Actions).
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const group = (process.env.GROUP_URL || 'https://www.mediastreamai.com').replace(/\/$/,'');
const modular = (process.env.MODULAR_URL || 'https://modular.mediastreamai.com').replace(/\/$/,'');
const widths = [320, 375, 390, 430, 768, 1024, 1440];
const routes = [
  [group, ['/','/modular','/technology','/contact','/model-family','/exo']],
  [modular, ['/','/modular-systems','/products/sofc','/products/power-pod','/products/gpu-pod','/products/cooling-pod','/configurator','/explorer','/engineering','/sustainability','/deployment','/sentinel','/resources','/contact','/about','/privacy']],
];
const output = process.env.SHOTS_DIR;
if (output) mkdirSync(output, {recursive:true});
const failures = [];
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined, args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  for (const width of widths) {
    const context = await browser.newContext({ viewport: {width, height: width < 768 ? 844 : 900}, deviceScaleFactor: 1, isMobile: width < 768, hasTouch: width < 1024, reducedMotion: 'no-preference' });
    for (const [base, paths] of routes) {
      for (const path of paths) {
        const page = await context.newPage();
        const label = base + path + ' @ ' + width;
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        page.on('response', res => {
          const req = res.request();
          if (res.status() >= 400 && new URL(res.url()).origin === new URL(base).origin && ['script','stylesheet'].includes(req.resourceType())) errors.push('HTTP ' + res.status() + ' ' + res.url());
        });
        try {
          const response = await page.goto(base + path, {waitUntil:'domcontentloaded',timeout:45000});
          if (!response?.ok()) throw Error('HTTP ' + response?.status());
          await page.locator('h1').first().waitFor({state:'visible',timeout:15000});
          await page.evaluate(async () => { await document.fonts.ready; });
          await page.waitForTimeout(400);
          const sizes = await page.evaluate(() => ({scroll:document.documentElement.scrollWidth, width:document.documentElement.clientWidth}));
          if (sizes.scroll > sizes.width + 2) throw Error('horizontal page overflow ' + JSON.stringify(sizes));
          if (base === modular && path === '/') {
            const two = page.getByRole('button', {name:'2 MW', exact:true});
            await two.click();
            if (await two.getAttribute('aria-pressed') !== 'true') throw Error('2 MW selector did not update');
            await page.getByRole('link', {name:'Explore 2 MW in 3D',exact:true}).waitFor({state:'visible'});
            await page.getByRole('button', {name:'4 MW',exact:true}).click();
            await page.getByRole('link', {name:'Explore 4 MW in 3D',exact:true}).waitFor({state:'visible'});
            await page.evaluate(() => window.scrollTo(0, 0));
          }
          if (base === group && path === '/') {
            await page.locator('.cube-hero[data-mode="webgl"] canvas').waitFor({state:'visible',timeout:30000});
            if (await page.locator('.cube-hero__links a').count() !== 6) throw Error('expected six platform links');
            if (await page.locator('.cube-hero__fallback').count()) throw Error('unexpected fallback');
            await page.evaluate(() => window.scrollTo(0, 0));
          }
          if (errors.length) throw Error(errors.join('; '));
          if (output && path === '/') await page.screenshot({path:output + '/' + (base === group ? 'group':'modular') + '-' + width + '.png',fullPage:false});
          console.log('PASS', label);
        } catch (e) { failures.push(label + ': ' + e.message); console.error('FAIL', failures.at(-1)); }
        finally { await page.close(); }
      }
    }
    await context.close();
  }
} finally { await browser.close(); }
console.log(failures.length ? failures.join('\n') : 'MOBILE AND DESKTOP AUDIT: PASS');
process.exitCode = failures.length ? 1 : 0;
