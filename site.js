// 全站共用：條目清單、頁首、側邊清單、上一個／下一個、外觀切換。放在 <body> 開頭，畫面才不會跳動
const GROUPS = ['用手操作', '感測環境與距離', '連接電腦、手機與其他裝置'];
// [編號, 分類, 名稱, 主要零件, 檔名, 示意圖]。還沒製作的條目沒有檔名
const LED = '<path d="M50 40V27a10 10 0 0 1 20 0v13z" fill="#fcc419"/><path d="M47 40h26v5H47zM55 45v12M65 45v12"/>';
const EYES = '<path d="M14 16h16v32H14z"/><circle cx="22" cy="24" r="5"/><circle cx="22" cy="40" r="5"/>';
const WAVE = '<path d="M38 24q6 8 0 16M46 19q10 13 0 26"/>';
const PHONE = '<rect x="18" y="10" width="24" height="44" rx="4"/><path d="M27 49h6"/>';
const ENTRIES = [
  [1, 1, '按鈕切換燈光模式', '按鈕、LED', '01-button-modes.html', '<path d="M12 46h28V34H12zM19 34v-9h14v9"/><path d="M26 8v11m-4-4 4 4 4-4"/><g transform="translate(28 0)">' + LED + '</g>'],
  [2, 1, '旋鈕控制亮度與閃爍速度', '可變電阻、LED', '02-knob-light.html', '<circle cx="28" cy="34" r="15"/><path d="m28 34 7-10M10 46a22 22 0 1 1 36 0"/><g transform="translate(28 0)">' + LED + '</g>'],
  [3, 2, '環境變暗時自動亮燈', '光敏電阻、LED', '03-dark-light.html', '<path d="M34 14a18 18 0 1 0 8 30A20 20 0 0 1 34 14z"/><g transform="translate(26 0)">' + LED + '</g>'],
  [4, 2, '靠近時燈光漸亮', '超音波、LED', '04-near-light.html', EYES + WAVE + '<g transform="translate(26 0)">' + LED + '</g>'],
  [5, 2, '距離控制指針轉動', '超音波、伺服馬達', '05-distance-pointer.html', EYES + WAVE + '<path d="M62 48a22 22 0 0 1 44 0z"/><path d="m84 48 12-15" stroke="#e8590c" stroke-width="3"/>'],
  [6, 2, '用手的距離演奏音高', '超音波、喇叭', '', EYES + WAVE + '<path d="M66 26h8l12-9v30l-12-9h-8zM93 25q6 7 0 14"/>'],
  [7, 1, '用鋁箔紙自製開關', '鱷魚夾、鋁箔紙', '', '<path d="m16 44 30-8M16 50h88M60 34l34-10"/><path d="M50 14l4 8m8-10v9m12-7-4 8"/>'],
  [8, 2, '顯示停留時間', '超音波、OLED', '', EYES + WAVE + '<rect x="62" y="17" width="44" height="30" rx="3"/><path d="M70 27h28M70 36h16"/>'],
  [9, 3, '自製按鈕控制電腦', '按鈕、Leonardo', '', '<path d="M12 46h26V34H12zM18 34v-9h14v9M44 40h10"/><path d="M62 14h42v28H62zM54 50h58"/>'],
  [10, 3, '感測器控制 TouchDesigner 畫面', '可變電阻或超音波', '', EYES + WAVE + '<path d="M60 14h46v34H60z"/><path d="M66 38q8-22 16-6t18-10"/>'],
  [11, 3, '手機控制燈光', 'ESP32（需加購）', '', PHONE + '<path d="M50 24q6 8 0 16"/><g transform="translate(24 0)">' + LED + '</g>'],
  [12, 3, '兩個裝置互相觸發', 'ESP32 兩片（需加購）', '', '<rect x="14" y="18" width="30" height="28" rx="3"/><rect x="76" y="18" width="30" height="28" rx="3"/><path d="M52 27h16m-4-4 4 4-4 4M68 38H52m4-4-4 4 4 4"/>'],
];
// 不分類的說明頁：[檔名, 名稱, 內容]
const GUIDES = [['boards.html', '認識 Arduino 與 ESP32', '特色、腳位、注意事項']];
const picture = e => `<svg viewBox="0 0 120 64" fill="none" stroke="#2a2430" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${e[5]}</svg>`;
const inGroup = n => ENTRIES.filter(e => e[1] === n);

{
  const root = document.documentElement, here = decodeURIComponent(location.pathname.split('/').pop()), current = ENTRIES.find(e => e[4] && e[4] === here), guide = GUIDES.find(g => g[0] === here);
  try { if (localStorage.atlasSkin) root.dataset.skin = localStorage.atlasSkin; } catch {}
  const done = ENTRIES.filter(e => e[4]), at = done.indexOf(current), no = n => String(n).padStart(2, '0');
  const item = e => {
    const inside = `<i></i>${e[2]}<small data-no="${no(e[0])}">${e[4] ? e[3] : '尚未製作'}</small>`;
    return e[4] ? `<a href="${e[4]}"${e === current ? ' aria-current="page"' : ''}>${inside}</a>` : `<span>${inside}</span>`;
  };
  const link = (e, text) => e ? `<a href="${e[4]}" title="${e[2]}">${text}</a>` : '';
  let html = `<p id="ai" role="note">本站內容由 AI 生成，可能會有錯誤。程式已通過編譯，尚未逐一接線實測。接線前請拔掉 USB 線，並核對零件說明。</p>
<div class="site" role="banner"><div><p class="name"><a href="index.html">互動設計圖鑑</a></p><p class="sub">Arduino 與 ESP32，共 ${ENTRIES.length} 個條目，已完成 ${done.length} 個</p></div>
<button type="button" id="skin">圖鑑機風格</button>
<nav class="tabs" aria-label="分類"><a href="index.html"${current || guide ? '' : ' aria-current="page"'}>總清單</a><a href="boards.html"${guide ? ' aria-current="page"' : ''}>開發板介紹</a>${GROUPS.map((g, i) => `<a data-k="${i + 1}" href="index.html#g${i + 1}"${current?.[1] === i + 1 ? ' aria-current="true"' : ''}>${g}</a>`).join('')}</nav></div>`;
  if (current || guide) {
    document.body.classList.add('entry');
    html += `<nav class="side" aria-label="條目"><h2>開始之前</h2>${GUIDES.map(g => `<a href="${g[0]}"${g === guide ? ' aria-current="page"' : ''}><i></i>${g[1]}<small>${g[2]}</small></a>`).join('')}${GROUPS.map((g, i) => `<h2>${g}</h2>${inGroup(i + 1).map(item).join('')}`).join('')}</nav>
<nav class="step" aria-label="換條目"><a href="index.html">回總清單</a>${guide ? link(done[0], '第一個條目') : link(done[at - 1], '上一個') + link(done[at + 1], '下一個')}</nav>`;
  }
  document.body.insertAdjacentHTML('afterbegin', html);
  const button = document.getElementById('skin'), show = () => button.setAttribute('aria-pressed', root.dataset.skin === 'dex');
  button.onclick = () => {
    if (root.dataset.skin === 'dex') delete root.dataset.skin; else root.dataset.skin = 'dex';
    try { localStorage.atlasSkin = root.dataset.skin ?? ''; } catch {}
    show();
  };
  show();
}
