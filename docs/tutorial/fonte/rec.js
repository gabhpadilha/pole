const { chromium } = require('playwright');
const fs = require('fs');
const B = 'http://localhost:3100';
const who = process.argv[2];
const S = require('./scenes-' + who + '.js');

(async () => {
  const b = await chromium.launch();
  const dir = __dirname + '/raw-' + who;
  fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, recordVideo: { dir, size: { width: 1920, height: 1080 } } });
  await ctx.addCookies([{ name: 'pole_eu', value: S.cookie, url: B }]);
  const p = await ctx.newPage();
  await p.goto(B + '/_stage.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const frame = () => p.frames().find((f) => f.url().startsWith(B) && !f.url().includes('_stage'));
  const wait = (ms) => p.waitForTimeout(ms);
  const H = {
    async go(url) {
      await p.evaluate((u) => window.go(u), B + url);
      await wait(400);
      for (let i = 0; i < 40 && !frame(); i++) await wait(100);
      await frame().waitForLoadState('networkidle');
      await wait(500);
    },
    async scroll(y, ms = 1200) {
      await frame().evaluate(async ([y, ms]) => {
        const s = scrollY, t0 = performance.now();
        await new Promise((r) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms); const e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo(0, s + (y - s) * e); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
      }, [y, ms]);
    },
    async tap(loc) {
      const el = typeof loc === 'string' ? frame().locator(loc).first() : loc(frame());
      await el.scrollIntoViewIfNeeded();
      await wait(300);
      const bx = await el.boundingBox();
      await p.evaluate(([x, y]) => window.tap(x, y), [bx.x + bx.width / 2, bx.y + bx.height / 2]);
      await wait(450);
      await el.click();
    },
    wait,
    frame,
  };
  for (const sc of S.scenes) {
    if (sc.cover) { await p.evaluate(([t, s]) => window.cover(t, s, true), sc.cover); await wait(sc.hold || 3500); if (!sc.keep) { await p.evaluate(() => window.cover('', '', false)); await wait(500); } continue; }
    if (sc.title) await p.evaluate((o) => window.scene(o), { chap: sc.chap, title: sc.title, text: sc.text, tip: sc.tip, p: sc.p });
    if (sc.url) await H.go(sc.url);
    await wait(700);
    if (sc.do) await sc.do(H);
    await wait(sc.hold || 5000);
  }
  await ctx.close();
  await b.close();
  const f = fs.readdirSync(dir).find((x) => x.endsWith('.webm'));
  fs.renameSync(dir + '/' + f, __dirname + '/' + who + '.webm');
  console.log('ok');
})();
