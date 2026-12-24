"""ينشر ملخص يوم: يفحص المسودة، يكتب ملف اليوم، يحدّث list.json، ثم commit و push.
الاستخدام: python3 -I news/add.py draft.json          (يفحص وينشر)
           python3 -I news/add.py draft.json --check  (يفحص بس)
المسودة: {"date": "2026-12-24", "saudi": [...], "world": [...], "invest": [...]}
وكل خبر: title, sum, src, url, hit, tone (up|down|mix|flat), day (تاريخ نشر الخبر). القواعد في README.md
"""
import json, re, subprocess, sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import unquote, urlsplit

HERE = Path(__file__).resolve().parent
RIYADH = timezone(timedelta(hours=3))
PARTS = {"saudi": 10, "world": 5, "invest": 5}
LIMIT = {"title": (12, 120), "sum": (50, 300), "src": (2, 40), "hit": (15, 170)}
# مصادر موثوقة بس: الموقع نفسه أو أي قسم تحته
HOSTS = """argaam.com saudiexchange.sa cma.gov.sa cma.org.sa sama.gov.sa stats.gov.sa mof.gov.sa misa.gov.sa pif.gov.sa vision2030.gov.sa
spa.gov.sa alarabiya.net asharqbusiness.com aleqt.com aawsat.com maaal.com mubasher.info cnbcarabia.com skynewsarabia.com arabnews.com saudigazette.com.sa zawya.com
reuters.com bloomberg.com cnbc.com ft.com wsj.com apnews.com federalreserve.gov eia.gov opec.org iea.org imf.org worldbank.org""".split()
ADVICE = re.compile(r"ننصح|نوصي|أنصح|اشتر[ِيوا]?\b|فرصة شراء|فرصة للشراء|بيعوا|سعر مستهدف نراه|لا تفوت")


def errors(d, today, old):
    out, urls, titles = [], set(), set()
    if d.get("date") != today:
        out.append(f"التاريخ لازم يكون اليوم بتوقيت الرياض: {today}")
    if set(d) - {"date", *PARTS}:
        out.append(f"خانات زايدة: {set(d) - {'date', *PARTS}}")
    for part, most in PARTS.items():
        items = d.get(part)
        if not isinstance(items, list):
            out.append(f"{part}: لازم تكون قائمة، ولو فاضية")
            continue
        if len(items) > most:
            out.append(f"{part}: أكثر من {most}")
        for i, x in enumerate(items, 1):
            at = f"{part} {i}"
            if set(x) != {"title", "sum", "src", "url", "hit", "tone", "day"}:
                out.append(f"{at}: الخانات غلط {sorted(x)}")
                continue
            for k, (low, high) in LIMIT.items():
                if not isinstance(x[k], str) or not low <= len(x[k].strip()) <= high:
                    out.append(f"{at}: طول {k} لازم بين {low} و{high}، وهو {len(str(x[k]))}")
                elif re.search(r"[<>]|https?://", x[k]):
                    out.append(f"{at}: {k} فيه رابط أو رموز")
            if ADVICE.search(x["title"] + " " + x["sum"] + " " + x["hit"]):
                out.append(f"{at}: فيه صيغة نصيحة استثمارية")
            if x["tone"] not in ("up", "down", "mix", "flat"):
                out.append(f"{at}: tone غلط")
            u = urlsplit(x["url"])
            host = (u.hostname or "").lower()
            if u.scheme != "https" or not any(host == h or host.endswith("." + h) for h in HOSTS):
                out.append(f"{at}: المصدر مو في القائمة ({host})")
            if len(u.path.strip("/")) < 5 or re.search(r"[\s\"'<>]", x["url"]):
                out.append(f"{at}: الرابط مو رابط خبر")
            try:
                gap = (date.fromisoformat(today) - date.fromisoformat(x["day"])).days
                if not 0 <= gap <= 2:
                    out.append(f"{at}: الخبر عمره {gap} يوم")
            except ValueError:
                out.append(f"{at}: day غلط")
            key = unquote(x["url"]).rstrip("/")
            if key in urls or x["title"] in titles:
                out.append(f"{at}: مكرر")
            if key in old:
                out.append(f"{at}: نفس الرابط انعرض يوم {old[key]}")
            urls.add(key)
            titles.add(x["title"])
    if not urls:
        out.append("ما فيه ولا خبر")
    return out


def git(*a):
    return subprocess.run(["git", "-C", str(HERE.parent), *a], check=True, capture_output=True, text=True).stdout.strip()


def main():
    draft = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    now = datetime.now(RIYADH)
    today = now.date().isoformat()
    only = "--check" in sys.argv
    if not only:
        if git("status", "--porcelain"):
            sys.exit("فيه تعديلات ما انحفظت في المستودع")
        git("checkout", "main")
        git("pull", "--rebase", "origin", "main")
    index = HERE / "list.json"
    days = json.loads(index.read_text(encoding="utf-8"))["days"] if index.exists() else []
    old = {}
    for x in days[:7]:
        if x["d"] != today:
            for part in PARTS:
                for s in json.loads((HERE / f"{x['d']}.json").read_text(encoding="utf-8")).get(part, []):
                    old[unquote(s["url"]).rstrip("/")] = x["d"]
    bad = errors(draft, today, old)
    if bad:
        sys.exit("\n".join(bad))
    n = {p: len(draft[p]) for p in PARTS}
    print("المسودة سليمة", n)
    if only:
        return
    out = {"date": today, "at": now.isoformat(timespec="minutes"), **{p: draft[p] for p in PARTS}}
    (HERE / f"{today}.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    first = next(draft[p][0] for p in PARTS if draft[p])
    days = [{"d": today, "n": sum(n.values()), "top": first["title"]}, *[x for x in days if x["d"] != today]]
    days.sort(key=lambda x: x["d"], reverse=True)
    index.write_text('{"days": [\n' + ",\n".join(json.dumps(x, ensure_ascii=False) for x in days) + "\n]}\n", encoding="utf-8")
    git("add", "news")
    git("commit", "-m", f"أخبار {today}: {n['saudi']} و{n['world']} و{n['invest']}\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>")
    for left in (2, 1, 0):
        try:
            git("push", "origin", "main")
            break
        except subprocess.CalledProcessError as e:
            if not left:
                sys.exit("ما ارتفع: " + e.stderr)
            git("pull", "--rebase", "origin", "main")
    print("انتشر", git("rev-parse", "--short", "HEAD"))


main()
