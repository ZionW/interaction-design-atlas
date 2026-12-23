// 各條目共用：取元素、複製程式
const $ = id => document.getElementById(id);

document.querySelectorAll('.copy').forEach(b => b.onclick = async () => {
  const code = b.closest('.codebox').querySelector('code');
  try { await navigator.clipboard.writeText(code.textContent); b.textContent = '已複製'; }
  catch { getSelection().selectAllChildren(code); b.textContent = '已選取，請按複製鍵'; }
  setTimeout(() => b.textContent = '複製程式', 2000);
});

// 參數滑桿：更新顯示值與程式碼裡的數字。unit 是 { 參數名稱: 顯示格式 }，after 在每次改變後執行
function bindParams(unit, after = () => {}) {
  const keys = Object.keys(unit), P = {};
  const sync = () => {
    for (const k of keys) {
      P[k] = +$(k).value;
      document.querySelector(`[data-o=${k}]`).textContent = unit[k](P[k]);
      document.querySelector(`[data-p=${k}]`).textContent = P[k];
    }
    after(P);
  };
  keys.forEach(k => $(k).addEventListener('input', sync));
  $('reset').onclick = () => { keys.forEach(k => $(k).value = $(k).defaultValue); sync(); };
  sync();
  return P;
}
