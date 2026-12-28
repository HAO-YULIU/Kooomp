// 魔杖可以控制的東西、藏在場景裡的彩蛋（2026-12-28 製作人：加彩蛋、用魔杖控制物品、咒語多一點）。
// 規則：跟主線謎題無關（不看也能破關），不能寫出或暗示謎題答案；不放在找異常的長廊（corridor、north_hall），也不放在熄燈的 lib_dark。
import { SPELLS } from '../../../prototype/src/spells.mjs';
const SPELL_NAMES = Object.values(SPELLS).map((s) => ({ id: s.id, zh: s.name, en: s.en.toLowerCase() }));
export const SPELL_IDS = ['lumen', 'revela', 'expel', 'levis', 'candela', 'anima', 'echo', 'muta', 'grandis', 'tempus', 'vox', 'permuto', 'retro', 'amor', 'felis', 'regis'];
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
  // ---- 第二批（2026-12-28）：新咒語的彩蛋 ----
  { id: 'dock_vox', room: 'dock', spell: 'vox', prop: 'dock_lantern', zh: '「他把我放在這裡，說等一下就回來。」提燈想了想。「你知道『一下』是多久嗎？」', en: '“He set me down here and said he’d be right back.” The lantern considers. “How long is ‘right back’, do you know?”' },
  { id: 'dock_tempus', room: 'dock', spell: 'tempus', zh: '浪停在半空中。水面下的那張臉也停住了，它剛剛正要眨眼。', en: 'The waves hang still. So does the face beneath the water. It had been about to blink.' },
  { id: 'hall_grandis', room: 'hall', spell: 'grandis', prop: 'hall_chair', zh: '椅子變大以後，你看見椅面底下刻滿了同一句話：「輪到我坐了」。', en: 'Now that the chair is huge, you can read what is carved all over its underside: MY TURN TO SIT.' },
  { id: 'hall_muta', room: 'hall', spell: 'muta', prop: 'hall_cage', zh: '籠子變了樣子。可是裡面的鳥叫聲沒有變。', en: 'The cage has changed its shape. The birdsong inside it has not.' },
  { id: 'banquet_vox', room: 'banquet', spell: 'vox', prop: 'teapot', zh: '「這麼多年了，從來沒有人問我想不想喝茶。」茶壺吸了吸鼻子。', en: '“All these years, and nobody ever asked if I wanted tea.” The teapot sniffles.' },
  { id: 'banquet_retro', room: 'banquet', spell: 'retro', zh: '蠟燭縮短又變長。一瞬間，長桌坐滿了人，每一個都停下刀叉在看你。', en: 'Candles shrink and grow. For an instant every seat is taken, and every fork is lowered. They are all looking at you.' },
  { id: 'star_tempus', room: 'starhall', spell: 'tempus', zh: '天上的星星都停了。只有一顆還在動。它在往下看。', en: 'Every star overhead stops. All but one. It is looking down.' },
  { id: 'eldrin_amor', room: 'dorm_eldrin', spell: 'amor', prop: 'eldrin_books', zh: '逾期的那本一直往你懷裡鑽。它不想回圖書館。', en: 'The overdue one keeps burrowing into your arms. It does not want to go back to the library.' },
  { id: 'grim_grandis', room: 'dorm_grimoire', spell: 'grandis', prop: 'grim_cauldron', zh: '大釜變大了，底下露出一行小字：「一次只煮一位。」', en: 'The cauldron swells, and small print appears on its base: ONE GUEST AT A TIME.' },
  { id: 'bel_vox', room: 'dorm_belmont', spell: 'vox', prop: 'bel_skull', zh: '「你猜我以前是哪個學院的？」骷髏頭等了一下。「……你看，連你也忘了。」', en: '“Guess which house I was in.” The skull waits. “…See? Even you’ve forgotten.”' },
  { id: 'our_muta', room: 'dorm_ouroboros', spell: 'muta', prop: 'our_potions', zh: '藥水變了形，裡面的液體跟著嚇了一跳，吐出一個泡泡道歉。', en: 'The potions change shape. The liquid inside jumps, then blows a bubble to apologise.' },
  { id: 'founder_regis', room: 'founder', spell: 'regis', zh: '畫像們一起低下頭。只有最中間那一幅沒有，他在笑。', en: 'The portraits all bow. Except the one in the middle. He is smiling.' },
  { id: 'entry_felis', room: 'lib_entry', spell: 'felis', zh: '貓聞了聞你畫的魚，又看了看你，決定不把這件事說出去。', en: 'The cat sniffs the fish you drew, looks at you, and decides to tell no one about this.' },
  { id: 'entry_permuto', room: 'lib_entry', spell: 'permuto', prop: 'entry_books', zh: '你站到了那疊書原本的位置。現在換它們看著你，而且它們翻頁翻得很快。', en: 'You are standing where the books were. Now they are the ones reading you, and they are fast readers.' },
  { id: 'maze_retro', room: 'lib_maze', spell: 'retro', zh: '書架猶豫了一下。它們已經想不起來，自己原本站在哪裡了。', en: 'The shelves hesitate. They can no longer remember where they used to stand.' },
  { id: 'read_tempus', room: 'lib_reading', spell: 'tempus', zh: '翻到一半的書頁停住了。你終於看清楚上面寫什麼：你今天做過的每一件事。', en: 'A page freezes mid-turn, and at last you can read it. It is a list of everything you did today.' },
  { id: 'ante_amor', room: 'lib_ante', spell: 'amor', prop: 'ante_skull', zh: '骷髏頭臉紅了。你不知道它是怎麼辦到的。', en: 'The skull blushes. You have no idea how it manages that.' },
  { id: 'well_candela', room: 'lib_well', spell: 'candela', zh: '井底也亮起了一盞燈。有人學著你，把手舉得高高的。', en: 'A light kindles at the bottom of the well, too. Someone down there is holding it up, just like you.' },
  { id: 'gear_tempus', room: 'a4_gears', spell: 'tempus', zh: '齒輪停了。外面的腳步聲沒有停。', en: 'The gears stop. The footsteps outside do not.' },
];

// ---------- 第二批玩法（2026-12-28 製作人：要玩家想不到的那種） ----------
// 開口咒：每一樣東西都會說話（不算彩蛋）
export const VOX = {
  dock_lantern: { zh: '「燈芯有點冷。你也是嗎？」', en: '“My wick is cold. Is yours?”' },
  hall_chair: { zh: '「坐吧。上一個坐的人還沒站起來，不過他不介意。」', en: '“Do sit. The last one hasn’t got up yet, but he won’t mind.”' },
  hall_cage: { zh: '「門開著。是牠自己不肯走的。」', en: '“The door is open. It’s the one who chose to stay.”' },
  teapot: { zh: '「嗝。……失禮了。」', en: '“Hic. …Pardon me.”' },
  cup1: { zh: '「輕一點，我有一道裂痕，是初戀。」', en: '“Gently. I have a crack. First love.”' },
  cup2: { zh: '「別理它，那道裂痕是洗碗的時候撞的。」', en: '“Ignore it. That crack is from the washing-up.”' },
  star_globe: { zh: '「轉慢一點，南半球的人會暈。」', en: '“Slower, please. The southern half gets dizzy.”' },
  star_books: { zh: '「你可以翻我，但是不要折角。」', en: '“You may read me. You may not fold my corners.”' },
  eldrin_books: { zh: '「噓。我們在假裝沒有逾期。」', en: '“Shh. We’re pretending not to be overdue.”' },
  eldrin_books2: { zh: '「結局很無聊。我說的是你的，不是我的。」', en: '“The ending is dull. Yours, I mean, not mine.”' },
  eldrin_chair: { zh: '「我以前是一棵樹。鳥都叫得比你們好聽。」', en: '“I used to be a tree. The birds sang better than you lot.”' },
  musicbox: { zh: '「我只會一首歌。你走了以後，我會唱給別人聽。」', en: '“I only know one song. Once you’ve gone, I’ll sing it to someone else.”' },
  grim_cauldron: { zh: '「今天的湯？不要問是什麼湯。」', en: '“Today’s soup? Don’t ask what kind.”' },
  bel_skull: { zh: '「不好意思，我現在沒有心情。也沒有心。」', en: '“Sorry, my heart’s not in it. My heart’s not in anything.”' },
  bel_chair: { zh: '「骷髏頭一直盯著我。可以把它轉過去嗎？」', en: '“That skull keeps staring at me. Could you turn it round?”' },
  our_cage: { zh: '「不要把手指伸進來。這不是警告，是拜託。」', en: '“Don’t put your fingers in. That’s not a warning, it’s a favour.”' },
  our_potions: { zh: '「左邊那瓶會讓你忘記。右邊那瓶，你已經喝過了。」', en: '“The left one makes you forget. The right one… you’ve already had.”' },
  founder_books: { zh: '「他們把名字從我身上撕掉了。你摸摸看，邊邊還是毛的。」', en: '“They tore the names out of me. Feel here. The edges are still rough.”' },
  entry_books: { zh: '「借書證。」', en: '“Library card.”' },
  entry_lantern: { zh: '「我看過迷宮裡面。所以我不進去。」', en: '“I’ve seen the inside of the maze. That’s why I stay out here.”' },
  read_books: { zh: '「上一個讀到最後一頁的人，現在是第一頁。」', en: '“The last person to reach my final page is now my first.”' },
  read_cup: { zh: '「茶還是熱的。對，我也覺得很奇怪。」', en: '“The tea’s still hot. Yes, I find that odd too.”' },
  ante_skull: { zh: '「你先笑。」', en: '“You laugh first.”' },
  well_skull: { zh: '「不要往下看。它會以為你在跟它打招呼。」', en: '“Don’t look down. It’ll think you’re saying hello.”' },
  gear_lantern: { zh: '「他也會怕黑。你不要說是我講的。」', en: '“He’s afraid of the dark, too. You didn’t hear it from me.”' },
};
// 變形咒會變成的東西（編號會傳給隊友，只能往後加，不要改順序）
export const FORMS = [
  { model: 'teapot', size: [0.42, 0.36, 0.36], zh: '茶壺', en: 'a teapot' }, { model: 'skull', size: [0.34, 0.34, 0.34], zh: '骷髏頭', en: 'a skull' }, { model: 'birdcage', size: [0.5, 0.75, 0.5], zh: '鳥籠', en: 'a birdcage' },
  { model: 'chair', size: [0.55, 1.2, 0.55], zh: '椅子', en: 'a chair' }, { model: 'globe', size: [0.5, 0.7, 0.5], zh: '地球儀', en: 'a globe' }, { model: 'musicbox', size: [0.42, 0.42, 0.42], zh: '音樂盒', en: 'a music box' },
  { model: 'cauldron', size: [0.55, 0.55, 0.55], zh: '大釜', en: 'a cauldron' }, { model: 'voodoo', size: [0.4, 0.6, 0.4], zh: '巫毒娃娃', en: 'a voodoo doll' }, { model: 'dollhead', size: [0.34, 0.4, 0.34], zh: '洋娃娃的頭', en: 'a doll’s head' }, { model: 'hourglass', size: [0.32, 0.6, 0.32], zh: '沙漏', en: 'an hourglass' },
];
// 連著施咒：seq＝同一個人依序施的咒語（每兩個之間不超過 GAP）；same＝要對同一個東西
export const GAP = 25000;
export const COMBOS = [
  { id: 'combo_sulk', seq: ['lumen', 'lumen', 'lumen'], zh: '魔杖：「我是法杖，不是手電筒。」', en: 'The wand: “I am a wand. I am not a torch.”' },
  { id: 'combo_stomp', seq: ['grandis', 'anima'], same: true, fx: 'stomp', zh: '它發現自己變大了，開心得跳起來。地板在求饒。', en: 'It notices how big it is and jumps for joy. The floor begs for mercy.' },
  { id: 'combo_identity', seq: ['muta', 'vox'], same: true, zh: '「外表變了又怎樣？我知道我是誰。」它停了一下。「……我是誰？」', en: '“So I look different. I know who I am.” A pause. “…Who am I?”' },
  { id: 'combo_heartbreak', seq: ['amor', 'expel'], same: true, fx: 'sob', zh: '它滾到牆角，背對著你。你做了一件很過分的事。', en: 'It rolls into a corner and turns its back on you. That was a terrible thing to do.' },
  { id: 'combo_queue', seq: ['tempus', 'expel'], zh: '它一動也不動。可是你感覺得到，那股力氣正在排隊。', en: 'It does not move at all. But you can feel the push waiting in line.' },
  { id: 'combo_answer', seq: ['echo', 'vox'], fx: 'whisper', zh: '（回聲學會說話了。它說的第一句話是：）「不要回頭。」', en: '(The echo has learned to speak. Its first words are:) “Don’t turn around.”' },
  { id: 'combo_shadow', seq: ['candela', 'revela'], fx: 'shadow', zh: '火光把大家的影子照在牆上。你數了一遍，又數了一遍。多了一個。', en: 'The firelight throws your shadows on the wall. You count them. You count again. One too many.' },
  { id: 'combo_steps', seq: ['tempus', 'echo'], fx: 'steps', zh: '時間停著，什麼都不應該有聲音。……那這是誰的腳步？', en: 'Time is stopped. Nothing should make a sound. …So whose footsteps are those?' },
  { id: 'combo_dance', seq: ['amor', 'anima'], same: true, fx: 'waltz', zh: '它問你願不願意跳一支舞。你覺得它練習這句話很久了。', en: 'It asks you for this dance. You suspect it has rehearsed the line for a long time.' },
  { id: 'combo_catking', seq: ['felis', 'regis'], zh: '你替貓戴上王冠。貓的表情像是在說：早就該這樣了。', en: 'You crown the cat. Its face says: about time.' },
  { id: 'combo_undo', seq: ['muta', 'retro'], zh: '它變回來了。……應該說，有一個很像它的東西變回來了。', en: 'It’s back to normal. …Or rather, something very like it is.' },
];
// 對自己施咒：低頭看著腳邊，或是站在鏡子前面（咒語會彈回來）。每種教過的咒語一個
export const SELF = [
  { id: 'self_lumen', spell: 'lumen', zh: '你照亮自己的腳邊。影子愣了一下，才想起來要躲到你後面。', en: 'You light the floor at your feet. Your shadow hesitates, then remembers to hide behind you.' },
  { id: 'self_revela', spell: 'revela', zh: '你的袖子上浮出一個手印。大小跟你的手不一樣。', en: 'A handprint appears on your sleeve. It is not the size of your hand.' },
  { id: 'self_expel', spell: 'expel', zh: '砰！你把自己彈了起來。下次請對準別人。', en: 'Bang! You launch yourself off the floor. Aim at something else next time.' },
  { id: 'self_levis', spell: 'levis', zh: '你的腳離開了地板。鞋子好像不太確定要不要跟上來。', en: 'Your feet leave the floor. Your shoes are not sure they want to come along.' },
  { id: 'self_candela', spell: 'candela', zh: '你的手心暖暖的。有一根火柴在你口袋裡說：「我也要。」', en: 'Your palms grow warm. A matchstick in your pocket says, “Me next.”' },
  { id: 'self_anima', spell: 'anima', zh: '你的左手自己揮了揮，跟右手打招呼。它們好像很久沒見了。', en: 'Your left hand waves to your right. It seems they haven’t spoken in ages.' },
  { id: 'self_echo', spell: 'echo', fx: 'heartbeat', zh: '（你聽見自己的心跳。後面還跟著另一個，慢了半拍。）', en: '(You hear your own heartbeat. And another one behind it, half a beat late.)' },
  { id: 'self_muta', spell: 'muta', zh: '你檢查了一下：兩隻手，兩隻腳。看起來都對。那為什麼大家要用那種眼神看你？', en: 'You check: hands, feet, all present. So why is everyone looking at you like that?' },
  { id: 'self_grandis', spell: 'grandis', zh: '世界變得好大。桌子底下黏著一整排口香糖，像星空一樣。', en: 'The world is suddenly enormous. The gum stuck under the tables looks like a night sky.' },
  { id: 'self_tempus', spell: 'tempus', zh: '你停了一下下。再眨眼的時候，手錶比剛才早了一點。', en: 'You stop, just briefly. When you blink again, your watch shows a slightly earlier time.' },
  { id: 'self_vox', spell: 'vox', zh: '你的影子清了清喉嚨：「終於輪到我說話了。」', en: 'Your shadow clears its throat. “Finally. My turn to talk.”' },
  { id: 'self_permuto', spell: 'permuto', zh: '你跟自己交換了位置。感覺差不多，只是鞋帶變成別人綁的。', en: 'You swap places with yourself. It feels much the same, except someone else has tied your shoelaces.' },
  { id: 'self_retro', spell: 'retro', zh: '你想起了回家的路。走廊盡頭的門開了一條縫，又輕輕關上。', en: 'You remember the way home. At the far end of the hallway a door opens a crack, then softly shuts.' },
];
// 把飄著的東西拿到另一樣東西旁邊
export const PAIRS = [
  { id: 'pair_tea', pair: ['teapot', 'cup1'], fx: 'pour', zh: '茶壺：「禮貌上，是我過去找杯子才對。」不過它還是倒了一杯。', en: 'The teapot: “It’s customary for me to come to the cup, you know.” It pours anyway.' },
  { id: 'pair_cups', pair: ['cup1', 'cup2'], fx: 'glass', zh: '叮。兩個茶杯碰了一下，祝對方健康。', en: 'Clink. The two cups toast each other’s health.' },
  { id: 'pair_cage', pair: ['dock_lantern', 'hall_cage'], zh: '提燈照進鳥籠。裡面沒有鳥，只有一根羽毛，慢慢往光的方向飄。', en: 'Lantern light falls into the birdcage. No bird. Only a feather, drifting slowly towards the light.' },
  { id: 'pair_map', pair: ['star_globe', 'star_books'], zh: '書自己翻到地圖那一頁。上面有一座島被塗黑了，墨水還沒乾。', en: 'The book flips itself to a map. One island has been blacked out. The ink is still wet.' },
  { id: 'pair_seat', pair: ['bel_skull', 'bel_chair'], zh: '骷髏頭終於坐到椅子上了。它說這是它最近這輩子最好的一天。', en: 'The skull gets to sit in the chair at last. It says this is the best day of its recent life.' },
  { id: 'pair_lullaby', pair: ['musicbox', 'grim_cauldron'], fx: 'tune', zh: '音樂盒靠近大釜，兩個一起煮出了一鍋搖籃曲。聞起來有點睏。', en: 'Music box meets cauldron, and together they cook up a pot of lullaby. It smells sleepy.' },
  { id: 'pair_medicine', pair: ['our_cage', 'our_potions'], zh: '籠子裡的東西喝了一口藥水。……現在看得到牠了。你希望看不到。', en: 'The thing in the cage takes a sip of potion. …Now you can see it. You wish you couldn’t.' },
  { id: 'pair_fire', pair: ['entry_lantern', 'entry_books'], zh: '那疊書往後退了一步：「禁止煙火。」', en: 'The stack of books takes a step back. “No naked flames.”' },
  { id: 'pair_stain', pair: ['read_cup', 'read_books'], zh: '書用力把自己闔上：「離我遠一點，你這個會滴水的東西。」', en: 'The book snaps itself shut. “Keep away from me, you dripping thing.”' },
  { id: 'pair_guest', pair: ['read_cup', 'ante_skull'], fx: 'pour', zh: '骷髏頭喝了一口，茶從下巴漏了出來。「謝謝，」它說，「心領了。」', en: 'The skull takes a sip. The tea runs straight out through its jaw. “Thank you,” it says. “It’s the thought that counts.”' },
];
// 對隊友（一個人玩的時候是電腦同伴）施咒。{name}＝被施咒的人
export const FRIENDS = [
  { id: 'friend_levis', spell: 'levis', zh: '{name}飄起來了，還在努力裝作沒事。', en: 'Up goes {name}, trying very hard to look as if nothing is happening.' },
  { id: 'friend_grandis', spell: 'grandis', zh: '{name}的大小不太對勁。', en: 'Something is not quite right about the size of {name}.' },
  { id: 'friend_muta', spell: 'muta', zh: '{name}變成了{form}。', en: 'Behold {name}: now {form}.' },
  { id: 'friend_vox', spell: 'vox', zh: '{name}（嘴巴自己動了起來）：{say}', en: '{name} (mouth moving on its own): {say}' },
  { id: 'friend_amor', spell: 'amor', zh: '空氣裡都是愛心。{name}今天看起來特別順眼。', en: 'Hearts everywhere. There is something especially likeable about {name} today.' },
  { id: 'friend_expel', spell: 'expel', zh: '{name}被推了一下，長袍整個翻到頭上。', en: 'A gust hits {name}, robes flying up over everything.' },
  { id: 'friend_anima', spell: 'anima', zh: '{name}的腳自己跳起舞來了。', en: 'The feet of {name} have started dancing by themselves.' },
  { id: 'friend_regis', spell: 'regis', zh: '{name}被加冕了。任期到下一次眨眼為止。', en: 'All hail {name}, whose reign shall last until the next blink.' },
];
export const FRIEND_VOX = [
  { zh: '「其實我從剛剛就迷路了。」', en: '“Honestly, I’ve been lost for a while now.”' }, { zh: '「我把謎題的紙拿來擤鼻涕了。」', en: '“I blew my nose on one of the clues.”' }, { zh: '「我最怕的不是鬼，是走最後一個。」', en: '“It’s not ghosts I’m scared of. It’s walking last.”' },
  { zh: '「剛才尖叫的是我。」', en: '“That scream earlier? That was me.”' }, { zh: '「我覺得你們之中有一個不是真的。」', en: '“I don’t think all of you are real.”' }, { zh: '「喵。」', en: '“Meow.”' },
];
// 用說的：在「傳聲咒」打出來。咒語的名字會直接施咒
export const CHANTS = [
  { id: 'chant_thanks', words: ['謝謝', '謝謝你', '謝謝魔杖', 'thanks', 'thank you'], zh: '魔杖：「……不客氣。」它好像很久沒有聽過這句話了。', en: 'The wand: “…You’re welcome.” It sounds as if it hasn’t heard that in years.' },
  { id: 'chant_help', words: ['救命', '救救我', '救我', 'help', 'help me'], fx: 'whisper', zh: '（牆壁裡，很多聲音一起回答）「我們也是。」', en: '(From inside the walls, many voices answer) “Us too.”' },
  { id: 'chant_night', words: ['晚安', 'good night', 'goodnight'], zh: '（有人替你把被子拉好。）可是你站著，也沒有被子。', en: '(Someone tucks you in.) But you are standing up. And there is no blanket.' },
  { id: 'chant_who', words: ['你是誰', '你是誰?', '有人嗎', 'who are you', 'hello?', 'anyone there', 'is anyone there'], fx: 'steps', zh: '（很近的地方）「我以為你知道。」', en: '(Very close by) “I thought you knew.”' },
  { id: 'chant_open', words: ['芝麻開門', '開門', 'open sesame', 'open the door'], fx: 'knock', zh: '（門後面）「先說密語。」「……不是這一句。」', en: '(Behind the door) “Password first.” “…No. Not that one.”' },
  { id: 'chant_sorry', words: ['對不起', '抱歉', 'sorry', 'i am sorry', 'im sorry'], fx: 'sob', zh: '（很遠的地方，哭聲停了一下。）', en: '(Somewhere far away, the crying stops for a moment.)' },
  { id: 'chant_meow', words: ['喵', '喵喵', '喵喵喵', 'meow'], fx: 'meow', zh: '有東西回了一聲「喵」。口音很重，不像是貓。', en: 'Something meows back. With a heavy accent. It does not sound like a cat.' },
  { id: 'chant_name', words: [], fx: 'whisper', zh: '（黑暗裡，有人把你的名字重複了一遍。念得比你自己還熟。）', en: '(In the dark, someone repeats your name. They say it as if they’ve had more practice than you.)' },
];
// 其他：沒有教的咒語第一次畫出來、把東西丟去撞另一個東西、三樣東西排隊跟著你、對著鏡子施法
export const SPECIAL = [
  { id: 'rune_amor', zh: '你畫了一顆愛心。離你最近的東西，忽然覺得自己認識你很久了。', en: 'You draw a heart. The nearest thing suddenly feels it has known you for ages.' },
  { id: 'rune_felis', zh: '你畫了一條魚。黑暗裡，有四隻腳踩著很輕的步子走過來。', en: 'You draw a fish. Out of the dark comes the soft pad of four small feet.' },
  { id: 'rune_regis', zh: '你畫了一頂王冠。房間裡所有的東西都轉過來，對你低下頭。', en: 'You draw a crown. Everything in the room turns to you and bows.' },
  { id: 'strike', zh: '全倒！（黑暗裡有人鼓掌。只有一隻手的聲音。）', en: 'Strike! (Someone claps in the dark. It sounds like only one hand.)' },
  { id: 'parade', zh: '它們自己排好隊，跟在你後面。最後面那個不是你叫來的。', en: 'They line up neatly and follow you. The one at the very back is not one of yours.' },
  { id: 'mirror', zh: '咒語撞上鏡子，彈回你身上。鏡子裡的你躲得比較快。', en: 'The spell hits the mirror and bounces back at you. Your reflection ducks faster than you do.' },
];
export const ALL_SECRETS = [...SECRETS, ...COMBOS, ...SELF, ...PAIRS, ...FRIENDS, ...CHANTS, ...SPECIAL];
// 「找到的秘密」那一頁：只給一句暗示，找到的才會寫出來
export const GROUPS = [
  { id: 'rooms', zh: '每個房間都有話想說', en: 'Every room has something to say', list: SECRETS },
  { id: 'combos', zh: '有些咒語，喜歡接在另一個咒語後面', en: 'Some spells like to follow another', list: COMBOS },
  { id: 'self', zh: '別只看著前面。低頭看看', en: 'Don’t just look ahead. Look down', list: SELF },
  { id: 'pairs', zh: '有些東西，想靠近彼此', en: 'Some things long to be near each other', list: PAIRS },
  { id: 'friends', zh: '魔杖不挑對象', en: 'A wand isn’t fussy about its targets', list: FRIENDS },
  { id: 'chants', zh: '咒語，本來就是用說的', en: 'Spells were always meant to be spoken', list: CHANTS },
  { id: 'special', zh: '課本上沒有教的事', en: 'Things the textbooks leave out', list: SPECIAL },
];

/** 連著施咒：trail＝同一個人施過的咒語 [{ s, o:對準的東西, at:毫秒 }]，最後一個是剛剛施的。符合好幾個時挑最長的 */
export function comboFor(trail) {
  return COMBOS.filter((c) => {
    const t = trail.slice(-c.seq.length); if (t.length < c.seq.length || !c.seq.every((s, i) => t[i].s === s)) return false;
    if (t.some((q, i) => i && q.at - t[i - 1].at > GAP)) return false;
    return !c.same || (t[0].o && t.every((q) => q.o === t[0].o));
  }).sort((a, b) => b.seq.length - a.seq.length)[0] ?? null;
}
export const pairFor = (a, b) => PAIRS.find((q) => q.pair.includes(a) && q.pair.includes(b) && a !== b) ?? null;
/** 說的話：{ spell } 或 { secret } 或 null（普通聊天） */
export function chantFor(text, name = '') {
  const clean = (x) => String(x).toLowerCase().replace(/[\s!！.。,，、~～…'’"“”「」]+/g, ' ').trim(), w = clean(text); if (!w) return null;
  const sp = SPELL_NAMES.find((s) => w === s.en || w === s.zh || w === s.zh.replace(/咒$/, '')); if (sp) return { spell: sp.id };
  const c = CHANTS.find((q) => q.words.some((x) => clean(x) === w || clean(x) === w.replace(/[?？]$/, ''))); if (c) return { secret: c };
  return name && w === clean(name) ? { secret: CHANTS.find((q) => q.id === 'chant_name') } : null;
}

// 回聲咒：沒有彩蛋的房間（或已經聽過）聽到的聲音
export const ECHOES = [
  { zh: '（很多雙腳跑過去，沒有一雙停下來。）', en: '(Many feet run past. Not one of them stops.)' },
  { zh: '（有人在很遠的地方，學你剛才的呼吸聲。）', en: '(Far away, someone is copying the way you just breathed.)' },
  { zh: '（粉筆劃過黑板的聲音，然後是一整班的沉默。）', en: '(Chalk drags across a blackboard; then the silence of a whole class.)' },
];
export const ECHO_SILENT = { zh: '（聲音被這裡吞掉了，什麼都沒有回來。）', en: '(This place swallows the sound. Nothing comes back.)' };

const AIMED = new Set(['levis', 'muta', 'grandis', 'vox', 'permuto', 'amor']); // 只對準一個東西的咒語
/** 這個咒語、這個位置，會不會觸發彩蛋。target＝咒語對準的東西的 id；near＝附近東西的 id */
export function secretFor({ room, spell, x, z, target = null, near = [] }) {
  return SECRETS.find((s) => s.room === room && s.spell === spell
    && (!s.prop || s.prop === target || (!AIMED.has(spell) && near.includes(s.prop)))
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
