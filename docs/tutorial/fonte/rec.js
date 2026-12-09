const { chromium } = require('playwright');
const fs = require('fs');
const B = 'http://localhost:3100';
const [who, o = 'h'] = process.argv.slice(2);
const V = o === 'v';
const S = require('./scenes2-' + who + '.js');
const W = V ? 1080 : 1920, Hh = V ? 1920 : 1080;
const words = (s) => (s || '').replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;

(async () => {
  const b = await chromium.launch();
  const dir = __dirname + '/raw2-' + who + o;
  fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await b.newContext({ viewport: { width: W, height: Hh }, recordVideo: { dir, size: { width: W, height: Hh } } });
  await ctx.addCookies([{ name: 'pole_eu', value: S.cookie, url: B }]);
  const p = await ctx.newPage();
  await p.goto(B + '/_stage.html' + (V ? '?v=1' : ''), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const frame = () => p.frames().find((f) => f.url().startsWith(B) && !f.url().includes('_stage'));
  const wait = (ms) => p.waitForTimeout(ms);
  const H = {
    async go(url) {
      await p.evaluate((u) => window.go(u), B + url);
      await wait(400);
      for (let i = 0; i < 40 && !frame(); i++) await wait(100);
      await frame().waitForLoadState('networkidle');
      await wait(1500);
    },
    async scroll(y, ms = 1400) {
      await frame().evaluate(async ([y, ms]) => {
        const s = scrollY, t0 = performance.now();
        await new Promise((r) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms); const e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo(0, s + (y - s) * e); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
      }, [y, ms]);
    },
    async to(text, ms = 1400, off = 70) {
      try {
      const y = await frame().getByText(text, { exact: false }).first().evaluate((e) => e.getBoundingClientRect().top + scrollY);
      await H.scroll(Math.max(0, y - off), ms);
      } catch (e) { console.error('to fail', text); }
    },
    async tap(loc) {
      try {
      const el = typeof loc === 'string' ? frame().getByText(loc).first() : loc(frame());
      await el.scrollIntoViewIfNeeded();
      await wait(300);
      const bx = await el.boundingBox();
      await p.evaluate(([x, y]) => window.tap(x, y), [bx.x + bx.width / 2, bx.y + bx.height / 2]);
      await wait(450);
      await el.click({ timeout: 4000 });
      } catch (e) { console.error('tap fail', String(loc).slice(0, 80)); }
    },
    wait,
    frame,
  };
  let cardOn = false;
  for (const sc of S.scenes) {
    if (sc.cover) { await p.evaluate(([t, s]) => window.cover(t, s, true), sc.cover); await wait(sc.hold || 4000); if (!sc.keep) { await p.evaluate(() => window.cover('', '', false)); await wait(500); } continue; }
    if (sc.title) await p.evaluate((o) => window.scene(o), { chap: sc.chap, title: sc.title, text: sc.text, tip: sc.tip, p: sc.p });
    if (sc.card) { await p.evaluate((h) => window.card(h), sc.card); cardOn = true; }
    else if (cardOn) { await p.evaluate(() => window.card(null)); cardOn = false; }
    if (sc.url) await H.go(sc.url);
    await wait(700);
    const t0 = Date.now();
    if (sc.do) await sc.do(H);
    const read = 2400 + (words(sc.title) + words(sc.text) + words(sc.tip) + words(sc.card) * 0.5) * 370;
    await wait(Math.max(sc.hold || 0, read - (Date.now() - t0) * 0.5, 2500));
  }
  await ctx.close();
  await b.close();
  const f = fs.readdirSync(dir).find((x) => x.endsWith('.webm'));
  fs.renameSync(dir + '/' + f, __dirname + '/' + who + '-' + o + '.webm');
  console.log('ok');
})();
