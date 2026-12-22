// نسخة احتياطية: ملف واحد فيه كل اللي في الحساب. الاسترجاع يرجّع الناقص بس، والموجود ما يلمسه.
const APP = 'my-day';
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
// Firestore ما يقبل هذي الأرقام للوثائق
const okId = id => typeof id === 'string' && /^[^/]{1,200}$/.test(id) && !/^(\.\.?|__.*__)$/.test(id);

export const pack = (data, at) => JSON.stringify({ app: APP, version: 1, at, data }, null, 1);

// يرجع null إذا الملف مو نسخة من الموقع، وإلا { at, total, missing: [{ col, id, v }] }
export function unpack(text, data) {
  let f;
  try { f = JSON.parse(text); } catch { return null; }
  if (!plain(f) || f.app !== APP || f.version !== 1 || !plain(f.data)) return null;
  const out = { at: String(f.at || ''), total: 0, missing: [] };
  for (const col in data) {
    const have = new Set(data[col].map(x => x.id));
    for (const x of Array.isArray(f.data[col]) ? f.data[col] : []) {
      if (!plain(x) || !okId(x.id)) continue;
      out.total++;
      const { id, ...v } = x;
      if (!have.has(id)) { have.add(id); out.missing.push({ col, id, v }); }
    }
  }
  return out;
}
