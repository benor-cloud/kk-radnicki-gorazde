/* Galerija sa klupskog Instagrama (data/gallery.json, puni ga scripts/instagram.py).
   Dok nema objava: link „Galerija“ i traka „Zadnje objave“ su skriveni, a stranica galerije pokazuje prazno stanje. */
(() => {
  const I = window.I18N || { t: s => s, lang: "bs", MG: [] };
  const t = I.t, EN = I.lang === "en";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const fmt = d => { if (!d) return ""; const [y, m, dd] = d.split("-").map(Number); return EN ? `${dd} ${I.MG[m - 1]} ${y}` : `${dd}. ${I.MG[m - 1]} ${y}.`; };
  const short = (s, n) => { s = (s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s; };

  const css = document.createElement("style");
  css.textContent = `
  .gal-feat{display:grid;grid-template-columns:minmax(0,460px) minmax(0,1fr);gap:28px;align-items:center;margin-bottom:28px}
  @media(max-width:820px){.gal-feat{grid-template-columns:1fr}}
  .gal-feat button,.gal-grid button,.recent button{all:unset;cursor:pointer;display:block;position:relative;border-radius:12px;overflow:hidden;background:#0b140d}
  .gal-feat button:focus-visible,.gal-grid button:focus-visible,.recent button:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
  .gal-feat img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block}
  .gal-feat .cap{font-size:17px;line-height:1.55;white-space:pre-line;max-height:16em;overflow:hidden}
  .gal-feat .dt,.recent .dt{color:var(--soft);font-size:14px;margin-bottom:8px}
  .gal-grid,.recent{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(46%,220px),1fr));gap:12px}
  .recent{grid-template-columns:repeat(4,minmax(0,1fr))}@media(max-width:700px){.recent{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .gal-grid img,.recent img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;transition:transform .25s}
  .gal-grid button:hover img,.recent button:hover img{transform:scale(1.04)}
  .gbadge{position:absolute;top:8px;right:8px;background:rgba(0,0,0,.6);color:#fff;border-radius:6px;font:700 12px/1 Barlow,sans-serif;padding:4px 6px}
  .recent .rc{position:absolute;inset:auto 0 0 0;padding:28px 10px 8px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;font-size:13px;line-height:1.3}
  #glb{border:0;padding:0;background:transparent;max-width:100vw;max-height:100vh;width:min(96vw,1100px)}
  #glb::backdrop{background:rgba(3,8,4,.9)}
  #glb .in{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);background:var(--bg,#fff);border-radius:14px;overflow:hidden;max-height:92vh}
  @media(max-width:820px){#glb .in{grid-template-columns:1fr;overflow:auto}}
  #glb .ph{position:relative;background:#000;display:flex;align-items:center;justify-content:center;min-height:240px}
  #glb .ph img{max-width:100%;max-height:92vh;display:block;object-fit:contain}
  @media(max-width:820px){#glb .ph img{max-height:62vh}}
  #glb .tx{padding:18px 20px;overflow:auto;white-space:pre-line;font-size:15px;line-height:1.55}
  #glb .tx .dt{color:var(--soft);font-size:14px;margin-bottom:10px;white-space:normal}
  #glb .x{position:fixed;top:12px;right:12px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:26px;cursor:pointer;z-index:3}
  #glb .nv{position:absolute;top:50%;transform:translateY(-50%);width:40px;height:40px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;font-size:24px;cursor:pointer}
  #glb .nv.p{left:8px}#glb .nv.n{right:8px}
  #glb .ct{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);color:#fff;background:rgba(0,0,0,.55);border-radius:10px;padding:3px 8px;font-size:12px}`;
  document.head.appendChild(css);

  let P = [], cur = 0, idx = 0, dlg;
  const ensureDlg = () => {
    if (dlg) return dlg;
    dlg = document.createElement("dialog");
    dlg.id = "glb";
    dlg.setAttribute("aria-label", t("Galerija"));
    dlg.innerHTML = `<button type="button" class="x" aria-label="${esc(t("Zatvori"))}">×</button><div class="in"><div class="ph"></div><div class="tx"></div></div>`;
    document.body.appendChild(dlg);
    dlg.querySelector(".x").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", e => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
    return dlg;
  };
  const step = d => {
    const imgs = P[cur].images;
    if (idx + d >= 0 && idx + d < imgs.length) idx += d;
    else if (cur + d >= 0 && cur + d < P.length) { cur += d; idx = d > 0 ? 0 : P[cur].images.length - 1; }
    else return;
    draw();
  };
  const draw = () => {
    const p = P[cur], im = p.images[idx], n = p.images.length;
    const ph = dlg.querySelector(".ph");
    ph.innerHTML = `<img src="${esc(im.src)}" alt="">${(cur > 0 || idx > 0) ? `<button type="button" class="nv p" aria-label="${esc(t("Prethodna"))}">‹</button>` : ""}${(cur < P.length - 1 || idx < n - 1) ? `<button type="button" class="nv n" aria-label="${esc(t("Sljedeća"))}">›</button>` : ""}${n > 1 ? `<span class="ct">${idx + 1} / ${n}</span>` : ""}`;
    ph.querySelector(".p")?.addEventListener("click", () => step(-1));
    ph.querySelector(".n")?.addEventListener("click", () => step(1));
    dlg.querySelector(".tx").innerHTML = `<div class="dt">${esc(fmt(p.date))}${im.video ? " · " + esc(t("Video")) : ""}</div>${esc(p.caption)}`;
  };
  const open = (i, k = 0) => { ensureDlg(); cur = i; idx = k; draw(); dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", ""); };
  const badge = p => p.images.length > 1 ? `<span class="gbadge">1/${p.images.length}</span>` : p.images[0].video ? `<span class="gbadge">▶</span>` : "";

  // drugi skriptovi (npr. kartica igrača) čitaju objave preko window.GAL.ready i otvaraju ih s GAL.open(i, k)
  const ready = fetch("data/gallery.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : null).catch(() => null)
    .then(G => (P = (G && G.posts || []).filter(p => p.images && p.images.length)));
  window.GAL = { ready, open: (i, k) => { if (P[i]) open(i, k || 0); } };
  ready.then(() => {
    if (P.length) for (const a of document.querySelectorAll("[data-gal]")) a.hidden = false;
    const recent = document.getElementById("recent");
    if (recent && P.length) {
      recent.innerHTML = P.slice(0, 4).map((p, i) => `<button type="button" data-gi="${i}" aria-label="${esc(short(p.caption, 80) || t("Objava"))}"><img src="${esc(p.images[0].thumb)}" alt="" loading="lazy">${badge(p)}<span class="rc">${esc(fmt(p.date))}</span></button>`).join("");
      document.getElementById("objave").hidden = false;
    }
    const feat = document.getElementById("gfeat"), grid = document.getElementById("ggrid");
    if (feat && grid) {
      if (!P.length) { document.getElementById("gempty").hidden = false; return; }
      const p = P[0];
      feat.innerHTML = `<button type="button" data-gi="0" aria-label="${esc(short(p.caption, 80) || t("Objava"))}"><img src="${esc(p.images[0].src)}" alt="">${badge(p)}</button><div><div class="dt">${esc(fmt(p.date))}</div><div class="cap">${esc(p.caption)}</div></div>`;
      grid.innerHTML = P.slice(1).map((p, i) => `<button type="button" data-gi="${i + 1}" aria-label="${esc(short(p.caption, 80) || t("Objava"))}"><img src="${esc(p.images[0].thumb)}" alt="" loading="lazy">${badge(p)}</button>`).join("");
      feat.hidden = false;
    }
    document.addEventListener("click", e => { const b = e.target.closest("[data-gi]"); if (b) open(+b.dataset.gi); });
  });
})();
