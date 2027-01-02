// مزاياي: كل ميزة في الموقع لها زر يخفيها ويرجعها من الإعدادات، وبياناتها ما تنلمس.
// الحالة في prefs/hide: ‏mode (all كل شي، core الأساسي، mine على كيفي)، و mine المخفي على كيفك. والباقي يسأل on('اسم الميزة').
// ميزة جديدة؟ سطر هنا، و on() في مكانها.

// [المجموعة، أقسامها]. القسم: [رقمه، ملصقه، اسمه، كم ميزة فيه غير اللي تحته، اللي تحته [رقم، اسم]، أساسي ما ينخفي كامل]
export const GROUPS = [
  ['يومك', [
    ['today', 'appt', 'اليوم', 0, [['week7', 'شريط أيام الأسبوع'], ['near', 'بطاقة أقرب شي عندك'], ['best', 'أهم 3 اليوم'], ['slips', 'أوراق يومك'], ['season', 'موسم الاختبارات']], 1],
    ['adding', 'adding', 'الإضافة', 0, [['say', 'الإضافة بجملة وحدة'], ['voice', 'الإضافة بالصوت'], ['mail', 'مواعيد من إيميلك'], ['chat', 'إضافات من محادثة كلاود'], ['ask', 'زر "اكتب لكلاود"']], 1],
    ['calendar', 'week', 'المواعيد والتقويم', 0, [['month', 'تقويم الشهر'], ['hours', 'التقويم بالساعات'], ['drag', 'سحب الموعد لوقت ثاني'], ['repeat', 'المواعيد المتكررة'], ['skip', 'إلغاء مرة وحدة من المتكرر'], ['clash', 'تنبيه التعارض'], ['free', 'الأوقات الفاضية'], ['islam', 'المناسبات الإسلامية'], ['match', 'مباريات النصر'], ['off', 'الإجازات الرسمية'], ['meet', 'صفحة تجهيز الاجتماع'], ['nudge', 'رسالة المتابعة'], ['hudhud', 'زر المكان (هدهد)'], ['car', 'مواعيدك في شاشة السيارة']], 1],
    ['replies', 'people', 'الردود', 1, [['await', 'اللي تنتظر ردهم']]]
  ]],
  ['شغلي', [
    ['tasks', 'tasks', 'المهام', 1, [['taskrep', 'المهام المتكررة'], ['swipe', 'سحب المهمة: خلصت أو بكرة']]],
    ['projects', 'projects', 'المشاريع', 1, [['plans', 'قوالب المشاريع'], ['spread', 'توزيع الخطوات على الأيام'], ['pace', 'ماشي على خطتك أو متأخر'], ['files', 'ملفات المشروع'], ['firms', 'بطاقة شركة تحسب النسب'], ['versus', 'مقارنة شركتين'], ['post', 'منشور لينكدإن'], ['pcopy', 'نسخ المشروع لكلاود']]],
    ['ideas', 'ideas', 'الأفكار', 1, [['think', 'أسئلة تساعدك تقرر'], ['turn', 'الفكرة تصير مشروع']]],
    ['notes', 'notes', 'الملاحظات', 1, [['pics', 'صور داخل الملاحظة'], ['mind', 'خريطة ذهنية من الملاحظة']]],
    ['links', 'links', 'الروابط', 1, []]
  ]],
  ['الدراسة والتدريب', [
    ['exams', 'exams', 'الاختبارات', 1, []],
    ['week', 'week', 'الجدول', 1, []],
    ['logs', 'logs', 'سجل التدريب', 1, [['report', 'تقرير للطباعة'], ['formal', 'الصياغة الرسمية'], ['deck', 'تجهيز العرض الختامي'], ['cv', 'نص للسيرة ولينكدإن']]],
    ['certs', 'certs', 'شهاداتي', 1, []]
  ]],
  ['متابعتي', [
    ['habits', 'habits', 'العادات', 1, [['streak', 'كم يوم متواصل'], ['hmap', 'خريطة العادة']]],
    ['night', 'night', 'قبل النوم', 1, [['brain', 'فرّغ راسك'], ['dawn', 'بطاقة صباح الخير']]],
    ['music', 'music', 'الأغاني', 1, [['songlinks', 'روابط YouTube وSpotify وغيرها'], ['mixes', 'البلاي ليست'], ['bigplayer', 'المشغل الكبير']]],
    ['news', 'news', 'الأخبار', 1, [['pm', 'أخبار المساء'], ['archive', 'أرشيف الأخبار'], ['saved', 'أخبار تحفظها'], ['term', 'مصطلح اليوم'], ['gold', 'الذهب ونفط برنت']]],
    ['people', 'people', 'الأشخاص', 1, []],
    ['places', 'places', 'أماكني', 1, []],
    ['outing', 'outing', 'فعاليات مدينتك', 1, []],
    ['review', 'review', 'المراجعة', 1, [['sumup', 'أرقام الشهر'], ['months', 'شهر بشهر'], ['trends', 'رسم ساعاتك وعاداتك'], ['pdf', 'أسبوعك في ملف PDF']]],
    ['fresh', 'fresh', 'جديد يومي', 1, [['tour', 'جولة تعريف']]]
  ]],
  ['المالية والسوق', [
    ['stocks', 'stocks', 'أسهمي', 1, [['results', 'مواعيد إعلان الأرباح'], ['divs', 'تقويم التوزيعات']]],
    ['folio', 'folio', 'المحفظة التجريبية', 1, []],
    ['story', 'story', 'قصة شركة كل أسبوع', 1, []],
    ['loan', 'loan', 'حاسبة التمويل', 1, []],
    ['words', 'words', 'كلمات الشغل', 1, []]
  ]],
  ['التنبيهات والبحث والشكل', [
    ['alerts', 'bell', 'التذكيرات', 0, [['before', 'تذكير قبل الموعد'], ['ontime', 'تذكير وقت الموعد نفسه'], ['todoping', 'تذكير المهام'], ['rides', 'وقت الطريق و"تحرك الحين"'], ['wake', 'تذكير أول ما تقوم'], ['newsping', 'تنبيه إذا جهزت الأخبار']], 1],
    ['find', 'find', 'البحث', 1, [['cmds', 'الأوامر من البحث']], 1],
    ['look', 'prefs', 'الشكل', 5, [['cats', 'التصنيفات بألوانك']], 1]
  ]]
];
const LOCKED = 9; // الدخول برمز، والأجهزة، والنسخة الاحتياطية، والسلة، والتراجع، والتطبيق، وبدون نت، والتحديث، وهذي الصفحة
const SECS = GROUPS.flatMap(g => g[1]), SEC = Object.fromEntries(SECS.map(s => [s[0], s])), UP = Object.fromEntries(SECS.flatMap(s => s[4].map(x => [x[0], s[0]])));
// "الأساسي": مواعيدك ومهامك وردودك وملاحظاتك ودراستك، والباقي ينخفي لين ترجعه
const CORE = new Set(['today', 'week7', 'near', 'slips', 'adding', 'say', 'mail', 'chat', 'calendar', 'month', 'drag', 'repeat', 'skip', 'clash', 'free', 'off', 'hudhud', 'car', 'replies', 'await', 'tasks', 'taskrep', 'swipe', 'notes', 'pics', 'exams', 'week', 'alerts', 'before', 'ontime', 'todoping', 'rides', 'wake', 'find', 'cmds', 'look', 'fresh']);
const ALL = SECS.flatMap(s => [...(s[5] ? [] : [s[0]]), ...s[4].map(x => x[0])]), REST = ALL.filter(x => !CORE.has(x));
export const TOTAL = LOCKED + SECS.reduce((n, s) => n + s[3] + s[4].length, 0);
export const nameOf = id => SEC[id]?.[2] || SECS.flatMap(s => s[4]).find(x => x[0] === id)?.[1] || id;

// demo: نسخة التجربة ما فيها مباريات إلا إذا طلبتها
export function state(prefs, demo) {
  const x = prefs.find(p => p.id === 'hide'), site = prefs.find(p => p.id === 'site');
  // قبل هذي الصفحة كانت المناسبات والمباريات تنخفي من إعدادات التقويم، فنبدأ باللي كان مختار
  const first = ['islam', 'match'].filter(k => (site?.[k] ?? !(demo && k === 'match')) === false);
  return { mode: x?.mode || (first.length ? 'mine' : 'all'), mine: Array.isArray(x?.mine) ? x.mine : first };
}
const hidden = s => new Set(s.mode === 'all' ? [] : s.mode === 'core' ? REST : s.mine);
let key = null, off = new Set(), demoed = false;
export const setDemo = v => { demoed = v; };
// الميزة شغالة؟ وإذا قسمها مخفي فهي مخفية معه
export function shown(prefs, id) {
  if (key !== prefs) { key = prefs; off = hidden(state(prefs, demoed)); }
  return !off.has(id) && !off.has(UP[id]);
}
// بعد ضغطة على زر: اللي ينحفظ في prefs/hide
export function flip(prefs, id) {
  const now = hidden(state(prefs, demoed));
  if (!now.delete(id)) now.add(id);
  return { mode: 'mine', mine: [...now] };
}

const many = n => n === 1 ? 'ميزة وحدة' : n === 2 ? 'ميزتين' : n + (n <= 10 ? ' مزايا' : ' ميزة');
const live = (s, is) => is(s[0]) || s[5] ? s[3] + s[4].filter(x => is(x[0])).length : 0;
export const count = is => LOCKED + SECS.reduce((n, s) => n + live(s, is), 0);

export default function page(k, prefs, opened) {
  const { esc, icon, stick, is } = k, s = state(prefs, demoed), n = count(is);
  const sw = (id, name, on) => `<button type="button" class="sw" role="switch" aria-checked="${on}" aria-label="${esc(name)}" data-flip49="${id}"><i></i></button>`;
  const row = x => {
    const [id, art, name, base, subs, core] = x, on = core || is(id), up = live(x, is), all = base + subs.length, open = on && opened.has(id);
    const say = !on ? 'مخفي' : up === all ? many(all) : `${up} من ${all} شغالة`, text = `${stick(art)}<span><strong>${name}</strong><small>${say}</small></span>`;
    return `<li${on ? '' : ' class="off"'}><div>${subs.length && on ? `<button type="button" class="name" data-open49="${id}" aria-expanded="${open}">${text}${icon('down')}</button>` : `<div class="name">${text}</div>`}${core ? '' : sw(id, name, on)}</div>${open ? `<ul>${subs.map(([i, t]) => `<li${is(i) ? '' : ' class="off"'}><strong>${t}</strong>${sw(i, t, is(i))}</li>`).join('')}</ul>` : ''}</li>`;
  };
  return `<a class="lnk up" href="#prefs">الإعدادات</a><section class="card have"><div><h2>الشغال عندك</h2><p><b>${n}</b> من ${TOTAL}</p></div><div class="meter" role="img" aria-label="${n} من ${TOTAL} شغالة"><i style="width:${n / TOTAL * 100}%"></i></div><small>اللي تخفيه ترجعه من هنا متى ما تبي، مثل ما كان. وبياناته تبقى محفوظة.</small></section>
<div class="modes" role="group" aria-label="وش يطلع لك">${[['all', 'كل شي'], ['core', 'الأساسي'], ['mine', 'على كيفي']].map(([m, t]) => `<button type="button" data-mode49="${m}" aria-pressed="${s.mode === m}">${t}</button>`).join('')}</div>
${GROUPS.map(([t, l]) => `<h3 class="group flat">${t}</h3><ul class="feats">${l.map(row).join('')}</ul>`).join('')}<p class="calm">الدخول والحماية والنسخة الاحتياطية والسلة وهذي الصفحة ما تنخفي.</p>`;
}
