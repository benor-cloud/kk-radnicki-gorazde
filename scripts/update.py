#!/usr/bin/env python3
"""Preuzima stvarne podatke za stranicu KK Radnički Goražde.

Izvori:
  - sportdc.net: raspored, rezultati i tabela Prvenstva BiH (muškarci)
  - basket.ba:   vijesti koje spominju Radnički (WordPress REST API)

Pravilo: ništa se ne izmišlja. Rezultati se prihvataju samo ako se tabela
izračunata iz utakmica tačno poklapa s tabelom koju objavljuje sportdc.net.
Ako provjera ne prođe, stari data/data.json ostaje netaknut, a skripta
završava s greškom (i snima tekst stranica u debug/ radi popravke).
"""
import json
import re
import sys
import html
from collections import defaultdict
from datetime import datetime, timezone, timedelta
from pathlib import Path

import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "data.json"
DEBUG = ROOT / "debug"

LEAGUE = "6625-prvenstvo-bih"  # Prvenstvo BiH, muškarci, 2026/27
SEASON = "2026/27"
ROUNDS = 26
SEASON_START = "2026-08-01"
BASE = "https://sportdc.net/league/" + LEAGUE
ROUND_URL = "https://mobile.sportdc.net/league/" + LEAGUE + "/kolo/{}"
STANDINGS_URL = BASE + "/standings"
US = "RAD"

TEAMS = {
    "RAD": "Radnički Goražde", "BOR": "Borac Wwin Banja Luka", "ORL": "Orlovik Žepče",
    "BAS": "Basket Živinice", "IGM": "Igman Burc Ilidža", "GRA": "Gradina Tešanj",
    "SLA": "Slavija Istočno Sarajevo", "SIR": "Široki Brijeg", "DRI": "Drina Princip Zvornik",
    "MLA": "Mladost Mrkonjić Grad", "SLO": "Sloboda Tuzla", "LEO": "Leotar Trebinje",
    "ZRI": "Zrinjski Mostar", "PRO": "Promo Donji Vakuf",
}
ALIASES = [
    ("Radnički", "RAD"), ("Radnicki", "RAD"), ("Borac", "BOR"), ("Orlovik", "ORL"),
    ("Basket", "BAS"), ("Igman", "IGM"), ("Gradina", "GRA"), ("Slavija", "SLA"),
    ("Široki", "SIR"), ("Siroki", "SIR"), ("Drina", "DRI"), ("Mladost", "MLA"),
    ("Sloboda", "SLO"), ("Leotar", "LEO"), ("Zrinjski", "ZRI"), ("Promo", "PRO"),
]

# sportdc.net ID-evi klubova (sa stranice /teams); grb: https://sportdc.net/img/club/<id>/500
# Svaki grb je ručno provjeren (4. 12. 2026). GRA namjerno nije tu: sportdc.net u ovoj ligi
# vodi Gradinu pod klubom 9486 (Gradina Srebrenik), a u ligi igra Gradina Tešanj, pa bi grb bio pogrešan.
CLUB_IDS = {
    "SLA": 8003, "SIR": 614, "DRI": 8377, "MLA": 6766, "SLO": 6769, "ZRI": 6763, "PRO": 9690,
    "BOR": 6876, "ORL": 11533, "BAS": 12179, "IGM": 10017, "LEO": 6867,
}
LOGO_DIR = ROOT / "assets" / "teams"

UA = {"User-Agent": "Mozilla/5.0 (compatible; kk-radnicki-gorazde-site/1.0)"}
TZ = timezone(timedelta(hours=1))


def get(url):
    r = requests.get(url, headers=UA, timeout=30)
    r.raise_for_status()
    return r.text


def lines_of(page_html):
    soup = BeautifulSoup(page_html, "html.parser")
    for t in soup(["script", "style", "noscript"]):
        t.decompose()
    out = []
    for ln in soup.get_text("\n").split("\n"):
        ln = re.sub(r"\s+", " ", ln).strip()
        if ln:
            out.append(ln)
    return out


def team_code(line):
    if len(line) > 45:
        return None
    for name, code in ALIASES:
        if re.match(r"^" + re.escape(name) + r"(\b|\s|$)", line):
            return code
    return None


DATE = re.compile(r"\b(\d{1,2})\.(\d{1,2})\.(\d{4})?\.?")
TIME = re.compile(r"^(\d{1,2}):(\d{2})$")
NUM = re.compile(r"^[+-]?\d{1,4}$")  # do 4 cifre: zbir koševa u tabeli prelazi 1000
SCORE = re.compile(r"^(\d{1,4})\s*[:\-–]\s*(\d{1,4})$")


def tokens(lines):
    toks = []
    for ln in lines:
        if TIME.match(ln):
            toks.append(("T", ln.zfill(5)))
            continue
        m = SCORE.match(ln)
        if m:
            toks.append(("S", (int(m.group(1)), int(m.group(2)))))
            continue
        if NUM.match(ln):
            toks.append(("N", int(ln)))
            continue
        m = DATE.search(ln)
        if m and len(ln) <= 20:
            toks.append(("D", (int(m.group(1)), int(m.group(2)), m.group(3))))
            # a date line can carry a time too ("04.12.2026 19:00")
            mt = re.search(r"(\d{1,2}):(\d{2})", ln)
            if mt:
                toks.append(("T", mt.group(0).zfill(5)))
            continue
        c = team_code(ln)
        if c:
            toks.append(("TEAM", c))
            continue
        if re.match(r"^(Tabela|Табела|Standings)", ln):
            toks.append(("STOP", None))
    return toks


def pick_score(nums):
    nums = [n for n in nums if n >= 0]
    if not nums:
        return None
    first, rest = nums[0], nums[1:]
    if first >= 30 and (not rest or first == sum(rest)):
        return first
    if 4 <= len(nums) <= 7 and all(n < 60 for n in nums):
        return sum(nums)
    if rest and rest[-1] >= 30 and rest[-1] == sum(nums[:-1]):
        return rest[-1]
    return None


def full_date(d, rnd):
    day, mon, year = d
    if year is None:
        year = 2026 if mon >= 8 else 2027
    return f"{int(year):04d}-{mon:02d}-{day:02d}"


def parse_round(lines, rnd):
    """Format sportdc.net (mobile):
    datum | kratki datum | vrijeme | domaćin | gost | [Q1d Q1g Q2d Q2g ... ukupno_d ukupno_g]
    Rezultat se prihvata samo ako zbir četvrtina odgovara ukupnom rezultatu.
    """
    toks = tokens(lines)
    games, date, time = [], None, None
    i = 0
    while i < len(toks):
        kind, val = toks[i]
        if kind == "STOP" and games:
            break
        if kind == "D":
            if date is None or val[2] is not None or (val[0], val[1]) != (date[0], date[1]):
                date = val if val[2] is not None or date is None else (val[0], val[1], date[2])
            time = None
        elif kind == "T":
            time = val
        elif kind == "TEAM":
            nxt = toks[i + 1] if i + 1 < len(toks) else None
            if date is None or not nxt or nxt[0] != "TEAM":
                date = None if kind == "TEAM" else date
                i += 1
                continue
            home, away = val, nxt[1]
            j = i + 2
            nums = []
            while j < len(toks) and toks[j][0] == "N":
                nums.append(toks[j][1]); j += 1
            hs = as_ = None
            # iza ukupnog rezultata ponekad stoje još 1-2 sitna broja; probaj ih odbaciti
            for cut in range(0, 3):
                n = nums[:len(nums) - cut] if cut else nums
                if len(n) < 2:
                    break
                th, ta = n[-2], n[-1]
                q = n[:-2]
                if len(q) >= 8 and len(q) % 2 == 0 and sum(q[0::2]) == th and sum(q[1::2]) == ta:
                    hs, as_ = th, ta
                    break
            if home != away:
                games.append({"round": rnd, "date": full_date(date, rnd), "time": time or "",
                              "home": home, "away": away, "home_score": hs, "away_score": as_})
            date, time = None, None
            i = j
            continue
        i += 1
    return games


def parse_standings(lines):
    toks = tokens(lines)
    rows = []
    for i, (kind, val) in enumerate(toks):
        if kind != "TEAM":
            continue
        nums = []
        j = i + 1
        while j < len(toks) and toks[j][0] == "N":
            nums.append(toks[j][1]); j += 1
        sc = None
        if j < len(toks) and toks[j][0] == "S":  # "681:602"
            sc = toks[j][1]; j += 1
            while j < len(toks) and toks[j][0] == "N":
                nums.append(toks[j][1]); j += 1
        row = None
        if sc and len(nums) >= 5:
            g, w, l = nums[0], nums[1], nums[2]
            pf, pa = sc
            row = (g, w, l, pf, pa, nums[-1])
        elif len(nums) >= 7:
            g, w, l, pf, pa, d, pts = nums[:7]
            if pf - pa == d:
                row = (g, w, l, pf, pa, pts)
        if row and row[1] + row[2] == row[0]:
            if val not in [r["team"] for r in rows]:
                rows.append({"team": val, "played": row[0], "won": row[1], "lost": row[2],
                             "points_for": row[3], "points_against": row[4], "points": row[5]})
    return rows


def computed(games):
    c = defaultdict(lambda: [0, 0, 0, 0, 0])
    for g in games:
        if g["home_score"] is None:
            continue
        for me, ms, os_ in ((g["home"], g["home_score"], g["away_score"]),
                            (g["away"], g["away_score"], g["home_score"])):
            x = c[me]
            x[0] += 1; x[1] += ms > os_; x[2] += ms < os_; x[3] += ms; x[4] += os_
    return c


NEWS_SOURCES = [
    # (WordPress adresa, naziv, riječi koje moraju biti u naslovu/sažetku)
    ("https://basket.ba/prvenstvo", "basket.ba", ("Goražd", "Radnič")),
    ("https://www.bhbasket.ba", "BH Basket", ("Goražd",)),
]


def news(old_items):
    """Nove objave + postojeće (ručno provjerene) vijesti, bez duplikata."""
    items = {n["url"]: n for n in old_items}
    for base, name, must in NEWS_SOURCES:
        for q in ("Radnički Goražde", "Goražde"):
            try:
                r = requests.get(base + "/wp-json/wp/v2/posts",
                                 params={"search": q, "per_page": 20, "_fields": "date,link,title,excerpt"},
                                 headers=UA, timeout=30)
                r.raise_for_status()
                posts = r.json()
            except Exception as e:  # noqa: BLE001
                print("news skip", base, q, e)
                continue
            for p in posts:
                title = html.unescape(BeautifulSoup(p["title"]["rendered"], "html.parser").get_text()).strip()
                text = title + " " + BeautifulSoup(p.get("excerpt", {}).get("rendered", ""), "html.parser").get_text()
                if "Kragujev" in text or not any(m in text for m in must):
                    continue
                items.setdefault(p["link"], {"title": title, "url": p["link"], "date": p["date"][:10], "source": name})
    cur = [n for n in items.values() if n["date"] >= SEASON_START]  # samo tekuća sezona
    return sorted(cur, key=lambda n: n["date"], reverse=True)[:12]


# Pravilo kluba: ako grb nije provjeren, ne stavlja se nikakav (ni tuđi) grb.
# Samo ovi grbovi su ručno provjereni (4. 12. 2026). Skripta NE preuzima nove grbove sama;
# novi klub dobija grb tek kad se ručno provjeri i doda ovdje i u assets/teams/.
VERIFIED_LOGOS = {"SLA", "SIR", "DRI", "MLA", "SLO", "ZRI", "PRO", "BOR", "ORL", "BAS", "IGM", "LEO"}


def logos():
    have = {}
    for code in sorted(VERIFIED_LOGOS):
        f = list(LOGO_DIR.glob(code + ".*"))
        if code in TEAMS and f:
            have[code] = "assets/teams/" + f[0].name
    return have


ICS = ROOT / "kalendar.ics"
VTZ = """BEGIN:VTIMEZONE
TZID:Europe/Sarajevo
BEGIN:STANDARD
DTSTART:19701025T030000
RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU
TZOFFSETFROM:+0200
TZOFFSETTO:+0100
TZNAME:CET
END:STANDARD
BEGIN:DAYLIGHT
DTSTART:19700329T020000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU
TZOFFSETFROM:+0100
TZOFFSETTO:+0200
TZNAME:CEST
END:DAYLIGHT
END:VTIMEZONE"""


def ics_escape(t):
    return t.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")


def write_ics(games, teams):
    now = "20260801T000000Z"  # stalno, da se datoteka ne mijenja bez stvarne promjene
    out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KK Radnicki Gorazde//Raspored//BS",
           "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:KK Radnički Goražde",
           "X-WR-TIMEZONE:Europe/Sarajevo", "REFRESH-INTERVAL;VALUE=DURATION:PT6H", VTZ]
    for g in games:
        if US not in (g["home"], g["away"]):
            continue
        home = g["home"] == US
        opp = teams.get(g["away"] if home else g["home"], "")
        title = f"Radnički – {opp}" if home else f"{opp} – Radnički"
        if g["home_score"] is not None:
            title += f" {g['home_score']}:{g['away_score']}"
        d = g["date"].replace("-", "")
        uid = f"{g['round']}-{g['home']}-{g['away']}-2026-27@kk-radnicki-gorazde"
        ev = ["BEGIN:VEVENT", f"UID:{uid}", f"DTSTAMP:{now}"]
        if g.get("time"):
            hh, mm = g["time"].split(":")
            start = datetime(int(d[:4]), int(d[4:6]), int(d[6:]), int(hh), int(mm))
            end = start + timedelta(hours=2)
            ev += [f"DTSTART;TZID=Europe/Sarajevo:{start:%Y%m%dT%H%M00}", f"DTEND;TZID=Europe/Sarajevo:{end:%Y%m%dT%H%M00}"]
        else:
            nd = (datetime(int(d[:4]), int(d[4:6]), int(d[6:])) + timedelta(days=1)).strftime("%Y%m%d")
            ev += [f"DTSTART;VALUE=DATE:{d}", f"DTEND;VALUE=DATE:{nd}"]
        desc = f"Prvenstvo BiH {SEASON}, {g['round']}. kolo. " + ("Domaća utakmica." if home else "Gostovanje.")
        if not g.get("time"):
            desc += " Vrijeme još nije objavljeno."
        desc += " Izvor: sportdc.net"
        ev += [f"SUMMARY:{ics_escape(title)}", f"DESCRIPTION:{ics_escape(desc)}", "END:VEVENT"]
        out += ev
    out.append("END:VCALENDAR")
    ICS.write_text("\r\n".join(out) + "\r\n", encoding="utf-8")


def main():
    DEBUG.mkdir(exist_ok=True)
    old = json.loads(DATA.read_text(encoding="utf-8")) if DATA.exists() else {}

    st_lines = lines_of(get(STANDINGS_URL))
    (DEBUG / "standings.txt").write_text("\n".join(st_lines), encoding="utf-8")
    standings = parse_standings(st_lines)

    games = []
    for n in range(1, ROUNDS + 1):
        try:
            ls = lines_of(get(ROUND_URL.format(n)))
        except Exception as e:  # noqa: BLE001
            print("round", n, "failed:", e)
            continue
        (DEBUG / f"kolo-{n}.txt").write_text("\n".join(ls), encoding="utf-8")
        games += parse_round(ls, n)

    problems = []
    if len(standings) != len(TEAMS):
        problems.append(f"tabela: našao {len(standings)} od {len(TEAMS)} klubova")
    c = computed(games)
    for s in standings:
        want = [s["played"], s["won"], s["lost"], s["points_for"], s["points_against"]]
        if c[s["team"]] != want:
            problems.append(f"{s['team']}: iz utakmica {c[s['team']]}, tabela {want}")
    if not any(g["home"] == US or g["away"] == US for g in games):
        problems.append("nema utakmica Radničkog")

    if problems:
        print("PROVJERA NIJE PROŠLA, data.json se ne mijenja:")
        for p in problems:
            print(" -", p)
        for k in sorted(DEBUG.glob("kolo-*.txt")):
            ls = k.read_text(encoding="utf-8").split("\n")
            try:
                st = max(i for i, l in enumerate(ls) if l == "26. kolo")
                en = next(i for i, l in enumerate(ls) if i > st and l == "Tabela")
            except (ValueError, StopIteration):
                continue
            print("----", k.name, "----")
            print("|".join(ls[st + 1:en]))
        sys.exit(1)

    # ručne ispravke termina (kad klub potvrdi da izvor griješi); rezultat uvijek iz izvora
    overrides = old.get("overrides", [])
    for o in overrides:
        for g in games:
            if (g["round"], g["home"], g["away"]) == (o["round"], o["home"], o["away"]):
                for f in ("date", "time"):
                    if f in o:
                        g[f] = o[f]

    seen, uniq = set(), []
    for g in sorted(games, key=lambda g: (g["date"], g["time"] or "99")):
        k = (g["round"], g["home"], g["away"])
        if k not in seen:
            seen.add(k); uniq.append(g)

    try:
        nw = news(old.get("news", []))
    except Exception as e:  # noqa: BLE001
        print("news failed:", e)
        nw = old.get("news", [])

    try:
        lg = logos()
    except Exception as e:  # noqa: BLE001
        print("logos failed:", e)
        lg = old.get("logos", {})

    data = {
        "updated": datetime.now(TZ).isoformat(timespec="minutes"),
        "source": "sportdc.net", "league_url": BASE, "season": SEASON, "our_team": US,
        "teams": TEAMS, "games": uniq, "standings": standings, "news": nw,
        "roster": old.get("roster"),  # ručno
        "sponsors": old.get("sponsors", []),  # ručno, podaci od kluba
        "youth": old.get("youth"),  # ručno, podaci od kluba (stranica skola-kosarke.html)
        "logos": lg,  # unosi se ručno iz navedenog izvora
        "overrides": overrides,  # ručno, ispravke termina od kluba
    }
    def core(d):
        return {k: d.get(k) for k in ("games", "standings", "news", "logos", "overrides")}
    write_ics(uniq, TEAMS)
    if core(data) == core(old):
        print("Nema promjena.")
        return
    DATA.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"OK: {len(uniq)} utakmica, {len(standings)} klubova, {len(nw)} vijesti.")


if __name__ == "__main__":
    main()
