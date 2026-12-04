# KK Radnički Goražde – web stranica

Statička stranica kluba (GitHub Pages).

- `index.html` – stranica
- `data/data.json` – podaci koje stranica prikazuje
- `scripts/update.py` – preuzima raspored, rezultate i tabelu sa [sportdc.net](https://sportdc.net/league/6625-prvenstvo-bih) i vijesti sa [basket.ba](https://basket.ba/prvenstvo/)
- `.github/workflows/update-data.yml` – pokreće skriptu nekoliko puta dnevno

Pravilo: podaci se nikad ne izmišljaju. Skripta prihvata rezultate samo ako se tabela izračunata iz utakmica tačno poklapa s objavljenom tabelom; inače ostaju posljednji provjereni podaci.

Ručno pokretanje: Actions → „Ažuriranje podataka” → Run workflow.
