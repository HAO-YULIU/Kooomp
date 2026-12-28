// 分院儀式：每題都選第 k 個答案（0 艾爾德林、1 格里莫瓦、2 貝爾蒙特、3 烏洛波斯），走到宣布學院、按下按鈕、等畫面收掉。
// tap：怎麼按（真人機器人用自己的 tap，預設直接 click）；看到第一題時呼叫 first()
module.exports = async function rite(page, k, { tap = (l) => l.click(), first, timeout = 90000 } = {}) {
  for (let i = 0; i < 8; i++) {
    await page.waitForFunction(([n, k]) => { const r = document.getElementById('rite'); return r && r.querySelectorAll('.rite-steps .done').length === n && r.querySelectorAll('.choice')[k]?.disabled === false; }, [i, k], { timeout });
    if (!i) await first?.();
    await tap(page.locator('#rite .choice').nth(k));
  }
  await page.locator('#rite-go').waitFor({ state: 'visible', timeout }); await page.waitForTimeout(1700);
  await tap(page.locator('#rite-go')); await page.waitForFunction(() => !document.getElementById('rite'), null, { timeout });
};
