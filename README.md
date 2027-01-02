# kirun-landing

Landing page pubbliche degli eventi KiRun, pubblicate su **https://go.ki-run.it** via GitHub Pages.

## Come funziona

- I dati vivono in Airtable ("KiRun — Operations" → Eventi + Servizi Evento). Questo repo
  contiene solo l'output HTML e gli asset: **nessuna logica di business**.
- Il workflow n8n **"KiRun — Landing Builder"** legge Airtable, renderizza `templates/evento.html`
  e committa qui. Ogni publish è un commit: la storia git è l'audit trail di cosa era
  online e quando. Rollback = revert.
- `landing_status` su Airtable è il gate: `pubblicata` → `/eventi/<slug>/`,
  `pronta_per_verifica` → `/anteprima/<slug>/` (noindex), `ritirata` → pagina di cortesia.

## Chi scrive dove

| Percorso | Chi lo tocca |
| --- | --- |
| `eventi/`, `anteprima/` | **Solo n8n** (output del builder — non editare a mano) |
| `templates/`, `assets/`, `docs/` | Persone (Roberto + Claude Code) |
| `scripts/` | Implementazione di riferimento del renderer (la stessa logica del Code node n8n) |
| `guide/`, `en/guide/` | Persone: guide del runner per evento, generate da `scripts/guida.py` dai JSON in `scripts/guide-data/` (vedi sotto). n8n non le tocca |

## Regole

1. **Repo pubblico: solo contenuti già pubblici.** Mai dati personali, mai clienti,
   mai credenziali, mai margini/costi fornitore (il builder pubblica solo i prezzi di vendita).
2. I prezzi arrivano **solo** da Servizi Evento secondo `docs/REGOLE-LISTINO.md`.
   Mai prezzi scritti a mano nell'HTML o nei campi testo di Airtable.
3. Il logo KiRun si usa solo come asset originale del Brand Manual (mai ridisegnato).
   Finché l'asset non è nel repo, il template usa un wordmark testuale segnaposto.
4. Fase 1–2: tutte le pagine hanno `noindex` (la landing serve la conversione da email).

## Sviluppo locale

```bash
python3 scripts/render.py scripts/sample-data/valencia-marathon-2026.json anteprima/valencia-marathon-2026/index.html
```

## Guide del runner (`guide/<slug>/`)

La guida è la pagina che accompagna il voucher dell'hotel: niente prezzi né CTA, solo
informazioni pratiche per chi ha già prenotato (hotel, Expo, gruppi di partenza, percorso,
mini guida della città). Bilingue: `/guide/<slug>/` (IT) e `/en/guide/<slug>/` (EN), con
selettore lingua nell'hero. Tutte `noindex`: il link lo manda KiRun al cliente.

```bash
python3 scripts/guida.py scripts/guide-data/copenhagen-half-marathon-2026.json   # IT + EN
```

- Contenuti in `scripts/guide-data/<evento>.json` (un file, due lingue, blocchi tipizzati:
  p, h3, ul/ol, box, tabella, timeline, link, fatti, schede). L'HTML inline è fidato.
- **Più hotel per lo stesso evento**: la chiave `hotels` elenca le varianti (slug della
  pagina, lingue, `hero_slug` per riusare la foto). Il contenuto condiviso usa segnaposto
  `{{hotel:chiave}}` nelle stringhe e blocchi `hotel_blocchi` (sezione hotel, assistenza);
  ogni hotel dichiara tutti gli snippet nelle sue lingue, anche vuoti, altrimenti il build
  fallisce. Copenaghen 2026: Wakeup Borgergade (IT+EN, slug base), Scandic Palace (solo EN,
  `-scandic-palace`), Bob W Østerbro (solo IT, `-bob-w-osterbro`).
- Layout in `templates/guida.html`, stili nel blocco «Guide evento» di `assets/kirun.css`.
- Foto hero: stessa convenzione delle landing, `assets/hero/<slug>.jpg`, con credito in
  `hero_credit` se la licenza lo richiede (Copenaghen 2026: Nyhavn, Jorge Láscar, CC BY 2.0).
- Le informazioni di gara vanno verificate sul sito ufficiale prima di ogni invio e la data
  in `updated_at` aggiornata di conseguenza.

Prima guida: **Copenhagen Half Marathon 2026** (mezza dei WRRC Copenhagen 26, 20/09/2026).
Seconda guida: **Cardiff Half Marathon 2026** (04/10/2026, Clayton Hotel Cardiff), solo IT,
`scripts/guide-data/cardiff-half-marathon-2026.json` → `/guide/cardiff-half-marathon-2026/`.


## Tracciamento (dal 02/01/2027)

`assets/consenso.js` mostra il banner e, solo dopo «Accetta», carica **Google Analytics 4** (`G-RDG3MP8FVV`, la proprietà di
ki-run.it: le landing compaiono in GA4 con host `go.ki-run.it`) e il **Meta Pixel** `990831093973383`.

| Cosa succede | GA4 | Pixel |
| --- | --- | --- |
| pagina vista | `page_view` | `PageView` |
| pagina di un evento (`/eventi/<slug>/`) | `view_item` | — |
| clic su «Prenota» (`a.cta`) | `begin_checkout` | `ClickPrenota` |
| richiesta informazioni inviata (`richiesta-info.js`) | `generate_lead` (`form_id: landing_info`) | `RichiestaInfo` |

I nomi GA4 sono gli stessi del sito ki-run.it. La prenotazione vera resta fuori da GA4 (arriva a Meta dal server). La chiave del
consenso in `localStorage` è `kirun_consenso_tracciamento` (prima `kirun_consenso_meta`): chi aveva accettato il solo pixel rivede
il banner. Banner e pagina `/cookie/` nominano tutti e due gli strumenti: se se ne aggiunge un terzo vanno aggiornati insieme.
