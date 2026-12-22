# vendor/ — llibreries externes

Còpies exactes de les llibreries de tercers que fan servir les pàgines. Es serveixen des del mateix web (step-quiz.net) en lloc de carregar-les d'un CDN extern. Hi ha tres motius:

- **Versions fixades**: cada carpeta porta la versió al nom i no canvia mai sola.
- **Funcionen encara que la xarxa del centre bloquegi els CDN** (jsDelivr, cdnjs…).
- **Privacitat**: el navegador de l'alumne no fa peticions a servidors de tercers.

| Carpeta | Llibreria | Origen (paquet npm) | Llicència | La fan servir |
|---|---|---|---|---|
| `katex-0.16.47/` | KaTeX (fórmules) | `katex@0.16.47` → `dist/` | MIT | derivades, integrals, probabilitat, asímptotes, sistemes, gràfiques, llenguatge algebraic, la resolució pas a pas (`js/pissarra/`, el carrega sol quan cal)… |
| `lletres-1/` | Lletres DM Sans, DM Mono i Barlow (woff2, llatí) | `@fontsource/dm-sans`, `dm-mono` i `barlow`, 5.3.1 → `files/`; `lletres.css` és nostre | OFL-1.1 | recta numèrica i el seu tutorial, asímptotes, descripció d'una gràfica, esglaonar i inversa d'una matriu, rectes i plans |
| `cc-assets-0.1.0/` | Logotip CC BY-NC-SA | `@creativecommons/cc-assets@0.1.0` → `license_badges/big/` | marca de Creative Commons (ús permès per indicar la llicència) | index.html, resolucio.html |
| `xlsx-0.20.3/` | SheetJS (llegir Excel) | no és a npm: `https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js` | Apache-2.0 | analitzador-stepquiz.html |
| `exceljs-4.3.0/` | ExcelJS (crear Excel) | `exceljs@4.3.0` → `dist/exceljs.min.js` | MIT | analitzador-stepquiz.html |

Cada carpeta inclou el fitxer de llicència original de la llibreria.

JSZip i PDF.js es van treure el 18/10/2026: només les feien servir `cb.html` i `informe-cb.html`, retirades el mateix dia.

## Com actualitzar una llibreria

1. Descarrega el paquet nou: `npm pack katex@X.Y.Z` (crea un `.tgz`).
2. Descomprimeix-lo i copia els mateixos fitxers a una carpeta nova `vendor/katex-X.Y.Z/`.
3. Canvia les rutes a les pàgines HTML, a `js/pissarra/pissarra.js` i als tests (cerca `katex-0.16.47` a tot el repositori).
4. Esborra la carpeta antiga.

**SheetJS no publica a npm les versions posteriors a la 0.18.5** (que té dos errors de seguretat, GHSA-4r6h-8v6p-xvw6 i GHSA-5pgg-2g8v-p4x9, corregits a partir de la 0.20.2). Les noves es baixen del seu web: `https://cdn.sheetjs.com/xlsx-X.Y.Z/package/dist/xlsx.full.min.js`. La 0.20.3 és aquí des del 22/12/2026. Compte amb les dates: `tests/lector-excel.test.js` comprova que es llegeixin a l'hora exacta (la 0.18.5 hi afegia 44 segons amb l'hora de Madrid).

Cap pàgina no pot carregar res d'un altre servidor: `tests/check-repo.js` (apartat 14) ho comprova.
