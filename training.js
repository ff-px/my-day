// نصوص سجل التدريب اللي تنتقل بينك وبين كلاود. الصياغة ترجع بنفس سطور التاريخ عشان كل يوم يلقى مكانه.

const order = (a, b) => String(a.date).localeCompare(String(b.date)) || String(a.id).localeCompare(String(b.id));

// كل سجل له مفتاح: التاريخ، ومعه رقم إذا اليوم له أكثر من سجل
function keyed(all) {
  const seen = {};
  return [...all].filter(l => l.date).sort(order).map(l => { const n = seen[l.date] = (seen[l.date] || 0) + 1; return [l.date + (n > 1 ? ` (${n})` : ''), l]; });
}

const block = ([k, l]) => `=== ${k} ===\nسويت: ${String(l.did || '').trim()}${l.learned ? '\nتعلمت: ' + l.learned.trim() : ''}`;

export const rewriteText = (some, all) => `صغ سجل تدريبي التعاوني بأسلوب رسمي يناسب تقرير جامعي.
- لا تضيف أي عمل أو رقم أو نتيجة ما كتبتها أنا.
- رجّع كل الأيام بنفس التنسيق بالضبط: سطر التاريخ مثل ما هو، وبعده "سويت:" ثم "تعلمت:" إذا كانت موجودة.

${keyed(all).filter(([, l]) => some.some(x => x.id === l.id)).map(block).join('\n\n')}`;

export function readRewrite(text, all) {
  const map = Object.fromEntries(keyed(all)), found = [];
  const latin = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  let now = null, missed = 0;
  const blocks = [];
  for (const line of String(text).split('\n')) {
    const m = latin(line).match(/^[^\p{L}\d]*(\d{4}-\d\d-\d\d)(?:\s*\((\d+)\))?[^\p{L}\d]*$/u);
    if (m) blocks.push(now = { key: m[1] + (m[2] ? ` (${m[2]})` : ''), body: [] });
    else if (now && !/^\s*```/.test(line)) now.body.push(line);
  }
  for (const b of blocks) {
    const [did, learned = ''] = b.body.join('\n').replace(/\*\*/g, '').split(/^\s*تعلمت\s*:/m).map(x => x.replace(/^\s*سويت\s*:/, '').trim());
    if (!did) continue;
    if (map[b.key]) found.push({ id: map[b.key].id, did: did.slice(0, 4000), learned: learned.slice(0, 4000) }); else missed++;
  }
  return { found, missed };
}

export const deckText = (all, info = {}) => `سو لي عرض PowerPoint ختامي عن تدريبي التعاوني، بالعربي.
- اعتمد على السجل اللي تحت بس، ولا تضيف أي إنجاز أو رقم ما كتبته. اللي ناقص اسألني عنه.
- الشرائح: جهة التدريب والقسم، المهام اللي نفذتها، أهم إنجاز، التحديات وكيف حليتها، المهارات اللي اكتسبتها، التوصيات.
${[['المتدرب', info.name], ['جهة التدريب', info.org], ['القسم', info.dept], ['المشرف', info.boss]].filter(x => x[1]).map(([k, v]) => `${k}: ${v}`).join('\n')}

${keyed(all).map(block).join('\n\n')}`;

const facts = info => [['جهة التدريب', info.org], ['القسم', info.dept]].filter(x => x[1]).map(([k, v]) => `${k}: ${v}`).join('\n');
const HONEST = '- اعتمد على السجل اللي تحت بس، ولا تضيف أي رقم أو إنجاز ما كتبته. اللي ناقص اسألني عنه.';

export const cvText = (all, info = {}) => `طلع لي من سجل تدريبي التعاوني نقاط للسيرة الذاتية.
- من 4 إلى 6 نقاط بالإنجليزي، وتحتها نفسها بالعربي. كل نقطة سطر واحد يبدأ بفعل يوضح وش أنجزت.
- اجمع الأعمال المتشابهة في نقطة وحدة، وابدأ بالأهم.
${[HONEST, facts(info)].filter(Boolean).join('\n')}

${keyed(all).map(block).join('\n\n')}`;

export const storyText = (all, info = {}) => `اكتب لي منشور لينكدإن عن تدريبي التعاوني.
- بالعربي، وتحته نسخة إنجليزية. أسلوب بسيط ومهني بدون مبالغة، ومن 80 إلى 150 كلمة.
${HONEST}
- نبهني إذا فيه شي ممكن يكون سري وما ينفع ينتشر.${facts(info) && '\n' + facts(info)}

${keyed(all).map(block).join('\n\n')}`;
