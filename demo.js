// نسخة التجربة (?demo): نفس دوال store.js، بس كل شي في ذاكرة الصفحة وببيانات وهمية.
// ما تتصل بـ Firebase ولا بأي حساب، وأي تعديل يختفي مع تحديث الصفحة.
const ago = n => new Date(Date.now() + n * 864e5);
const day = n => { const d = ago(n), p = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const at = n => ago(n).toISOString();
// آخر أيام السوق، من غير الجمعة والسبت. open(0) أقربها
const OPEN = [];
for (let n = -1; OPEN.length < 10; n--) if (ago(n).getDay() < 5) OPEN.push(day(n));
const open = i => OPEN[i];
const FILE = 'https://drive.google.com/demo/';
const NEXT = day(ago(0).getHours() < 5 ? 0 : 1); // الصباح الجاي

const step = (t, n, due) => ({ t, done: n !== undefined && n !== null, ...(n != null && { doneAt: day(n) }), ...(due !== undefined && { due: day(due) }) });
const cell = {
  events: {
    a1: { title: 'اجتماع مع المشرف', date: day(0), time: '10:00', end: '11:00', place: 'المكتب', with: 'د. خالد', kind: 'appt', repeat: 'none', project: 'p1' },
    a2: { title: 'النادي', date: day(0), time: '18:30', end: '19:30', place: 'النادي الرياضي', map: 'https://l.hudhud.sa/l/th3hw4gzjkfn', spot: [24.7136, 46.6753], kind: 'other', repeat: 'weekly', days: [ago(0).getDay(), ago(4).getDay()].sort() },
    a3: { title: 'عرض المشروع', date: day(2), time: '17:00', place: 'القاعة 4', map: 'https://www.google.com/maps/place/X/@24.71,46.67,17z/data=!3d24.7136!4d46.6753', spot: [24.7136, 46.6753], with: 'د. خالد، نورة', note: 'عرض أولي قدام المشرف، مدته 15 دقيقة.', points: [{ t: 'نبدأ بأهم نتيجة في الاستبيان', done: false }, { t: 'مين يعرض أي جزء', done: true }], kind: 'appt', repeat: 'none', project: 'p1' },
    a4: { title: 'عشاء العائلة', date: day(3), time: '20:00', kind: 'other', repeat: 'none' },
    a5: { title: 'موعد الجوازات', date: day(5), time: '09:30', kind: 'appt', repeat: 'none' },
    x1: { title: 'المحاسبة', date: day(4), time: '08:00', end: '10:00', place: 'قاعة 12', kind: 'exam', repeat: 'none' },
    x2: { title: 'الإحصاء', date: day(6), time: '13:00', end: '15:00', place: 'قاعة 3', kind: 'exam', repeat: 'none' },
    x3: { title: 'التسويق', date: day(9), time: '08:00', end: '10:00', place: 'قاعة 7', kind: 'exam', repeat: 'none' }
  },
  classes: {
    c1: { title: 'المحاسبة', day: 0, start: '08:00', end: '09:15', place: 'قاعة 12' },
    c2: { title: 'التسويق', day: 1, start: '10:00', end: '11:15', place: 'قاعة 7' },
    c3: { title: 'المحاسبة', day: 2, start: '08:00', end: '09:15', place: 'قاعة 12' },
    c4: { title: 'الإحصاء', day: 3, start: '13:00', end: '14:15', place: 'قاعة 3' }
  },
  projects: {
    p1: { title: 'مشروع التخرج', about: 'دراسة عن تجربة العميل في المتاجر الإلكترونية', due: day(20), state: 'active', people: 'نورة، خالد', created: at(-10), steps: [step('أجمع الدراسات السابقة', -6, -6), step('أكتب خطة البحث', -1, -1), step('أوزع الاستبيان', null, -1), step('أحلل النتائج', null, 10), step('أجهز العرض', null, 17)] },
    p2: { title: 'خطة التسويق', about: 'خطة إطلاق منتج جديد', due: day(8), state: 'active', steps: [step('أختار المنتج', -2), step('أكتب الخطة')] },
    p3: { title: 'تقرير مادة الإحصاء', about: 'تحليل بيانات مبيعات متجر صغير', state: 'done', people: 'نورة', steps: [step('أجمع البيانات', -9), step('أحلل المبيعات', -5), step('أكتب التقرير', -3)] }
  },
  files: {
    f1: { name: 'خطة البحث.docx', url: FILE + '1', project: 'p1', state: 'done', updated: at(-1) },
    f2: { name: 'نتائج الاستبيان.xlsx', url: FILE + '2', project: 'p1', state: 'draft', note: 'باقي الرسوم البيانية', updated: at(0) }
  },
  ideas: {
    i1: { body: 'تطبيق يذكرني بمواعيد الأدوية', created: at(0) },
    i2: { body: 'بودكاست قصير عن الكتب', created: at(-1) }
  },
  habits: {
    h1: { title: 'رياضة', goal: 4, color: 'green', done: [-20, -18, -16, -15, -13, -11, -9, -8, -6, -4, -2, -1].map(day) },
    h2: { title: 'قراءة 20 دقيقة', goal: 5, color: 'blue', done: [-21, -19, -17, -14, -12, -10, -9, -7, -5, -3, -2, -1].map(day) }
  },
  replies: {
    r1: { title: 'أرسل له الخطة بعد التعديل', from: 'د. خالد', subject: 'خطة البحث', note: 'طلب نسخة فيها منهجية الاستبيان قبل اجتماعكم.', due: day(0), done: false, wait: false, received: at(-1) },
    r2: { title: 'موافقة على القاعة', from: 'شؤون الطلاب', note: 'أرسلت لهم طلب حجز القاعة 4 ليوم العرض.', due: day(0), done: false, wait: true, received: at(-3) }
  },
  people: {
    k1: { name: 'د. خالد', role: 'مشرف مشروع التخرج', email: 'khalid@example.com' },
    k2: { name: 'نورة', role: 'زميلة في المشروع', phone: '0500000000' }
  },
  notes: {
    n1: { title: 'ملاحظات المشرف', body: 'نقصر الاستبيان إلى 10 أسئلة، ونضيف سؤال عن سهولة الدفع.', project: 'p1', updated: at(-1), pinned: true, pics: [{ id: 'x1', w: 960, h: 640 }] },
    n3: { title: 'تقييم الشركات', body: 'طرق التقييم ثلاث: التدفقات النقدية، والمضاعفات، والأصول.\nالتدفقات تحتاج التدفق الحر، ومعدل الخصم WACC، والقيمة النهائية.\nالمضاعفات مثل مكرر الربح و EV/EBITDA، وتقارن بشركات مشابهة.\nالحساسية: أسوأ حالة، وأفضل حالة.\nالتوصية تطلع من السعر العادل وهامش الأمان.', updated: at(-2) },
    n2: { title: 'كتب أبي أقراها', body: 'العادات الذرية\nفن اللامبالاة', updated: at(-3) }
  },
  companies: {
    f1: { name: 'مثال للأغذية', project: 'p1', y0: 2025, y1: 2026, rev0: 1100, rev1: 1216, net0: 121, net1: 152, ca0: 380, ca1: 450, cl0: 230, cl1: 250, eq0: 900, eq1: 1000, debt0: 480, debt1: 450 },
    f2: { name: 'مثال للألبان', project: 'p1', y0: 2025, y1: 2026, rev0: 900, rev1: 947, net0: 80, net1: 89, ca0: 250, ca1: 264, cl0: 200, cl1: 220, eq0: 460, eq1: 500, debt0: 470, debt1: 550 }
  },
  words: {
    't-balance': { term: 'balance', gap: 33, due: day(20), at: day(-13), created: at(-60) },
    't-cashflow': { term: 'cashflow', gap: 7, due: day(0), at: day(-7), created: at(-20) },
    't-variance': { term: 'variance', gap: 3, due: day(-1), at: day(-4), created: at(-10) },
    w1: { en: 'Purchase order', ar: 'أمر شراء', note: 'ورقة رسمية تطلب فيها بضاعة من المورد قبل الفاتورة.', line: 'Please send the *purchase order* today.', created: at(-2) }
  },
  // شركات مو موجودة، عشان ما نكتب أسعار غلط لشركات حقيقية
  stocks: {
    '0101': { code: '0101', name: 'مثال للطاقة', sector: 'الطاقة', why: 'أتابع كيف تتأثر بسعر النفط.', watch: [{ t: 'سعر برنت فوق 80', done: true }, { t: 'نتائج الربع الرابع', done: false }], view: { t: 'توزيعاتها ثابتة، بس ربحها مربوط بالنفط. أغير رأيي إذا نزلت التوزيعات.', at: day(-12), px: 27.1 }, shares: 200, created: at(-30) },
    '0102': { code: '0102', name: 'مثال للألبان', sector: 'إنتاج الأغذية', why: 'شركة أعرف منتجاتها.', watch: [], guess: { v: 90, at: day(-15) }, created: at(-20) }
  },
  trades: {
    x1: { code: '0101', name: 'مثال للطاقة', side: 'buy', q: 1000, p: 27.4, tag: 'read', why: 'توزيعاتها ثابتة وديونها قليلة.', exit: 'إذا نزلت توزيعاتها', at: day(-9), round: 1, created: at(-9) },
    x2: { code: '0103', name: 'مثال للتجزئة', side: 'buy', q: 300, p: 41, tag: 'crowd', why: 'الكل يتكلم عنها.', exit: '', at: day(-8), round: 1, created: at(-8) },
    x3: { code: '0103', name: 'مثال للتجزئة', side: 'sell', q: 300, p: 38.2, tag: 'crowd', right: 'no', learn: 'ما أشتري لأن الناس تشتري.', at: day(-3), round: 1, created: at(-3) }
  },
  loans: { o1: { title: 'عرض السيارة', price: '100000', down: '20000', years: '3', rate: '4', kind: 'flat', created: at(-3) } },
  certs: {
    c1: { title: 'النمذجة المالية', org: 'معهد المثال', date: day(-240), until: '', no: '', url: '' },
    c2: { title: 'أساسيات الأسواق', org: 'أكاديمية المثال', date: day(-706), until: day(24), no: '0000-1234', url: 'https://example.com/', remind: true, pics: [{ id: 'x2', w: 960, h: 680 }] }
  },
  places: {
    s1: { title: 'مقهى المثال', group: 'food', map: 'https://l.hudhud.sa/l/th3hqnxmdvdf', spot: [24.69, 46.68], star: 5, note: 'هادي للمذاكرة، ويسكر 12 الليل.' },
    s2: { title: 'مطعم المثال', group: 'food', map: 'https://l.hudhud.sa/l/th3httcqxy1h', spot: [24.73, 46.65], want: true, note: 'رشحته لي نورة.' },
    s3: { title: 'النادي الرياضي', group: 'sport', map: 'https://l.hudhud.sa/l/th3hw4gzjkfn', spot: [24.7136, 46.6753], note: '' }
  },
  links: {
    l1: { title: 'ويكيبيديا', url: 'https://ar.wikipedia.org/', group: 'مراجع', project: 'p1' }
  },
  tasks: {
    t1: { title: 'أحجز القاعة 4', date: day(0), project: 'p1', repeat: 'none', done: false, created: at(-2) },
    t2: { title: 'أجدد رخصة السواقة', date: day(4), repeat: 'none', done: false, created: at(-3) },
    t3: { title: 'أرتب صور الجوال', date: '', repeat: 'none', done: false, created: at(-5) },
    t5: { title: 'أراجع نقاط العرض', date: NEXT, project: 'p1', repeat: 'none', done: false, created: at(0) },
    t4: { title: 'أدفع فاتورة الجوال', date: day(-1), repeat: 'none', done: true, doneAt: day(-1), created: at(-6) },
    t6: { title: 'أرتب مكتبي', date: day(0), repeat: 'weekly', days: [0, 1, 2, 3, 4, 5, 6], done: false, created: at(-64), history: [-62, -60, -57, -55, -50, -48, -45, -41, -38, -36, -33, -30, -28, -27, -25, -22, -21, -19, -17, -16, -14, -13, -12, -10, -9, -7, -5, -3, -2].map(day) }
  },
  logs: Object.fromEntries([
    ['راجعت طلبات العملاء ورتبتها حسب الأولوية', 'كيف أصنف الطلبات في النظام', 8],
    ['جهزت تقرير المبيعات الأسبوعي', 'الفرق بين المبيعات والتحصيل', 7],
    ['حضرت اجتماع الفريق وكتبت المحضر', '', 8],
    ['حدّثت ملف الموردين وراجعت العقود', 'وش أشيك عليه في العقد', 6],
    ['سويت عرض عن رضا العملاء', 'كيف أختصر الأرقام في شريحة وحدة', 8],
    ['ساعدت في جرد المستودع', '', 7]
  ].map(([did, learned, hours], i) => ['w' + i, { date: day(-1 - i - (i > 1 ? 2 : 0)), hours, dept: 'العمليات', did, learned }])),
  prefs: {
    closes: { date: open(1), tasi: 9741, px: '0101:27.9;0102:47.35;0103:37.9', was: { date: open(2), tasi: 9735, px: '0101:27.6;0102:47.1;0103:38' } },
    px: { h: { '0101': Object.fromEntries([27.1, 27.35, 27.4, 27.2, 27.05, 27.3, 27.6, 27.9].map((v, i) => [open(8 - i), v])) } },
    folio: { start: 100000, since: open(7), round: 1, t0: 9650, days: Object.fromEntries([[99900, 9650], [99600, 9688], [99450, 9671], [99300, 9702], [99100, 9690], [99420, 9735], [99780, 9741]].map(([v, t], i) => [open(7 - i), { v, t }])) },
    roads: { on: true, home: [24.8, 46.62] },
    night: { plans: [{ day: NEXT, wake: '06:45', first: { key: 't5', t: 'أراجع نقاط العرض' }, pack: [{ t: 'ملف العرض', done: true }, { t: 'شاحن اللابتوب', done: false }, { t: 'أطبع الاستبيان', done: false }] }] }
  },
  // بند من محادثة كلاود ينتظر الموافقة
  inbox: {
    b1: { type: 'events', id: 't-demo', json: JSON.stringify({ title: 'عرض المشروع النهائي', date: day(12), time: '17:00', place: 'القاعة 4', project: 'p1', src: 'chat', received: at(0) }) },
    // إقفال آخر يوم، يدخل لحاله
    b2: { type: 'notes', id: 'mkt-' + open(0), json: JSON.stringify({ date: open(0), tasi: 9782, px: '0101:28.12;0102:46.9;0103:37.5', received: at(0) }) }
  }
};

const heard = {};
const tell = c => heard[c]?.forEach(f => f());
let last = 0;
const doc = path => {
  const [c, id] = path.split('/');
  return {
    id,
    async set(v) { (cell[c] ??= {})[id] = structuredClone(v); tell(c); },
    async delete() { delete cell[c]?.[id]; tell(c); }
  };
};
const collection = c => ({
  doc: () => doc(c + '/new' + ++last),
  onSnapshot(ok) {
    const send = () => queueMicrotask(() => heard[c].has(send) && ok({ metadata: { fromCache: false }, docs: Object.entries(cell[c] || {}).map(([id, v]) => ({ id, data: () => structuredClone(v) })) }));
    (heard[c] ??= new Set()).add(send);
    send();
    return () => heard[c].delete(send);
  }
});

const nothing = async () => ({});
export const onUser = f => queueMicrotask(() => f({ uid: 'demo' }));
export const passed = async () => true;
export const saving = () => false;
export const stays = () => false;
export const lastCopy = () => null;
const read = async path => { const [c, id] = path.split('/'); return c === 'pics' && ({ x1: board, x2: paper })[id] ? { img: ({ x1: board, x2: paper })[id]() } : structuredClone(cell[c]?.[id] ?? null); };
// صورة الملاحظة مرسومة هنا: لوحة عليها خطة المشروع
function board() {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 960; c.height = 640;
  g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, 960, 640);
  g.fillStyle = '#c9c2b8'; g.fillRect(0, 604, 960, 36);
  g.font = '600 46px Cairo, sans-serif'; g.textAlign = 'center'; g.direction = 'rtl'; g.lineWidth = 5;
  [['الفكرة', 800, '#7a3352'], ['الاستبيان', 480, '#2f6f83'], ['العرض', 160, '#5f7a48']].forEach(([t, x, ink], i) => { g.strokeStyle = g.fillStyle = ink; g.strokeRect(x - 120, 210, 240, 130); g.fillText(t, x, 290); if (i < 2) { g.beginPath(); g.moveTo(x - 132, 275); g.lineTo(x - 188, 275); g.lineTo(x - 172, 260); g.moveTo(x - 188, 275); g.lineTo(x - 172, 290); g.stroke(); } });
  g.fillStyle = '#3a2430'; g.fillText('وش نسوي أول؟', 480, 120); g.font = '500 36px Cairo, sans-serif'; g.fillText('10 أسئلة بالكثير', 480, 430);
  return c.toDataURL('image/jpeg', .82);
}
// وشهادة وهمية
function paper() {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 960; c.height = 680;
  g.fillStyle = '#fff9f2'; g.fillRect(0, 0, 960, 680); g.strokeStyle = '#33505a'; g.lineWidth = 14; g.strokeRect(34, 34, 892, 612); g.lineWidth = 3; g.strokeRect(56, 56, 848, 568);
  g.textAlign = 'center'; g.direction = 'rtl'; g.fillStyle = '#33505a'; g.font = '700 64px Cairo, sans-serif'; g.fillText('شهادة إتمام', 480, 210);
  g.fillStyle = '#3a2430'; g.font = '600 44px Cairo, sans-serif'; g.fillText('أساسيات الأسواق', 480, 330); g.font = '400 32px Cairo, sans-serif'; g.fillText('أكاديمية المثال', 480, 400);
  g.fillStyle = '#f2b277'; g.beginPath(); g.arc(480, 510, 52, 0, 7); g.fill();
  return c.toDataURL('image/jpeg', .82);
}
export const dbFor = () => ({ doc, collection, read });
export const leave = async () => { location.href = location.pathname; };
export const forget = () => {};
export const remind = null;
export { nothing as enter, nothing as reset, nothing as resetEmail, nothing as setPass, nothing as verify, nothing as wipe, nothing as login, nothing as revoke, nothing as onFail, nothing as keepCopy };

const bar = document.createElement('p'), HELLO = 'نسخة تجربة ببيانات وهمية. جرّب وعدّل براحتك، وكل شي يرجع مثل أول إذا حدّثت الصفحة.';
bar.id = 'demo';
bar.setAttribute('role', 'status');
bar.textContent = HELLO;
document.querySelector('.page').prepend(bar);
// الملفات والرسايل وهمية، فما نفتح روابطها
let back;
document.addEventListener('click', e => {
  if (!e.target.closest('a[href^="https://drive.google.com"], a[href^="https://mail.google.com"], a[href^="mailto:"], a[href^="tel:"]')) return;
  e.preventDefault();
  bar.textContent = 'هذا الرابط وهمي، وفي حسابك يفتح الملف أو الرسالة الحقيقية.';
  scrollTo({ top: 0, behavior: 'smooth' });
  clearTimeout(back);
  back = setTimeout(() => { bar.textContent = HELLO; }, 6000);
}, true);
