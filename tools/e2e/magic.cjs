// 魔杖：在真的畫面上一個一個把十六種咒語畫出來，再到每個彩蛋的地方施法，看有沒有觸發（要先開本機伺服器）。
// node tools/e2e/magic.cjs [phone]　　BASE＝網址　SHOTS＝截圖資料夾（有給才拍）　ONLY=彩蛋編號,…（ONLY=draw 只測畫咒語、ONLY=eggs 只測彩蛋）
const { chromium } = require('playwright'); const fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:8787/', SHOTS = process.env.SHOTS, ONLY = process.env.ONLY?.split(','), phone = process.argv[2] === 'phone';
const src = fs.readFileSync(`${__dirname}/../../game/src/ui/wand.mjs`, 'utf8'), DEMO = new Function(`${src.slice(src.indexOf('const star'), src.indexOf('// ---- 視窗')).replace('export const', 'const')}\n; return DEMO;`)();
const t0 = Date.now(), log = (...a) => console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s`, ...a), bad = [];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext(phone ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('ml_tutorial_seen', '1'); } catch { /**/ } });
  const p = await ctx.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => bad.push(`程式錯誤：${e.message}`));
  await p.goto(`${BASE}?dev=magic${Date.now() % 1e5}&gfx=${process.env.GFX || (SHOTS ? 1 : 0.3)}&nocheck`);
  await p.click('#age-ok'); if (phone) await p.click('#home-skip', { timeout: 4000 }).catch(() => {});
  await p.click('#btn-solo');
  for (let i = 0; i < 8; i++) { const c = p.locator('#panel .choice').first(); await c.waitFor({ timeout: 15000 }).catch(() => {}); if (!(await c.count())) break; await c.click(); await p.waitForTimeout(150); }
  await p.waitForFunction(() => document.getElementById('btn-ready').classList.contains('primary')); await p.click('#btn-ready'); await p.waitForTimeout(500); await p.click('#btn-start');
  await p.waitForFunction(() => window.__ml && document.getElementById('loading').hidden, null, { timeout: 150000 }); log('進遊戲了');
  const clear = () => p.evaluate(async () => { for (let i = 0; i < 80 && !document.getElementById('dialog').hidden; i++) { dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true })); await new Promise((r) => setTimeout(r, 60)); } });
  const shot = async (n) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: `${SHOTS}/${n}.jpg`, quality: 85, type: 'jpeg' }); };
  // 站到東西前面看著它（只有測試用傳送；玩家是自己走）
  const stand = (x, z, tx, tz, ty = 0.4) => p.evaluate(async ([x, z, tx, tz, ty]) => { const yaw = Math.atan2(-(tx - x), -(tz - z)); __w.teleport({ x, z, yaw }); __w.controls.state.pitch = Math.atan2(ty - 1.6, Math.hypot(tx - x, tz - z)); for (let i = 0; i < 4; i++) await new Promise((r) => requestAnimationFrame(r)); }, [x, z, tx, tz, ty]);
  const raise = () => (phone ? p.tap('#btn-wand') : p.keyboard.press('f'));
  // 打開魔杖、點名字看示範、照著示範畫
  async function draw(i, name) {
    await clear(); await raise(); await p.waitForSelector('.spells button'); await p.locator('.spells button').nth(i).click(); await p.waitForTimeout(200); if (i === 5 || i === 13) { await p.waitForTimeout(1300); await shot(`wand${i}${phone ? '-phone' : ''}`); }
    await p.locator('.rune-canvas').scrollIntoViewIfNeeded();
    const pts = await p.evaluate((d) => { const v = document.querySelector('.rune-demo'), e = v.querySelector('path'); if (!e.getAttribute('d')) e.setAttribute('d', d); v.style.display = ''; const m = e.getScreenCTM(), n = e.getTotalLength(); return Array.from({ length: 34 }, (_, k) => { const q = e.getPointAtLength((k / 33) * n).matrixTransform(m); return [q.x, q.y]; }); }, DEMO[Object.keys(DEMO)[i]]);
    if (phone) { const c = await ctx.newCDPSession(p); const tp = ([x, y]) => [{ x, y }]; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(pts[0]) }); for (const q of pts) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(q) }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else { await p.mouse.move(...pts[0]); await p.mouse.down(); for (const q of pts) await p.mouse.move(...q); await p.mouse.up(); }
    const st = await p.locator('#panel-body .p-status').innerText().catch(() => '');
    await p.waitForFunction(() => document.getElementById('panel').hidden, null, { timeout: 5000 }).catch(() => bad.push(`${name}：照著示範畫，認不出來（${st}）`));
  }
  await p.evaluate(() => window.__conn.request({ t: 'dev', segment: 'act1' })); await p.waitForFunction(() => /^dorm_/.test(__w.zone() ?? '')); await p.waitForTimeout(1500); await clear(); await p.evaluate(() => { __w.hidden = () => true; }); // 赫爾嘉夫人看不到
  const data = await p.evaluate(() => { const m = window.__ml.magic; return { objs: [...m.objs.values()].map((o) => ({ id: o.d.id, room: o.d.room, x: o.d.x, z: o.d.z, y: o.d.y, h: o.d.size[1] })), total: m.total }; });
  if (!ONLY || ONLY[0] === 'draw') {
    const names = ['光照咒', '顯影咒', '退散咒', '漂浮咒', '召火咒', '活化咒', '回聲咒', '變形咒', '伸縮咒', '凝時咒', '開口咒', '換位咒', '歸位咒', '傾心咒', '喚貓咒', '加冕咒'];
    for (let i = 0; i < names.length; i++) {
      const g = await p.evaluate(() => { const o = window.__ml.magic.objs.get('star_globe'); return { x: o.p[0], z: o.p[2] }; }); await stand(...(await p.evaluate(([x, z]) => window.__ml.magic.standAt(x, z, 'starhall', 2.2), [g.x, g.z])), g.x, g.z); await draw(i, names[i]); await p.waitForTimeout(300);
      const r = await p.evaluate(() => ({ hold: window.__ml.magic.holding, toast: document.getElementById('toast').textContent, line: document.getElementById('spell-line')?.textContent }));
      log(names[i], JSON.stringify(r)); if (i > 12 && (await p.evaluate(() => window.__ml.magic.runes.size)) !== i - 12) bad.push(`${names[i]}：畫出來以後沒有記住`);
      if (i === 3) {
        if (!r.hold) bad.push('漂浮咒：地球儀沒有飄起來'); await p.waitForTimeout(1200); await shot('levis');
        await p.evaluate(() => { __w.controls.state.yaw += 0.5; }); await p.waitForTimeout(1500); await raise(); await p.waitForTimeout(200);
        await p.waitForFunction(() => { const o = window.__ml.magic.objs.get('star_globe'); return !window.__ml.magic.holding && o.rest && o.p[1] === 0; }, null, { timeout: 15000 }).catch(() => bad.push('漂浮咒：放下之後沒有掉到地上'));
      }
    }
  }
  // 每一個彩蛋
  const S = await p.evaluate(() => window.__ml.magic.list); await p.evaluate(() => window.__ml.magic.found.clear());
  for (const s of S) {
    if (ONLY && ONLY[0] !== 'eggs' && !ONLY.includes(s.id)) continue;
    await p.evaluate(() => { for (const o of window.__ml.magic.objs.values()) Object.assign(o, { p: [o.d.x, o.d.y, o.d.z], v: [0, 0, 0], rest: true, live: 0, love: null, home: null }); }); // 前一個彩蛋可能把東西推走了：放回去
    const o = s.prop && data.objs.find((q) => q.id === s.prop), at = o ? [o.x, o.z] : s.at ?? s.mid, look = o ? [o.x, o.z, o.y + o.h / 2] : s.look ?? [at[0], at[1] - 3, 1.6];
    await clear(); if (o || s.look) await stand(...(await p.evaluate(([lx, lz, room, d]) => window.__ml.magic.standAt(lx, lz, room, d), [look[0], look[1], s.room, o ? 2.2 : 3.6])), ...look); else await stand(at[0], at[1], look[0], look[1], look[2]);
    await clear(); await p.evaluate((sp) => { window.__ml.magic.reset(); window.__ml.magic.cast(sp); }, s.spell); await p.waitForTimeout(SHOTS ? 1500 : 250);
    const ok = await p.evaluate((id) => ({ ok: window.__ml.magic.found.has(id), line: document.getElementById('spell-line')?.textContent, z: __w.zone() }), s.id);
    await shot(s.id); if (!ok.ok) bad.push(`彩蛋沒觸發：${s.id}（在 ${ok.z}）`); log(ok.ok ? '✔' : '✘', s.id, ok.line?.slice(0, 24));
  }
  log(bad.length ? `問題 ${bad.length} 個：\n- ${bad.join('\n- ')}` : '沒有發現問題'); await b.close(); process.exitCode = bad.length ? 1 : 0;
})().catch((e) => { console.log('測試中斷：', e.message.split('\n')[0]); process.exit(1); });
