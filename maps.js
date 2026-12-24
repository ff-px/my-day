// مكان الموعد: يقرأ المكان من رابط قوقل مابز أو هدهد أو خرائط أبل، ويطلع له رابط يفتح بتطبيق هدهد.
// والروابط المختصرة (maps.app.goo.gl) ما فيها المكان، فيتبعها remind.gs ويرجعه.
const CODE = '0123456789bcdefghjkmnpqrstuvwxyz'; // حروف geohash، ورابط هدهد مبني عليها
const HOSTS = /^(?:maps\.app\.goo\.gl|goo\.gl|(?:(?:www|maps)\.)?google\.(?:com?\.)?[a-z]{2,3}|(?:[a-z]+\.)?hudhud\.sa|maps\.apple(?:\.com)?)$/;
const NUM = '(-?\\d{1,3}(?:\\.\\d+)?)', PAIR = new RegExp(`^\\s*(?:loc:)?\\s*${NUM}\\s*[,،]\\s*\\+?${NUM}\\s*$`);

const spotOf = (a, b) => { const lat = +a, lng = +b; return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat || lng) ? [+lat.toFixed(6), +lng.toFixed(6)] : null; };
const pair = s => { const m = String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(PAIR); return m && spotOf(m[1], m[2]); };

function encode([lat, lng]) {
  const y = [-90, 90], x = [-180, 180];
  let out = '', n = 0;
  for (let i = 0; i < 60; i++) {
    const r = i % 2 ? y : x, mid = (r[0] + r[1]) / 2, up = (i % 2 ? lat : lng) >= mid;
    r[up ? 0 : 1] = mid; n = n * 2 + up;
    if (i % 5 === 4) { out += CODE[n]; n = 0; }
  }
  return out;
}
function decode(code) {
  const y = [-90, 90], x = [-180, 180];
  [...code].flatMap(c => [16, 8, 4, 2, 1].map(b => CODE.indexOf(c) & b)).forEach((up, i) => { const r = i % 2 ? y : x; r[up ? 0 : 1] = (r[0] + r[1]) / 2; });
  return spotOf((y[0] + y[1]) / 2, (x[0] + x[1]) / 2);
}

// رابط خرائط؟ غيرها ما ينحفظ كمكان، حتى لو جا من الإيميل أو المحادثة
export function mapUrl(text) {
  let u; try { u = new URL(String(text).trim().replace(/^http:/i, 'https:')); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.port || !HOSTS.test(u.hostname)) return null;
  if (/google\./.test(u.hostname) && !u.hostname.startsWith('maps.') && !u.pathname.startsWith('/maps')) return null;
  return u.hostname === 'goo.gl' && !u.pathname.startsWith('/maps/') ? null : u;
}
// المكان المكتوب في الرابط نفسه [خط العرض، خط الطول]، أو null إذا الرابط ما فيه مكان
export function spotIn(text) {
  const u = mapUrl(text);
  if (!u) return null;
  if (u.hostname.endsWith('hudhud.sa')) {
    const code = u.pathname.match(/^\/l\/([0-9b-hjkmnp-z]{7,12})\/?$/);
    return code ? decode(code[1]) : spotOf(u.searchParams.get('lat') ?? NaN, u.searchParams.get('lng') ?? NaN);
  }
  let path = u.pathname; try { path = decodeURIComponent(path); } catch { /* رابط فيه علامة ناقصة */ }
  // النقطة نفسها (!3d!4d) أول، ومنتصف الشاشة (@) آخر شي لأنه يبعد عن المكان شوي
  const pin = [...path.matchAll(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/g)].at(-1);
  if (pin) return spotOf(pin[1], pin[2]);
  for (const k of ['destination', 'daddr', 'q', 'query', 'coordinate', 'll', 'center']) { const s = pair(u.searchParams.get(k)); if (s) return s; }
  for (const part of path.split('/').reverse()) { const s = pair(part.replace(/\+/g, ' ')); if (s) return s; }
  const eye = path.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  return eye && !/^\/maps\/dir\//.test(path) ? spotOf(eye[1], eye[2]) : null;
}
// رابطين لمكان واحد تجي من كلاود كذا: "رابط هدهد#رابط قوقل". الزر يفتح الأول، والنقطة تنعرف من الثاني، لأن رابط المكان في هدهد (/p/) ما فيه نقطة.
// يرجع { open, aim }، أو null إذا هو رابط واحد. settle في app.js يعرف النقطة ويرجعه رابط واحد
export function twin(text) {
  const s = String(text || ''), i = s.indexOf('#'), open = s.slice(0, i), aim = s.slice(i + 1);
  return i > 0 && mapUrl(open)?.hostname === 'l.hudhud.sa' && mapUrl(aim) ? { open, aim } : null;
}
// اللي تلصقه: رابط لحاله، أو كلام المشاركة ومعه الرابط، أو أرقام المكان. يرجع { map, spot, name } أو null إذا ما فيه مكان
export function readMap(text) {
  const raw = String(text || '').trim(), dots = pair(raw);
  if (dots) return { map: hudhud(dots), spot: dots, name: '' };
  const link = raw.match(/https?:\/\/[^\s<>"']+/i)?.[0] || (/^[\w.]+\.[a-z]{2,3}\/\S+$/i.test(raw) ? 'https://' + raw : ''), u = mapUrl(link);
  if (!u) return null;
  let name = raw.replace(link, ' ').replace(/https?:\/\/\S+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!name || name === raw) try { name = decodeURIComponent(u.pathname.match(/^\/maps\/place\/([^/@]+)/)?.[1] || '').replace(/\+/g, ' '); } catch { name = ''; }
  if (!name && !pair(u.searchParams.get('q'))) name = (u.searchParams.get('q') || '').split(/[،,]/)[0]; // مشاركة الآيفون: الاسم وبعده العنوان
  name = name.replace(/[\u200e\u200f\u202a-\u202e]/g, '').trim();
  return { map: u.href, spot: spotIn(u.href), name: pair(name) || /°/.test(name) ? '' : name.slice(0, 120) };
}
// هذا شكل رابط المشاركة في هدهد نفسه، والآيفون يفتحه بالتطبيق
export const hudhud = spot => 'https://l.hudhud.sa/l/' + encode(spot);
// وين يودي زر المكان؟ رابط هدهد يبقى مثل ما هو، وغيره يتحول. واللي ما عرفنا مكانه يفتح رابطه الأصلي
export function way(e) {
  const u = e?.map && mapUrl(e.map);
  if (!u) return null;
  if (u.hostname === 'l.hudhud.sa') return { url: u.href.split('#')[0], hudhud: true };
  return e.spot ? { url: hudhud(e.spot), hudhud: true } : { url: u.href, hudhud: u.hostname.endsWith('hudhud.sa') };
}
// المسافة بخط مستقيم، بالكيلو
export function far([a, b], [c, d]) {
  const r = Math.PI / 180, h = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
