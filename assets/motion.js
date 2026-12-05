/* Pokret i interakcije (bez biblioteka). Poštuje „smanji pokret“ u sistemu. */
(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nav = document.querySelector("nav");
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* traka napretka, meni koji se smanjuje, dugme na vrh, parallax heroja */
  const bar = document.createElement("div"); bar.id = "sprog"; document.body.appendChild(bar);
  const top = document.createElement("button");
  top.id = "totop"; top.type = "button"; top.textContent = "↑";
  const lbl = (window.I18N && window.I18N.lang === "en") ? "Back to top" : "Na vrh";
  top.setAttribute("aria-label", lbl); top.title = lbl;
  top.addEventListener("click", () => scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }));
  document.body.appendChild(top);
  const heroBg = $(".hero .bg"), hero = $(".hero");
  const para = !RM && heroBg && matchMedia("(min-width: 700px) and (pointer: fine)").matches;
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
    nav && nav.classList.toggle("scrolled", y > 40);
    top.classList.toggle("show", y > 700);
    if (para && y < hero.offsetHeight) heroBg.style.transform = `translate3d(0,${y * 0.25}px,0)`;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* skeleton dok se podaci učitavaju */
  const strip = $("#strip"), tb = $("#table tbody"), roster = $("#roster");
  if (strip && !strip.children.length) strip.innerHTML = '<div class="game skel sk"></div>'.repeat(8);
  if (tb && !tb.children.length) tb.innerHTML = `<tr class="skel">${'<td><span class="sk"></span></td>'.repeat(9)}</tr>`.repeat(8);
  if (roster && !roster.children.length) roster.innerHTML = '<div class="pl skel sk"></div>'.repeat(6);
  setTimeout(() => $$(".skel").forEach(e => e.remove()), 12000);

  /* brojanje do vrijednosti */
  const countUp = el => {
    if (RM || el.dataset.counted) return;
    const txt = el.textContent.trim(), m = txt.match(/^([+-]?)(\d+(?:[.,]\d+)?)$/);
    if (!m || /^(19|20)\d\d$/.test(m[2])) return;
    el.dataset.counted = 1;
    const dec = (m[2].split(/[.,]/)[1] || "").length, sepThousands = /^\d{1,3}\.\d{3}$/.test(m[2]);
    const target = sepThousands ? +m[2].replace(".", "") : +m[2].replace(",", ".");
    const fmt = v => sepThousands ? Math.round(v).toLocaleString("de-DE") : v.toFixed(dec);
    const t0 = performance.now(), dur = 1100;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = m[1] + fmt(target * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = txt;
    };
    requestAnimationFrame(step);
  };

  /* pojavljivanje pri skrolanju */
  const SEL = ".band .head,.lcat,.pl:not(.skel),.item,.fact,.hon,.about .atext,.home,.yt,.empty,.band .scroll,.recent>button,.gal-grid>button,.gal-feat,.note.rvn";
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) {
      e.target.classList.add("in");
      $$(".bar b,.fact b", e.target).forEach(countUp);
      if (e.target.matches(".fact")) countUp($("b", e.target));
      io.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: .08 }) : null;
  const tag = root => {
    const list = root.matches && root.matches(SEL) ? [root] : [];
    list.push(...$$(SEL, root));
    for (const el of list) {
      if (el.classList.contains("rv")) continue;
      const sib = [...el.parentElement.children].filter(c => c.matches(SEL));
      el.style.setProperty("--d", Math.min(sib.indexOf(el), 8) * 0.06 + "s");
      el.classList.add("rv");
      io ? io.observe(el) : el.classList.add("in");
    }
    $$("tbody", root).concat(root.tagName === "TBODY" ? [root] : []).forEach(t => [...t.children].forEach((tr, i) => tr.style.setProperty("--i", Math.min(i, 16))));
    $$(".form", root).forEach(f => [...f.children].forEach((s, i) => s.style.setProperty("--i", i)));
  };
  tag(document.body);
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) tag(n.parentElement || n); })
    .observe(document.body, { childList: true, subtree: true });

  /* brojke u prozoru igrača */
  const pd = $("#pdlg");
  if (pd) new MutationObserver(() => { if (pd.open) $$(".st b", pd).forEach(b => { delete b.dataset.counted; countUp(b); }); })
    .observe(pd, { attributes: true, attributeFilter: ["open"] });

  /* aktivni link u meniju dok se skrola (naslovna) */
  const links = $$('.links a[href^="#"]');
  if (links.length && io) {
    const map = new Map(links.map(a => [a.getAttribute("href").slice(1), a]));
    const spy = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) { links.forEach(a => a.classList.remove("on")); map.get(e.target.id)?.classList.add("on"); }
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((a, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* glatki prelaz između stranica (gdje preglednik nema View Transitions) */
  const hasVT = "onpagereveal" in window;
  if (!RM && !hasVT) document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || a.target || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname === location.pathname || !/\.html$|\/$/.test(u.pathname)) return;
    e.preventDefault(); document.documentElement.classList.add("leaving");
    setTimeout(() => { location.href = a.href; }, 160);
  });
  addEventListener("pageshow", e => { if (e.persisted) document.documentElement.classList.remove("leaving"); });
})();
