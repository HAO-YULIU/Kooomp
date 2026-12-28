// 分院的算法：8 題，每個選項對應一個學院，得分最高的就是結果；同分時，先達到那個分數的學院贏。
import { SORTING_HOUSES } from '../data/story-ch1.mjs';
/** picks：依序選了第幾個選項 → { house, score } */
export function sortResult(picks) {
  const score = Object.fromEntries(SORTING_HOUSES.map((h) => [h, 0])), reached = {};
  picks.forEach((j, i) => { const h = SORTING_HOUSES[j]; score[h]++; reached[h] = i; });
  const best = Math.max(...Object.values(score));
  return { score, house: SORTING_HOUSES.filter((h) => score[h] === best).sort((a, b) => (reached[a] ?? 99) - (reached[b] ?? 99))[0] };
}
