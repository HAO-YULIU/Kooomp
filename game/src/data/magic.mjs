// 魔杖可以控制的東西、藏在場景裡的彩蛋（2026-12-28 製作人：加彩蛋、用魔杖控制物品、咒語多一點）。
// 規則：跟主線謎題無關（不看也能破關），不能寫出或暗示謎題答案；不放在找異常的長廊（corridor、north_hall），也不放在熄燈的 lib_dark。
export const SPELL_IDS = ['lumen', 'revela', 'expel', 'levis', 'candela', 'anima', 'echo'];
export const NO_MAGIC_ROOMS = new Set(['corridor', 'north_hall', 'lib_dark']);

// 可以移動的小東西：模型名稱、房間、位置（y＝放在多高的桌上）、大小 [寬, 高, 深]。沒有碰撞，不會擋路
export const LOOSE = [
  { id: 'dock_lantern', model: 'lantern_old', room: 'dock', x: 2.6, y: 0, z: 152, size: [0.36, 0.5, 0.36], ring: 'glass' },
  { id: 'hall_chair', model: 'chair', room: 'hall', x: 4.2, y: 0, z: 121, size: [0.55, 1.2, 0.55], ry: 0.6, ring: 'wood' },
  { id: 'hall_cage', model: 'birdcage', room: 'hall', x: -4.2, y: 0, z: 124, size: [0.5, 0.75, 0.5], ring: 'metal' },
  { id: 'teapot', model: 'teapot', room: 'banquet', x: -13.6, y: 0.8, z: 131, size: [0.36, 0.3, 0.3], ring: 'glass' },
  { id: 'cup1', model: 'teacup', room: 'banquet', x: -13.3, y: 0.8, z: 131.7, size: [0.2, 0.15, 0.2], ring: 'glass' },
  { id: 'cup2', model: 'teacup2', room: 'banquet', x: -13.8, y: 0.8, z: 130.3, size: [0.2, 0.15, 0.2], ring: 'glass' },
  { id: 'star_globe', model: 'globe', room: 'starhall', x: 6.4, y: 0, z: 1.6, size: [0.5, 0.7, 0.5], ring: 'metal' },
  { id: 'star_books', model: 'books', room: 'starhall', x: -6.4, y: 0, z: 2.4, size: [0.45, 0.4, 0.45], ring: 'paper' },
  { id: 'eldrin_books', model: 'books', room: 'dorm_eldrin', x: 16, y: 0, z: 2.6, size: [0.5, 0.4, 0.5], ring: 'paper' },
  { id: 'eldrin_books2', model: 'books', room: 'dorm_eldrin', x: 17.2, y: 0, z: 1.6, size: [0.42, 0.36, 0.42], ring: 'paper' },
  { id: 'eldrin_chair', model: 'chair', room: 'dorm_eldrin', x: 13.5, y: 0, z: 2.2, size: [0.55, 1.2, 0.55], ry: -0.7, ring: 'wood' },
  { id: 'musicbox', model: 'musicbox', room: 'dorm_grimoire', x: -15.5, y: 0, z: 2.6, size: [0.42, 0.42, 0.42], ring: 'metal' },
  { id: 'grim_cauldron', model: 'cauldron', room: 'dorm_grimoire', x: -13, y: 0, z: 1.8, size: [0.6, 0.6, 0.6], ring: 'metal' },
  { id: 'bel_skull', model: 'skull', room: 'dorm_belmont', x: -5.2, y: 0, z: 16.6, size: [0.3, 0.3, 0.3], ry: 2.6, ring: 'wood' },
  { id: 'bel_chair', model: 'chair', room: 'dorm_belmont', x: -3, y: 0, z: 18, size: [0.55, 1.2, 0.55], ry: 2.2, ring: 'wood' },
  { id: 'our_cage', model: 'birdcage', room: 'dorm_ouroboros', x: 5.4, y: 0, z: 17.2, size: [0.55, 0.8, 0.55], ring: 'metal' },
  { id: 'our_potions', model: 'potions2', room: 'dorm_ouroboros', x: 3.4, y: 0, z: 18.2, size: [0.4, 0.35, 0.4], ring: 'glass' },
  { id: 'founder_books', model: 'books', room: 'founder', x: 3.4, y: 0, z: -70, size: [0.45, 0.4, 0.45], ring: 'paper' },
  { id: 'entry_books', model: 'books', room: 'lib_entry', x: 107, y: 0, z: 7.4, size: [0.45, 0.4, 0.45], ring: 'paper' },
  { id: 'entry_lantern', model: 'lantern_old', room: 'lib_entry', x: 104.4, y: 0, z: 5.6, size: [0.34, 0.48, 0.34], ring: 'glass' },
  { id: 'read_books', model: 'books', room: 'lib_reading', x: 125.7, y: 0.79, z: -35.9, size: [0.36, 0.3, 0.36], ring: 'paper' },
  { id: 'read_cup', model: 'teacup', room: 'lib_reading', x: 126.9, y: 0.79, z: -40.2, size: [0.2, 0.15, 0.2], ring: 'glass' },
  { id: 'ante_skull', model: 'skull', room: 'lib_ante', x: 126.2, y: 0, z: -55.4, size: [0.3, 0.3, 0.3], ring: 'wood' },
  { id: 'well_skull', model: 'skull', room: 'lib_well', x: 132.6, y: 0, z: -61.4, size: [0.28, 0.28, 0.28], ry: 1, ring: 'wood' },
  { id: 'gear_lantern', model: 'lantern_old', room: 'a4_gears', x: 149.5, y: 0, z: 5.4, size: [0.36, 0.5, 0.36], ring: 'glass' },
];

// 彩蛋：在 room 用 spell。prop＝要對著（附近的）哪個東西；at＝[x, z, 半徑]（要站在附近）；都沒寫＝在房間裡任何地方。
// fx：write＝牆上浮出字（pos、ry、w）｜ghost＝半透明的人影（pos）｜cat＝貓影｜ring＝一圈燭火（pos、r）｜waltz、orbit、chatter、tune、pour、roll＝那個東西的特別動作
export const SECRETS = [
  { id: 'dock_echo', room: 'dock', spell: 'echo', zh: '（槳聲。很久以前的一個新生）「回程的船票……要去哪裡買？」（沒有人回答他。）', en: '(Oars. A new student, long ago) “Where do I buy a ticket… back?” (No one answers.)' },
  { id: 'hall_write', room: 'hall', spell: 'lumen', at: [7, 121, 6], fx: { kind: 'write', pos: [9.78, 2, 121], ry: -Math.PI / 2, w: 3.2, zh: '不要數鐘聲', en: 'DO NOT COUNT THE BELLS' }, zh: '指甲刻出來的字。刻的人很矮，像是一年級的學生。', en: 'Scratched in with fingernails, low on the wall. A first-year, by the height.' },
  { id: 'hall_mirror', room: 'hall', spell: 'candela', at: [0, 118, 7.5], fx: { kind: 'ring', pos: [0, 121], r: 1.3 }, zh: '火光亮起來的時候，鏡子裡的你晚了一拍才瞇起眼睛。', en: 'As the flames catch, your reflection squints — half a beat too late.' },
  { id: 'teapot', room: 'banquet', spell: 'levis', prop: 'teapot', fx: { kind: 'pour' }, zh: '茶壺打了個嗝，替一張空椅子倒了杯茶。椅子好像很滿意。', en: 'The teapot hiccups and pours a cup for an empty chair. The chair seems pleased.' },
  { id: 'waltz', room: 'banquet', spell: 'anima', prop: 'cup1', fx: { kind: 'waltz' }, zh: '茶杯們跳起華爾滋。好久沒有人邀它們跳舞了。', en: 'The teacups break into a waltz. Nobody has asked them to dance in ages.' },
  { id: 'star_ghost', room: 'starhall', spell: 'revela', fx: { kind: 'ghost', pos: [-6, -1.5] }, zh: '一個穿舊制服的人影仰著頭。他還在找自己的星座。', en: 'A figure in an old uniform gazes upward, still looking for his constellation.' },
  { id: 'eldrin_owls', room: 'dorm_eldrin', spell: 'anima', prop: 'eldrin_books', fx: { kind: 'orbit' }, zh: '書拍著書頁飛了起來，繞著你轉。其中一本是逾期的，它飛得特別心虛。', en: 'The books flap up and circle you. One is overdue, and flies rather guiltily.' },
  { id: 'grim_tune', room: 'dorm_grimoire', spell: 'anima', prop: 'musicbox', fx: { kind: 'tune' }, zh: '音樂盒自己上緊發條，把校歌倒過來唱了一遍。倒過來比較好聽。', en: 'The music box winds itself and sings the school song backwards. It sounds better that way.' },
  { id: 'bel_skull', room: 'dorm_belmont', spell: 'expel', prop: 'bel_skull', fx: { kind: 'roll' }, zh: '骷髏頭滾了三圈，咧嘴大喊：「好球！」', en: 'The skull rolls three full turns and yells, “Good shot!”' },
  { id: 'our_cage', room: 'dorm_ouroboros', spell: 'levis', prop: 'our_cage', zh: '鳥籠是空的，可是它好重。裡面有什麼東西換了一隻腳站。', en: 'The birdcage is empty, yet so heavy. Something inside shifts its weight to the other foot.' },
  { id: 'founder_echo', room: 'founder', spell: 'echo', zh: '（十幾幅畫像一起清了清喉嚨）「小聲一點。這裡有人在裝睡。」', en: '(A dozen portraits clear their throats) “Quiet, please. Some of us are pretending to sleep.”' },
  { id: 'entry_write', room: 'lib_entry', spell: 'lumen', at: [102, 8, 7], fx: { kind: 'write', pos: [100.24, 2.5, 9.6], ry: Math.PI / 2, w: 3, zh: '噓。它在看書。', en: 'HUSH. IT IS READING.' }, zh: '字的下面，有人用同一種墨水畫了一個小小的笑臉。', en: 'Below the words, in the same ink, someone has drawn a tiny smiling face.' },
  { id: 'entry_cat', room: 'lib_entry', spell: 'revela', at: [103, 11, 6], fx: { kind: 'cat', pos: [102.2, 11.6] }, zh: '貓的影子比貓大很多。影子先打了個哈欠，貓才跟著打。', en: 'The cat’s shadow is much larger than the cat. The shadow yawns first; the cat follows.' },
  { id: 'maze_echo', room: 'lib_maze', spell: 'echo', zh: '（成千上萬本書同時翻過一頁）「……噓。它們在作夢。」', en: '(Thousands of books turn a page at once) “…Shh. They’re dreaming.”' },
  { id: 'read_ring', room: 'lib_reading', spell: 'candela', fx: { kind: 'ring', pos: [123.4, -39.5], r: 1.1 }, zh: '燭火圍成一圈，中間的地板是溫的，好像剛剛才有人坐在那裡唸書。', en: 'A ring of candles. The floor inside is warm, as if someone was just sitting there, reading.' },
  { id: 'ante_skull', room: 'lib_ante', spell: 'anima', prop: 'ante_skull', fx: { kind: 'chatter' }, zh: '骷髏頭的牙齒喀喀作響：「先笑的人輸。」它忍了很久了。', en: 'The skull’s teeth chatter: “First one to laugh loses.” It has been holding out for years.' },
  { id: 'well_echo', room: 'lib_well', spell: 'echo', zh: '你的回聲晚了三秒才從井底回來，而且說的不是你說的話：「換你下來。」', en: 'Your echo climbs back out three seconds late, and it is not what you said: “Your turn to come down.”' },
  { id: 'gear_lantern', room: 'a4_gears', spell: 'levis', prop: 'gear_lantern', zh: '守夜人的備用提燈。玻璃還是溫的，把手上纏著一小段學生編的幸運繩。', en: 'The warden’s spare lantern. The glass is still warm, and a student’s friendship bracelet is tied to the handle.' },
];

// 回聲咒：沒有彩蛋的房間（或已經聽過）聽到的聲音
export const ECHOES = [
  { zh: '（很多雙腳跑過去，沒有一雙停下來。）', en: '(Many feet run past. Not one of them stops.)' },
  { zh: '（有人在很遠的地方，學你剛才的呼吸聲。）', en: '(Far away, someone is copying the way you just breathed.)' },
  { zh: '（粉筆劃過黑板的聲音，然後是一整班的沉默。）', en: '(Chalk drags across a blackboard; then the silence of a whole class.)' },
];
export const ECHO_SILENT = { zh: '（聲音被這裡吞掉了，什麼都沒有回來。）', en: '(This place swallows the sound. Nothing comes back.)' };

/** 這個咒語、這個位置，會不會觸發彩蛋。target＝咒語對準的東西的 id；near＝附近東西的 id */
export function secretFor({ room, spell, x, z, target = null, near = [] }) {
  return SECRETS.find((s) => s.room === room && s.spell === spell
    && (!s.prop || s.prop === target || (spell !== 'levis' && near.includes(s.prop)))
    && (!s.at || Math.hypot(s.at[0] - x, s.at[1] - z) <= s.at[2])) ?? null;
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** 放開的東西怎麼掉：o＝{ p:[x,y,z], v:[x,y,z], rest }；floorY(x, z)＝那裡的地面或桌面高度；rect＝房間 { x:[a,b], z:[a,b] }。回傳剛才有沒有撞到地 */
export function fall(o, dt, floorY, rect) {
  if (o.rest) return false;
  o.v[1] -= 9.8 * dt; const y0 = o.p[1];
  for (let i = 0; i < 3; i++) o.p[i] += o.v[i] * dt;
  if (rect) for (const [i, k] of [[0, 'x'], [2, 'z']]) { const a = rect[k][0] + 0.4, b = rect[k][1] - 0.4; if (o.p[i] < a || o.p[i] > b) { o.p[i] = clamp(o.p[i], a, b); o.v[i] *= -0.4; } }
  let f = floorY(o.p[0], o.p[2]); if (f > y0 + 0.05) f = 0; // 從桌子旁邊掉下去：不要跳到桌上
  if (o.p[1] > f) return false;
  const hard = -o.v[1]; o.p[1] = f; o.v[0] *= 0.55; o.v[2] *= 0.55;
  if (hard > 1.2) { o.v[1] = hard * 0.35; return hard; }
  o.v[1] = 0; if (Math.hypot(o.v[0], o.v[2]) < 0.12) { o.v[0] = o.v[2] = 0; o.rest = true; }
  return false;
}
