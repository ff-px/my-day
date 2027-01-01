// حساب نسب الشركة من أرقام القوائم. النسبة اللي ينقصها رقم أو ما لها معنى تطلع "-".

// يقبل 1,250 و١٢٥٠ و(300) للخسارة. يرجع null إذا مو رقم.
export function num(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  let s = String(v ?? '').trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[,٬\s]/g, '').replace(/−/g, '-');
  const loss = /^\((.+)\)$/.exec(s);
  if (loss) s = '-' + loss[1];
  return /^-?\d+(\.\d+)?$/.test(s) ? +s : null;
}

const div = (a, b) => a === null || b === null || b <= 0 ? null : a / b;
const times = x => x.toFixed(2), pct = x => (x * 100).toFixed(1) + '%';

// say يرجع [المعنى، تحسن؟]. null يعني تغير مو زين ولا شين بحد ذاته.
const LIST = [
  { name: 'نسبة التداول', of: ['ca', 'cl'], show: times, how: 'الأصول المتداولة ÷ الالتزامات المتداولة',
    say: (up, b) => b < 1 ? [up ? 'تحسنت، بس التزاماتها القصيرة أكبر من أصولها المتداولة' : 'التزاماتها القصيرة أكبر من أصولها المتداولة', up ? null : false] : up ? ['قدرتها على السداد تحسنت', true] : ['قدرتها على السداد قلت', false] },
  { name: 'هامش صافي الربح', of: ['net', 'rev'], show: pct, how: 'صافي الربح ÷ الإيرادات',
    say: (up, b) => b < 0 ? [up ? 'خسارة، بس أقل من السنة السابقة' : 'خسارة في آخر سنة', up ? null : false] : up ? ['تربح أكثر من كل ريال مبيعات', true] : ['تربح أقل من كل ريال مبيعات', false] },
  { name: 'العائد على الملكية', of: ['net', 'eq'], show: pct, how: 'صافي الربح ÷ حقوق الملكية آخر السنة',
    say: (up, b) => b < 0 ? ['الملاك خسروا في آخر سنة', false] : up ? ['عائد أعلى للملاك', true] : ['عائد أقل للملاك', false] },
  { name: 'الدين إلى الملكية', of: ['debt', 'eq'], show: times, how: 'إجمالي الدين ÷ حقوق الملكية',
    say: up => up ? ['اعتمادها على الدين زاد', null] : ['اعتمادها على الدين أقل', true] }
];

export function ratios(c) {
  return LIST.map(r => {
    const [a, b] = ['0', '1'].map(y => div(num(c[r.of[0] + y]), num(c[r.of[1] + y])));
    if (a === null && b === null && !(num(c.eq1) < 0 && r.of[1] === 'eq')) return null;
    const A = a === null ? '-' : r.show(a), B = b === null ? '-' : r.show(b);
    const [say, good] = r.of[1] === 'eq' && num(c.eq1) !== null && num(c.eq1) <= 0 ? ['حقوق الملكية مو موجبة، فالنسبة ما لها معنى', null]
      : a === null || b === null ? ['ينقصها رقم للمقارنة', null] : A === B ? ['ما تغيرت', null] : r.say(b > a, b);
    return { name: r.name, how: r.how, a: A, b: B, say, good };
  }).filter(Boolean);
}

// نسب آخر سنة بس، لمقارنة شركتين. low: الأقل أفضل
const KEY = ['ca', 'net', 'roe', 'debt'];
export const latest = c => LIST.map((r, i) => {
  const [a, b] = r.of.map(f => num(c[f + '1'])), v = div(a, b), show = v === null ? '-' : r.show(v), n = x => x === null ? '؟' : x < 0 ? `(${Math.abs(x).toLocaleString('en-US')})` : x.toLocaleString('en-US');
  return { key: KEY[i], name: r.name, how: r.how, v, show, low: i === 3, calc: v === null ? 'ينقصها رقم، أو المقسوم عليه مو موجب' : `${n(a)} ÷ ${n(b)} = ${show}` };
});
