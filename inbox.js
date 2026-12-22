// الإضافات التلقائية من الإيميل توصل كصندوق وارد، والموقع يدمجها هنا.
// قاعدة وحدة للدمج: الرسالة الأحدث تحدّث البند، والرسالة نفسها ما تمسح تعديلك ولا ترجّع شي حذفته.

// أي رسالة قبل 22 ديسمبر 2026 بتوقيت الرياض ما تدخل الموقع.
const SINCE = '2026-12-21T21:00:00Z';

const DATE = /^\d{4}-\d\d-\d\d$/, TIME = /^\d\d:\d\d$/, MAIL = /^https:\/\/mail\.google\.com\//;
const text = max => v => typeof v === 'string' ? v.trim().slice(0, max) : undefined;
const match = re => v => typeof v === 'string' && re.test(v) ? v : undefined;
const oneOf = list => v => list.includes(v) ? v : undefined;
const flag = v => typeof v === 'boolean' ? v : undefined;

const FIELDS = {
  events: { title: text(200), date: match(DATE), until: match(DATE), src: oneOf(['mail', 'chat']), time: match(TIME), end: match(TIME), place: text(300), with: text(120), note: text(1000), kind: oneOf(['appt', 'exam', 'other']), received: text(40) },
  replies: { title: text(200), from: text(120), email: text(200), subject: text(200), due: match(DATE), note: text(1000), url: match(MAIL), done: flag, wait: flag, src: oneOf(['mail', 'chat']), received: text(40) },
  people: { name: text(120), role: text(200), email: text(200), phone: text(40), social: text(200), received: text(40) }
};
const NEEDED = { events: ['title', 'date', 'received'], replies: ['title', 'received'], people: ['name', 'received'] };

// يرجع البند بعد الدمج، أو null إذا ما فيه شي يتغير.
export function merge(type, raw, old) {
  const spec = Object.hasOwn(FIELDS, type) && FIELDS[type];
  if (!spec || !raw || typeof raw !== 'object') return null;
  const v = {};
  for (const k in spec) { const x = spec[k](raw[k]); if (x !== undefined) v[k] = x; }

  if (!(Date.parse(v.received) >= Date.parse(SINCE))) return null;

  if (type === 'people') {
    if (old) {
      if (old.gone) return null;
      const fill = Object.fromEntries(Object.entries(v).filter(([k, x]) => x && !old[k] && k !== 'received'));
      return Object.keys(fill).length ? { ...old, ...fill } : null;
    }
  } else if (old) {
    if (Date.parse(v.received) <= Date.parse(old.received)) return null;
    return { ...old, ...v, gone: false, ...(type === 'replies' && { done: !!v.done, wait: !!v.wait }) };
  }
  if (NEEDED[type].some(k => !v[k]) || v.done) return null;
  if (type === 'events') { v.kind ??= 'appt'; v.repeat = 'none'; }
  return { ...v, mail: true };
}

export function parse(doc) {
  try { return { type: doc.type, id: String(doc.id), data: JSON.parse(doc.json) }; } catch { return null; }
}
