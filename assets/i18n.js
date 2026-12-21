/* BS/EN jezik: izbor se pamti u localStorage. Statični tekst se prevodi po rječniku (ključ = bosanski tekst),
   dinamični tekst u skriptama koristi t(). Imena timova, igrača i naslovi vijesti se ne prevode. */
(() => {
  // Bosančica: font „Bosancica Drina“ (CC0, PPU „Drinski mališani“ Goražde) piše latinicu kao bosančicu.
  const BOS_FONT = "assets/fonts/BosancicaDrina-Regular.woff2?v=70";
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
    "Pozicija": "Position", "Visina": "Height", "Nacionalnost": "Nationality", "Godine": "Age", "Rođen": "Born",
    "Stručni štab": "Coaching staff", "Zatvori": "Close",
    "Datum rođenja": "Date of birth", "Sezona": "Season", "Takmičenje": "Competition", "Ef.": "Eff",
    "Poena": "Points", "Skokova": "Rebounds", "Asistencija": "Assists", "Minuta": "Minutes", "Utakmica": "Games",
    "Statistika karijere": "Career stats", "Klupska takmičenja": "Club competitions", "Reprezentacija": "National team",
    "Fotografije": "Photos", "Otvori fotografiju": "Open photo",
    "Statistika za ovog igrača još nije objavljena.": "Stats for this player have not been published yet.",
    "Glavni sponzor": "Main sponsor", "Sponzor": "Sponsor", "Glavni sponzori": "Main sponsors",
    "Galerija": "Gallery", "Zadnje objave": "Latest posts", "Cijela galerija": "Full gallery",
    "Galerija · KK Radnički Goražde": "Gallery · KK Radnički Goražde",
    "Zadnje objave i fotografije kluba.": "The club's latest posts and photos.",
    "Galerija uskoro": "Gallery coming soon",
    "Ovdje će se prikazivati zadnje objave i fotografije sa klupskog Instagrama.": "The latest posts and photos from the club's Instagram will appear here.",
    "Prethodna": "Previous", "Sljedeća": "Next", "Objava": "Post", "Video": "Video",
    "KK Radnički Goražde je profesionalni košarkaški klub iz Goražda, osnovan 2010. godine.": "KK Radnički Goražde is a professional basketball club from Goražde, founded in 2010.",
    "Klub je počeo u drugom rangu takmičenja i postepeno se probijao prema vrhu. U sezoni 2023/24. osvojio je A1 ligu i 2024. godine izborio Prvenstvo Bosne i Hercegovine, najviši rang takmičenja.": "The club started in the second tier and gradually worked its way up. In the 2023/24 season it won the A1 League, and in 2024 it earned promotion to the Championship of Bosnia and Herzegovina, the top tier.",
    "Radnički je najuspješniji košarkaški klub u Goraždu. Domaće utakmice igra u Gradskoj dvorani „Mirsad Hurić”, a glavni sponzori kluba su": "Radnički is the most successful basketball club in Goražde. It plays its home games in the “Mirsad Hurić” City Hall, and the club's main sponsors are",
    "i": "and",
    "Uspjesi": "Honours", "Prvak A1 lige 2023/24.": "A1 League champion, 2023/24",
    "Prvak regularnog dijela A1 lige, Grupa Jug, 2024.": "A1 League regular season winner, Group South, 2024",
    "Drugo mjesto u regularnom dijelu A1 lige 2018.": "A1 League regular season runner-up, 2018",
    "Polufinale A1 lige 2018.": "A1 League semi-finals, 2018",
    "Bek": "Guard", "Krilo": "Forward", "Centar": "Center", "Krilni centar": "Power forward", "Plejmejker": "Point guard",
    // škola košarke
    "Škola košarke · KK Radnički Goražde": "Basketball school · KK Radnički Goražde",
    "Mlađi timovi kluba, termini treninga, planovi i upis u školu košarke.":
      "The club's youth teams, training times, plans and enrolment in the basketball school.",
    "Selekcije i treninzi": "Teams and training", "Plan i događaji": "Plans and events",
    "Upis u školu košarke": "Basketball school enrolment",
    "Termini treninga uskoro.": "Training times coming soon.",
    "Trener:": "Coach:", "Trener": "Head coach", "Takmičenje:": "Competition:",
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
    const LBL = { bs: ["BS", "Bosanski"], en: ["EN", "English"], bos: ["BOS", "Bosančica"] };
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
        document.documentElement.classList.add("leaving");
        setTimeout(() => location.reload(), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 160);
      });
      g.appendChild(b);
    }
    nav.appendChild(g);
  }
  // stil za dugme i bosančica način (velika slova = kaligrafija, kao na stranici obdaništa)
  const st = document.createElement("style");
  st.textContent = `@font-face{font-family:"Bosancica Drina";src:url("${BOS_FONT}") format("woff2");font-display:swap}
    nav .lang .bosf{font-family:"Bosancica Drina",sans-serif;font-size:14px;letter-spacing:.04em}
    html.bos body :is(h1,h2,h3,h4,p,a,span,b,small,div,button,th,td,figcaption,label,li,abbr,caption){font-family:"Bosancica Drina",Barlow,sans-serif!important;text-transform:uppercase!important;letter-spacing:.02em!important;font-weight:normal!important}
    html.bos body :is([data-nt],[data-nt] *,.credit,.lang button:not(.bosf)){font-family:Barlow,sans-serif!important;text-transform:none!important;letter-spacing:normal!important}
    html.bos .links a{padding:10px 8px;font-size:15px}html.bos nav .brand span{font-size:19px}`;
  document.head.appendChild(st);
  if (L === "bos") document.documentElement.classList.add("bos");
  // Wikipedia u podnožju: EN -> engleski članak; BS i bosančica -> bosanski članak kad postoji (WIKI_BS), inače engleski
  const WIKI_BS = "";
  if (L !== "en" && WIKI_BS) for (const a of document.querySelectorAll("a[data-wiki]")) a.href = WIKI_BS;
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
