// الإضافات من الإيميل ومن محادثة كلاود توصل كصندوق وارد، والموقع يدمجها هنا.
// اللي من الإيميل يندمج تلقائي، واللي من المحادثة ينتظر موافقتك (needsOk).
// قاعدة وحدة للدمج: الرسالة الأحدث تحدّث البند، والرسالة نفسها ما تمسح تعديلك ولا ترجّع شي حذفته.

import { mapUrl, spotIn } from './maps.js?v=57';
import { REP, inWeeks, times } from './days.js?v=57';

// أي رسالة قبل 22 ديسمبر 2026 بتوقيت الرياض ما تدخل الموقع.
const SINCE = '2026-12-21T21:00:00Z';

const DATE = /^\d{4}-\d\d-\d\d$/, TIME = /^\d\d:\d\d$/, MAIL = /^https:\/\/mail\.google\.com\//, WEB = /^https:\/\/[^\s"'<>]+$/;
const text = max => v => typeof v === 'string' ? v.trim().slice(0, max) : undefined;
const match = re => v => typeof v === 'string' && re.test(v) ? v : undefined;
const oneOf = list => v => list.includes(v) ? v : undefined;
const flag = v => typeof v === 'boolean' ? v : undefined;
const count = v => Number.isInteger(v) && v >= 1 && v <= 7 ? v : undefined;
const weekdays = v => Array.isArray(v) ? [...new Set(v.filter(n => Number.isInteger(n) && n >= 0 && n <= 6))].sort() : undefined;
const dates = v => Array.isArray(v) ? [...new Set(v.filter(s => match(DATE)(s)))].sort().slice(0, 100) : undefined;
const steps = v => Array.isArray(v) ? v.slice(0, 60).map(x => ({ t: text(200)(x?.t ?? x), done: x?.done === true, ...(match(DATE)(x?.due) && { due: x.due }) })).filter(x => x.t) : undefined;

const FIELDS = {
  events: { title: text(200), date: match(DATE), until: match(DATE), src: oneOf(['mail', 'chat']), project: text(80), points: steps, time: match(TIME), end: match(TIME), place: text(300), map: v => mapUrl(v)?.href, with: text(120), note: text(1000), kind: oneOf(['appt', 'exam', 'other']), repeat: oneOf(Object.keys(REP)), days: weekdays, stop: match(DATE), skip: dates, received: text(40) },
  replies: { title: text(200), from: text(120), email: text(200), subject: text(200), due: match(DATE), note: text(1000), url: match(MAIL), done: flag, wait: flag, src: oneOf(['mail', 'chat']), received: text(40) },
  people: { name: text(120), role: text(200), email: text(200), phone: text(40), social: text(200), received: text(40) },
  projects: { title: text(200), about: text(1000), due: match(DATE), people: text(300), folder: match(WEB), steps, src: oneOf(['chat']), received: text(40) },
  files: { name: text(200), url: match(WEB), project: text(80), state: oneOf(['draft', 'done']), note: text(1000), src: oneOf(['chat']), received: text(40) },
  ideas: { body: text(2000), src: oneOf(['chat']), received: text(40) },
  notes: { title: text(200), body: text(4000), project: text(80), src: oneOf(['chat']), received: text(40) },
  links: { title: text(200), url: match(WEB), group: text(80), project: text(80), src: oneOf(['chat']), received: text(40) },
  habits: { title: text(200), goal: count, src: oneOf(['chat']), received: text(40) },
  tasks: { title: text(200), date: match(DATE), time: match(TIME), project: text(80), note: text(1000), src: oneOf(['chat']), received: text(40) }
};
const NEEDED = { events: ['title', 'date', 'received'], replies: ['title', 'received'], people: ['name', 'received'], projects: ['title', 'received'], files: ['name', 'url', 'received'], ideas: ['body', 'received'], notes: ['body', 'received'], links: ['title', 'url', 'received'], habits: ['title', 'received'], tasks: ['title', 'received'] };

// يرجع البند بعد الدمج، أو null إذا ما فيه شي يتغير.
export function merge(type, raw, old) {
  const spec = Object.hasOwn(FIELDS, type) && FIELDS[type];
  if (!spec || !raw || typeof raw !== 'object') return null;
  const v = {};
  for (const k in spec) { const x = spec[k](raw[k]); if (x !== undefined) v[k] = x; }

  if (!(Date.parse(v.received) >= Date.parse(SINCE))) return null;
  if (v.map) v.spot = spotIn(v.map);

  if (type === 'events' && (v.repeat || v.days || v.stop || v.skip) && !again(v, old)) return null;

  if (type === 'people') {
    if (old) {
      if (old.gone) return null;
      const fill = Object.fromEntries(Object.entries(v).filter(([k, x]) => x && !old[k] && k !== 'received'));
      return Object.keys(fill).length ? { ...old, ...fill } : null;
    }
  } else if (old) {
    if (Date.parse(v.received) <= Date.parse(old.received)) return null;
    if (type === 'events' && v.points) v.points = mergeSteps(old.points, v.points, v.received.slice(0, 10));
    if (type === 'projects' && v.steps) v.steps = mergeSteps(old.steps, v.steps, v.received.slice(0, 10));
    if (type === 'files') {
      v.updated = v.received;
      // الرابط الجديد يصير هو الأساسي، والقديم يبقى في النسخ السابقة
      if (v.url && old.url && v.url !== old.url) v.versions = [{ url: old.url, at: old.updated || old.received || '' }, ...(old.versions || [])].slice(0, 20);
    }
    if (type === 'notes') v.updated = v.received;
    return { ...old, ...v, gone: false, ...(type === 'replies' && { done: !!v.done, wait: !!v.wait }) };
  }
  if (NEEDED[type].some(k => !v[k]) || v.done) return null;
  if (type === 'events') { v.kind ??= 'appt'; v.repeat ??= 'none'; }
  if (type === 'projects') { v.state = 'active'; v.steps ??= []; v.created = v.received; }
  if (type === 'tasks') { v.done = false; v.repeat = 'none'; v.created = v.received; }
  if (type === 'files') v.state ??= 'draft';
  if (type === 'habits') { v.goal ??= 7; v.color = 'orange'; }
  if (type === 'files' || type === 'notes') v.updated = v.received;
  return { ...v, mail: true };
}

// الموعد المتكرر: أول يوم لازم يكون من أيامه، والمرات اللي لغيتها بنفسك تبقى ملغية. يرجع false إذا ما بقى ولا مرة
function again(v, old) {
  const x = { ...old, ...v };
  if (!x.repeat || x.repeat === 'none' || x.until) { for (const k of ['days', 'stop', 'skip']) delete v[k]; if (v.repeat || x.until) v.repeat = 'none'; return true; }
  if (!inWeeks(x.repeat)) v.days = x.days = [];
  if (old?.skip?.length) v.skip = x.skip = [...new Set([...old.skip, ...(v.skip || [])])].sort();
  if (!x.date) return true; // الناقص ينرفض تحت
  const first = times({ ...x, skip: [] }, x.date, 1)[0];
  if (!first || !times(x, first, 1).length) return false;
  if (first !== x.date) v.date = first;
  return true;
}

// خطواتك وعلامات الصح تبقى مثل ما هي، والجديد ينضاف تحتها
function mergeSteps(old = [], fresh, day) {
  const out = old.map(x => ({ ...x }));
  for (const x of fresh) {
    const same = out.find(o => o.t.trim() === x.t);
    if (!same) out.push(x.done ? { ...x, doneAt: day } : x); else if (x.done && !same.done) Object.assign(same, { done: true, doneAt: day });
  }
  return out;
}

// ملف وافقت عليه قبل يتحدث لحاله، وأي شي ثاني من المحادثة ينتظر موافقتك.
export const needsOk = (type, raw, old) => raw?.src === 'chat' && !(type === 'files' && old && !old.gone);

export function parse(doc) {
  try { return { type: doc.type, id: String(doc.id), data: JSON.parse(doc.json) }; } catch { return null; }
}
