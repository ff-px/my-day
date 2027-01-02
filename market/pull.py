"""يجيب أرقام السوق العامة من أرقام ويكتبها هنا: الذهب وبرنت (prices.json)، ومواعيد التوزيعات والنتائج (dates.json)، وأسماء الشركات (names.json).
ينادى من news/add.py مع كل ملخص ينتشر، فما يحتاج تشغيل لحاله. وأي عطل هنا ما يوقف الأخبار، والملف القديم يبقى مثل ما هو.
الاستخدام: python3 -I market/pull.py
ما فيه أسعار أسهم: إقفال الأسهم يروح لحساب صاحبه بس، مو للمستودع العام.
"""
import gzip, html, json, re, urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
NOW = datetime.now(timezone(timedelta(hours=3)))
TODAY = NOW.date()
MONTHS = dict(zip("يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر".split(), range(1, 13)))
KEEP = 800  # كم قيمة نخلي للذهب والنفط


def get(path):
    q = urllib.request.Request("https://www.argaam.com" + path, headers={"accept-encoding": "gzip", "user-agent": "Mozilla/5.0"})
    with urllib.request.urlopen(q, timeout=40) as r:
        raw = r.read()
    return (gzip.decompress(raw) if raw[:2] == b"\x1f\x8b" else raw).decode("utf-8", "replace")


def plain(s):
    return " ".join(html.unescape(re.sub(r"<[^>]*>", " ", s)).split())


def load(name, empty):
    f = HERE / name
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else empty


def save(name, data, rows):
    """كل صف في سطر، عشان الفرق في git يبقى واضح."""
    top = {k: v for k, v in data.items() if k not in rows}
    body = [json.dumps(top, ensure_ascii=False)[1:-1]] if top else []
    for k in rows:
        body.append(f'"{k}": [\n' + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in data[k]) + "\n]")
    (HERE / name).write_text("{" + ",\n".join(x for x in body if x) + "}\n", encoding="utf-8")


def number(s):
    return float(s.replace(",", "").replace("(", "-").replace(")", ""))


def prices():
    t, old = get("/ar/market/commodityprices"), load("prices.json", {"gold": [], "brent": []})
    for key, mark, low, high in (("gold", "gold", 500, 20000), ("brent", "brent-crude-oil", 5, 400)):
        box = t[t.index(f'ld-name="{mark}"'):][:1500]
        v = number(re.search(r"ld-close>([\d,.]+)<", box)[1])
        chg = re.search(r"""ld-changePercentage class=.(\w+).>\s*\(?-?([\d.]+)""", box)
        last = old[key][-1] if old[key] else [None, v]
        if not low < v < high or last[1] and abs(v / last[1] - 1) > .25:
            raise ValueError(f"{key} {v}")
        # السوق مسكر وما تغير السعر؟ ما نضيف يوم جديد
        if last[0] == TODAY.isoformat():
            old[key][-1][1] = v
        elif last[1] != v:
            old[key].append([TODAY.isoformat(), v])
        old[key] = old[key][-KEEP:]
        old.setdefault("chg", {})[key] = (-1 if chg[1] == "red" else 1) * float(chg[2]) if chg else None
    old["at"] = NOW.isoformat(timespec="minutes")
    save("prices.json", old, ["gold", "brent"])
    return f"gold {old['gold'][-1]} brent {old['brent'][-1]}"


def names(t):
    out, sector = [], ""
    for m in re.finditer(r'sectorfilterremove_main">([^<]*)<|data-company="(\d+)" data-market="(\d+)">\s*<span ([^>]*)>', t):
        if m[1] is not None:
            sector = plain(m[1])
            continue
        a = dict(re.findall(r'(relf-[\w-]+)="([^"]*)"', m[4]))
        if re.fullmatch(r"\d{4}", a.get("relf-Stocksymbol", "")):
            out.append([a["relf-Stocksymbol"], plain(a["relf-companyName"]), sector, int(m[2]), 1 if m[3] == "14" else 0])
    if len(out) < 300:
        raise ValueError(f"names {len(out)}")
    save("names.json", {"list": sorted(out)}, ["list"])
    return {x[1]: x[0] for x in out}, {x[3]: x[0] for x in out}


def day(s, start, i):
    m = re.fullmatch(r"(\d{1,2}) (\S+) (\d{4})", s)
    return date(int(m[3]), MONTHS[m[2]], int(m[1])) if m and m[2] in MONTHS else start + timedelta(i)  # "اليوم" و"غدا"


def page(start):
    out = []
    t = get(f"/ar/calendar/calendardetailpartial/marketid/3/startdate/{start:%d-%m-%Y}/type/home/0/0/0/3,14")
    for i, part in enumerate(re.split(r'<div class="h2hold[^"]*">', t)[1:]):
        d = day(plain(re.search(r"<h2>(.*?)</h2>", part, re.S)[1]), start, i)
        for row in re.split(r'<div class="row">', part)[1:]:
            m = re.search(r'colum events">(.*?)</div>.*?eventType">(.*?)</div>.*?company">(.*?)</div>.*?id="(\d+)"', row, re.S)
            if not m:
                continue
            e, k, c, n = m.groups()
            e, k, c = plain(e), plain(k), plain(c)
            kind = "ex" if e.startswith("أحقية أرباح") else "pay" if k.startswith("صرف أرباح") else "end" if "نهاية مهلة إعلان النتائج" in e else "res" if "نتائج" in k else ""
            if kind:
                out.append({"id": int(n), "d": d.isoformat(), "k": kind, "n": e if kind == "end" else c})
    return out


def amount(x):
    """المبلغ لكل سهم والفترة من نص الحدث نفسه. ما لقيناه؟ يبقى فاضي والموقع يقول ما انذكر."""
    t = plain(re.sub(r"<script.*?</script>", " ", get(f"/ar/calendar/calendardetail/{x['id']}"), flags=re.S))
    t = t.split("التفاصيل", 1)[-1].replace("×", "").strip()
    m = re.search(r"بواقع ([\d.,]+) (ريال|هل)", t)
    if m:
        x["amt"] = round(number(m[1].rstrip(".,")) / (100 if m[2] == "هل" else 1), 4)
    p = re.search(r"عن ((?:النصف|الربع|العام|السنة|الفترة|شهر|عام)[^.،]{2,60})", t)
    if p:
        x["per"] = re.sub(r"(للعام|العام) المالي (\d{4})\s*م?$", r"\2", p[1]).strip()
    return x


def results(ids):
    """آخر نتيجة أعلنتها كل شركة: [رمزها، تاريخ الإعلان، الفترة، ربح نفس الفترة قبل سنة، الربح] بملايين الريالات."""
    y, q, rows = TODAY.year, (TODAY.month - 1) // 3, {}
    spans = [(y, q + 1), (y, q)] if q > 1 else [(y, 2), (y - 1, 5)] if q else [(y - 1, 5), (y - 1, 4)]
    for a, b in reversed(spans):
        t = get(f"/ar/company/financial-result/market/3/fptype/3/{a}/{b}")
        head = re.findall(r"الربع (?:الأول|الثاني|الثالث|الرابع) \d{4}", plain(t[t.index("<table"):][:6000]))
        for m in re.finditer(r'relf-ancdDate="(\d+)/(\d+)/(\d+)[^"]*"\s+relf-lastVal="([-\d.]*)"\s+relf-curVal="([-\d.]*)".*?companyid/(\d+)"', t, re.S):
            c = ids.get(int(m[6]))
            d = f"{m[3]}-{int(m[1]):02}-{int(m[2]):02}"
            if c and m[4] and m[5] and len(head) > 1 and (c not in rows or d > rows[c][1]):
                rows[c] = [c, d, head[1], round(float(m[4]), 2), round(float(m[5]), 2)]
    return sorted(rows.values())


def dates():
    codes, ids = names(get("/ar/company/companies-prices"))
    first = TODAY.replace(day=1)
    with ThreadPoolExecutor(5) as pool:
        ev = [x for l in pool.map(page, [first + timedelta(10 * i) for i in range(13)]) for x in l]
        old = {x["id"]: x for x in load("dates.json", {"ev": []})["ev"]}
        seen, new = {}, []
        for x in ev:
            if x["k"] != "end":
                if x["n"] not in codes:
                    continue
                x["c"] = codes[x["n"]]
            was = old.get(x["id"], {})
            x.update({k: was[k] for k in ("amt", "per") if k in was})
            if x["k"] in ("ex", "pay") and "amt" not in x:
                new.append(x)
            seen[x["id"]] = x
        list(pool.map(amount, new))
    if not seen:
        raise ValueError("no events")
    res = results(ids)
    save("dates.json", {"at": NOW.isoformat(timespec="minutes"), "from": first.isoformat(), "ev": sorted(seen.values(), key=lambda x: (x["d"], x["id"])), "res": res}, ["ev", "res"])
    return f"events {len(seen)} results {len(res)}"


def main():
    for f in (prices, dates):
        try:
            print("market", f.__name__, f())
        except Exception as e:
            print("market", f.__name__, "FAILED", type(e).__name__, e, "(old file kept, the digest is not affected)")


main()
