// الإضافة بالصوت: المتصفح هو اللي يحول كلامك كتابة، والموقع يعبي منها الخانات وما يحفظ الصوت.
// التطبيق المثبت على الآيفون أبل ما تسمح له بالمايك (WebKit 225298)، فهناك نأشر على مايك الكيبورد.
const SR = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
const WHY = { 'not-allowed': 'المايك مقفل على الموقع. افتحه له من إعدادات المتصفح.', 'audio-capture': 'ما لقينا مايك في هذا الجهاز.', network: 'الكلام يحتاج نت. جرّب لما يرجع الاتصال.', 'no-speech': 'ما سمعنا شي. اضغط المايك وجرّب مرة ثانية.' };
// المتصفح يكتب الجملة وبعدها نقطة، وأحيانًا فيها رموز اتجاه ما تنشاف
export const tidySaid = s => String(s || '').replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').replace(/[.،,؟?!\s]+$/, '').trim();

// keys: المايك عن طريق الكيبورد. text(الكلام، خلص؟)، و state(يسمع؟، رسالة)
export default function voice({ keys, text, state }) {
  let rec = null, heard = '', lang = 'ar-SA', dumb = !SR || keys;
  const HINT = 'اضغط المايك اللي في الكيبورد تحت، وتكلم.';
  const stop = () => { const r = rec; rec = null; if (r) { r.onresult = r.onerror = r.onend = null; try { r.abort(); } catch { /* وقف لحاله */ } state(false); } };
  function start() {
    if (rec) return rec.stop();
    if (dumb) return state(false, HINT, true);
    const r = rec = new SR();
    let why = '';
    heard = '';
    Object.assign(r, { lang, interimResults: true, continuous: false, maxAlternatives: 1 });
    r.onresult = e => { heard = tidySaid([...e.results].map(x => x[0].transcript).join(' ')); if (heard) text(heard, false); };
    r.onerror = e => { why = e.error; };
    r.onend = () => {
      if (rec !== r) return;
      rec = null;
      if (heard) { state(false); return text(heard, true); }
      if (why === 'language-not-supported' && lang !== 'ar') { lang = 'ar'; return start(); }
      if (why === 'service-not-allowed' || why === 'language-not-supported') { dumb = true; return state(false, HINT, true); }
      state(false, why === 'aborted' ? '' : WHY[why] || WHY['no-speech']);
    };
    try { r.start(); state(true, 'يسمعك الحين. قل: وش الموعد، ومتى، ووين'); } catch { rec = null; state(false, WHY['no-speech']); }
  }
  return { start, stop, on: () => !!rec };
}
