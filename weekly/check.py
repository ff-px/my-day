#!/usr/bin/env python3
"""يشيك على ملفات الأسبوع قبل النشر: weekly/events.json و weekly/stories.json.

python3 weekly/check.py           يشيك بس
python3 weekly/check.py --tidy    يشيل الفعاليات اللي خلصت، ويحط تاريخ اليوم، ثم يشيك
"""
import datetime as dt, json, pathlib, re, sys
from urllib.parse import urlparse

HERE = pathlib.Path(__file__).resolve().parent
TODAY = (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=3)).date()
KINDS = {"expo", "show", "culture", "sport", "food", "work"}
ART = {"camera", "lab", "milk", "fall", "bricks", "book"}
bad = []


def day(v, where):
    try:
        return dt.date.fromisoformat(v)
    except (TypeError, ValueError):
        bad.append(f"{where}: التاريخ غلط {v!r}")


def text(v, top, where):
    if not isinstance(v, str) or not v.strip() or len(v) > top or "—" in v or "→" in v:
        bad.append(f"{where}: النص فاضي أو أطول من {top} أو فيه شرطة طويلة")


def host(u):
    return urlparse(u).hostname.removeprefix("www.") if isinstance(u, str) and u.startswith("https://") and urlparse(u).hostname else ""


def read(name):
    return json.loads((HERE / name).read_text("utf-8"))


def events():
    f = read("events.json")
    if "--tidy" in sys.argv:
        f["list"] = [e for e in f["list"] if (e.get("until") or e["d"]) >= str(TODAY)]
        f["at"] = str(TODAY)
        (HERE / "events.json").write_text('{"at":"%s","cities":%s,"list":[\n%s\n]}\n' % (f["at"], json.dumps(f["cities"], ensure_ascii=False, separators=(",", ":")), ",\n".join(json.dumps(e, ensure_ascii=False, separators=(",", ":")) for e in f["list"])), "utf-8")
    day(f.get("at"), "at")
    seen = set()
    for e in f["list"]:
        w = e.get("id", "?")
        if not re.fullmatch(r"[a-z0-9-]{3,40}", w) or w in seen:
            bad.append(f"{w}: الرقم مكرر أو فيه حروف غير مسموحة")
        seen.add(w)
        text(e.get("t"), 80, w), text(e.get("place"), 90, w), e.get("sum") and text(e["sum"], 180, w)
        a, b = day(e.get("d"), w), day(e.get("until") or e.get("d"), w)
        if a and b and (b < a or b < TODAY or (a - TODAY).days > 120):
            bad.append(f"{w}: خلصت، أو بعيدة أكثر من 4 شهور، أو نهايتها قبل بدايتها")
        if e.get("city") not in f["cities"] or e.get("kind") not in KINDS:
            bad.append(f"{w}: المدينة أو النوع مو من القائمة")
        for k in ("time", "end"):
            if k in e and not re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d", str(e[k])):
                bad.append(f"{w}: الوقت غلط {e[k]!r}")
        if "price" in e and not (isinstance(e["price"], (int, float)) and e["price"] >= 0):
            bad.append(f"{w}: السعر رقم، و0 يعني مجاني. وإذا ما تعرفه لا تكتبه")
        if "days" in e and not (e["days"] and set(e["days"]) <= set(range(7))):
            bad.append(f"{w}: days من 0 الأحد إلى 6 السبت")
        if not host(e.get("url")):
            bad.append(f"{w}: الرابط لازم https")
        if len(set(e.get("src", []))) < 2:
            bad.append(f"{w}: لازم مصدرين مختلفين")
    return f


def stories():
    l = read("stories.json")["list"]
    if len({s["id"] for s in l}) != len(l) or len({s["from"] for s in l}) != len(l):
        bad.append("القصص: رقم أو تاريخ مكرر")
    for s in l:
        w = s["id"]
        d = day(s.get("from"), w)
        if d and w != "kodak" and d.weekday() != 6:
            bad.append(f"{w}: القصة تطلع يوم أحد")
        text(s.get("title"), 80, w), text(s.get("sub"), 120, w), text(s.get("soon"), 60, w), text(s.get("money"), 420, w), text(s.get("ask"), 160, w)
        if s.get("art") not in ART:
            bad.append(f"{w}: الرسمة من: {', '.join(sorted(ART))}")
        if not 3 <= len(s.get("line", [])) <= 7 or len(s.get("lesson", [])) != 2:
            bad.append(f"{w}: من 3 إلى 7 تواريخ، والدرس عنوان وشرح")
        for y, t in s.get("line", []):
            text(y, 30, w), text(t, 200, w)
        if len({host(u) for _, u in s.get("src", [])} - {""}) < 2:
            bad.append(f"{w}: لازم مصدرين مختلفين بروابط https")
    return sorted(l, key=lambda s: s["from"])


f, l = events(), stories()
if bad:
    print("لا تنشر:\n" + "\n".join("- " + b for b in bad))
    sys.exit(1)
soon = [s["from"] for s in l if s["from"] > str(TODAY)]
print(f"تمام. الفعاليات: {len(f['list'])} ({', '.join(f'{c} {sum(e['city'] == c for e in f['list'])}' for c in f['cities'])}). القصص الجاية: {len(soon)}، آخرها {soon[-1] if soon else 'ما فيه'}")
