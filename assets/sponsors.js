/* Sponzori: traka iznad podnožja na svim stranicama. Podaci su u data/data.json "sponsors" (ručno, samo od kluba):
   [{ "name": "..." (može i bez naziva), "url": "https://...", "logo": "assets/sponsors/ime.svg", "tier": "main" | "partner" }]
   Glavni sponzori (tier "main") stoje fiksno, ostali se vrte u traci. Logo se prikazuje u jednoj boji (maska),
   pa treba fajl s providnom pozadinom (SVG ili PNG). Bez logoa ispisuje se naziv. Bez sponzora traka se ne prikazuje. */
(() => {
  const I = window.I18N || { t: s => s }, t = I.t;
  const foot = document.querySelector("footer");
  if (!foot) return;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const css = document.createElement("style");
  css.textContent = `
  .spb{background:#081009;color:#e2f5e2;border-top:1px solid #16281b;padding:22px max(5vw,16px) 20px;overflow:hidden}
  .spb .sp-in{max-width:1240px;margin:0 auto;display:flex;align-items:center;gap:clamp(18px,3vw,40px)}
  .spb .sp-lb{display:block;font:600 11px/1.2 Barlow,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6f9475;margin-bottom:10px;white-space:nowrap}
  .spb .sp-main{flex:none;display:flex;flex-direction:column}
  .spb .sp-main .sp-row{display:flex;gap:28px;align-items:center}
  .spb .sp{display:flex;align-items:center;justify-content:center;color:#eef6ef;opacity:.85;text-decoration:none;transition:opacity .2s,color .2s}
  .spb a.sp:hover,.spb a.sp:focus-visible{opacity:1;color:#fff}
  .spb .sp .sp-lg{display:block;background:currentColor;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}
  .spb .sp-main .sp-lg{height:60px;width:calc(60px * var(--r,3));max-width:360px}
  .spb .sp-wm{font:800 30px/1 "Barlow Condensed",sans-serif;letter-spacing:.02em;text-transform:uppercase;white-space:nowrap}
  .spb .sp-others{flex:1;min-width:0;border-left:1px solid #1d3022;padding-left:clamp(18px,3vw,40px)}
  .spb .sp-mq{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
  .spb .sp-tr{display:flex;width:max-content;animation:spmq var(--d,30s) linear infinite}
  .spb .sp-mq:hover .sp-tr,.spb .sp-mq:focus-within .sp-tr{animation-play-state:paused}
  .spb .sp-set{display:flex;align-items:center;gap:clamp(28px,4vw,56px);padding-right:clamp(28px,4vw,56px)}
  .spb .sp-others .sp-lg{height:46px;width:calc(46px * var(--r,2));max-width:170px}
  .spb .sp-others .sp-wm{font-size:20px}
  .spb.solo .sp-in{justify-content:center}.spb.solo .sp-main{align-items:center}
  @keyframes spmq{to{transform:translateX(-50%)}}
  @media(max-width:760px){.spb .sp-main .sp-row{flex-wrap:wrap;justify-content:center;gap:16px 24px}.spb .sp-main .sp-lg{height:44px;width:calc(44px * var(--r,3));max-width:44vw}.spb .sp-others .sp-lg{height:38px;width:calc(38px * var(--r,2))}.spb .sp-in{flex-direction:column;align-items:stretch;gap:16px}.spb .sp-main{align-items:center}.spb .sp-main .sp-lb{text-align:center}.spb .sp-others{border-left:0;padding-left:0;border-top:1px solid #1d3022;padding-top:14px}.spb .sp-others .sp-lb{text-align:center}}
  @media(prefers-reduced-motion:reduce){.spb .sp-tr{animation:none;width:auto}.spb .sp-set{flex-wrap:wrap;justify-content:center;padding-right:0;row-gap:16px}.spb .sp-set[aria-hidden]{display:none}.spb .sp-mq{-webkit-mask-image:none;mask-image:none}}`;
  document.head.appendChild(css);

  const item = s => {
    const nm = s.name || t("Sponzor");
    const inner = s.logo ? `<span class="sp-lg" data-src="${esc(s.logo)}" style="--m:url('${esc(s.logo)}')" role="img" aria-label="${esc(nm)}"></span>` : `<span class="sp-wm" data-nt>${esc(nm)}</span>`;
    return s.url ? `<a class="sp" href="${esc(s.url)}" target="_blank" rel="noopener" title="${esc(nm)}">${inner}</a>` : `<span class="sp" title="${esc(nm)}">${inner}</span>`;
  };
  fetch("data/data.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : null).catch(() => null).then(D => {
    const SP = (D && D.sponsors || []).filter(s => s && (s.name || s.logo));
    if (!SP.length) return;
    const main = SP.filter(s => s.tier === "main"), rest = SP.filter(s => s.tier !== "main");
    const band = document.createElement("section");
    band.className = rest.length ? "spb" : "spb solo"; band.id = "sponzori"; band.setAttribute("aria-label", t("Sponzori i partneri"));
    let html = "";
    if (main.length) html += `<div class="sp-main"><span class="sp-lb">${esc(t(main.length > 1 ? "Glavni sponzori" : "Glavni sponzor"))}</span><div class="sp-row">${main.map(item).join("")}</div></div>`;
    if (rest.length) {
      // dva ista niza jedan za drugim: traka se pomjera za pola dužine pa se ponavlja bez šava
      const set = rest.map(item).join(""), reps = Math.max(1, Math.ceil(8 / rest.length));
      const one = set.repeat(reps);
      html += `<div class="sp-others"><span class="sp-lb">${esc(t("Sponzori i partneri"))}</span><div class="sp-mq"><div class="sp-tr" style="--d:${Math.max(18, rest.length * reps * 4)}s"><div class="sp-set">${one}</div><div class="sp-set" aria-hidden="true">${one.replace(/<a /g, '<a tabindex="-1" ')}</div></div></div></div>`;
    }
    band.innerHTML = `<div class="sp-in">${html}</div>`;
    foot.parentNode.insertBefore(band, foot);
    // širina logoa prema njegovom omjeru, da svi imaju istu visinu
    for (const s of SP) if (s.logo) { const im = new Image(); im.onload = () => { for (const el of band.querySelectorAll(".sp-lg")) if (el.dataset.src === s.logo) el.style.setProperty("--r", (im.naturalWidth / im.naturalHeight).toFixed(3)); }; im.src = s.logo; }
  });
})();
