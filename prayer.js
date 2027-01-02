// أوقات الصلاة بحساب أم القرى: الفجر 18.5 درجة، والعشاء بعد المغرب بساعة ونص (وفي رمضان ساعتين). تنحسب على الجهاز وما تتصل بأحد.
// نحتاجها عشان نفهم "بعد العصر" و"قبل المغرب بساعة".
import { inRamadan } from './hijri.js?v=57';

const CITY = { الرياض: [24.7136, 46.6753], جدة: [21.5433, 39.1728] };
const R = Math.PI / 180, sin = d => Math.sin(d * R), cos = d => Math.cos(d * R), tan = d => Math.tan(d * R);
let spot = null;
// بيتك إذا حفظته، أو مدينتك اللي اخترتها في الفعاليات، وإلا الرياض
export const setSpot = (home, city) => { spot = home || CITY[city] || null; };

// بالدقايق من أول اليوم، أو null إذا جهازك على توقيت بعيد عن المكان اللي نعرفه
export function prayers(day, at = spot || CITY['الرياض']) {
  const [y, m, d] = day.split('-').map(Number), noon = new Date(y, m - 1, d, 12), zone = -noon.getTimezoneOffset(), [lat, lng] = at;
  if (Math.abs(lng * 4 - zone) > 100) return null;
  // مكان الشمس وقت الظهر يكفينا، الفرق خلال اليوم أقل من دقيقة
  const n = (Date.UTC(y, m - 1, d, 12) - Date.UTC(2000, 0, 1, 12)) / 864e5 - lng / 360, g = 357.529 + .98560028 * n, q = 280.459 + .98564736 * n, l = q + 1.915 * sin(g) + .02 * sin(2 * g), e = 23.439 - .00000036 * n;
  const tilt = Math.asin(sin(e) * sin(l)) / R, rise = Math.atan2(cos(e) * sin(l), cos(l)) / R, late = ((q - rise + 180) % 360 + 360) % 360 - 180, mid = 720 + zone - lng * 4 - late * 4;
  const from = low => { const c = (-sin(low) - sin(lat) * sin(tilt)) / (cos(lat) * cos(tilt)); return Math.acos(c) / R * 4; }; // كم دقيقة بين الظهر ووصول الشمس لهذي الدرجة
  const asr = Math.acos((sin(Math.atan(1 / (1 + tan(Math.abs(lat - tilt)))) / R) - sin(lat) * sin(tilt)) / (cos(lat) * cos(tilt))) / R * 4, sunset = mid + from(.833), fast = inRamadan(day);
  const out = { fajr: mid - from(18.5), noon: mid, asr: mid + asr, sunset, night: sunset + (fast ? 120 : 90), tarawih: sunset + 210 };
  return Object.values(out).every(Number.isFinite) ? Object.fromEntries(Object.entries(out).map(([k, v]) => [k, Math.round(v)])) : null;
}
// من الأذان لين تخلص الصلاة: الإقامة وبعدها 10 دقايق. والجمعة بخطبتها
const DONE = { fajr: 35, noon: 30, friday: 40, asr: 30, sunset: 20, night: 30, tarawih: 0 };
// "بعد العصر": أول ربع ساعة بعد ما تخلص الصلاة. "قبل العصر": نص ساعة قبل الأذان. ومع عدد دقايق نحسبها من الأذان. ومع الأذان نفسه side = 0
export function around(day, name, side = 1, gap = 0) {
  const p = prayers(day), at = p?.[name === 'friday' ? 'noon' : name];
  if (at == null) return null;
  return Math.min(1439, side > 0 ? Math.ceil((at + (gap || DONE[name])) / (gap ? 5 : 15)) * (gap ? 5 : 15) : side < 0 ? Math.floor((at - (gap || 30)) / (gap ? 5 : 15)) * (gap ? 5 : 15) : at);
}
