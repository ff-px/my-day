// بحث يفهم الغلط الإملائي. exact: كل كلماتك موجودة مثل ما كتبتها. وإذا ما لقى، يقارن كلمة بكلمة ويسمح بحرف أو حرفين.
export const norm = s => String(s ?? '').toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
export const wordsOf = s => norm(s).match(/[\p{L}\p{N}]+/gu) || [];
const bare = w => w.length > 4 ? w.replace(/^(?:وال|بال|فال|كال|لل|ال)/, '') : w;

// كم حرف يختلف بين كلمتين، والحرفين المقلوبين ينحسبون غلطة وحدة
function gap(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let p2 = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const r = [i];
    for (let j = 1; j <= b.length; j++) {
      r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p2[j - 2] + 1);
    }
    p2 = p; p = r;
  }
  return p[b.length];
}
// 3 مطابقة، 2 داخل الكلمة، 1 قريبة، 0 لا
export function like(q, w) {
  if (w === q) return 3;
  if (w.includes(q)) return 2;
  const a = bare(q), b = bare(w), max = a.length >= 7 ? 2 : a.length >= 4 ? 1 : 0;
  if (a === b) return 2;
  if (!max || a[0] !== b[0] && a[1] !== b[1]) return 0;
  return gap(a, b, max) <= max || b.length > a.length && gap(a, b.slice(0, a.length + 1), max) <= max ? 1 : 0;
}
// درجة النص: 0 إذا ناقصه أي كلمة من بحثك
export function score(tokens, text) {
  const all = wordsOf(text);
  let sum = 0;
  for (const q of tokens) {
    let best = 0;
    for (const w of all) { const n = like(q, w); if (n > best) best = n; if (best === 3) break; }
    if (!best) return 0;
    sum += best;
  }
  return sum / tokens.length;
}
// يلوّن الكلمات اللي طلعت بسببها النتيجة، بدون ما يلمس باقي الصفحة
export function paint(root, tokens) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) if (!walk.currentNode.parentElement.closest('button.edit,.acts,.group,.cmds,summary,svg')) nodes.push(walk.currentNode);
  for (const n of nodes) {
    const parts = n.data.split(/([\p{L}\p{N}\u064b-\u0652\u0640]+)/u);
    if (!parts.some((p, i) => i % 2 && tokens.some(q => like(q, norm(p))))) continue;
    n.replaceWith(...parts.map((p, i) => { if (!(i % 2) || !tokens.some(q => like(q, norm(p)))) return p; const m = document.createElement('mark'); m.textContent = p; return m; }));
  }
}
