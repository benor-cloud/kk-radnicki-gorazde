#!/usr/bin/env python3
"""Preuzima zadnje objave sa klupskog Instagrama za Galeriju (data/gallery.json + assets/gallery/).

Radi samo kad su postavljeni GitHub secreti:
  IG_TOKEN    pristupni token (obavezno)
  IG_USER_ID  Instagram ID naloga (potreban samo za token preko Facebook stranice, "EAA...")

Token koji počinje s "IG" (Instagram API with Instagram Login) ide na graph.instagram.com,
ostali (Facebook Login / stranica) na graph.facebook.com.

Bez tokena ili kad API vrati grešku: ništa se ne mijenja i skripta završava bez greške,
tako da ostatak ažuriranja (utakmice, tabela, vijesti) uvijek radi.
Slike se snimaju u repozitorij jer Instagramovi linkovi do slika ističu nakon nekoliko dana.
Iz objava se ništa ne upisuje u tim ni u druge podatke.
"""
import io
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "gallery.json"
IMG_DIR = ROOT / "assets" / "gallery"
API_VERSION = "v26.0"
KEEP = 24          # koliko zadnjih objava čuvamo
MAX_IMAGES = 10    # najviše slika po objavi (carousel)
BIG, THUMB = 1080, 480


def log(*a):
    print("[instagram]", *a, flush=True)


def api(host, path, token, versioned=True, **params):
    params["access_token"] = token
    base = f"https://{host}/{API_VERSION}" if versioned else f"https://{host}"
    r = requests.get(f"{base}/{path}", params=params, timeout=30)
    if r.status_code != 200:
        # ne ispisujemo token; samo poruku greške
        try:
            msg = r.json().get("error", {}).get("message", "")
        except ValueError:
            msg = r.text[:200]
        raise RuntimeError(f"HTTP {r.status_code}: {msg}")
    return r.json()


def save_image(url, base):
    from PIL import Image  # pillow
    r = requests.get(url, timeout=60)
    r.raise_for_status()
    im = Image.open(io.BytesIO(r.content)).convert("RGB")
    w, h = im.size
    out = {}
    for suffix, size in (("", BIG), ("-t", THUMB)):
        x = im.copy()
        x.thumbnail((size, size * 2))
        p = IMG_DIR / f"{base}{suffix}.webp"
        x.save(p, "WEBP", quality=82)
        out["src" if not suffix else "thumb"] = "assets/gallery/" + p.name
    out["w"], out["h"] = w, h
    return out


def main():
    token = os.environ.get("IG_TOKEN", "").strip()
    if not token:
        log("IG_TOKEN nije postavljen, galerija se preskače.")
        return 0
    user = os.environ.get("IG_USER_ID", "").strip()
    host = "graph.instagram.com" if token.startswith("IG") else "graph.facebook.com"
    if host == "graph.facebook.com" and not user:
        log("Za Facebook token treba i IG_USER_ID, galerija se preskače.")
        return 0
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {"posts": []}
    try:
        if host == "graph.instagram.com":
            # produži token (60 dana); radi samo za tokene starije od 24 h, greška ovdje nije bitna
            try:
                rr = api(host, "refresh_access_token", token, versioned=False, grant_type="ig_refresh_token")
                days = int(rr.get("expires_in", 0)) // 86400
                log(f"token produžen, važi još oko {days} dana")
                if rr.get("access_token") and rr["access_token"] != token:
                    log("UPOZORENJE: Instagram je vratio novi token; ažurirajte IG_TOKEN secret prije isteka.")
            except RuntimeError as e:
                log("produženje tokena nije uspjelo:", e)
        fields = ("id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,"
                  "children{media_type,media_url,thumbnail_url}")
        data = api(host, f"{user or 'me'}/media", token, fields=fields, limit=KEEP)["data"]
    except Exception as e:  # noqa: BLE001
        log("Instagram API greška, galerija ostaje kakva je:", e)
        return 0

    IMG_DIR.mkdir(parents=True, exist_ok=True)
    prev = {p["id"]: p for p in old.get("posts", [])}
    posts = []
    for m in data[:KEEP]:
        pid = str(m["id"])
        if pid in prev and prev[pid].get("images") and all((ROOT / i["src"]).exists() for i in prev[pid]["images"]):
            p = dict(prev[pid])
            p["caption"] = (m.get("caption") or "").strip()  # caption se može naknadno urediti
            posts.append(p)
            continue
        items = m.get("children", {}).get("data") if m.get("media_type") == "CAROUSEL_ALBUM" else [m]
        imgs = []
        for k, c in enumerate((items or [])[:MAX_IMAGES]):
            url = c.get("thumbnail_url") if c.get("media_type") == "VIDEO" else c.get("media_url")
            if not url:
                continue
            try:
                imgs.append({**save_image(url, f"{pid}-{k}"), "video": c.get("media_type") == "VIDEO"})
            except Exception as e:  # noqa: BLE001
                log("slika nije preuzeta:", pid, k, e)
        if not imgs:
            continue
        posts.append({
            "id": pid,
            "date": m.get("timestamp", "")[:10],
            "timestamp": m.get("timestamp", ""),
            "caption": (m.get("caption") or "").strip(),
            "type": m.get("media_type", ""),
            "permalink": m.get("permalink", ""),
            "images": imgs,
        })

    # obriši slike objava koje više ne čuvamo
    keep = {i[k] for p in posts for i in p["images"] for k in ("src", "thumb")}
    for f in IMG_DIR.glob("*.webp"):
        if "assets/gallery/" + f.name not in keep:
            f.unlink()

    new = {"source": "Instagram (Meta Graph API)", "posts": posts}
    if new["posts"] == old.get("posts"):
        log("Nema novih objava.")
        return 0
    new["updated"] = datetime.now(timezone.utc).isoformat(timespec="minutes")
    OUT.write_text(json.dumps(new, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    log(f"snimljeno {len(posts)} objava")
    return 0


if __name__ == "__main__":
    sys.exit(main())
