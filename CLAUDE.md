# CLAUDE.md — operacions

<!-- regles-comunes:inici -->
## Regles comunes de Step Quiz

*Aquest bloc és igual a tots els repositoris de `step-quiz`. Les regles específiques d'aquest
repositori, si n'hi ha més avall, manen sobre aquestes quan diuen una altra cosa.*

- **Llengua.** Parla amb l'usuari en català. Tot el que veu l'alumnat, també en català.
- **L'usuari.** David, llicenciat en Matemàtiques i professor d'ESO i Batxillerat a Catalunya.
  Programa en C i dissenya algorismes; d'HTML, CSS, JS, Git, GitHub, Codespaces i LaTeX en sap
  el que cal per fer-los servir, no més. Quan hagi de fer alguna cosa (pull, push, commit, pujar
  un ZIP, compilar…), dona-li els passos numerats, amb les ordres o els textos per copiar i
  enganxar, i explica què fa cada pas.
- **ZIP.** Els ZIP que lliuris, l'usuari els puja a `_uploads/` (GitHub → `_uploads/` →
  *Add file* → *Upload files*), i el workflow `unzip-upload.yml` els descomprimeix a l'arrel i en
  fa commit. Per tant, les rutes de dins del ZIP comencen a l'arrel del repositori (`js/app.js`,
  no `projecte/js/app.js`): cap carpeta que ho contingui tot. El que hi hagi a `.github/` s'ignora;
  els workflows es canvien des del web de GitHub.
- **Publicació.** Els webs es publiquen amb Cloudflare Pages a cada commit de `main`. Cap missatge
  de commit pot portar `[skip ci]`, `[ci skip]` ni `[cf-pages-skip]`, tampoc els dels workflows
  que desen fitxers generats: Cloudflare no publicaria aquell commit.
- **Webs estàtiques.** HTML, CSS i JavaScript sense compilació ni servidor, si aquest repositori
  no diu el contrari. Cap dada personal de l'alumnat en un repositori públic.
- **Documentació.** Si canvies el comportament, posa al dia el README i els documents que el
  descriuen en el mateix commit. Si el codi i un document no coincideixen, el que s'ha
  d'arreglar és el document.
- **Proves.** Abans de lliurar res, passa les proves del repositori i digues-ne el resultat.
<!-- regles-comunes:fi -->

## Aquest repositori

**Step Quiz: Matemàtiques Interactives.** Llegeix primer:

- [`README.md`](README.md)
- [`COM-TREBALLAR.md`](COM-TREBALLAR.md)
- [`CONTRIBUTING.md`](CONTRIBUTING.md)
- [`PROJECTS-TECHNICAL-REFERENCE.md`](PROJECTS-TECHNICAL-REFERENCE.md)

**Activitats que obre la Maryam (guia.step-quiz.net, `?guia=<testimoni>`)** — decisió permanent del David
(16/12/2026, «Ho voldré SEMPRE»): cap activitat oberta per la Maryam no mostra «Codi», «Mira com es resol» ni
«Sessió 1 de 1». Ho fa `js/guia.js` (`body.amb-maryam`) amb les regles de `css/shared.css`; una pàgina nova que obri
la Maryam ha d'enllaçar `css/shared.css` i fer servir els ids `#codi-icona`, `#mira-com` (o `.jp-enllac`) i
`#session-display` (`tests/guia.test.js`). Tampoc cap subtítol (`.subtitle`, «Resol-la pas a pas»; 25/12/2026), ni «Punts», ni
«Intents», ni «0 punts», ni «Intents esgotats» (31/12/2026: `css/shared.css` i `acabaPregunta`). I les seves pissarres ensenyen
**obert el perquè** del pas que s'hi aprèn, i només aquest (`perque`, `ambElPerque` de `js/pissarra/formules.js`; 31/12/2026). I **la capçalera
diu sempre quina pregunta és i quantes n'hi haurà**, també quan pot acabar abans (la prova de nivell, la primera activitat):
«Equació 3 de 8» (`comptePreguntes` de `js/game-core.js`; David, 25/12/2026: l'alumne ha de poder preveure quanta estona hi
estarà). I **sempre dos intents per pregunta** (decisió del David, «SEMPRE», per
a qualsevol activitat d'ara o futura): amb `?guia=`, `js/config.js` fixa `MAX_INTENTS = INTENTS_GUIA = 2`, digui el que
digui `?maxintents=` (`tests/intents-guia.test.js`); una activitat nova ha de llegir els intents de `MAX_INTENTS`. L'única excepció (David, 18/12/2026): una activitat de preguntes d'opció múltiple
(`APP_CONFIG.opcions: true`, ara `triangle-rectangle.html`) en dona UN (`INTENTS_GUIA_OPCIONS`), com les preguntes
d'opcions de repas. I la pregunta del **signe**, positiu, negatiu o zero (Nombres enters i el repte 2 de Potències), també en té UN
(David, 30/12/2026): qui el falla llegeix quin és i per què, i calcula el valor, però l'exercici no compta com a ben fet. Una
activitat que no gasta intents sinó punts (Sistemes) dona dos intents per pas amb `INTENTS_GUIA`: al segon error d'un
mateix pas, la pregunta no surt i se'n veu la solució. El joc de passos (`js/passos/joc-passos.js`) fa el mateix amb les
preguntes de 4 passos o més (`PASSOS_LLARGA`; David, 21/12/2026), i Nombres enters, a cada operació d'una expressió de més
d'una (David, 22/12/2026). Tot el
que és només per a la Maryam va darrere de `?guia=`: sense, la pàgina fa el de sempre. A «la primera activitat» d'un tema
(`?primera=1`, a tots els de la Maryam; David, 24/12/2026) els dos intents hi són, però «Intents: 2» no es veu, i cap
text no pot recordar una avaluació ni dir què li ha sortit i què no (README, «La primera activitat d'un tema»). **Cap text per a
l'alumne fa servir el masculí genèric** («junts»; David, 24/12/2026). Els textos nous els revisa ell a la mateixa pàgina, amb
`?frases=1` (README, «La revisió de les frases»), mai en un artifact.

**Pista primer, solució al darrer intent** (decisió permanent del David, 21/12/2026, «regla permanent per a TOTES les
activitats d'operacions»): amb `?guia=`, mentre queda un intent, el missatge d'error és una pista que **no diu el
resultat**; l'explicació completa, amb la solució, només surt quan els intents s'han acabat. Els textos de les pistes
són del David (o passen per la seva revisió frase a frase). Feta a Potències, reptes 4 i 5 (`PISTES`,
`tests/potencies-pistes.test.js`) i a Nombres enters (`js/enters/pistes.js`, `tests/temes-guia.test.js`); les activitats
que ja hi eren no es canvien sense el seu OK. Sense `?guia=`, cada
pàgina fa el de sempre.

**Només nombres** (decisió permanent del David, 1/1/2027: «Mai, mai, mai deixarem que un alumne escrigui res. És la manera que
tenim de protegir la informació de menors»): l'alumne tria opcions o escriu nombres, i prou. Cap casella no admet lletres, ni
teclejades ni enganxades (`nomesNombre`, a `js/teclat.js`, per a totes les activitats; l'`arbre.html`, que és autònom, ho porta a
dins). Cap activitat nova pot tenir un camp de text lliure, ni demanar cap foto ni cap fitxer (`tests/nomes-nombres.test.js`).

**Es publica tot el repositori** (decisió del David, 23/12/2026, la mateixa que a `guia` del 13/12/2026): els documents,
les proves i les eines es poden obrir des del web, i no cal cap carpeta a part ni cap pas de compilació. Per tant, no s'hi
ha de desar mai res que no pugui ser públic. No és cap descuit: no cal tornar-ho a proposar.

Proves (des de l'arrel del repositori):

```
node tests/run-all.js
npm ci --prefix tools/lint --no-audit --no-fund   # només la primera vegada
tools/lint/node_modules/.bin/eslint -c tools/lint/eslint.config.mjs .
tools/lint/node_modules/.bin/prettier --check .
```
