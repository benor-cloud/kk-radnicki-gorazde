# KK Radnički Goražde – web stranica

Statička stranica kluba (GitHub Pages).

- `index.html` – stranica
- `data/data.json` – podaci koje stranica prikazuje
- `scripts/update.py` – preuzima raspored, rezultate i tabelu sa [sportdc.net](https://sportdc.net/league/6625-prvenstvo-bih) i vijesti sa [basket.ba](https://basket.ba/prvenstvo/)
- `.github/workflows/update-data.yml` – pokreće skriptu nekoliko puta dnevno

Pravilo: podaci se nikad ne izmišljaju. Skripta prihvata rezultate samo ako se tabela izračunata iz utakmica tačno poklapa s objavljenom tabelom; inače ostaju posljednji provjereni podaci.

Ručno pokretanje: Actions → „Ažuriranje podataka” → Run workflow.

## Galerija (Instagram)

`scripts/instagram.py` preuzima zadnje objave sa klupskog Instagrama u `data/gallery.json` i `assets/gallery/`.
Radi tek kad se u GitHubu (Settings → Secrets and variables → Actions) doda secret `IG_TOKEN`
(token iz Meta aplikacije, „Instagram API with Instagram login“). Za token preko Facebook stranice
(počinje s `EAA`) treba i `IG_USER_ID`. Bez tokena korak se preskače, a Galerija i „Zadnje objave“ se ne prikazuju.
Iz objava se ništa ne upisuje u tim ni u druge podatke.
