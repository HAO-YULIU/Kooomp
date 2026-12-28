// 兩個人（電腦＋手機）：一個人用魔杖，另一個人的畫面有沒有跟著動。BASE＝網址
const { chromium } = require('playwright'); const BASE = process.env.BASE || 'http://localhost:8787/';
const t0 = Date.now(), log = (...a) => console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s`, ...a), bad = [], need = (ok, s, x = '') => { log(ok ? '✔' : '✘', s, x); if (!ok) bad.push(s); };
(async () => {
  const bs = await Promise.all([0, 1].map(() => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })));
  const P = await Promise.all(bs.map(async (b, i) => {
    const ctx = await b.newContext(i ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true } : { viewport: { width: 960, height: 540 } });
    await ctx.addInitScript(() => { try { localStorage.setItem('ml_tutorial_seen', '1'); } catch { /**/ } });
    const p = await ctx.newPage(); p.setDefaultTimeout(200000); p.on('pageerror', (e) => bad.push(`程式錯誤：${e.message}`));
    await p.goto(`${BASE}?dev=duo${i}${Date.now() % 1e5}&gfx=0.15&nocheck`); await p.click('#age-ok'); if (i) await p.click('#home-skip', { timeout: 4000 }).catch(() => {}); return p;
  }));
  const [a, b] = P;
  await a.click('#btn-create'); await a.waitForFunction(() => /^[A-Z0-9]{4}$/.test(document.getElementById('room-code').textContent.trim()));
  await b.fill('#join-code', (await a.textContent('#room-code')).trim()); await b.click('#btn-join');
  for (const [i, p] of P.entries()) for (let k = 0; k < 8; k++) { const c = p.locator('#panel .choice').nth(i); await c.waitFor({ timeout: 8000 }).catch(() => {}); if (!(await c.count())) break; await c.click(); await p.waitForTimeout(250); }
  for (const p of P) { await p.waitForFunction(() => document.getElementById('panel').hidden); await p.waitForTimeout(500); if (!(await p.evaluate(() => document.getElementById('btn-ready').classList.contains('primary')))) await p.locator('#char-pick button:not([disabled])').first().click().catch(() => {}); await p.waitForFunction(() => document.getElementById('btn-ready').classList.contains('primary')); await p.click('#btn-ready'); await p.waitForTimeout(400); }
  await a.click('#btn-start'); await Promise.all(P.map((p) => p.waitForFunction(() => window.__ml && document.getElementById('loading').hidden))); log('兩個人都進遊戲了');
  await a.evaluate(() => window.__conn.request({ t: 'dev', segment: 'act1' })); for (const p of P) await p.waitForFunction(() => /^dorm_/.test(__w.zone() ?? '')); for (const p of P) await p.evaluate(() => { __w.hidden = () => true; }); await a.waitForTimeout(1500); // 進第一幕會被帶到宿舍：等到了再走
  const clear = (p) => p.evaluate(async () => { for (let i = 0; i < 80 && !document.getElementById('dialog').hidden; i++) { dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true })); await new Promise((r) => setTimeout(r, 60)); } });
  const g = await a.evaluate(() => { const o = window.__ml.magic.objs.get('star_globe'); return { x: o.d.x, z: o.d.z, h: o.d.size[1] }; });
  const stand = (p, x, z) => p.evaluate(async ([x, z, g]) => { __w.teleport({ x, z, yaw: Math.atan2(-(g.x - x), -(g.z - z)) }); __w.controls.state.pitch = Math.atan2(g.h / 2 - 1.6, Math.hypot(g.x - x, g.z - z)); for (let i = 0; i < 4; i++) await new Promise((r) => requestAnimationFrame(r)); }, [x, z, g]);
  for (const p of P) await clear(p); await stand(a, g.x - 2.2, g.z); await stand(b, g.x - 2.2, g.z + 1.2); await b.waitForTimeout(1500); for (const p of P) await clear(p);
  for (const p of P) await p.waitForFunction(() => __w.zone() === 'starhall', null, { timeout: 20000 }).catch(() => bad.push('沒有站到星盤廳'));
  const at = (p) => p.evaluate(() => { const o = window.__ml.magic.objs.get('star_globe'); return [...o.p.map((v) => +v.toFixed(2)), o.by ?? null]; });
  const run = (p, s) => p.evaluate((q) => { const r = window.__ml.magic.cast(q); return !!r && r.ok !== false; }, s);
  log('同一間：', await a.evaluate(() => __w.zone()), await b.evaluate(() => __w.zone()), '原本', JSON.stringify(await at(b)));
  need(await run(a, 'levis'), '甲（電腦）把地球儀飄起來'); await a.evaluate(() => { __w.controls.state.pitch = 0.1; }); await a.waitForTimeout(3500); // 抬頭：東西飄到視線看的地方
  let A = await at(a), B = await at(b); log(JSON.stringify([A, B])); need(B[1] > 0.3, '乙（手機）看到它飄起來'); need(Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) < 0.6, '兩邊看到的位置差不多');
  await a.evaluate(() => window.__ml.magic.drop()); await b.waitForTimeout(4000); A = await at(a); B = await at(b); log(JSON.stringify([A, B])); need(B[1] < 0.1 && !B[3], '放下以後，乙看到它落地'); need(Math.hypot(A[0] - B[0], A[2] - B[2]) < 0.8, '落地的位置差不多');
  await b.evaluate(() => window.__ml.magic.found.clear()); await run(a, 'revela'); await b.waitForTimeout(1500); need(await b.evaluate(() => window.__ml.magic.found.has('star_ghost')), '甲找到彩蛋，乙也看到');
  // 對隊友施咒：甲讓乙飄起來、變成別的東西；乙自己的鏡頭會升高，甲看到乙的人物變了
  const uid = await b.evaluate(() => window.__ml.myUid), until = (p, f, x, ms = 60000) => p.waitForFunction(f, x, { timeout: ms }).then(() => true, () => false);
  await b.evaluate(() => { __w.teleport({ x: 2.5, z: 4, yaw: 0 }); }); await a.evaluate(() => { __w.teleport({ x: -0.5, z: 4, yaw: -Math.PI / 2 }); }); await a.waitForTimeout(3000); await a.evaluate(() => window.__ml.magic.found.clear()); await b.evaluate(() => window.__ml.magic.found.clear());
  const at2 = await a.evaluate((u) => { const g = __w.avatars().get(u); return [g.position.x, g.position.z, g.visible]; }, uid); log('甲看到乙在', JSON.stringify(at2));
  const f1 = await a.evaluate(() => window.__ml.magic.cast('levis')?.to); need(f1 === uid, '甲對準乙施漂浮咒'); need(await until(b, () => __w.camera.position.y > 2.1), '乙的鏡頭升高了'); need(await until(a, (u) => __w.avatars().get(u).position.y > 0.4, uid), '甲看到乙飄起來'); need(await b.evaluate(() => window.__ml.magic.found.has('friend_levis') && document.getElementById('spell-line').textContent.startsWith('你')), '乙看到「你飄起來了」');
  await a.evaluate(() => { __w.controls.state.pitch = 0.05; }); await a.waitForTimeout(1500); const f2 = await a.evaluate(() => window.__ml.magic.cast('muta')?.to); need(f2 === uid && await until(a, (u) => __w.avatars().get(u).children.filter((c) => c.visible && !c.isSprite).length === 1, uid), '甲看到乙變成別的東西');
  need(await until(a, (u) => !window.__ml.magic.people.has(u), uid, 90000) && await until(b, () => Math.abs(__w.camera.position.y - 1.6) < 0.1), '時間到了，兩邊都恢復');
  // 變形、變大：兩邊看到一樣的
  const g3 = await a.evaluate(() => { const o = window.__ml.magic.objs.get('star_globe'); return [o.p[0], o.p[2]]; }); g.x = g3[0]; g.z = g3[1]; await stand(a, g.x - 2.2, g.z); await a.evaluate(() => window.__ml.magic.cast('muta')); await a.waitForTimeout(900); await a.evaluate(() => window.__ml.magic.cast('grandis')); await a.waitForTimeout(1500);
  const look2 = (p) => p.evaluate(() => { const o = window.__ml.magic.objs.get('star_globe'); return `${o.form}/${o.kTo}`; }); need(await look2(a) === await look2(b) && !/null/.test(await look2(a)), '變形、變大：兩邊一樣', await look2(a));
  log(bad.length ? `問題 ${bad.length} 個：\n- ${bad.join('\n- ')}` : '沒有發現問題'); for (const x of bs) await x.close(); process.exitCode = bad.length ? 1 : 0;
})().catch((e) => { console.log('測試中斷：', e.message.split('\n')[0]); process.exit(1); });
