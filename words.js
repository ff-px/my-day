// نصوص تنسخها وترسلها بنفسك: رسالة المتابعة، ومنشور المشروع، وتهيئة الاجتماع. الموقع ما يرسل شي.
const arabic = s => /[\u0600-\u06ff]/.test(s || '');
const lines = l => l.filter(Boolean).join('\n');
const parts = l => l.filter(Boolean).join('\n\n');
const list = l => l.map(x => '• ' + x).join('\n');
const HONEST = '- اعتمد على المعلومات اللي تحت بس، ولا تضيف أي رقم أو إنجاز ما كتبته. اللي ناقص اسألني عنه.';

// sent: يوم إرسال الرسالة الأصلية مكتوب للقراءة، بالعربي وبالإنجليزي. times: كم مرة تابعتهم قبل
export function nudgeText(r, sent, times = 0) {
  const topic = r.subject || r.title;
  if (!arabic(topic)) return parts([`Hi${r.from && !arabic(r.from) ? ' ' + r.from : ''},`,
    times ? `I'm following up again on "${topic}", as I haven't heard back yet. Could you let me know when I can expect a reply?` : `I'm following up on "${topic}"${sent?.en ? `, which I sent on ${sent.en}` : ''}. Is there any update?`,
    times ? '' : 'If you need anything else from me, please let me know.', 'Thank you.']);
  return parts([`السلام عليكم${r.from ? ' ' + r.from : ''}،`,
    times ? `أتابع معكم مرة ثانية بخصوص: ${r.title}، لأن ما وصلني رد للحين. متى تقريبًا أتوقع الرد؟` : `أتابع معكم بخصوص: ${r.title}.${sent?.ar ? ` وكانت رسالتي يوم ${sent.ar}.` : ''} هل فيه أي جديد؟`,
    times ? '' : 'وإذا تحتاجون أي معلومة مني، أرسلها لكم على طول.', 'شكرًا لكم.']);
}

const doneSteps = p => (p.steps || []).filter(x => x.done).map(x => x.t);
export const finished = p => p.state === 'done' || !!p.steps?.length && p.steps.every(x => x.done);
export const postDraft = (p, { result, learned } = {}) => parts([
  `${finished(p) ? 'أنهيت العمل على مشروع' : 'أعمل حاليًا على مشروع'} "${p.title}".`,
  p.about,
  doneSteps(p).length && 'مراحل العمل:\n' + list(doneSteps(p).slice(0, 8)),
  result && 'النتيجة: ' + result,
  learned && 'أهم ما تعلمته: ' + learned,
  p.people && 'شكرًا لفريق العمل: ' + p.people + '.'
]);
export const postPrompt = (p, { result, learned } = {}, draft) => parts([
  lines(['اكتب لي منشور لينكدإن عن هذا المشروع.', '- اكتبه بالعربي، وتحته نسخة إنجليزية. وبعدهم نقطتين للسيرة الذاتية باللغتين.', '- أسلوب بسيط ومهني بدون مبالغة، ومن 80 إلى 150 كلمة.', HONEST, '- نبهني إذا فيه شي ممكن يكون سري وما ينفع ينتشر.']),
  lines(['المشروع: ' + p.title, 'الحالة: ' + (finished(p) ? 'خلص' : 'شغال عليه'), p.about && 'المطلوب منه: ' + p.about, p.people && 'معي فيه: ' + p.people, doneSteps(p).length && 'اللي سويته:\n' + list(doneSteps(p)), result && 'النتيجة: ' + result, learned && 'اللي تعلمته: ' + learned]),
  draft && 'مسودتي:\n' + draft
]);

// m: { title, when, place, who: [{ name, role, note }], open: [], project: { title, about, due, left: [] }, points: [], note, extra: [] }
export const prepText = m => parts([
  lines(['جهزني لهذا الاجتماع.', '- ابدأ بملخص قصير للوضع، وبعده 3 إلى 6 نقاط نتكلم عنها بالترتيب، وبعدها أسئلة ممكن تجيني وكيف أجاوبها.', '- اكتب نقاط النقاش كل نقطة في سطر يبدأ بـ "- "، عشان ألصقها في موقعي.', HONEST]),
  lines(['الاجتماع: ' + m.title, m.when && 'الوقت: ' + m.when, m.place && 'المكان: ' + m.place, m.note && 'تفاصيله: ' + m.note]),
  m.who.length && 'مع:\n' + list(m.who.map(p => [p.name, p.role, p.note].filter(Boolean).join('، '))),
  m.open.length && 'المفتوح بيننا:\n' + list(m.open),
  m.project && lines(['المشروع: ' + m.project.title, m.project.about, m.project.due && 'التسليم: ' + m.project.due, m.project.left.length && 'الباقي فيه:\n' + list(m.project.left)]),
  m.points.length && 'نقاط كتبتها:\n' + list(m.points),
  m.extra.length && 'ملاحظات وأفكار لها علاقة:\n' + list(m.extra)
]);
// النقاط الملصوقة: كل سطر نقطة، بدون علامات القوائم والترقيم
export const readPoints = text => String(text).split('\n').map(x => x.replace(/\*\*/g, '').replace(/^\s*(?:[-•*–]|[\d٠-٩]{1,2}[.)\-])\s+/, '').trim().slice(0, 200)).filter(Boolean).slice(0, 30);

// رابط محادثة جديدة في كلاود ورسالتك مكتوبة فيها. الرسالة تصير جزء من الرابط، فالطويلة ما نحطها فيه وتلصقها بنفسك
export const ASK_MAX = 1500;
export const askFits = text => text.trim().length <= ASK_MAX;
export const askLink = (text, scheme = 'https') => scheme + '://claude.ai/new' + (text.trim() && askFits(text) ? '?q=' + encodeURIComponent(text.trim()) : '');
