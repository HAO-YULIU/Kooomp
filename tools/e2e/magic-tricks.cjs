// 魔杖「想不到」的玩法：對自己、對鏡子、對同伴、連著施、湊在一起、甩出去、時間暫停、在傳聲咒說咒語。要先開本機伺服器。
// node tools/e2e/magic-tricks.cjs [people|things|combos|pairs|rest]（不寫＝全部）　　BASE＝網址　SHOTS＝截圖資料夾（有給才拍）
const { chromium } = require('playwright'); const fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:8787/', SHOTS = process.env.SHOTS;
const PART = process.argv[2], part = (n) => !PART || PART === n;
const t0 = Date.now(), log = (...a) => console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s`, ...a), bad = [], need = (ok, s, x = '') => { log(ok ? '✔' : '✘', s, x); if (!ok) bad.push(`${s} ${x}`); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => bad.push(`程式錯誤：${e.message}`));
  await p.addInitScript(() => { try { localStorage.setItem('ml_tutorial_seen', '1'); } catch { /**/ } });
  await p.goto(`${BASE}?dev=trick${Date.now() % 1e5}&gfx=${process.env.GFX || (SHOTS ? 0.8 : 0.25)}&nocheck`); await p.click('#age-ok'); await p.click('#btn-solo');
  for (let i = 0; i < 8; i++) { const c = p.locator('#panel .choice').first(); await c.waitFor({ timeout: 15000 }).catch(() => {}); if (!(await c.count())) break; await c.click(); await p.waitForTimeout(150); }
  await p.waitForFunction(() => document.getElementById('btn-ready').classList.contains('primary')); await p.click('#btn-ready'); await p.waitForTimeout(500); await p.click('#btn-start');
  await p.waitForFunction(() => window.__ml && document.getElementById('loading').hidden, null, { timeout: 150000 }); log('進遊戲了');
  const clear = () => p.evaluate(async () => { for (let i = 0; i < 80 && !document.getElementById('dialog').hidden; i++) { dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true })); await new Promise((r) => setTimeout(r, 60)); } });
  const shot = async (n) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: `${SHOTS}/${n}.jpg`, quality: 85, type: 'jpeg' }); };
  const wait = (ms) => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), found = (id) => ev((q) => window.__ml.magic.found.has(q), id);
  const stand = (x, z, tx, tz, ty = 0.4) => ev(async ([x, z, tx, tz, ty]) => { __w.teleport({ x, z, yaw: Math.atan2(-(tx - x), -(tz - z)) }); __w.controls.state.pitch = Math.atan2(ty - 1.6, Math.hypot(tx - x, tz - z)); for (let i = 0; i < 4; i++) await new Promise((r) => requestAnimationFrame(r)); }, [x, z, tx, tz, ty]);
  const obj = (id) => ev((q) => { const o = window.__ml.magic.objs.get(q); return { p: [...o.p], v: [...o.v], k: o.k, form: o.form, rest: o.rest, love: !!o.love, size: o.size, by: o.by, home: [o.d.x, o.d.y, o.d.z], room: o.d.room }; }, id);
  const face = async (id, d = 2.2) => { const o = await obj(id); const at = await ev(([x, z, r, d]) => window.__ml.magic.standAt(x, z, r, d), [o.p[0], o.p[2], o.room, d]); await stand(...at, o.p[0], o.p[2], o.p[1] + o.size[1] / 2); await clear(); return at; };
  const until = (f, a, ms = 40000) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false); // 測試機沒有顯示卡，動畫跑得慢：等到為止，不要看時間
  const home = () => until(() => [...window.__ml.magic.objs.values()].every((o) => !o.home && o.k === o.kTo));
  const cast = async (s, ms = 300) => { const r = await ev((q) => { const x = window.__ml.magic.cast(q); return { ok: x.ok, id: x.secret?.id ?? null, to: x.to ?? null }; }, s); if (s === 'retro') await home(); await wait(ms); return r; };
  const fresh = () => ev(() => { window.__ml.magic.reset(); window.__ml.magic.found.clear(); });
  await ev(() => window.__conn.request({ t: 'dev', segment: 'act1' })); await until(() => /^dorm_/.test(__w.zone() ?? '')); await wait(1500); await clear(); // 進第一幕會被帶到宿舍：等到了再開始
  await ev(() => { __w.hidden = () => true; }); // 赫爾嘉夫人看不到（不然測到一半被抓回宿舍）

  // ---- 對自己 ----
  if (part('people')) {
  await fresh(); await stand(0, 6, 0, 0); await clear();
  for (const s of ['lumen', 'revela', 'expel', 'levis', 'candela', 'anima', 'echo', 'muta', 'grandis', 'tempus', 'vox', 'permuto', 'retro']) {
    await ev(() => { window.__ml.magic.reset(); __w.controls.state.pitch = -1.3; }); await wait(120); const r = await cast(s, s === 'levis' || s === 'grandis' ? 2500 : 200);
    let x = ''; if (s === 'levis' || s === 'grandis') { x = +(await ev(() => __w.camera.position.y)).toFixed(2); need(s === 'levis' ? x > 2 : x < 1, `${s}：視線高度變了`, x); await ev(() => { __w.controls.state.pitch = -0.1; }); await wait(300); await shot(`self-${s}`); }
    need(r.id === `self_${s}`, `低頭施 ${s}`, r.id ?? '');
  }
  await ev(() => window.__ml.magic.reset()); await until(() => Math.abs(__w.camera.position.y - 1.6) < 0.05); need(Math.abs((await ev(() => __w.camera.position.y)) - 1.6) < 0.08, '之後恢復原本的高度', await ev(() => __w.camera.position.y));
  // ---- 鏡子 ----
  await fresh(); await stand(19.5, 4.6, 19.5, 6.84, 1.5); await clear(); need((await cast('vox')).id === 'mirror', '對著鏡子：咒語彈回來'); await shot('mirror');
  // ---- 同伴（一個人玩：電腦同伴）----
  await fresh(); await ev(() => { window.__ml.world.syncAvatars([{ key: 'ai:elora', label: '測試同伴', char: 'elora' }]); window.__pin = setInterval(() => __w.placeAvatar('ai:elora', 2.5, 2, 2.4), 5); }); await stand(0, 4.5, 2.5, 2, 1.3); await clear(); await wait(SHOTS ? 6000 : 800);
  await ev(() => { __w.controls.state.yaw += Math.PI; }); await wait(300); need(!(await cast('grandis')).to, '背對同伴：不會打到他'); await ev(() => { __w.controls.state.yaw -= Math.PI; }); await wait(300);
  for (const s of ['levis', 'grandis', 'muta', 'vox', 'amor', 'expel', 'anima', 'regis']) {
    await ev(() => window.__ml.magic.reset()); await wait(SHOTS ? 2500 : 700); const r = await cast(s, s === 'levis' || s === 'muta' || s === 'grandis' ? 1800 : 300); need(r.id === `friend_${s}`, `對同伴施 ${s}`, r.id ?? '');
    const a = await ev(() => { const g = __w.avatars().get('ai:elora'); return { y: g.position.y, k: g.scale.y, kids: g.children.filter((c) => c.visible && !c.isSprite).length }; });
    if (s === 'levis') need(a.y > 0.4, '　同伴飄起來', a.y); if (s === 'grandis') need(Math.abs(a.k - 1) > 0.2, '　同伴大小變了', a.k); await shot(`friend-${s}`);
  }
  await ev(() => window.__ml.magic.reset()); await until(() => !window.__ml.magic.people.size); need(await ev(() => { const g = __w.avatars().get('ai:elora'); return g.position.y < 0.05 && Math.abs(g.scale.y - 1) < 0.05 && g.children.some((c) => c.visible && !c.isSprite); }), '同伴恢復原狀'); await ev(() => clearInterval(window.__pin));
  }
  // ---- 變形、伸縮、換位、歸位 ----
  if (part('things')) {
  await fresh(); await face('star_globe'); const mu = await cast('muta', 600); need((await obj('star_globe')).form != null, '變形咒：變成別的東西', JSON.stringify(mu)); await shot('muta');
  const gr = await cast('grandis', 100); need(await until(() => window.__ml.magic.objs.get('star_globe').k > 2), '伸縮咒：變大', JSON.stringify(gr)); await shot('grandis');
  const a0 = await face('star_globe', 3), g0 = await obj('star_globe'); await cast('permuto', 900); const me = await ev(() => { const s = __w.controls.state.pos; return [s.x, s.z]; }), g1 = await obj('star_globe');
  need(Math.hypot(me[0] - g0.p[0], me[1] - g0.p[2]) < 0.6 && Math.hypot(g1.p[0] - a0[0], g1.p[2] - a0[1]) < 0.6, '換位咒：人和東西換了位置');
  await cast('retro', 2600); const g2 = await obj('star_globe'); need(g2.form == null && Math.abs(g2.k - 1) < 0.02 && Math.hypot(...g2.p.map((v, i) => v - g2.home[i])) < 0.02, '歸位咒：位置、大小、樣子都回來了', JSON.stringify(g2.p));
  // ---- 時間暫停：力氣存起來 ----
  await fresh(); await face('star_globe'); await cast('tempus', 200); await cast('expel', 800); const h = await obj('star_globe'); need(Math.hypot(h.p[0] - h.home[0], h.p[2] - h.home[2]) < 0.05 && Math.hypot(...h.v) > 1, '時間停著：推了不動'); await cast('expel', 200);
  need(await found('combo_queue'), '彩蛋：力氣在排隊'); await p.waitForFunction(() => !window.__ml.magic.stopped, null, { timeout: 90000 }); await until(() => window.__ml.magic.objs.get('star_globe').rest); const h2 = await obj('star_globe'); need(Math.hypot(h2.p[0] - h2.home[0], h2.p[2] - h2.home[2]) > 0.8, '時間恢復：一次飛出去', JSON.stringify(h2.p.map((v) => +v.toFixed(1)))); await cast('retro', 2500);
  }
  // ---- 連著施 ----
  if (part('combos')) {
  for (const [id, seq, prop] of [['combo_sulk', ['lumen', 'lumen', 'lumen']], ['combo_stomp', ['grandis', 'anima'], 1], ['combo_identity', ['muta', 'vox'], 1], ['combo_heartbreak', ['amor', 'expel'], 1], ['combo_answer', ['echo', 'vox'], 1], ['combo_shadow', ['candela', 'revela']], ['combo_steps', ['tempus', 'echo']], ['combo_dance', ['amor', 'anima'], 1], ['combo_catking', ['felis', 'regis']], ['combo_undo', ['muta', 'retro'], 1]]) {
    await ev(() => window.__ml.magic.reset()); await cast('retro', 1600); await ev(() => window.__ml.magic.reset()); await face('eldrin_books2'); if (!prop) await ev(() => { __w.controls.state.pitch = 0.25; }); await wait(100);
    for (const s of seq) await cast(s, 150); await wait(SHOTS ? 1800 : 100); need(await found(id), `連著施 ${seq.join('→')}`); await shot(id);
  }
  }
  // ---- 湊在一起 ----
  if (part('pairs')) {
  for (const [id, a, q] of [['pair_tea', 'teapot', 'cup1'], ['pair_cups', 'cup2', 'cup1'], ['pair_cage', 'dock_lantern', 'hall_cage'], ['pair_map', 'star_books', 'star_globe'], ['pair_seat', 'bel_skull', 'bel_chair'], ['pair_lullaby', 'musicbox', 'grim_cauldron'], ['pair_medicine', 'our_potions', 'our_cage'], ['pair_fire', 'entry_lantern', 'entry_books'], ['pair_stain', 'read_cup', 'read_books'], ['pair_guest', 'read_cup', 'ante_skull']]) {
    await ev(() => window.__ml.magic.reset()); await cast('retro', 1500); await face(a, 1.9); await ev(() => window.__ml.magic.reset()); const r = await cast('levis', 300);
    if ((await obj(a)).by !== 'me') { need(false, `${id}：拿不起 ${a}`, JSON.stringify(r)); continue; }
    const o = await obj(q); const at = await ev(([x, z, r, d]) => window.__ml.magic.standAt(x, z, r, d), [o.p[0], o.p[2], o.room, 2.2]); await stand(...at, o.p[0], o.p[2], o.p[1] + 0.35);
    const ok = await p.waitForFunction((x) => window.__ml.magic.found.has(x), id, { timeout: 12000 }).then(() => 1, () => 0); need(ok, `湊在一起 ${a}＋${q}`); if (id === 'pair_seat') await shot(id);
  }
  }
  // ---- 甩出去撞倒 ----
  if (part('rest')) {
  await ev(() => window.__ml.magic.reset()); await cast('retro', 1500);
  await ev(() => { const o = window.__ml.magic.objs.get('star_books'), g = window.__ml.magic.objs.get('star_globe'); g.p = [4, 0, 4]; o.p = [1.6, 0, 4]; o.rest = true; }); await stand(-0.6, 4, 1.6, 4, 0.2); await clear(); await cast('expel', 100); need(await until(() => window.__ml.magic.found.has('strike')), '撞倒另一個東西');
  // ---- 排隊跟著走 ----
  await ev(() => window.__ml.magic.reset()); await cast('retro', 1500); for (const id of ['star_books', 'star_globe']) { await face(id, 1.6); await cast('amor', 200); } await stand(12, 4, 13.5, 2.2, 0.6); await clear(); await cast('amor', 300); need(await until(() => window.__ml.magic.found.has('parade')), '三樣東西排隊跟著你', JSON.stringify(await Promise.all(['star_books', 'star_globe', 'eldrin_chair'].map(async (x) => (await obj(x)).love)))); await until(() => window.__ml.magic.objs.get('star_globe').p[0] > 9); const f = await obj('star_globe'); need(f.p[0] > 9, '跟著走進另一個房間', JSON.stringify(f.p.map((v) => +v.toFixed(1)))); await ev(() => { __w.controls.state.yaw += Math.PI; __w.controls.state.pitch = -0.35; }); await wait(250); await shot('parade');
  // ---- 用說的 ----
  await ev(() => window.__ml.magic.reset()); await stand(0, 6, 6, 0, 1.6); await clear(); const name = await ev(() => window.__ml.state.members[0].name);
  for (const [w, id] of [['謝謝', 'chant_thanks'], ['救命！', 'chant_help'], ['晚安', 'chant_night'], ['你是誰？', 'chant_who'], ['開門', 'chant_open'], ['對不起', 'chant_sorry'], ['喵', 'chant_meow'], [name, 'chant_name']]) { await p.fill('#chat-input', w); await p.press('#chat-input', 'Enter'); const ok = await p.waitForFunction((x) => window.__ml.magic.found.has(x), id, { timeout: 6000 }).then(() => 1, () => 0); need(ok, `說「${w}」`); await wait(800); }
  await ev(() => { window.__ml.magic.runes.clear(); }); await p.fill('#chat-input', '喚貓咒'); await p.press('#chat-input', 'Enter'); await wait(1200); need(await ev(() => window.__ml.magic.runes.has('felis')), '說咒語的名字就會施咒'); await ev(() => { __w.controls.state.pitch = -0.3; }); await wait(2600); await shot('cat');
  // ---- 不能用的地方 ----
  await ev(() => window.__ml.magic.reset()); await stand(115, -3, 115, -6, 1.6); await clear(); await ev(() => { __w.controls.state.pitch = -1.3; }); await wait(150); await cast('levis', 1500); need((await ev(() => __w.camera.position.y)) < 1.8, '迷宮裡不能飄起來偷看');
  await stand(0, -30, 0, -40, 1.6); await clear(); need(!(await cast('muta')).ok, '找異常的長廊裡沒有反應'); const n = await ev(() => window.__ml.magic.found.size); await cast('tempus'); await cast('echo'); need(n === await ev(() => window.__ml.magic.found.size), '長廊裡不會觸發彩蛋');
  // ---- 秘密那一頁 ----
  await stand(0, 6, 6, 0, 1.6); await clear(); await p.keyboard.press('f'); await p.click('button.secrets'); await p.locator('.secret-group').nth(1).click(); await wait(400); await shot('secrets'); need((await p.locator('.secret-group').count()) === 7, '秘密那一頁有七類'); await p.locator('#panel-body > button').click(); need(await p.locator('.rune-canvas').isVisible(), '可以回到魔杖');
  }
  log(bad.length ? `問題 ${bad.length} 個：\n- ${bad.join('\n- ')}` : '沒有發現問題'); await b.close(); process.exitCode = bad.length ? 1 : 0;
})().catch((e) => { console.log('測試中斷：', e.message.split('\n')[0], '\n已知問題：', bad.join('；')); process.exit(1); });
