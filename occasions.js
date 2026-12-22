// مواعيد ثابتة يحسبها الموقع أو يقرأها، وما تنحفظ مع بيانات الحساب: المناسبات الإسلامية ومباريات النصر.
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

/* المناسبات: من تقويم أم القرى الموجود في المتصفح */
// [الشهر الهجري، اليوم، العنوان، تفاصيل، كم يوم تستمر]. moon: الأشهر اللي يتأكد دخولها بإعلان الرؤية
const DAYS = [
  [1, 1, 'رأس السنة الهجرية', ''],
  [1, 9, 'تاسوعاء', 'يُستحب صيامه مع عاشوراء.'],
  [1, 10, 'عاشوراء', 'يُستحب صيامه، ومعه يوم قبله أو بعده.'],
  [9, 1, 'أول يوم في رمضان', ''],
  [9, 21, 'العشر الأواخر من رمضان', 'تبدأ من مغرب اليوم اللي قبله.'],
  [10, 1, 'عيد الفطر', 'زكاة الفطر تُخرج قبل صلاة العيد. وصيام الست من شوال يبدأ من ثاني يوم.'],
  [12, 1, 'أول عشر ذي الحجة', 'اللي بيضحي يمسك عن شعره وأظافره من دخول الشهر.'],
  [12, 8, 'يوم التروية', ''],
  [12, 9, 'يوم عرفة', 'يُستحب صيامه لغير الحاج.'],
  [12, 10, 'عيد الأضحى', ''],
  [12, 11, 'أيام التشريق', 'أيام أكل وشرب، وما تُصام.', 3]
];
const MOON = [1, 9, 10, 12];
const MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];

// fix: { "1448/9": 1 } إذا اختلف إعلان الرؤية عن التقويم، بعدد الأيام
export function islamic(from, count, fix = {}) {
  const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
  if (f.resolvedOptions().calendar !== 'islamic-umalqura') return []; // متصفح ما يعرف التقويم: لا نعرض تواريخ غلط
  const [y, m, d] = from.split('-').map(Number), out = [];
  for (let i = 0; i < count; i++) {
    const p = Object.fromEntries(f.formatToParts(new Date(y, m - 1, d + i, 12)).map(x => [x.type, x.value])), hy = parseInt(p.year), hm = +p.month;
    for (const [mm, dd, title, note, long] of DAYS) if (mm === hm && dd === +p.day) {
      const shift = +fix[hy + '/' + hm] || 0, at = n => iso(new Date(y, m - 1, d + i + shift + n, 12));
      out.push({ id: `islam-${hy}-${mm}-${dd}`, kind: 'islam', fixed: true, title, note, hijri: `${dd} ${MONTHS[mm - 1]} ${hy}`, moon: MOON.includes(hm) && !(hy + '/' + hm in fix), date: at(0), ...(long && { until: at(long - 1) }) });
    }
  }
  return out;
}

/* المباريات: من nassr.json، والوقت بتوقيت السعودية */
const TEAM = 'النصر';
export const matches = list => (Array.isArray(list) ? list : []).filter(x => /^\d{4}-\d\d-\d\d$/.test(x?.date) && x.vs).map(x => {
  // الموقع يعرض الأوقات بتوقيت الجهاز، فنحولها لو كنت برا السعودية
  const t = /^\d\d:\d\d$/.test(x.time || '') ? new Date(`${x.date}T${x.time}:00+03:00`) : null;
  return { id: `nassr-${x.id}`, kind: 'match', fixed: true, title: x.home ? `${TEAM} و${x.vs}` : `${x.vs} و${TEAM}`, cup: x.cup, home: !!x.home, place: x.place || '', note: '', date: t ? iso(t) : x.date, time: t ? pad(t.getHours()) + ':' + pad(t.getMinutes()) : '' };
});

/* الأخبار: روابط محفوظة في مجموعة اسمها يبدأ بـ "أخبار" */
export const isNews = l => /^أخبار/.test(String(l.group || '').trim());
export const newsPrompt = topic => `ابحث لي عن آخر الأخبار عن: ${topic}\nمن مصادر موثوقة، وأعطني أهم 5 أخبار. لكل خبر: عنوان قصير، وملخص في سطر، والتاريخ، ورابط المصدر. وميّز الخبر المؤكد عن الإشاعة.`;
