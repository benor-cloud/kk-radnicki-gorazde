/* BS/EN jezik: izbor se pamti u localStorage. Statični tekst se prevodi po rječniku (ključ = bosanski tekst),
   dinamični tekst u skriptama koristi t(). Imena timova, igrača i naslovi vijesti se ne prevode. */
(() => {
  // Bosančica: uključuje se kad u assets/fonts/ stigne font (BOS_FONT); do tada je opcija skrivena.
  const BOS_FONT = "";
  const MODES = BOS_FONT ? ["bs", "en", "bos"] : ["bs", "en"];
  let L = "bs";
  try { const v = localStorage.getItem("lang"); if (MODES.includes(v)) L = v; } catch (e) {}
  const EN = {
    // meni i zajedničko
    "Glavna navigacija": "Main navigation",
    "Utakmice": "Games", "Tabela": "Standings", "Vijesti": "News", "Tim": "Team", "Statistika": "Stats",
    "Škola košarke": "Basketball school", "Klub": "Club",
    "Grb KK Radnički Goražde": "KK Radnički Goražde crest",
    "Grbovi Grada Goražda i Bosansko-podrinjskog kantona": "Coats of arms of the City of Goražde and the Bosnian-Podrinje Canton",
    "Goražde, Bosna i Hercegovina": "Goražde, Bosnia and Herzegovina",
    "Podaci trenutno nisu dostupni": "Data is currently unavailable",
    "Podaci trenutno nisu dostupni.": "Data is currently unavailable.",
    // naslovna
    "Sljedeća utakmica": "Next game",
    "Učitavanje rasporeda…": "Loading schedule…",
    "Raspored": "Schedule",
    "Podaci ažurirani:": "Data updated:",
    "Rezultati i raspored": "Results and schedule",
    "Sve utakmice": "All games",
    "Pretplati se na raspored Radničkog u svom kalendaru": "Subscribe to Radnički's schedule in your calendar",
    "Dodaj raspored u kalendar": "Add schedule to calendar",
    "Google kalendar": "Google Calendar",
    "Prethodne utakmice": "Previous games", "Sljedeće utakmice": "Next games",
    "Prvenstvo BiH 2026/27": "BiH Championship 2026/27", "Prvenstvo BiH": "BiH Championship",
    "Zvanični poredak": "Official standings",
    "U": "GP", "P": "W", "I": "L", "Dato": "PF", "Prim.": "PA", "Razl.": "Diff", "Bod": "Pts",
    "Pobjede": "Wins", "Porazi": "Losses", "Postignuti koševi": "Points for",
    "Primljeni koševi": "Points against", "Koš razlika": "Point difference", "Bodovi": "Points",
    "Klikni na naslov kolone za sortiranje. Ponovni klik obrće redoslijed, a # vraća zvanični poredak.":
      "Click a column header to sort. Click again to reverse the order; # restores the official standings.",
    "Naša sezona": "Our season",
    "Tim 2026/27": "Team 2026/27",
    "Statistika igrača": "Player stats",
    "Igrač": "Player", "Poz.": "Pos.", "Vis.": "Ht.", "Drž.": "Nat.", "God.": "Age", "Ut.": "GP",
    "Min": "Min", "Poe.": "Pts", "Sk.": "Reb", "As.": "Ast",
    "Minuta po utakmici": "Minutes per game", "Poena po utakmici": "Points per game",
    "Skokova po utakmici": "Rebounds per game", "Asistencija po utakmici": "Assists per game",
    "Klikni na naslov kolone za sortiranje. Crtica znači da podatak nije poznat.":
      "Click a column header to sort. A dash means the information is not known.",
    "Automatske vijesti uskoro": "News coming soon",
    "Ovdje će se prikazivati najnovije vijesti o klubu.": "The latest club news will appear here.",
    "O klubu": "About the club",
    "Godina osnivanja kluba u Goraždu.": "The year the club was founded in Goražde.",
    "Prvak A1 lige i plasman u Prvenstvo BiH.": "A1 League champion and promotion to the BiH Championship.",
    "Mjesta u Gradskoj dvorani „Mirsad Hurić”.": "Seats in the “Mirsad Hurić” City Hall.",
    "Grb Grada Goražda": "Coat of arms of the City of Goražde",
    "Grb Bosansko-podrinjskog kantona Goražde": "Coat of arms of the Bosnian-Podrinje Canton Goražde",
    "Grad Goražde": "City of Goražde",
    "Bosansko-podrinjski kanton Goražde": "Bosnian-Podrinje Canton Goražde",
    "Grbovi grada i kantona nose se na dresu kluba.": "The city and canton coats of arms are worn on the club's jersey.",
    "Sponzori i partneri": "Sponsors and partners",
    "Domaćin": "Home", "Gost": "Away", "Vrijeme uskoro": "Time TBA",
    "dana": "days", "sati": "hrs", "min": "min",
    "Raspored narednih utakmica još nije objavljen": "The schedule of upcoming games has not been published yet",
    "Završeno": "Final", "Bez rezultata": "No result", "Uskoro": "Upcoming",
    "Prosjek po utakmici": "Average per game", "Postignuto": "Scored", "Primljeno": "Conceded",
    "Rezultati po kolima": "Results by round", "Kapiten": "Captain",
    "Stručni štab:": "Coaching staff:", "Spisak igrača uskoro.": "Roster coming soon.",
    "Bek": "Guard", "Krilo": "Forward", "Centar": "Center", "Krilni centar": "Power forward", "Plejmejker": "Point guard",
    // škola košarke
    "Škola košarke · KK Radnički Goražde": "Basketball school · KK Radnički Goražde",
    "Mlađi timovi kluba, termini treninga, planovi i upis u školu košarke.":
      "The club's youth teams, training times, plans and enrolment in the basketball school.",
    "Selekcije i treninzi": "Teams and training", "Plan i događaji": "Plans and events",
    "Upis u školu košarke": "Basketball school enrolment",
    "Termini treninga uskoro.": "Training times coming soon.",
    "Trener:": "Coach:", "Takmičenje:": "Competition:",
    "Podaci o selekcijama uskoro": "Team information coming soon",
    "Ovdje će biti mlađi timovi kluba (uzrasti), termini treninga i treneri, čim ih klub objavi.":
      "The club's youth teams (age groups), training times and coaches will appear here as soon as the club publishes them.",
    "Ko se može upisati:": "Who can enrol:", "Mjesto:": "Location:", "Članarina:": "Membership fee:",
    "Kontakt za upis:": "Enrolment contact:",
    "Informacije o upisu uskoro": "Enrolment information coming soon",
    "Uzrast, mjesto, članarina i kontakt za upis biće objavljeni ovdje.":
      "Age groups, location, fee and enrolment contact will be published here.",
  };
  const t = s => (L === "en" && EN[s]) || s;
  const I18N = {
    lang: L === "en" ? "en" : "bs", mode: L, t,
    locale: L === "en" ? "en-GB" : "bs-BA",
    M: L === "en" ? ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"]
                  : ["JAN","FEB","MAR","APR","MAJ","JUN","JUL","AUG","SEP","OKT","NOV","DEC"],
    MG: L === "en" ? ["January","February","March","April","May","June","July","August","September","October","November","December"]
                   : ["januar","februar","mart","april","maj","juni","juli","august","septembar","oktobar","novembar","decembar"],
    DN: L === "en" ? ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]
                   : ["Nedjelja","Ponedjeljak","Utorak","Srijeda","Četvrtak","Petak","Subota"],
  };
  window.I18N = I18N;
  document.documentElement.lang = L === "en" ? "en" : "bs";

  // prekidač u meniju
  const nav = document.querySelector("nav .wrap");
  if (nav) {
    const LBL = { bs: ["BS", "Bosanski"], en: ["EN", "English"], bos: ["БОС", "Bosančica"] };
    const g = document.createElement("div");
    g.className = "lang"; g.setAttribute("role", "group"); g.setAttribute("aria-label", L === "en" ? "Language" : "Jezik");
    for (const m of MODES) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = LBL[m][0]; b.title = LBL[m][1]; b.setAttribute("aria-label", LBL[m][1]);
      b.setAttribute("aria-pressed", String(m === L));
      if (m === "bos") b.classList.add("bosf");
      b.addEventListener("click", () => {
        if (m === L) return;
        try { localStorage.setItem("lang", m); } catch (e) {}
        location.reload();
      });
      g.appendChild(b);
    }
    nav.appendChild(g);
  }
  if (L === "bos") {
    const st = document.createElement("style");
    st.textContent = `@font-face{font-family:"Bosancica";src:url("${BOS_FONT}") format("woff2");font-display:swap}
      body,h1,h2,h3,.brand,.kicker{font-family:"Bosancica",sans-serif!important}`;
    document.head.appendChild(st);
    const MAP = { "dž":"џ","Dž":"Џ","DŽ":"Џ","lj":"љ","Lj":"Љ","LJ":"Љ","nj":"њ","Nj":"Њ","NJ":"Њ" };
    const ONE = { a:"а",b:"б",c:"ц",č:"ч",ć:"ћ",d:"д",đ:"ђ",e:"е",f:"ф",g:"г",h:"х",i:"и",j:"ј",k:"к",l:"л",m:"м",n:"н",o:"о",p:"п",r:"р",s:"с",š:"ш",t:"т",u:"у",v:"в",z:"з",ž:"ж" };
    const tr = str => str.replace(/d[žŽ]|D[žŽ]|[lLnN][jJ]|[a-zA-ZčćđšžČĆĐŠŽ]/g, ch => {
      if (MAP[ch]) return MAP[ch];
      const lo = ch.toLowerCase(), c = ONE[lo];
      return c ? (ch === lo ? c : c.toUpperCase()) : ch;
    });
    // ne transliterira: imena igrača/štaba (data-nt), latinične kratice klubova u traci, skripte/stilovi
    const skip = n => { const e = n.parentElement; return !e || e.closest("[data-nt],script,style,.game b,.lang,.credit"); };
    const run = root => {
      if (root.nodeType === 3) { if (!skip(root)) root.nodeValue = tr(root.nodeValue); return; }
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) if (!skip(n)) n.nodeValue = tr(n.nodeValue);
    };
    run(document.body);
    document.title = tr(document.title);
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) run(n); })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (L !== "en") return;

  // statični tekst
  document.title = t(document.title);
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const s = n.nodeValue.trim();
    if (s && EN[s]) n.nodeValue = n.nodeValue.replace(s, EN[s]);
  }
  for (const el of document.querySelectorAll("[title],[aria-label],[alt]"))
    for (const a of ["title", "aria-label", "alt"]) {
      const v = el.getAttribute(a);
      if (v && EN[v]) el.setAttribute(a, EN[v]);
    }
})();
