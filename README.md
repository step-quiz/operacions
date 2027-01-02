# Step Quiz: Matemàtiques Interactives

Conjunt d'activitats interactives en format web per practicar operacions matemàtiques d'ESO i Batxillerat. Cada exercici inclou feedback pedagògic pas a pas i un sistema de puntuació per sessions.

**Totes les activitats acaben cada pregunta igual:** a sota de l'exercici surt una franja «Molt bé! +8 punts» (o «Intents esgotats · 0 punts», amb la solució a la vista) i el botó **«Següent»** («Veure resultats» a l'última). Mai no es passa de pregunta sol: l'alumne decideix quan ha entès la resolució (també amb la tecla Enter). **Cada pregunta val 10 punts i cada error en treu 2**, fins a 0, i la nota final és sobre 10. Si l'enllaç deixa fer més de cinc errors (`maxintents` de 6 a 10), encertar-la després del cinquè val 0 punts però compta com a resolta: la franja diu «Exercici acabat · 0 punts» i el codi, «al 3r intent o més». Estudi estadístic en treu 1 per cada casella errònia de les taules, i Vocabulari, quan s'esgoten els intents, dona 1 punt per etiqueta encertada (vegeu [CONTRIBUTING.md](CONTRIBUTING.md#final-de-cada-pregunta-i-punts)).

**Codi de verificació.** Tots els d'ESO, menys Fórmules STEAM, i, de Batxillerat, el d'asímptotes donen, en acabar, un **codi de verificació** que l'alumne lliura al professor pel formulari. Les altres activitats de Batxillerat no en donen (derivades i integrals en van donar fins al 14/11/2026): no hi surt la icona «Codi» ni el botó «Copiar codi». A dalt a la dreta hi ha sempre la icona **«Codi»**: abans d'acabar, la finestra diu quantes preguntes falten (no dona cap codi a mitges); en acabar, mostra el codi en gran amb el botó «Copiar». El codi es genera un sol cop, en acabar, i la icona i el botó «Copiar codi» de la pantalla final mostren sempre el mateix. Amb sessions fixes (`?fixed=`) i en mode esvaïment no hi ha icona ni codi.

Web: https://step-quiz.net

## Com funciona?

No requereix instal·lació. Són arxius totalment estàtics, publicats a https://step-quiz.net.

> **Per provar-ho al teu ordinador** cal obrir-ho a través d'un petit servidor local: les activitats fan servir mòduls de JavaScript (`<script type="module">`) i el navegador no els carrega si obres l'arxiu amb doble clic (`file://…`). Des de la carpeta del repositori:
>
> ```
> node tools/servidor.js
> ```
>
> i obre http://localhost:8000 al navegador (atura el servidor amb `Ctrl+C`; si no tens Node, `python3 -m http.server 8000` fa el mateix). Al **Codespace** el servidor s'engega sol: surt un avís a baix a la dreta i només cal clicar **Open in Browser**.
>
> **Per fer i publicar canvis** (Codespace, missatges que expliquin cada canvi, desfer-ne un): [`COM-TREBALLAR.md`](COM-TREBALLAR.md).

1. Obre `index.html` al navegador — és el **generador d'enllaços** per al professorat.
2. Tria l'exercici al primer menú (ESO o Batxillerat; en obrir la pàgina hi diu *Escull una activitat*, en cursiva): llavors apareix el segon panell, amb la **sessió fixa** (a ESO, sempre la primera fila), les opcions de l'activitat i, després d'una fina línia, sessions, preguntes i intents.

   En carregar-se, la pàgina entra amb fosos suaus i pauses curtes (la sabatilla derrapa, el títol, el subtítol i els panells pugen una mica, després el dock i, als 2,5 s, el peu); els menús d'activitat no s'obren sols. Els temps són al comentari «Entrada de la pàgina» del CSS d'`index.html`.

   A baix a l'esquerra hi ha el **dock**: el botó «Resolució pas a pas» (blanc, amb la lletra i la vora liles; en passar-hi el ratolí s'omple de lila), les icones (activitats adaptades, CB) i, a la fila de sota, REPÀS (`repas.step-quiz.net`), el llibre (`llibre.step-quiz.net`) i TOUR (`tour.html`, el tour pels webs per al professorat).
3. Copia l'enllaç i comparteix-lo amb els alumnes.
4. En acabar, l'alumne obté un **codi de verificació** (format v2, 59–79 caràcters) amb nota, data i checksum antifrau. Les Competències Bàsiques (`step-quiz/cb`) en donen un de més complet, el **v3**, que a més diu quina convocatòria, dificultats i sentits s'havien triat i porta una empremta de les preguntes (vegeu [CONTRIBUTING.md](CONTRIBUTING.md)).
5. El professor carrega les respostes del formulari a `analitzador-stepquiz.html` per validar els codis i veure les notes. Si un alumne envia més d'un codi de la mateixa prova, la columna **Int.** de l'analitzador ho marca (`↻2/3` = 2n intent de 3, amb el canvi de nota) i el resum de Competències Bàsiques separa les proves de mida diferent i deixa triar quin intent compta (vegeu més avall). Un codi vàlid que convé mirar surt amb ⚠️ i el motiu: «Mateix codi que …» (l'han enviat dos alumnes), «Codi d'un altre dia» o «Enviat abans de fer-lo» (`js/analitzador-stepquiz/avisos.js`). L'avís no canvia la nota.

## Exercicis disponibles

La columna **Codi** és el camp `EE` del codi de verificació. La taula completa és a [`js/exercise-codes.js`](js/exercise-codes.js).

### ESO

| Exercici | Codi | Fitxer | Dona codi |
|----------|------|--------|-----------|
| Vocabulari de geometria | VO | `vocabulari.html` | sí |
| Àrea i perímetre | AP | `area-perimetre.html` | sí |
| Nombres enters | EN | `enters.html` | sí |
| Ordenar nombres enters | EO | `enters-ordenar.html` | sí |
| Lectura de gràfiques | RN | `recta-numerica.html` | sí |
| Potències | PT | `potencies.html` | sí |
| Prioritat d'operacions | PO | `prioritat.html` | sí |
| Descompondre en factors primers | FA | `factoritzar.html` | sí |
| MCD i mcm | MC | `mcd-mcm.html` | sí |
| Proporció directa | PR | `proporciodirecta.html` | sí |
| Fraccions | FR | `fraccions.html` | sí |
| Nombres decimals | DI | `decimals.html` | sí |
| Fracció, decimal i percentatge | FD | `fraccio-decimal-percentatge.html` | sí |
| Percentatges | PE | `percentatges.html` | sí |
| Canvi d'unitats | CU | `canvi-unitats.html` | sí |
| Àrees i volums | AV | `arees-volums.html` | sí |
| Cilindres amb un full | CF | `cilindres.html` | sí |
| Llenguatge algebraic | LA | `llenguatge-algebraic.html` | sí |
| Expressions algebraiques | EA | `expressions-algebraiques.html` | sí |
| Identitats notables | IN | `identitats-notables.html` | sí |
| Equacions de 1r grau | EQ | `equacions.html` (`?nivell=1` a 5; 4 i 5, amb un denominador) | sí |
| Fórmules STEAM | — | `formules-steam.html` | no |
| Inequacions | IQ | `inequacions.html` | sí |
| Gots i fitxes (equacions) | GC | `gots-fitxes.html` | sí |
| Sistemes d'equacions | SE | `sistemes-equacions.html` | sí |
| Equacions de 2n grau | SG | `equacions-segon-grau.html` | sí |
| Simplificació de radicals | RA | `radicals.html` (`?repte=extreure` o `producte`: directament al repte; «Mira com es resol» sota cada problema) | sí |
| Pla cartesià | PC | `pla-cartesia.html` | sí |
| La recta | RC | `recta.html` | sí |
| La paràbola | PA | `parabola.html` | sí |
| Gràfiques en context | GX | `grafiques-context.html` | sí |
| Estudi estadístic | ED | `estadistica.html` | sí |
| Mitjana aritmètica | MJ | `mitjana.html` | sí |
| Paràmetres estadístics | EI | `estadistica-inversa.html` | sí |
| Gràfics estadístics | GE | `grafics-estadistics.html` | sí |
| Probabilitat | PB | `probabilitat.html` | sí |
| Teorema de Pitàgores | TR | `triangle-rectangle.html` | sí |
| Trigonometria: valors exactes | RT | `raons-trigonometria.html` (tan 90° i tan 270°: «no existeix»; «Mira com es resol» sota cada pregunta) | sí |
| Teorema del sinus i del cosinus | TC | `teorema-sin-cos.html` | sí |

### Batxillerat

| Exercici | Codi | Fitxer | Dona codi |
|----------|------|--------|-----------|
| Equacions de rectes i plans | RP | `rectes-plans.html` | no |
| Esglaonar una matriu | EM | `esglaonar-matriu.html` | no |
| Inversa d'una matriu | IM | `inversa-matriu.html` | no |
| Ruffini (arrels enteres) | RU | `ruffini.html` (`?grau=3` o `4` i `?monic=1` o `0`: el grau i el tipus de polinomi; «Mira com es resol»: la regla de Ruffini pas a pas a la PAU, amb un exemple del mateix tipus) | no |
| Nombres complexos | CX | `complexos.html` | no |
| Càlcul de derivades | DV | `derivades.html` | no |
| Càlcul d'integrals | IT | `integrals.html` | no |
| Gràfica i funció | GF | `grafica-i-funcio.html` | no |
| Asímptota i límit lateral | AS | `asimptotes.html` | sí |
| Comparar gràfiques de funció i de derivada | GD | `grafica-funcio-i-derivada.html` | no |
| Descripció d'una gràfica | — | `descripcio-grafica.html` | no |
| Estudi d'una funció | EF | `estudi-funcio.html` | no |
| Distribució binomial | BI | `binomial.html` | no |
| Logaritmes i equacions | LG | `logaritmes.html` | no |

De Batxillerat, només asímptotes dona codi (el genera pel seu compte, sense el motor comú). Les que mostren la pantalla final comuna porten `senseCodi: true` a `window.APP_CONFIG`, i `js/game-core.js` no hi posa la icona «Codi» ni el botó «Copiar codi» ni en genera cap (derivades i integrals en van donar fins al 14/11/2026). Els codis de les activitats que ara no en donen es mantenen reservats perquè l'analitzador pugui llegir codis antics.

### Altres pàgines

| Fitxer | Què és |
|---|---|
| `analitzador-stepquiz.html` | Analitzador dels codis de verificació (CSV del formulari) per al professorat. La lectura dels codis (tots els formats, de totes les èpoques) és a `js/analitzador-stepquiz/llegeix-codi.js`, i la dels intents repetits i de les proves de CB, a `js/analitzador-stepquiz/intents.js` (vegeu «Intents repetits i proves de CB a l'analitzador»). Totes dues són lògica pura, amb proves |
| `area-perimetre-tutorial.html` | Tutorial d'Àrea i perímetre (enllaçat des de l'índex) |
| `recta-numerica-tutorial.html` | Tutorial de lectura de gràfiques (l'obre el botó «Veure tutorial» de `recta-numerica.html`) |
| `setup_vocabulari.html` | Editor de coordenades de les figures de `vocabulari.html` (eina interna) |
| `tests/navegador/pissarra-demo.html` | Banc de proves del motor de la **resolució pas a pas** (no és una pàgina del web; fins al 01/12/2026 era `pissarra-demo.html`, a l'arrel): el fan servir les proves de navegador (`tests/navegador/prova-pissarra.js`). Cinc exemples, a `tests/pissarra-demos.js` (prioritat d'operacions, una equació, una suma de fraccions, el teorema de Pitàgores, on les lletres i els catets volen del triangle a la fórmula, i una equació amb parèntesis amb el detall a demanda, on el 2 de fora vola als dos termes); cada pas s'escriu a sota de l'anterior |
| `resolucio.html` | La **resolució pas a pas**. Sense paràmetres és el **portal** (una bombolla per bloc i una línia per activitat, i la secció de la PAU; l'obre el botó «Resolució pas a pas» de l'índex); amb `?activitat=equacions&nivell=2`, la resolució d'una activitat: l'alumne mira com es resol un exercici, pas a pas, i pot demanar més detall d'un pas (vegeu més avall). Amb `&guia=<testimoni>` (la Maryam, des del 14/12/2026): un sol exemple, sense «← Resolucions», el nivell, «Ara fes-ho tu», «Projectar», «Un altre exercici» ni «Ara busca l'errada», i a l'últim pas «Torna a la Maryam» |
| `s.html` | Fitxa adaptada de la unitat 1 (Nombres reals) |
| `tour.html` | El **tour** pels webs de Step Quiz i per algunes activitats d'aquest, per al professorat (l'obre el cercle TOUR del dock de l'índex): cada web o activitat es veu dins de la pàgina, amb una frase que diu què és; «Anterior» i «Següent» passen de parada i el títol és un menú amb totes, per blocs. Pàgina autònoma, amb l'estil i el JS a dins. **Per afegir-hi una parada**, una línia al seu bloc de la llista `BLOCS`, al principi del fitxer: amb `repo` si és un altre web, amb `pagina` si és una activitat d'aquest. El web general (l'índex) no hi surt (decisió del David del 26/12/2026). Si el repositori d'un altre web té un `_headers` amb `frame-ancestors`, hi ha de dir `https://step-quiz.net` (com a `guia`, `errades` i `comptabilitat`): si no, el navegador no el deixa veure aquí dins. Per això aquests tres no es veuen quan el tour s'obre des de `localhost` o des de la còpia de GitHub |
| `404.html` | El que veu qui obre una adreça que no existeix, amb un botó per anar a l'inici (sense aquest fitxer, Cloudflare ensenyava la portada) |
| `arbre.html` | Arbres de factorització: l'alumne fa créixer l'arbre de factors primers d'un nombre. Pàgina autònoma, amb l'estil i el JS a dins; no fa servir el motor comú ni dona codi. L'índex l'enllaça al menú d'ESO («Arbres de factorització») amb l'enllaç net, sense sessions ni intents (`autonoma: true`) |

El 18/10/2026 es van retirar les pàgines que no enllaçava res (decaleg-pau, meteo, meteo_mobile i descripcio-grafica-inversa) i les còpies antigues d'altres projectes (cb.html, informe-cb.html, informe-cb-refactor.md i les carpetes cb, gem4eso i app, que avui són els repositoris step-quiz/cb, step-quiz/comp4eso i step-quiz/app). Són a l'historial de git si mai calen.

### Adaptades

Les versions adaptades per a l'aula d'acollida (alumnat que fa poc que és a Catalunya) són ara un projecte a part: https://a.step-quiz.net (repositori `step-quiz/a`). Les adreces antigues, de dins de step-quiz.net/a/, hi redirigeixen soles (`_redirects`). L'analitzador d'aquest projecte continua llegint els seus codis (`AE`, `AD`, `AN`, `AQ`, `AO`, `AR`).

### Localitza l'errada

*Localitza l'errada* (https://errades.step-quiz.net, repositori `step-quiz/errades`) dona el mateix codi v2, amb una còpia idèntica de `js/codi-verificacio.js` i `js/codi-finestra.js`. Codis: `LE` (equacions), `LP` (prioritat d'operacions) i `LF` (operacions amb fraccions, 29/11/2026); el camp D és el nivell (1-5); cada exercici, 1 (10 punts), 2 (7-9), 3 (1-6) o 4 (0 punts, li han ensenyat l'errada). L'analitzador els llegeix com qualsevol altre codi v2.

## Arquitectura

El projecte segueix dues arquitectures segons l'antiguitat de l'exercici:

**Mòduls nous** (derivades, integrals, probabilitat, estadística, recta numèrica, asímptotes, prioritat…): cada exercici té la seva carpeta a `js/`.
```
js/derivades/
├── math-engine.js      ← Capa matemàtica pura (sense DOM)
├── strings.js          ← Textos de feedback i pistes
├── distractor-lib.js   ← Generador de distractors pedagògics
├── question-bank.js    ← Famílies de preguntes
├── derivades.js        ← Controlador DOM
└── run-tests.js        ← Tests (node js/derivades/run-tests.js)
```

**Fitxers compartits:**
```
js/
├── fixed-sessions.js   ← Sessions fixes (?fixed=A/B/C): tothom rep els mateixos exercicis
├── utils.js            ← Funcions pures: randInt, pick, shuffle, parseStrictInt, nivellProgressiu, triaProgressiva
├── config.js           ← Lectura de paràmetres URL
├── exercise-codes.js   ← Taula única de codis d'exercici (joc i analitzador)
├── punts.js            ← La regla única dels punts: 10 per pregunta, 2 menys per error (pur, amb proves)
├── seguent.js          ← La franja del final de pregunta amb el botó «Següent»
├── codi-finestra.js    ← La icona «Codi» i la finestra del codi; generaCodi() munta el codi v2
├── teclat.js           ← El teclat numèric propi dels aparells tàctils (un per a totes les activitats)
├── game-core.js        ← Motor de joc (sessions, puntuació, codi v2, teclat; acabaPregunta)
├── passos/             ← Joc de passos comú (joc-passos.js), correcció dels passos (correccio.js, pur), textos, figures de fraccions, quadrícula cartesiana, gràfic estadístic, escala de les unitats i figures de mesura (figura-fraccio.js, quadricula.js, grafic-estadistic.js, grafica-context.js, escala-unitats.js, figures-mesura.js, purs)
├── algebra/            ← racionals.js i polinomis.js (purs): fraccions i decimals (amb període); monomis, polinomis i expressions (escriure, multiplicar, reduir)
└── pissarra/           ← «Resolució pas a pas»: la pissarra animada (vegeu més avall)
css/
├── tokens.css          ← Colors comuns amb significat: text, vores i els d'estat (encert, error, avís)
├── temes.css           ← Un color de tema per bloc de continguts (cada pàgina en tria un amb una classe)
├── shared.css          ← Estils globals, teclat numèric, pantalles finals
├── seguent.css         ← La franja del final de pregunta (també a les pàgines sense shared.css)
├── codi.css            ← La icona «Codi» i la seva finestra
├── teclat.css          ← El teclat numèric propi
├── passos.css          ← Estil del joc de passos comú (els colors, del tema de la pàgina: cap activitat del joc de passos no té CSS propi)
├── quadricula.css      ← La quadrícula comuna (La recta, La paràbola i «Mira-ho a la gràfica» de Sistemes)
├── grafic-estadistic.css ← Els gràfics comuns: l'estadístic (barres, sectors, histogrames, pictogrames) i la gràfica amb context
├── escala-unitats.css  ← L'escala de les unitats comuna (Canvi d'unitats)
├── figures-mesura.css  ← Les figures de mesura comunes (Àrees i volums)
├── pissarra.css        ← Estil de la pissarra animada (el motor)
├── pissarra-figures.css ← Les figures i taules d'activitats concretes dins de la pissarra (recta, cilindres, taula de prioritat, arbre de factors)
├── resolucio.css       ← La pàgina resolucio.html: el portal i cada resolució
└── peu.css             ← El peu flotant (autor, institut i llicències) d'index.html i resolucio.html
vendor/                 ← Llibreries externes (KaTeX, SheetJS, ExcelJS), vegeu vendor/README.md
docs/historic/          ← Documents històrics (p. ex. el registre d'un pegat d'abril de 2026); no descriuen l'estat actual
docs/activitats/        ← L'estat del full de ruta d'activitats noves (STATE.md: el que hi ha fet i el que falta, amb les decisions del David)
```

**Mòduls antics** (fraccions, etc.): tot el joc en un sol fitxer, `js/<exercici>/<exercici>.js`. Equacions ja té la generació i els passos a `js/equacions/math-engine.js` i l'HTML dels termes a `js/equacions/renderer.js` (mòduls purs, amb proves a `tests/equacions.test.js`). Ja no queda JS d'exercici dins dels HTML (només `window.APP_CONFIG`).

Fraccions ja té, a part, el seu diagnòstic d'errors: `js/fraccions/errors-fraccions.js` (mòdul pur, sense DOM) mira si una resposta incorrecta encaixa amb un error típic (sumar els denominadors, amplificar només el denominador, multiplicar en creu…) i en torna el tipus i un missatge que orienta sense donar la resposta. El joc el mostra sota el pas i l'apunta a l'historial («Incorrecte (sumar els denominadors)»). Si la resposta no encaixa amb cap error conegut, el joc fa com sempre. Les proves són a `tests/modules.test.js`.

## Teclat numèric en tauletes i mòbils

En un aparell tàctil sense ratolí (tauleta, mòbil), les caselles de resposta no obren el teclat del sistema sinó un **teclat numèric propi**, centrat sota l'exercici (`js/teclat.js`, `css/teclat.css`). Qualsevol casella que l'alumne toqui passa a rebre'l, també la segona d'una pregunta. El tenen totes les activitats amb caselles numèriques, també les de Batxillerat (Complexos, Ruffini, Esglaonar, Inversa, Rectes i plans) i Estudi estadístic (amb la coma decimal). Si l'activitat necessita el signe menys i també decimals (Potències), la tecla − fa de coma a les caselles de decimals (`data-coma="true"`). En un Chromebook amb teclat físic no surt.

**Només nombres** (David, 1/1/2027): a cap casella, ni amb el teclat físic ni enganxant, no s'hi pot escriure res que no sigui un nombre: xifres, signes, coma o punt i la barra d'una fracció (`nomesNombre`, a `js/teclat.js`). Així ningú no hi pot posar una frase ni cap dada personal. Cada activitat continua dient quina mena de nombre accepta.

## Colors

La paleta és sòbria perquè l'alumne es concentri en les matemàtiques:

- **Un color de tema per bloc de continguts**, el mateix a ESO i a Batxillerat: Nombres i operacions (blau acer), Àlgebra (indi), Geometria i mesura (petroli), Estadística i probabilitat (pruna) i Funcions i gràfiques (pissarra). Són a `css/temes.css`, i cada pàgina tria el seu amb una classe a `<html>` (`class="tema-algebra"`). El fons de la pàgina és fix (no canvia a cada pregunta).
- **Els colors d'estat només volen dir això:** verd = encert, vermell = error, ambre = avís o pista. Surten de `css/tokens.css` i cap tema no fa servir aquests tons, perquè un botó normal no es confongui amb una resposta correcta.
- La resta, grisos. Les excepcions són el dibuix que porta el color a la mateixa pregunta (les corbes blava i vermella de *Funció i derivada*, l'operació destacada en blau fosc de *Prioritat*, les barres de l'histograma).

`tests/check-repo.js` comprova que cada activitat té tema, que només `css/temes.css` el defineix i que ningú no escriu a mà un color d'estat.
**Joc de passos comú** (`js/passos/`): les activitats que es resolen escrivint en caselles, pas a pas, comparteixen el joc. Cada activitat només té tres mòduls purs i un controlador curt: `math-engine.js` genera la pregunta i en fa la llista de passos **com a dades** (plantilla de TeX i caselles, solució, línia resolta), `errors.js` diagnostica els errors típics i `strings.js` té els textos; el controlador crida `iniciaJocPassos({ element, generaPregunta, diagnostica, … })`. `js/passos/joc-passos.js` pinta la resolució i el pas que toca (caselles d'enters, fraccions, exponents i botons d'opció; el teclat numèric comú, `js/teclat.js`, hi serveix sense canvis), resta intents, mostra el diagnòstic i, si s'esgoten, la resolució completa; cada pregunta acaba amb la franja comuna i el botó «Següent» (`acabaPregunta()`, 10 punts menys 2 per error). Cada pàgina tria el tema del seu bloc (àlgebra, nombres o funcions) i no té CSS propi. `js/passos/correccio.js` (pur) corregeix qualsevol pas: un enter, un coeficient (en blanc val 0), un exponent (en blanc val 1), una fracció (una fracció correcta sense simplificar avisa però no resta cap intent), un decimal amb període, les parts pintades d'una figura, una targeta arrossegada, uns punts situats a la quadrícula o una opció, també dues solucions en qualsevol ordre i ternes proporcionals. Les activitats d'àlgebra escriuen i operen amb `js/algebra/polinomis.js` (pur).

**Equacions de 2n grau** (`equacions-segon-grau.html`): les completes es resolen sempre amb la fórmula (coeficients → discriminant → nombre de solucions → fórmula → solucions); les incompletes, aïllant x² o traient x factor comú; les «per ordenar» comencen passant-ho tot al primer membre (val qualsevol equació equivalent, i la resta de passos es fan amb la de l'alumne); les biquadrades, amb el canvi t = x². Només surten discriminants que són quadrats perfectes o negatius. `errors.js` diagnostica 35 errors típics (el quadrat d'un negatiu, sumar 4ac, oblidar la solució negativa, perdre x = 0…). Proves a `tests/equacions-segon-grau.test.js`. Sota cada equació, «Mira com es resol una equació com aquesta» obre la resolució pas a pas del mateix tipus.

**Expressions algebraiques** (`expressions-algebraiques.html`): reduir termes semblants, producte de monomis, treure parèntesis (també amb un menys o un monomi al davant) i producte de binomis, amb una lletra o amb dues (`?lletres=2`). La resposta s'escriu omplint el coeficient de cada terme possible (x², x i 1; amb dues lletres, x², xy, y², x, y i 1); al producte de monomis, el coeficient i els exponents. `errors.js` reconeix 11 errors típics tornant a desenvolupar l'expressió amb una regla equivocada (sumar coeficients, multiplicar exponents, x · x = 2x, el menys que només canvia el primer terme, oblidar els productes creuats…). Proves a `tests/expressions-algebraiques.test.js`. «Mira com es resol una expressió com aquesta» obre la resolució pas a pas del tipus i del nivell de la pregunta (i amb dues lletres, també).

**Identitats notables** (`identitats-notables.html`): desenvolupar (a ± b)² i (a + b)(a − b), i el sentit invers, factoritzar, on de vegades el polinomi s'hi assembla però no és cap identitat (x² + 4x + 16, x² + 6x − 9, x² + 25) i cal dir-ho. El primer pas sempre és triar la identitat; després es desenvolupa omplint els coeficients o s'omple la plantilla (·x − ·)² o (·x + ·)(·x − ·), que també accepta la resposta equivalent amb els dos signes canviats. Amb `?lletres=2`, b porta la y; amb `?fraccions=1`, a o b poden ser fraccions (x/2 + 3)². `errors.js` reconeix 19 errors típics: (a + b)² = a² + b², ab en lloc de 2ab, (2x)² = 2x², el signe de b², posar b² dins del parèntesi en lloc de b, la identitat equivocada… Proves a `tests/identitats-notables.test.js`. «Mira com es resol una identitat com aquesta» obre la resolució pas a pas del mateix tipus i nivell (amb dues lletres i fraccions, si n'hi ha).

**Fracció, decimal i percentatge** (`fraccio-decimal-percentatge.html`): el mateix nombre de quatre maneres (fracció irreductible, decimal, percentatge i dibuix); se'n dona una i cal trobar les altres. Dos nivells, com a vocabulari (`?modalitat=a|b`): **a**, arrossegar targetes (o tocar-ne una i després la casella), on les falses són errors típics (1/4 = 0,4, 4 % o 0,25 %; 0,4 = 1/4; el període tallat…); **b**, escriure la fracció, el decimal i el percentatge (amb una casella per al període) i pintar les parts del dibuix. Les dues modalitats comparteixen els 11 errors de `errors.js`. Nivells: fraccions de referència; decimals exactes, més del 100 % i menys de l'1 %; decimals periòdics (sovint es dona el decimal i cal la fracció generatriu). Les targetes, els decimals amb període i les figures per pintar són tipus de camp del joc de passos comú, a punt per a altres activitats. Proves a `tests/fraccio-decimal-percentatge.test.js`.

**Percentatges** (`percentatges.html`): problemes pas a pas, amb l'enunciat a dalt (botiga, classe, enquesta…): el tant per cent d'una quantitat (abans, el percentatge en decimal o, a 1r, en fracció); augments i rebaixes amb l'índex de variació (× 1,21, × 0,7); els inversos (la quantitat d'abans, dividint per l'índex, i quin tant per cent representa una part); i dos canvis seguits (es multipliquen els índexs). `?tipus=` en tria un (`preu` i `part` separen els dos inversos, que `invers` barreja; des del 14/12/2026, per a l'escala de la Maryam); sense tipus, van segons el nivell. Cada pas porta els valors que donen els errors típics, i `errors.js` (17 errors) en diu el perquè: 5 % = 0,5, l'índex sense l'1, desfer una rebaixa del 20 % amb un augment del 20 %, sumar percentatges encadenats… El diagnòstic per valors equivocats (`errorPerDistractors`) és del joc de passos comú, i també el fa servir «Fracció, decimal i percentatge». Proves a `tests/percentatges.test.js`.

**Fórmules STEAM** (`formules-steam.html`): aïllar una lletra en fórmules que surten quan estudiem el món que ens envolta, de **física** (densitat, velocitat, forces, pressió, energies, potència, calor…), **química** (concentració en massa, quantitat de substància, molaritat, llei de Boyle; des del 24/11/2026) i **tecnologia** (llei d'Ohm, potència i energia elèctriques, resistències en paral·lel, palanca, politges, engranatges, rendiment). Amb `?materia=fisica`, `quimica` o `tecnologia` (a l'índex, la fila «Matèria») només surten fórmules d'aquella matèria; sense, totes barrejades (el David, 24/11/2026; fins aleshores no es deia enlloc de quina matèria eren). Cada exercici té dues targetes: el problema (el context amb les dades en negreta i la pregunta a part) i la fórmula (amb una llegenda: lletra, magnitud i unitat). Sempre primer amb nombres: dir a quina lletra va cada dada (arrossegant les lletres), substituir les dades, aïllar pas a pas (a cada pas, triar quina operació es fa als dos membres i com queda; girar la igualtat és un pas automàtic), calcular el valor i triar-ne la unitat operant amb les unitats (km : km/h = h); després, si l'alumne ho vol («Vols saber com es resol la fórmula en general, és a dir, amb lletres?»), les mateixes operacions amb lletres (els passos amb nombres es pleguen en una franja que es pot desplegar). Punts: els nombres valen 8 menys 2 per error i les lletres, 2 més sense cap error (1 amb un error). Les opcions i les consignes porten les fórmules ben escrites (KaTeX), i el que passa a l'altre membre es veu en color a les dues últimes línies. La lletra al denominador sempre en dos passos; a l'arrel, la positiva. Quatre nivells al llarg de la sessió (`?nivell=1-4` en fixa un): un pas, dos passos, lletra al denominador, quadrats i arrels (i les fórmules llargues); si la matèria triada no té cap fórmula d'un nivell (la química no té arrels), en surt una del nivell més proper. Cada opció dolenta surt d'un error típic (restar en lloc de dividir, el quocient girat, el denominador que puja al mateix membre, el signe en passar, l'arrel d'una part…), amb el seu missatge. Sense codi de verificació (decisió del David). Un petit motor d'àlgebra propi (`js/formules-steam/algebra.js`: llegeix, escriu, substitueix, aïlla i fabrica les respostes equivocades); amb nombres, els factors queden en el mateix ordre que amb lletres (80000 · 0,02 com p · S), i una dada que val 2 no es dibuixa com a «½». Té **resolució pas a pas** (`resolucio.html?activitat=formules-steam`, `js/formules-steam/resolucio.js`; vegeu més avall) i l'enllaç «Mira com es resol una fórmula com aquesta», que obre la resolució de la mateixa fórmula. Proves a `tests/formules-steam.test.js`.

**Equacions de 1r grau amb un denominador** (`equacions.html?nivell=4` o `5`; decisió 54, A1, 02/12/2026): al nivell 4, x/3 + 2 = 5, 2x/5 − 1 = 3 o (x + 4)/2 = 7; al nivell 5, un menys davant de la fracció, 4 − (x − 1)/3 = 2. Sempre un sol denominador, al primer membre, i la solució entera. El primer pas és treure el denominador: es multiplica per d cada terme dels dos membres, un terme per casella (la línia mostra «3 · 5» en gris per als que encara falten), i si l'alumne escriu el terme sense multiplicar, hi suma el denominador, el divideix o en canvia el signe, un missatge en ambre l'orienta sense dir la resposta. La línia sense denominador s'escriu quan tots els termes estan multiplicats; al nivell 5, el parèntesi es queda escrit, 12 − (x − 1) = 6, i el pas següent el treu (el menys canvia els dos signes). Després, els passos de sempre. Com als nivells 2 i 3, una part de les equacions de la sessió repassa les dels nivells d'abans. `window.APP_CONFIG.maxNivell = 5` deixa que `js/game-core.js` accepti `?nivell=` fins a 5 (a les altres activitats, fins a 3). Proves a `tests/equacions.test.js` (1c).

**Inequacions** (`inequacions.html`, codi IQ): inequacions de primer grau, sense interseccions d'intervals ni casos especials (decisions del David del 17/11/2026). A cada pas l'alumne escriu els nombres a les caselles i hi posa el signe (<, >, ≤, ≥) arrossegant-lo; si no el gira en dividir per un negatiu, el missatge ho explica. Si la x queda a la dreta (4 > x), la inequació es gira sola i es veu escrit (x < 4). La solució es dona de tres maneres: la inequació, la **recta numèrica** (tocar el nombre, triar si hi entra —punt ple o buit— i el costat; peça comuna `js/passos/recta-intervals.js`) i l'**interval** amb peces, amb la notació (2, 5). Quatre nivells al llarg de la sessió (`?nivell=1-4` en fixa un): coeficient positiu, coeficient negatiu, parèntesis i x als dos membres, denominadors; als nivells 3 i 4, una de cada tres solucions és una fracció. Errors típics reconeguts: el signe sense girar (o girat sense motiu), < per ≤, el signe en passar un terme, multiplicar o restar en lloc de dividir, el quocient girat, la distributiva a mitges, el mcm sense dividir, el punt ple per buit, el costat, el claudàtor a l'infinit… Les de primer grau tenen **resolució pas a pas** (`resolucio.html?activitat=inequacions`, `js/inequacions/resolucio.js`; vegeu més avall) i l'enllaç «Mira com es resol una inequació com aquesta». Proves a `tests/inequacions.test.js`.

**Inequacions de 2n grau i racionals** (a `inequacions.html`, codi IQ; lliurament 22c, decisions del David del 21/11/2026, artefacte de revisió del 22). Opció de l'índex `?tipus=`: `no-lineals` (progressiu), `segon-grau`, `racionals` o `especials`; sense, les de primer grau de sempre. Passos: (1) si cal, passar-ho tot a l'esquerra (4 opcions: x² ≤ 9 → x² − 9 ≤ 0; x² > 3x → x² − 3x > 0; (x + 3)/(x − 1) < 2 → (−x + 5)/(x − 1) < 0); (2) els zeros (les dues solucions en qualsevol ordre; a les racionals, el del numerador i el del denominador; als casos especials, 4 opcions); (3) la **taula de signes** del 19 (`js/passos/taula-signes.js`): un punt de prova enter a cada interval i el signe tocant la cel·la, 0 o ∄ a cada punt; (4) la **recta** del 17 amb trams (`js/passos/recta-intervals.js`, camp `trams`): tocar els trams i els punts que hi entren (punt ple), o «Cap solució»; (5) l'interval (4 opcions; ℝ, ∅, {a} o unions). Nivells: 1, de 2n grau (x² + bx + c ⊙ 0, x² ⊙ k², x² ⊙ ax); 2, racionals ((x − a)/(x − b) ⊙ 0 i (x + p)/(x − q) ⊙ k); 3, casos especials (x² + k, que no s'anul·la mai, i (x − a)² desenvolupat: ℝ, ∅, {a} o ℝ − {a}). Errors reconeguts: x² > 4 → x > 2, dividir per x, multiplicar pel denominador, restar sense el denominador, incloure un zero del denominador (a la taula, a la recta i a l'interval), punt ple o buit equivocat, els signes contraris, el punt de prova fora de l'interval, l'arrel d'un negatiu, la solució doble. Proves a `tests/inequacions-no-lineals.test.js` i `tests/navegador/prova-inequacions-no-lineals.js`.

**Estudi d'una funció** (`estudi-funcio.html`, Batxillerat, sense codi; EF reservat): l'estudi analític d'una funció polinòmica o racional, pas a pas, amb el joc de passos. A les racionals, primer on no existeix f; després f′ (4 opcions, les falses amb els errors típics: sense multiplicar per l'exponent, el quocient amb +, el denominador sense el quadrat, u′/v′…), els seus zeros (4 opcions: el signe, els zeros de f, un punt fora del domini com a zero, «cap»…), la **taula de signes** interactiva (peça comuna `js/passos/taula-signes.js`: a cada interval l'alumne escriu un punt de prova enter i toca el signe; a cada punt, 0 o ∄), la fila de f (↗/↘ i màxim, mínim, cap o ∄), la y dels extrems i quina de 3 gràfiques és la de f (esbós comú `js/passos/esbos-funcio.js`, portat del DEMO «Gràfica d'una funció» de step-quiz/pau). La concavitat és opcional: f″, zeros, taula (∪/∩ i inflexions) i la gràfica amb extrems i inflexions; els punts es reparteixen 8 + 2. Opció de l'índex `?funcions=`: totes (meitat i meitat), `polinomiques`, `racionals` o `pau` (els 6 exercicis del DEMO de pau, en ordre). Funcions a l'atzar de 8 famílies, amb els punts de cada taula prou separats perquè sempre hi hagi un punt de prova enter. Errors reconeguts a les taules: punt de prova fora de l'interval, 0 en un punt fora del domini, els signes de f en lloc dels de f′, fletxa contrària al signe, extrem sense canvi de signe (x⁴ − 4x³ a x = 0), màxim i mínim intercanviats, concavitat al revés; i la y calculada amb f′. Decisions del David del 21/11/2026 (artefacte de revisió). Proves a `tests/estudi-funcio.test.js` i `tests/navegador/prova-estudi-funcio.js`.

**Logaritmes i equacions** (`logaritmes.html`, Batxillerat, sense codi; LG reservat). Lliuraments 22a (bloc 1, logaritmes) i 22b (bloc 2, equacions); el bloc 3, les inequacions de 2n grau i racionals, és a `inequacions.html` (22c). Bloc 1, joc de passos: logₐ x per la definició (primer l'argument com a potència de la base, després el logaritme; exponents naturals, negatius i fraccionaris, també ln), la forma exponencial ↔ logarítmica, desenvolupar i agrupar amb les propietats (4 opcions), calcular amb propietats (log₂ 24 − log₂ 3 = log₂ 8 = 3) i la calculadora (el signe abans de calcular, i el valor amb 4 decimals). Sense canvi de base. Nivells amb `?tipus=`: `definicio`, `calcul`, `propietats`; sense, progressiu. Errors reconeguts: log(a + b) = log a + log b, log(a·b) = log a · log b, log aⁿ = (log a)ⁿ, log(a/b) = log a / log b, el signe i l'invers de l'exponent, log₂ 8 = 8 : 2, ln en lloc de log. Bloc 2, **equacions** (`?tipus=equacions`, progressiu; `basiques`, `mitjanes`, `irracionals`; el subtítol canvia): nivell 1, exponencials amb la mateixa base (4^{x+1} = 8 → 2^{2x+2} = 2³, 4 opcions, i la x) i logarítmiques senzilles (log₂(2x − 1) = 3 → 2x − 1 = 8, la x i comprovar-la); nivell 2, canvi de variable (4ˣ − 6·2ˣ + 8 = 0: l'equació en t, 4 opcions; t₁ i t₂; desfer el canvi, 4 opcions, i t ≤ 0 no dona x), propietats dels logaritmes (log₂ x + log₂(x − 2) = 3 → x(x − 2) = 8, les dues solucions i comprovar-les: una és falsa) i aˣ = N prenent logaritmes, amb calculadora (3ˣ = 7, 4 decimals); nivell 3, irracionals (√(px + q) = x + c: elevar al quadrat, 4 opcions; les dues solucions; comprovar-les, sovint una és falsa). La comprovació és obligatòria només a les logarítmiques i a les irracionals (3 opcions: «Sí», o el motiu pel qual no ho és); de l'equació de segon grau només es demanen les solucions, en qualsevol ordre. Errors reconeguts: igualar exponents sense la mateixa base, la potència d'una potència, quedar-se una solució falsa, descartar-ne una de bona, t ≤ 0 al canvi de variable, log A + log B = log(A + B), (x + c)² = x² + c², logₐ A = m ⟹ A = m·a, x = log N − log a. Decisions del David del 21/11/2026 (artefacte de revisió). Sota la definició, les exponencials amb la mateixa base i les logarítmiques (senzilles i amb propietats), «Mira com es resol un problema com aquest» obre la resolució pas a pas. Proves a `tests/logaritmes.test.js`, `tests/logaritmes-equacions.test.js`, `tests/navegador/prova-logaritmes.js` i `tests/navegador/prova-logaritmes-equacions.js`; la manera com aquesta tria l'opció bona és a `tests/logaritmes-tria.js` i `tests/logaritmes-tria.test.js` la prova sense navegador amb 4 500 equacions (perquè la prova al navegador, amb equacions a l'atzar, no falli de tant en tant).

**Nombres complexos: forma polar, potències i arrels** (`complexos.html`, pestanyes «Forma polar» i «Potències i arrels», abans «Potència — aviat»): pràctica lliure com les altres pestanyes (comptador d'errors, sense sessions ni codi), pas a pas. «Forma polar»: binòmica → polar (tocar el quadrant al pla, el mòdul i l'argument), polar → binòmica, producte i quocient en polar; «Potències i arrels»: De Moivre (el nombre en polar, (rⁿ)_{nθ} i, al nivell 1, el resultat en binòmica) i arrels n-èsimes (ⁿ√r, θ/n i les altres arrels tocant-les a la circumferència: es dibuixa el polígon regular). Cada pestanya té «Tot barrejat». Graus entre 0° i 360°, notació r_θ. Nivell 1 exacte (angles de 30° i 45°; mòduls i parts com a c√s, en dues caselles; √8 en lloc de 2√2 és un avís); nivell 2 amb calculadora (2 decimals, signe amb un botó). El pla complex a tots els apartats (`js/complexos/pla-complex.js`). Errors reconeguts: arctan sense el quadrant, argument sense reduir, mòdul sense l'arrel, sin/cos intercanviats, signe, arguments multiplicats o dividits, resta a l'inrevés, De Moivre (mòdul per n, argument sense multiplicar), arrels (mòdul sense l'arrel, sumar 360° abans de dividir, en falten o mal repartides). L'índex pot obrir una pestanya (`?pestanya=polar` o `potencies`). Decisions del David del 21/11/2026 (artefacte de revisió). Proves a `tests/complexos-polar.test.js` i `tests/navegador/prova-complexos-polar.js`.

**Distribució binomial** (`binomial.html`, Batxillerat, sense codi; BI reservat): problemes amb context (peces defectuoses, tirs lliures, llavors, una vacuna, un test contestat a l'atzar, un dau, una moneda), resolts pas a pas amb el joc de passos: n, p i q (la p donada en tant per u, en tant per cent o com a «1 de cada 5»); la pregunta com a P(X ≥ 2), P(X < 3)… (4 opcions); el camí, directe o pel contrari (4 opcions; si la ruta llarga també és curta, també val i els passos es refan); cada cas amb C(n, k) en una casella i P(X = k) amb 4 decimals; i la resposta, en tant per u o en tant per cent segons l'enunciat. n de 2 a 6. Sense mitjana ni desviació i sense la normal. Tolerància: ±0,0001 a cada cas i ±0,0002 a la resposta (±0,02 punts en %), per si l'alumne suma valors arrodonits; el joc de passos admet ara `pas.tolerancia` als camps decimals. Nivells amb l'opció `?tipus=`: `exacte` (P(X = k)), `directe` (pocs casos), `contrari` (cal el contrari); sense, progressiu. Errors reconeguts: n confós amb k, el % sense passar a tant per u, q = p, «almenys» com a «més de» (i els altres), el contrari mal fet, oblidar el cas 0, sense C(n, k), exponents intercanviats, sense qⁿ⁻ᵏ, oblidar el 1 −, no passar a %. Decisions del David del 21/11/2026 (artefacte de revisió). Proves a `tests/binomial.test.js` i `tests/navegador/prova-binomial.js`.

**Potències** (`potencies.html`): cinc reptes, que l'alumne tria al menú de la pàgina: propietats, base negativa, notació científica i, des del lliurament 15 del full de ruta, **exponent zero i negatiu** (7⁰ = 1; 2⁻³ = 1/2³ = 1/8, primer triant com s'escriu amb exponent positiu, on les trampes són −2³ i 2 · (−3), i després escrivint la fracció; les propietats amb exponents negatius, a³ : a⁵ = a⁻², 2⁻³ · 2⁵ = 2², (3⁻²)³ = 3⁻⁶; i la base fraccionària, (2/3)⁻² = (3/2)² = 9/4) i **operacions en notació científica** (només × i :: les mantisses, els exponents i, si cal, ajustar la mantissa perquè quedi entre 1 i 10). La matemàtica dels reptes 4 i 5 és a `js/potencies/reptes-nous.js` (pura, amb la correcció i els missatges dels errors típics). Proves a `tests/potencies.test.js`.

**Canvi d'unitats** (`canvi-unitats.html`): passar d'una unitat a una altra amb **l'escala de les unitats** (`js/passos/escala-unitats.js`): els graons d'una magnitud, de la unitat més gran a la més petita, amb la unitat de partida i la d'arribada marcades i la regla del graó a sota. Cada canvi té tres passos: quants graons hi ha i cap on (s'escull), multiplicar o dividir i per quant (s'escull: × 1000, : 100…) i el resultat (amb coma decimal). Nivells: 1 longitud, massa i capacitat (cada graó × 10); 2 superfície (× 100) i volum (× 1000); 3 volum ↔ capacitat (abans, a quina unitat de volum equival: 1 dm³ = 1 l) i de tot. `?magnitud=` en tria una. Només l'escala: ni temps ni unitats compostes (decisió del David). Cada opció dolenta i cada valor equivocat porten el seu error, i `errors.js` (6 errors) en diu el perquè: el sentit girat, un graó de més (comptar unitats en lloc de salts), × 10 per graó a les unitats de superfície o volum, la coma desplaçada, l'equivalència entre volum i capacitat.

**Àrees i volums** (`arees-volums.html`): l'àrea de figures planes i compostes, i l'àrea total i el volum de cossos, pas a pas, amb **les figures de mesura comunes** (`js/passos/figures-mesura.js`): cada segment amb mesura porta una lletra («a = 12 cm»), les altures són discontínues i amb l'angle recte, i els cossos es dibuixen en perspectiva. Figures planes: triar la fórmula, triar la lletra de la base i la de l'altura (el costat inclinat és la trampa; al rombe, les diagonals; al trapezi, les dues bases), el radi a partir del diàmetre, calcular l'àrea i triar la unitat (cm, cm² o cm³). Figures compostes (casa, rectangle amb un forat, porta, forma de L): sumar o restar, l'àrea de cada part, el total i la unitat. Cossos (ortoedre, cilindre, piràmide, con, esfera): l'altura (a la piràmide i al con), l'àrea de la base, la lateral, la total, el volum i la unitat del volum. π ≈ 3,14 i els resultats amb els decimals exactes; les mesures són enteres (els costats inclinats surten de ternes pitagòriques). Nivells: 1 triangle, paral·lelogram i rombe; 2 trapezi, cercle i figures compostes; 3 cossos. `?dim=2` deixa només les figures planes (3: compostes) i `?dim=3` només els cossos (1 ortoedre i cilindre, 2 piràmide i con, 3 tots amb l'esfera). Cada opció dolenta i cada valor equivocat porten el seu error, i `errors.js` (24 errors) en diu el perquè: el costat inclinat com a altura, oblidar el «: 2», radi i diàmetre, àrea i perímetre, la unitat, oblidar les bases o el «: 3», l'apotema com a altura… Proves a `tests/arees-volums.test.js`.

**Cilindres amb un full** (`cilindres.html`, codi CF, 2n d'ESO): un full rectangular s'enrotlla de dues maneres i fa dos cilindres sense tapes (decisions del David del 23/11/2026). El costat que fa la volta és la **longitud de la circumferència** de la base (2πr = costat), no el diàmetre. Per a cada cilindre: en què es converteix un costat (quatre opcions: circumferència, diàmetre, radi o altura), el radi, l'àrea de la base i el volum, escrits amb 2 decimals i la calculadora; després, quin té més volum i la capacitat de cadascun en mL (el volum es diu en cm³ i la capacitat en mL; 1 cm³ correspon a 1 mL). La primera pregunta és el full DIN A4 de debò (21 × 29,7) i les altres, altres rectangles (`?nivell=1` sempre l'A4, `?nivell=2` altres). **Correcció amb arrossegament**: cada pas es corregeix amb el resultat que l'alumne ha donat al pas anterior (l'àrea amb el seu radi, el volum amb la seva àrea), amb el marge d'arrodonir a 2 decimals i de fer servir π ≈ 3,14, perquè l'error d'arrodonir no s'acumuli (arrodonint, fins a un 0,32 % al volum; truncant, fins a un 1,04 %). Errors reconeguts: el diàmetre o el radi per la circumferència, r = costat / π, 2πr² o 2πr per a l'àrea del cercle, oblidar el quadrat o la π, l'altura equivocada, litres en lloc de mL… Té **resolució pas a pas** (`resolucio.html?activitat=cilindres`, `js/cilindres/resolucio.js`; vegeu més avall) i l'enllaç «Mira com es resol un full com aquest». Proves a `tests/cilindres.test.js`.

**Mitjana aritmètica** (`mitjana.html`, codi MJ): la nota mitjana del trimestre (la mitjana de les notes de les matèries) i la nota final d'una matèria, on cada examen o treball té un pes diferent en % (mitjana ponderada; els pesos sumen 100). Amb `?tipus=simple` o `?tipus=ponderada` (opció «Tipus» de l'índex), només un dels dos; sense, barrejats. Sota cada pregunta, «Mira com es resol un problema com aquest» obre la resolució del mateix tipus.

**Teorema de Pitàgores** (`triangle-rectangle.html`, codi TR): troba la hipotenusa o un catet d'un triangle rectangle dibuixat, triant entre quatre respostes. Les lletres dels costats es poden canviar des de l'índex (opció «Costats», `?hipotenusa=c`): per defecte, a la hipotenusa i b i c els catets; amb `hipotenusa=c`, c la hipotenusa i a i b els catets (la mateixa opció val per a la resolució pas a pas). Sota cada problema, «Mira com es resol un problema com aquest» obre la resolució del mateix nivell.

**La recta** (`recta.html`): pendent, ordenada a l'origen i y = mx + n, amb la **quadrícula comuna** (`js/passos/quadricula.js`: eixos, rectes, punts i el triangle del pendent). Quatre tipus (`?tipus=`, o tots un rere l'altre): llegir n i m a la gràfica (avanço 1, pujo m); dibuixar la recta d'una equació (taula de dos punts i situar-los tocant la quadrícula: amb dos punts ja es veu la recta, i qualsevol parell de punts de la recta és correcte); recta per dos punts; i classificar (proporcional, afí o constant; creixent o decreixent). Nivells: pendent enter, de denominador 2, de denominador 3. 14 errors típics: el pendent girat (Δx/Δy), el signe del pendent, n com a tall amb l'eix X, les coordenades girades… Dona codi de verificació. Les seccions 3a i 3b de `pla-cartesia` es queden com eren. Sota cada problema (menys els de classificar), «Mira com es resol un problema com aquest» obre la resolució pas a pas del mateix tipus. Proves a `tests/recta.test.js`.

**La paràbola** (`parabola.html`): dues direccions (`?tipus=dibuixar|llegir`, o primer l'una i després l'altra). De l'expressió a la gràfica: cap on obre, el vèrtex (x_v = −b/2a), el tall amb l'eix Y, els talls amb l'eix X amb els passos d'«Equacions de 2n grau» (discriminant, quantes solucions, quines; diagnosticats amb el seu `errors.js`) i situar els punts notables a la quadrícula, on amb tres punts ja es veu la paràbola. De la gràfica a l'expressió: llegir els talls, trobar a amb el tall amb l'eix Y i desenvolupar a(x − x₁)(x − x₂). Nivells: a = ±1 i dos talls; a = ±2 i talls dobles; també sense talls (discriminant negatiu, i cal no posar-hi punts a l'eix X). 12 errors propis: el signe del vèrtex, prendre c pel vèrtex (o al revés), dividir per a en lloc de 2a, el signe de a… Sota cada problema de dibuixar, «Mira com es resol un problema com aquest» obre la resolució pas a pas del mateix nivell. Proves a `tests/parabola.test.js`.

**Sistemes d'equacions: «Mira-ho a la gràfica»** (`sistemes-equacions.html`): en acabar cada sistema (resolt o amb la solució donada), el botó **«Mira-ho a la gràfica»** obre la quadrícula comuna amb les dues rectes, (1a) i (2a), i el punt on es tallen, amb el text que lliga totes dues coses: la solució és el punt que és de les dues rectes, i són els dos nombres alhora. No canvia les preguntes, els punts ni el codi (`js/sistemes-equacions/grafica.js`, `css/quadricula.css`). Sota cada sistema (menys els d'igualació), «Mira com es resol un sistema com aquest» obre la resolució pas a pas del mateix mètode. Els generadors dels sistemes són a `js/sistemes-equacions/math-engine.js` (mòdul pur, compartit amb la resolució pas a pas).

**Gràfics estadístics** (`grafics-estadistics.html`): llegir **diagrames de barres, de sectors, pictogrames, histogrames i polígons de freqüències** amb el **gràfic estadístic comú** (`js/passos/grafic-estadistic.js`, pur, i `css/grafic-estadistic.css`). Les dades numèriques surten de les mateixes distribucions realistes d'`estadistica` (`js/estadistica/question-bank.js`, ajuntant-ne mostres) i les categòriques (esport, transport, fruita…), de l'activitat; els valors es poden llegir exactament i l'escala no va d'1 en 1. Nivell 1: llegir un valor, quants més, el total, el percentatge que falta en un diagrama de sectors. Nivell 2: percentatges, moda i mediana a partir del gràfic, «quina afirmació és certa?», dels graus al percentatge, intervals («menys de», interval modal, marca de classe). Nivell 3: també **gràfics que enganyen** (eix vertical tallat, escala irregular, pictograma que creix en àrea). Les respostes s'escriuen (amb coma decimal) o es trien; cada error típic té el seu diagnòstic (comptar ratlles sense mirar l'escala, sumar en lloc de restar, donar la freqüència quan es demana el valor, el sector més gran no és majoria…). Opcions a l'índex: quins gràfics (tots, 1r–2n, 3r–4t o un sol tipus), quines preguntes (segons el nivell, llegir el gràfic, percentatges i paràmetres, «quina afirmació és certa?» o gràfics que enganyen) i quantes opcions de resposta (3, 4 o 5). Té codi de verificació (`GE`).

**Gràfiques en context** (`grafiques-context.html`): gràfiques que expliquen una història, amb la **gràfica amb context comuna** (`js/passos/grafica-context.js`, pura: trams rectes, corbes que acceleren o frenen i corbes suaus, amb els eixos graduats i les unitats). **De segments**: una excursió (distància a casa), un dipòsit (litres) i la bateria del mòbil (%); **corbes**: la temperatura d'un dia i corbes que van cada vegada més de pressa o més a poc a poc (una planta, un cotxe que arrenca, una pedra que cau, un globus que es desinfla). Preguntes: llegir un valor i quan val un valor (f(a) i f(x) = b), màxim i mínim (el valor i quan), quanta estona no canvia, on creix i on decreix, en quin tram va més de pressa, la velocitat d'un tram, com canvia una corba, domini i recorregut, «quina afirmació és certa?» i, al revés, **quina gràfica correspon a un relat** (les opcions són gràfiques). Cada error típic té el seu diagnòstic: llegir la gràfica com un dibuix del camí, donar el valor màxim quan es demana l'instant, prendre un tram horitzontal per «torna enrere», confondre més llarg o més amunt amb més ràpid… Opcions a l'índex: quines gràfiques (segments, corbes o totes), quines preguntes (segons el nivell, llegir, descriure o relat) i quantes opcions de resposta (3, 4 o 5). Té codi de verificació (`GX`).

## Intents repetits i proves de CB a l'analitzador

Un alumne pot fer la mateixa prova més d'un cop i enviar cada codi pel formulari. L'analitzador (`analitzador-stepquiz.html`, amb la lògica pura a `js/analitzador-stepquiz/intents.js`) ho tracta així:

- **Què és «la mateixa prova».** Mateix alumne (correu), exercici, camp `D`, camp `S` i nombre de preguntes `QQ`. Els intents es numeren per l'hora del **codi**, no per la de l'enviament. La columna **Int.** de la taula mostra `↻2/3` (2n intent de 3) i el canvi de nota respecte de l'intent anterior.
- **Mateix codi dos cops.** No és cap intent nou: surt com `= 1` i el resum CB l'ignora.
- **Resum CB per proves.** El codi només porta la **posició** de cada pregunta (1a, 2a, 3a…), no quina pregunta del banc és. Per no barrejar la «pregunta 1» d'una prova de 4 preguntes amb la d'una de 8, el resum separa les proves per curs, mode i nombre de preguntes i, als codis v3, també per convocatòria, dificultats, sentits i empremta de les preguntes. L'Excel porta un full per prova. El títol de cada prova diu què s'havia triat: «Prova de 4 preguntes · 4t ESO · Pràctica · Dificultat 1».
- **Quin intent compta.** Dalt del resum CB, un selector tria si a les estadístiques compta l'últim intent de cada alumne (per defecte), el primer, el millor o tots. Els intents que no compten surten esvaïts a la matriu.
- **Codis v3.** Porten la convocatòria, les dificultats, els sentits i una empremta de les preguntes, i tot això compta per saber si dues proves són la mateixa. Quatre preguntes de dificultat 1 i quatre de dificultat 2 són proves diferents, i també ho són dues proves amb els mateixos filtres però preguntes diferents (triades a mà o amb un banc que ha canviat). A la columna «Dif.» es veuen les dificultats triades.
- **Limitació dels codis v2 (anteriors).** No diuen la dificultat triada: dues proves amb el mateix nombre de preguntes (p. ex. 4 de dificultat 1 i 4 de dificultat 2) no es poden distingir i surten com a intents d'una mateixa prova.
- **Columna «Dif.» a CB.** Als codis de CB el camp `D` és el curs (1 = 2n ESO, 2 = 4t ESO), no la dificultat; als codis v2 la columna surt buida i als v3 mostra les dificultats triades.

## Paràmetres URL

| Paràmetre | Valors | Per defecte | Descripció |
|-----------|--------|-------------|------------|
| `totalsessions` | 1-5 | Definit per cada joc | Nombre de sessions |
| `totaloperations` | 1-10 | Definit per cada joc | Preguntes per sessió. A la primera activitat (`primera`), com a màxim (8 si no es diu) |
| `maxintents` | 1-10 | Definit per cada joc | Intents per pregunta (amb `guia`, sempre 2) |
| `maxenllocmitjana` | 0-1 | Definit per cada joc | 0=nota mitjana, 1=nota màxima |
| `nivell` | 1-3 | 0 | Dificultat (jocs amb nivells). A Nombres enters, 1-5 i només amb `guia` |
| `fixed` | A, B, C | — | Sessió fixa: tots els alumnes reben els mateixos exercicis (sense codi) |
| `families` | ids separats per `,` | totes | Famílies actives (derivades, integrals) |
| `tipus` | `calcat`, `germans`, `nota`, `son`, `minuts`, `alcada`, `pes`, `pulsacions` | aleatori | Tipus de dades (estadística) |
| `tipus` | `incompletes`, `completes`, `ordenar`, `biquadrades` | totes menys les biquadrades | Tipus d'equacions (equacions de 2n grau). Amb `guia`, també `sense-b` i `sense-c` |
| `tipus` | `reduir`, `monomis`, `distributiva`, `binomis` | totes, una rere l'altra | Tipus d'expressions (expressions algebraiques) |
| `lletres` | `2` | una (x) | Dues lletres, x i y (expressions algebraiques, identitats notables) |
| `tipus` | `desenvolupar`, `factoritzar` | primer desenvolupar i després factoritzar | Tipus d'exercici (identitats notables) |
| `tipus` | `calcul`, `variacio`, `preu`, `part`, `invers`, `encadenats`, `decimal` | segons el nivell | Tipus de problema (percentatges): `preu`, la quantitat d'abans; `part`, quin percentatge representa; `invers`, tots dos barrejats; `decimal`, les centèsimes (només per a la Maryam) |
| `tipus` | `llegir`, `dibuixar`, `dos-punts`, `classificar` | tots, un rere l'altre | Tipus de pregunta (la recta) |
| `tipus` | `suma`, `producte` | el menú | Fraccions: comença sense el menú; amb `suma`, `nivell` 1, 2 o 3 (sense, el 3) |
| `metode` | `substitucio`, `reduccio`, `igualacio` | el menú | Sistemes d'equacions: comença amb aquest mètode. Amb `guia`, `metode=reduccio&tipus=multiplica` només fa sistemes on cal multiplicar una equació |
| `prova` | `nivell` | — | La prova de nivell de la Maryam (equacions, percentatges, sistemes d'equacions, fraccions; amb `escala` i `per`: potències, Pitàgores, la recta, equacions de 2n grau, nombres enters) |
| `primera` | `1` | — | A `equacions.html`, `percentatges.html`, `enters.html`, `equacions-segon-grau.html`, `sistemes-equacions.html`, `fraccions.html` (amb `tipus`), `potencies.html`, `triangle-rectangle.html` i `recta.html`, la primera activitat (només amb `guia`): vegeu «La primera activitat d'un tema» |
| `frases` | `1` | — | La revisió de les frases (el David): sota cada frase de la pàgina, una casella per canviar-la. Vegeu «La revisió de les frases» |
| `paraula` | `<a>_<b>_<dites>_<certes>_<mitges>` | la del principi | Amb `primera`: la confiança que la Maryam ja té en la paraula de l'alumne (`js/confianca.js`) |
| `escala`, `per`, `passos` | llistes, 1-5 | — | L'escala d'una prova de nivell genèrica (`js/prova-nivell.js`) |
| `tipus` | `dibuixar`, `llegir` | primer dibuixar i després llegir | Sentit (la paràbola) |
| `tipus` | `immediates`, `quasi` | totes (meitat i meitat) | Integrals: només immediates (∫xⁿ, ∫axⁿ, ∫e^{kx}) o només quasi-immediates (∫f′·fⁿ, ∫f′/f, ∫f′·e^f, ∫f′·cos f, ∫f′·sin f) |
| `constant` | `exacta`, `ajust` | progressiu (1a meitat `exacta`, 2a `ajust`) | Integrals quasi-immediates: nivell 1, l'integrand porta f′ sencera (∫2x(x²+1)³dx); nivell 2, f′ llevat d'una constant (∫x·e^{x²}dx = ½e^{x²}) |
| `funcions` | `polinomiques`, `racionals`, `pau` | totes (meitat i meitat) | Estudi d'una funció: només polinòmiques, només racionals o els 6 exercicis de PAU del DEMO de pau, en ordre |
| `tipus` | `exacte`, `directe`, `contrari` | progressiu (nivells 1, 2 i 3) | Distribució binomial: només P(X = k), desigualtats amb pocs casos o problemes que es fan pel contrari |
| `pestanya` | `polar`, `potencies` | la primera (Suma / resta) | Nombres complexos: obre directament «Forma polar» o «Potències i arrels» |
| `tipus` | `definicio`, `calcul`, `propietats` | progressiu (nivells 1, 2 i 3) | Logaritmes: només la definició, els exponents negatius i fraccionaris amb calcular i calculadora, o les propietats |
| `fraccions` | `1` | només enters | Coeficients fraccionaris (identitats notables) |
| `modalitat` | `a`, `b` | `a` | Fàcil (arrossegar targetes) o difícil (escriure i pintar) (fracció, decimal i percentatge) |
| `dim`, `modalitat` | 2/3 · a/b | — | Dimensió i nivell (vocabulari) |
| `modalitat` | `passos` | resultat final | Prioritat d'operacions: «Pas a pas» (l'alumne resol l'expressió operació a operació). Amb `esvaiment=1` sempre és «Pas a pas» |
| `nombres` | `enters` | naturals | Prioritat d'operacions amb enters: sumes i restes amb parèntesis (5 − (−3), −(4 − 7)), la regla dels signes i les potències de base negativa ((−2)³, −2² i (−2)²), en 3 nivells al llarg de la sessió. Totes les modalitats; els errors dels signes tenen el seu missatge, amb l'operació de l'exercici, i la seva marca |
| `esvaiment` | `1` | desactivat | Mode «Esvaïment»: exemples resolts que es van esvaint (vegeu més avall). Ara, només a `prioritat` |
| `inici` | 0-9 | 0 | Amb `esvaiment=1`: quants passos fa l'alumne al primer exercici (0 = l'exemple sencer) |
| `pissarra` | `1` | — | Ja no fa res: la «Resolució pas a pas» és a `resolucio.html?activitat=…` (vegeu més avall), i una activitat amb aquest paràmetre és la de sempre |
| `debug` | 1 | desactivat | Mode de depuració (només `inversa-matriu` i `vocabulari`) |

Els màxims de sessions i preguntes (5 × 10) són els que pot representar el codi de verificació.

Exemple: `derivades.html?totalsessions=2&totaloperations=8&families=chain-exp-int,power`

### Opcions pròpies de cada activitat al generador d'enllaços

Cada activitat es declara **un sol cop** a `index.html`, a `ACTIVITIES_ESO` o a `ACTIVITIES_BATX`. Els paràmetres que només té una activitat (com `dim` i `modalitat` de `vocabulari`) es declaren a la taula `OPCIONS_ACTIVITAT` del mateix fitxer: el panell crea una fila per a cada opció i, si el valor triat no és buit, afegeix el paràmetre a l'enllaç. No cal escriure cap fila a mà.

Una activitat amb `autonoma: true` (ara, `arbre.html`) no fa servir el motor comú: l'enllaç és només la pàgina, i les files de sessions, preguntes, errors i criteri s'amaguen.

`tests/check-repo.js` comprova que cap activitat surt repetida a les llistes, que cada opció de la taula la llegeix la seva pàgina i que les pàgines autònomes no depenen de `js/game-core.js`.

## Resolució pas a pas (pissarra animada)

A l'estil de Graspable Math: la resolució d'un exercici es veu en una **pissarra** on els símbols es mouen d'una línia a la següent, es fusionen en el resultat (`4 · 2` vola i es converteix en `8`) o desapareixen, i cada pas porta una frase que diu què es fa i per què. És el mateix motor dels procediments animats del web de la PAU (`step-quiz/pau`).

- **Dos escenaris independents.** A l'activitat de sempre, l'alumne **fa** l'exercici (no hi ha cap pissarra). A la **resolució pas a pas** (`resolucio.html`), l'alumne **mira** com es resol un exercici, sense fer-lo: ell només marca el ritme amb els botons (pas següent, pas anterior, torna a començar, reprodueix) o amb les fletxes del teclat. **Tots els passos intermedis queden escrits**, un a sota de l'altre, com a la pissarra de classe. Si toca la pissarra (o prem l'espai) mentre un pas s'anima, el pas queda escrit de cop, i el ↺ del costat de «Pas 3 de 5» el torna a animar.
- **El portal** (`resolucio.html`, sense paràmetres; el David, 24/11/2026; refet el 01/12/2026, decisions 39, 43, 44 i 45): l'obre el botó lila **«Resolució pas a pas»** de l'índex, en una pestanya nova. A dalt, sense cap barra de color i amb poc espai, l'enllaç «← Step Quiz», el títol «Resolució pas a pas» amb una escala que baixa (decisió 46): una pilota negra hi cau des de dalt i rebota de l'esglaó 1 al 2 i al 3, una sola vegada, i cada esglaó s'encén quan la pilota hi cau (quieta amb «reduir el moviment», i amagada al mòbil) i el botó **«Mode professor»** (la classe del portal es posa abans de pintar la pàgina, perquè no surti un moment la capçalera d'una activitat). Al lateral esquerre, dues etiquetes, **ESO** i **Batxillerat**, que porten (amb scroll) a la seva secció i marquen la que es veu (al mòbil, una fila enganxada a dalt; decisió 45, que va treure els filtres de bloc); **«Continua:»**, en una sola línia, els noms de les tres últimes resolucions obertes en aquell navegador, separats per «|» (cada un obre l'últim nivell que s'hi va veure; decisió 51) (es guarden al mateix navegador, sense cap dada personal); i l'**índex**: un bloc per tema, cadascun en una **bombolla**, repartides en columnes sense forats (cada bloc a la columna més curta) (fons blanc, vora i el color del bloc a dalt), i **una línia per activitat**, per ordre alfabètic: el nom (que obre la resolució al nivell 1) i una fletxa ▶ que desplega els nivells, cadascun amb el seu **exercici de mostra** (generat pel procediment amb una llavor fixa: «Descompon el 14 en factors primers» al costat de «També el 7»; a Fórmules STEAM, les tres matèries). La frase de l'activitat surt en passar-hi el ratolí. El 01/12/2026 (decisió 44) el David va fer treure el cercador i el text «N nivells». En **mode professor** (el botó, que el navegador recorda, o `?professor=1`), en lloc de l'índex, una **taula activitat × nivell**: cada número obre aquell nivell (el nom del nivell surt a sota en passar-hi el ratolí) i cada fila té **«Copia l'enllaç»**, perquè el professor el passi als alumnes; l'alumne ja no veu aquests botons. A sota de l'índex, la secció **«Batxillerat · PAU»** (decisió 43): els 37 procediments pas a pas de pau.step-quiz.net (també la regla de Ruffini, decisió 55), en els quatre blocs de la PAU (Àlgebra, Geometria afí i mètrica, Anàlisi, Probabilitat) i per ordre alfabètic; cada un és només un enllaç, que s'obre en una pestanya nova (els problemes es trien a la pàgina de la PAU). La taula del mode professor també inclou la PAU, i en passar el ratolí per un número hi surt el nom del nivell en una bafarada ben visible. La llista és a `js/resolucio/pau.js`, una còpia de la llista `DEMOS` de l'índex del repositori `pau`: en afegir un procediment a la PAU, s'hi ha d'afegir també. Al portal, el peu va al final de la pàgina (no flota) i no es veu fins que l'índex ja és dibuixat (si no, sortia un moment a dalt; decisió 52). Es dibuixa a partir de `js/resolucio/activitats.js`, l'única llista de les activitats que tenen resolució (les mostres són de `js/resolucio/mostra.js`).
- **La pàgina d'una resolució** (`resolucio.html?activitat=…`; el David, 24/11/2026, a partir de les DEMO de la PAU): tota la pàgina porta el color del bloc de l'activitat (un sol color d'accent). La capçalera: «← Resolucions» (torna al portal), el nom de l'activitat, «Ara fes-ho tu» destacat i «Projectar»; al mòbil, en una sola línia, sense «Projectar». És una pàgina d'una pantalla: la pissarra ocupa tota l'alçada que queda (i té la seva barra si el que hi ha escrit no hi cap), de manera que **els botons no es mouen mai d'un pas a l'altre**. A l'ordinador (1000 px d'amplada o més), dues columnes: a l'esquerra, a dalt de tot el nivell, a sota el pas que es veu («Pas 2 de 5» i què es fa) i els botons de reproduir (la velocitat, 0,6× · 1× · 1,6×, a la dreta, amb un símbol ▶▶ en lloc de la paraula «Velocitat»); a la dreta, la pissarra, amb **«Vull més detall»** a la cantonada de dalt a la dreta (decisió 50). Al mòbil i a la tauleta, tot en una columna: el nivell, el pas, la pissarra i els botons. El **nivell es tria amb un desplegable** (número, nom i, a sota, un exercici de mostra d'aquell nivell; també amb el teclat). **«Un altre exercici»** només surt a l'últim pas, a sota dels botons, i en començar un exercici nou la pissarra torna a dalt (al mòbil, la pàgina també, perquè el càlcul inicial es vegi). El botó «Nivell següent» (decisions 39 i 49) es va treure el 01/12/2026 (decisió 50): és comentat a `resolucio.html`. A les finestres baixes (menys de 750 px), la lletra de la pissarra és una mica més petita. Cada calaix de detall obert porta el botó «▴ Plega», que el plega des de qualsevol pas (et quedes al mateix pas, i el detall queda plegat fins que el tornis a demanar). A baix, el mateix **peu flotant** que a l'índex (`css/peu.css`), sempre a la vista.
- **Projectar** (per al projector): el botó «Projectar» de `resolucio.html` (o `?professor=1` a l'adreça) posa la pissarra a pantalla completa, a tota l'amplada i l'alçada i amb la lletra grossa, i amaga el títol, el nivell, les frases i el peu (el professor ho explica de paraula). Els passos es passen amb les fletxes, l'espai o un comandament de presentacions (Re Pàg / Av Pàg). Esc surt de la pantalla completa; «Deixa de projectar», del mode.
- **La pissarra detallada d'Equacions de 1r grau** (el David: el 17/12/2026 amb la Maryam; des del 22/12/2026 per a tothom, `js/resolucio/resolucio.js` passa `intermedi` a `equacions`): cada línia és un pas. Un enunciat amb la x només a la dreta es gira primer («Gira la igualtat: escriu primer el membre que té la x.»: −21 = −4x − 1 → −4x − 1 = −21); passar les x o els nombres escriu primer el càlcul sense fer i després el resultat (−4x = −21 + 1 → «Fes el càlcul: −21 + 1 = −20.» → −4x = −20; 5x − 2x + 9 = 21 → «Fes la suma: …»); a l'últim pas, x = 12/(−6) (en forma de fracció) quan s'aïlla la x. El detall a demanda d'un pas de passar acaba al càlcul sense fer. Proves: `tests/equacions.test.js` (la pissarra detallada, també amb tot el detall obert).
- **Vull més detall.** Si un pas no l'entén, l'alumne prem «Vull més detall», al costat de la frase del pas: la línia del pas baixa i es queda en gris com a objectiu, s'obre un calaix gris a sobre i, a cada «Pas següent», s'hi escriu un subpas amb la seva frase. Per exemple, a la distributiva surt (−3)·x + (−3)·(−6) i després «Fes la multiplicació»; per passar un nombre a l'altre membre, «Resta 4 als dos membres», «4 − 4 = 0» i «Sumar 0 no canvia res»; per aïllar la x, «Divideix els dos membres per 3». «Menys detall» el torna a plegar. **Amb la Maryam** (`?guia=`; el David, 31/12/2026) no hi ha cap botó: surt obert, des del principi, el detall del pas que s'aprèn en aquell nivell, i només aquest. El procediment el marca amb `perque` i `ambElPerque` (`js/pissarra/formules.js`) l'obre; a Equacions, `PAS_NOU` de `js/equacions/resolucio.js`, on «Aïlla la x» també en té (3x/3 = 12/3: «3x vol dir 3 vegades x»).
- **Enllaços entre els dos escenaris.** A l'activitat, «Mira com es resol una equació com aquesta ↗» obre en una pestanya nova la resolució d'una equació semblant del mateix nivell (no la que s'està fent). A la resolució, «Ara fes-ho tu» porta a l'activitat amb el mateix nivell. També s'hi pot triar el nivell i, a l'últim pas, demanar «Un altre exercici». A equacions, prioritat i fraccions, a l'últim pas hi ha també **«Ara busca l'errada»**, que obre en una pestanya nova la mateixa activitat de *Localitza l'errada* (https://errades.step-quiz.net), amb un exercici com aquest resolt amb una errada (nivell 1 o 2, segons el nivell de la resolució). L'ordre és: mirar com es resol, buscar l'errada en un exemple resolt i fer-ho (decisió 54, P1, 01/12/2026: substitueix la pissarra «Troba l'error» que hi havia prevista).
- **Al generador d'enllaços** (`index.html`) hi ha el botó lila **«Resolució pas a pas»** (al dock de baix a l'esquerra, just damunt de les icones), que obre el portal (`resolucio.html`) en una pestanya nova. L'índex no en sap res més: no filtra cap menú ni canvia cap enllaç (fins al 24/11/2026 hi havia un interruptor «Activar la resolució pas a pas»).
- **Activitats que la tenen ara:** **Equacions de 1r grau** (`resolucio.html?activitat=equacions&nivell=1` a 5: la x en un costat, la x als dos costats, amb parèntesis, amb un denominador i amb un menys davant de la fracció; als nivells 4 i 5, el primer pas treu el denominador, amb «Vull més detall»: cada terme multiplicat i després simplificat) — a la resolució, cada nivell només dona equacions d'aquell nivell (l'activitat, en canvi, als nivells 2 i 3 hi barreja les dels nivells d'abans per repassar; el David, 25/11/2026) i **Fraccions** (`resolucio.html?activitat=fraccions&nivell=1` a 4: mateix denominador, un denominador múltiple de l'altre, denominadors diferents, producte i divisió). A fraccions, la resolució és una cadena d'igualtats (comú denominador, operar, simplificar), i es pot demanar més detall del comú denominador (el mcm pels múltiples del denominador més gran i cada fracció ampliada en una línia), de la simplificació (el mcd i les dues divisions) i de la divisió (girar la segona fracció). Des de l'activitat de fraccions, «Mira com es resol una operació com aquesta» obre el nivell que s'hi ha triat. I **Prioritat d'operacions** (`resolucio.html?activitat=prioritat&nivell=1` a 5: productes i sumes, d'esquerra a dreta, potències, parèntesis, tot combinat; i 6 a 8, amb enters: sumes i restes, regla dels signes, potències i tot, on treure el parèntesi de −(−3) és un pas més i «Ara fes-ho tu» porta a `prioritat.html?nombres=enters`): la taula centrada de l'activitat, una operació per pas amb una frase que diu per què toca, i «Vull més detall» destaca l'operació que toca i explica l'ordre de les operacions abans de calcular-la. I **Fórmules STEAM** (`resolucio.html?activitat=formules-steam&nivell=ohm`, la clau de la fórmula; el David, 24/11/2026): primer es tria la matèria (Física, Química, Tecnologia, tres botons) i després la fórmula, en el desplegable; «Un altre exercici» canvia les dades i la lletra que s'aïlla, i «Ara fes-ho tu» porta a l'activitat amb aquella matèria. Al portal, un xip per matèria, numerat (`&grup=quimica`). El primer pas és només l'enunciat del problema, amb la pissarra buida (sense la fórmula ni «Aïlla…»; el David, 25/11/2026); primer amb nombres (la fórmula s'escriu amb cada dada al lloc de la seva lletra; una línia per operació, la mateixa als dos membres, amb el que passa a l'altre membre volant; girar la igualtat és un pas a part; els nombres es fusionen en el valor; la unitat, operant amb les unitats com si fossin lletres; el resultat amb la unitat, ressaltat) i després les mateixes operacions amb lletres (cada nombre de la línia de les dades torna a ser la seva lletra), fins a la fórmula de la lletra aïllada. Des de l'activitat, «Mira com es resol una fórmula com aquesta» obre el nivell de la fórmula que toca. «Vull més detall» (des del 22/11/2026) a cada operació d'aïllar, també amb lletres: l'operació escrita als dos membres (80 · Δt = (240/Δt) · Δt), el que se simplifica ratllat i la línia del pas; a l'arrel, √(v²) = √(…); i, quan el valor té més d'una operació, una operació per subpas en l'ordre de la calculadora. Sense detall: l'enunciat, les dades, girar la igualtat, la unitat, la meitat (½ ·) i les operacions que mouen més de 3 peces. I **Inequacions de primer grau** (`resolucio.html?activitat=inequacions&nivell=1` a 4: coeficient positiu, coeficient negatiu, parèntesis, denominadors; des del 23/11/2026): les mateixes frases, el mateix ordre i el mateix detall que les equacions (en fa servir el motor), amb el signe de desigualtat al lloc de l'«=»; en dividir per un negatiu, la frase diu «el signe de desigualtat canvia» i el signe baixa volant, canvia i queda ressaltat; si la x és a la dreta s'hi queda, com a l'activitat, i al final «4 > x» s'escriu «x < 4» en un pas propi; al nivell 4, el primer pas treu els denominadors (amb detall); al final, la solució dibuixada a la recta (el nombre hi baixa volant) i l'interval, ressaltat. A les equacions i a les inequacions, a l'últim pas, el botó **«Vull comprovar la solució»** (només si l'alumne el prem; el David, 28/11/2026) afegeix dos passos: la solució substituïda a l'enunciat (la x hi vola) i els dos membres calculats; a les inequacions, amb un nombre enter de dins de la solució, el més proper a l'extrem (al nivell 4, a la inequació sense denominadors). Des de l'activitat, «Mira com es resol una inequació com aquesta» obre el mateix nivell. I **Cilindres amb un full** (`resolucio.html?activitat=cilindres&nivell=1`, el full A4, o 2, altres fulls; des del 24/11/2026): la figura del full i dels dos cilindres; al nivell 1, que és un full DIN A4; per a cada cilindre, el plegat (el costat que fa la volta vola del full a la fórmula: 2πr = 21), el radi (amb «Vull més detall»: dividir els dos membres entre 2π i simplificar), l'àrea de la base, l'altura (h = 30, també des del full, just abans del volum) i el volum, amb 2 decimals com a l'activitat; al cilindre 1, abans, les fórmules generals A = πr² i V = A · h (al 2 ja no); després, quin té més volum, la capacitat de cadascun en litres (1,04098 L i 1,47609 L al full A4) i quantes vegades hi cap (1,42: un 42 % més). Correccions del David del 24/11/2026; l'activitat continua demanant la capacitat en mL. Des de l'activitat, «Mira com es resol un full com aquest» obre el mateix nivell. I **Descompondre en factors primers** (`resolucio.html?activitat=factoritzar&nivell=1` a 4; des del 28/11/2026): als nivells 1 a 3 (primers 2, 3 i 5; també el 7; també l'11) l'arbre de factors creix pas a pas, una branca sencera abans de la següent: el nombre es parteix en dos factors de manera natural (la taula de multiplicar, acaba en 0, acaba en 5 o, si no, el primer més petit) i vola als dos fills; els primers queden encerclats; al final, les fulles van directament a les potències (60 = 2² · 3 · 5), ressaltat. Al nivell 4, les divisions en columna, sempre pel primer més petit. «Vull més detall» explica per què es pot dividir (la taula, acaba en 0 o en 5, xifra parella, la suma de les xifres, provar de dividir) i, a l'últim pas, dibuixa un altre arbre del mateix nombre amb les mateixes fulles. Des de l'activitat, «Mira com es descompon un nombre com aquest» obre el nivell de la pregunta. I **MCD i mcm** (`resolucio.html?activitat=mcd-mcm&nivell=1` a 3; des del 28/11/2026), amb el mètode del David: els dos arbres de factors (pas a pas a demanda) i dos diagrames de Venn que es tallen; a la intersecció, els factors primers comuns un per un (o un 1 si són primers entre si) i, fora, el que queda de cada nombre; les fulles ja col·locades queden en gris. El MCD és el producte de la intersecció i el mcm el de tot, amb potències i el valor a la línia de sota. Nivells: primers 2, 3 i 5; també el 7; també l'11 i el 13 (un 20 % de parelles de primers entre si a cada nivell, també a l'activitat). I **Nombres enters** (`resolucio.html?activitat=enters&nivell=1` a 7; des del 28/11/2026): una operació per línia, cada línia nova amb «=» al davant; l'operació que es fa queda marcada a la línia de dalt i el resultat hi vola; un negatiu entre parèntesis que cau té una línia pròpia (−12 − (−4) = −12 + 4). Nivells 1 a 5, les preguntes de l'activitat (sumes i restes, productes i divisions, un producte i una suma, dos productes, tres termes); 6 i 7, potències ((−3)², −3², exponent 2 o 3), només a la pissarra. «Vull més detall» separa el signe i el valor i, al nivell 1, mostra el salt a la recta numèrica. I **Potències** (`resolucio.html?activitat=potencies&nivell=1` a 7; des del 28/11/2026): un nivell per tipus d'exercici dels cinc reptes. Les propietats en dues línies (2³ · 2⁴ = 2³⁺⁴ = 2⁷, s'acaba a la potència; el detall escriu els factors o els tatxa en una fracció); la base negativa, amb la base i l'exponent marcats i l'oposat en un pas propi ((−3)⁵, −3⁵, −(−3)⁵); la notació científica, amb una fila de xifres gran on la coma salta una posició per pas i es compten els salts; l'exponent zero i negatiu; i les operacions en notació científica (mantisses, exponents i ajust). I **Sistemes d'equacions** (`resolucio.html?activitat=sistemes-equacions&nivell=1` a 3; des del 01/12/2026): substitució, reducció i reducció multiplicant una equació (sense igualació). El sistema amb la clau i les equacions numerades (1) i (2). Substitució: aïllar la lletra de coeficient ±1, substituir-la entre parèntesis a l'altra equació, treure el parèntesi (amb «Vull més detall»), agrupar, aïllar i tornar a l'expressió. Reducció: si cal, multiplicar una equació (amb detall), les dues en columnes, la ratlla i la suma (la lletra eliminada surt amb 0); després, substituir el valor en una de les equacions originals (qualsevol serveix; es tria la més senzilla). Al final, la solució i la gràfica: la y aïllada de cada equació, una taula de tres valors per a cada recta, els punts, les dues rectes i el punt on es tallen. I **Radicals** (`resolucio.html?activitat=radicals&nivell=1` a 4; des del 01/12/2026): extreure factors, producte, quocient i amb coeficients. Per extreure factors, la descomposició del radicand en factors primers (amb «Vull més detall», l'arbre de factors), separar els quadrats, treure'ls de l'arrel (els que surten d'un color i els que es queden dins d'un altre) i multiplicar; el producte i el quocient, amb la propietat (√a · √b = √(a · b)) i després extreure factors; amb coeficients, coeficients i radicands per separat. **Trigonometria: valors exactes** (`resolucio.html?activitat=raons-trigonometria&nivell=1` a 3; des del 01/12/2026): el primer quadrant, els angles dels eixos i els altres quadrants; sin, cos i tan (sempre com a sin / cos). Al primer quadrant, el valor directament; amb «Vull més detall», el triangle (l'equilàter de costat 2 partit per l'altura per a 30° i 60°, el quadrat de costat 1 partit per la diagonal per a 45°), el catet entre la hipotenusa (un catet és més curt que la hipotenusa: per això sin i cos no passen de 1), racionalitzar i, dins, Pitàgores. Als eixos, el cercle unitat amb el punt (cos α, sin α); tan 90° i tan 270° «no existeix». Als altres quadrants, el cercle unitat amb l'angle de referència i l'esquema dels signes, l'angle de referència, el valor del primer quadrant i el signe. I **Equacions de 2n grau** (`resolucio.html?activitat=equacions-segon-grau&nivell=1` a 5; des del 01/12/2026): incompletes sense b, incompletes sense c, completes, per ordenar i biquadrades; la incògnita és x (80 %), k o m. Les completes: els coeficients a, b i c, cadascun del seu color, la fórmula amb lletres i substituïda, amb el discriminant dins de l'arrel (sense calcular-lo a part), el càlcul (amb «Vull més detall»: −b, b², 4ac i la resta), l'arrel i x₁ i x₂ en dues línies; si dins l'arrel hi ha un negatiu, «no té solució real». Les incompletes, primer pel camí curt (aïllar x² i, de x² = 9, x₁ = 3 i x₂ = −3; o treure factor comú) i després amb la fórmula: el mateix resultat. Les per ordenar: desenvolupar, passar-ho tot a l'esquerra i la fórmula. Les biquadrades: el canvi t = x², la fórmula en t i desfer el canvi. I **Logaritmes** (Batxillerat, `resolucio.html?activitat=logaritmes&nivell=1` a 4; des del 01/12/2026; al portal, viu a l'ESO, sense cap marca): la definició (log₂ 8: 8 = 2³, i log₂ 2³ = 3; amb «Vull més detall», 8 = 2 · 2 · 2, 1/9 = 1/3² = 3⁻², o 8 = 2³ i 4 = 2²), les exponencials amb la mateixa base (4^(x+1) = 8: les dues bases com a potències de 2, amb detall; la potència d'una potència; treure el parèntesi; igualar els exponents; l'equació de primer grau), les logarítmiques senzilles (per la definició, la x i comprovar-la) i les logarítmiques amb propietats (un sol logaritme, la definició, el segon grau i comprovar les dues solucions: la falsa es descarta). Calcular, desenvolupar i agrupar amb propietats tindran una pissarra pròpia. I **La paràbola** (`resolucio.html?activitat=parabola&nivell=1` a 3; des del 01/12/2026): els nivells de dibuixar de l'activitat. L'obertura (a > 0 ⇒ ∪), el vèrtex (x_v = −b/(2a) i y_v substituint, amb «Vull més detall»: primer la potència i els productes), una taula de valors de x_v − 2 a x_v + 2 que es calcula sencera, una y per pas, i després un pas que pinta del mateix color cada parella simètrica: amb la simetria, la meitat dels càlculs ens els haguéssim pogut estalviar. Els punts volen de la taula a la quadrícula i es dibuixa la paràbola, amb el vèrtex. Sense la fórmula de 2n grau. I **La recta** (`resolucio.html?activitat=recta&nivell=1` a 4; des del 01/12/2026): per dos punts (pendent enter o fraccionari), llegir la recta de la gràfica i dibuixar y = mx + n. El pendent és el quocient entre l'increment de y i l'increment de x: a la quadrícula, dues fletxes, Δx i Δy, que volen a m = Δy/Δx; després, la fórmula amb les coordenades de A i B, el mateix quocient. La n, substituint A a y = mx + n i aïllant-la com en una equació. Al final, la recta dibuixada i el punt Q(0, n): on la recta talla l'eix d'ordenades x = 0, i per això y = n. I **Mitjana aritmètica** (`resolucio.html?activitat=mitjana&nivell=1` o 2; des del 30/11/2026): la nota mitjana del trimestre i la nota final amb pesos. La taula de l'activitat s'omple: a la ponderada, la columna «Nota · pes» fila a fila, i després la suma dels productes i la dels pesos; a l'altra, la suma de les notes i quantes n'hi ha. Després, Mitjana = suma / nombre (o / suma dels pesos) i el resultat (amb ≈ i dos decimals quan no és exacte). A la ponderada, la comparació amb la mitjana sense pesos, en dues línies de colors diferents, i una frase que diu cap on la mouen les notes que pesen més. I **Teorema de Pitàgores** (`resolucio.html?activitat=triangle-rectangle&nivell=1` a 4; des del 30/11/2026): troba la hipotenusa, troba un catet, l'arrel no és exacta i problemes amb context (l'escala, la pantalla, la rampa, l'estel…). Primer, el triangle amb els noms dels costats (la hipotenusa és el costat oposat a l'angle recte; els altres dos, els catets) i després amb les lletres; el teorema, amb les lletres que volen del triangle; els nombres que hi volen; els quadrats; la suma o, per a un catet, aïllar com en una equació (169 = b² + 144 → b² = 169 − 144); l'arrel, només la positiva, i el resultat torna al lloc del «?» del triangle. Al nivell 3, l'arrel acaba amb l'aproximació (a = √29 ≈ 5,39), i si la hipotenusa és una arrel (√5), «Vull més detall» mostra que (√5)² = √5 · √5 = 5. La hipotenusa, sempre en blau. Amb `&hipotenusa=c`, les lletres de l'activitat amb aquesta opció. I **Percentatges** (`resolucio.html?activitat=percentatges&nivell=1` a 5; des del 29/11/2026): calcular un percentatge, augments i rebaixes, el preu d'abans, quin percentatge és i percentatges encadenats. L'enunciat en text, amb les dades de colors que volen als càlculs, i una barra del 100 %; després, una proporció amb cada quantitat sobre el seu percentatge (x/80 = 45/100), resolta amb productes creuats; i, com a drecera, el decimal o l'índex de variació (−20 % ⇒ × 0,80), amb el mateix resultat. Els encadenats, només amb els índexs, i un avís quan sumar els percentatges donaria un altre resultat. I **Identitats notables** (`resolucio.html?activitat=identitats-notables&nivell=1` a 6; des del 29/11/2026): nivells 1–3 desenvolupar i 4–6 factoritzar. Per desenvolupar, sempre les quatre fletxes primer: el quadrat s'escriu com un producte, (2x − 5)(2x − 5), cada fletxa escriu un producte i s'agrupen els termes del mig; després, la fórmula com a drecera (a i b de colors), substituïda terme a terme i calculada: el mateix resultat. Per factoritzar, els dos quadrats, el doble producte i el resultat, o per què no és cap identitat notable. Amb `&lletres=2` i `&fraccions=1`, com a l'activitat. I **Expressions algebraiques** (`resolucio.html?activitat=expressions-algebraiques&nivell=1` a 7; des del 28/11/2026): reduir termes semblants, producte de monomis, un nombre davant del parèntesi, un menys o un monomi davant, parèntesis i més termes, producte de binomis i binomis amb més termes. Per treure parèntesis, una fletxa i un producte per pas: la fletxa va del factor de fora (o del menys de davant) a cada terme de dins i el producte vola a la línia de sota, que s'escriu terme a terme; al producte de binomis, les fletxes del primer terme per damunt i les del segon per sota; amb un menys davant d'un producte, primer el producte entre parèntesis. Per reduir, un pas marca els termes semblants, cada mena d'un color, i després s'agrupa una mena per pas, en l'ordre de la resposta de l'activitat (x², x, nombre). «Vull més detall» només al producte de monomis (ordenar, multiplicar els nombres i sumar els exponents) i al menys davant d'un parèntesi (el 1 que no s'escriu). Amb una lletra, la meitat dels exercicis amb x i l'altra meitat amb k o m (com el paràmetre de les PAU); amb `&lletres=2`, x i y. A totes les resolucions, cada exercici té un número que queda a l'adreça (`&exercici=48213`): qui obre aquesta adreça veu exactament el mateix exercici (el botó «Copia l'enllaç d'aquest exercici» es va treure el 01/12/2026, decisió 49: n'hi ha prou de copiar l'adreça) (per projectar-lo i que els alumnes el tinguin igual). El pla és a [`docs/pissarra/STATE.md`](docs/pissarra/STATE.md). La resolució pas a pas no canvia res de les activitats: ni les preguntes, ni la nota, ni el codi de verificació.
- Si l'ordinador té activat «reduir el moviment», els símbols no volen: la línia nova apareix fonent-se al seu lloc.
- **Per provar el motor amb altres exemples:** `tests/navegador/pissarra-demo.html`, amb el servidor local (cinc exemples; a l'equació amb parèntesis, alguns passos tenen «Vull més detall»). És un banc de proves, no una pàgina per a l'alumnat.

El motor és a `js/pissarra/` (estil a `css/pissarra.css`), explicat a [`docs/pissarra/MOTOR.md`](docs/pissarra/MOTOR.md). Les proves comproven, entre altres coses, que **cada línia que es veu a la pissarra és certa** (`tests/pissarra.test.js`, i per a cada activitat la bateria comuna `tests/pissarra-activitat.js`).

## Mode «Esvaïment» (exemples resolts que es van esvaint)

Amb `?esvaiment=1`, l'alumne comença mirant un exercici **resolt**: els passos apareixen d'un en un quan toca «Següent pas», cadascun amb una línia que diu per què es fa. Després ve un exercici del mateix tipus amb **l'últim pas** per fer, després amb els dos últims… fins que el fa **tot sol**.

- **Puja** un pas quan fa 2 exercicis seguits sense cap error. **Baixa** un pas a cada error (mai per sota de l'exemple sencer).
- Si s'equivoca en un pas, es mostra el pas bo (la línia queda marcada «amb ajuda») i continua quan toca «Continua». No hi ha intents ni punts.
- En acabar, una estrella per exercici fet sense errors i fins on ha arribat. **No dona codi de verificació** (com les sessions fixes).
- `inici=N` fa començar l'alumne fent els N últims passos. Es pot combinar amb `fixed=A/B/C`.
- Al generador d'enllaços és la fila «Esvaïment». Ara l'admet `prioritat` (sempre en «Pas a pas»); `equacions` i `fraccions` vindran després.

**Percentatges, només amb la Maryam** (B1 de la revisió «L'Aran i la coherència tutorial», 19/12/2026): el joc de
passos comú (`js/passos/joc-passos.js`) també admet l'esvaïment, de moment només a `percentatges.html` i només amb
`?guia=<testimoni>` (`SUPORTA_ESVAIMENT_GUIA`; el generador d'enllaços no l'ofereix). Els passos resolts surten d'un en
un amb la seva consigna i l'etiqueta «exemple»; una resposta equivocada no resta cap intent: s'escriu la línia bona
«amb ajuda» i es continua amb «Continua». Sense punts (★ i «Fas tu: k de n» a la capçalera) i mai la franja vermella.
El comptador d'intents, amb la Maryam, no és mai vermell, a cap activitat (`css/shared.css`; el David, 22/12/2026).
Per a la Maryam, una pregunta amb passos resolts o amb ajuda és «amb ajuda» (`marcaAjuda` de `js/guia.js`). Per
provar-ho: `percentatges.html?tipus=calcul&nivell=2&esvaiment=1&guia=PROVAESV`. Prova al navegador:
`tests/navegador/prova-esvaiment-percentatges.js`.

El motor és a [`js/esvaiment.js`](js/esvaiment.js) i les proves a `tests/esvaiment.test.js`. Està basat en la recerca sobre exemples resolts amb esvaïment cap enrere (Renkl, Atkinson i col·laboradors, 2002–2003).

## Tests

```
node tests/run-all.js
```

Les proves al navegador (`tests/navegador/prova-pissarra.js`, la pissarra, `tests/navegador/prova-activitats.js`, que juga les activitats i prova el teclat en una tauleta, i `tests/navegador/prova-guia.js`, el mode guia de la Maryam) només s'executen si l'ordinador té Playwright; si no, el resum diu que s'han omès. GitHub executa els altres tests a cada pujada a `main` i a cada pull request, i les proves de navegador, un cop per setmana (`.github/workflows/proves-navegador.yml`). Vegeu [CONTRIBUTING.md](CONTRIBUTING.md#tests).

## Tecnologies

- HTML5 / CSS3 purs (sense frameworks)
- Vanilla JavaScript (ES6)
- KaTeX (copiat a `vendor/`) per a les fórmules
- Cap backend: tot s'executa al navegador

## Contribuir

Consulta [CONTRIBUTING.md](CONTRIBUTING.md) per a convencions de codi, arquitectura i instruccions per afegir nous exercicis.

<!-- atribucio-centre:inici -->

---

Material desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.
Contingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).

<!-- atribucio-centre:final -->

## Mode guia (la Maryam, guia.step-quiz.net)

Quan la Maryam obre una activitat, l'adreça porta `&guia=<testimoni>` (8 caràcters 0-9 A-Z). Llavors:

- Cada pregunta queda apuntada (encert, intents, si s'ha obert «Mira com es resol», segons i etiquetes d'error), i
  també el temps visible i les pauses (`js/guia.js`, `js/guia-pur.js`).
- La pantalla final té «Torna a la Maryam», que li porta el resultat (el contracte és a la secció 7 de l'arquitectura del repositori guia).
- Mentre és oberta dins la pàgina de la Maryam, l'activitat li diu quantes preguntes porta acabades i, a les equacions, la
  que té a la pantalla (`diuPerOnVa` de `js/guia.js`: `{ tipus: 'guia-pas', tk, n, eq }`; mai el que escriu l'alumne). Si
  l'alumne la tanca a mitges, el professor veu l'equació que tenia, i la Maryam li pot preguntar on s'encalla.
- **Les preguntes depenen del testimoni** (`js/fixed-sessions.js`: la llavor és el testimoni, una per pregunta), i
  després de cada pregunta acabada es desa el progrés al navegador (`guia:progres:<testimoni>`, 12 hores). Si
  l'alumne tanca la pestanya sense voler i la Maryam li torna a obrir l'activitat, continua on ho havia deixat:
  mateixes preguntes, mateixos punts i el temps d'abans. La pregunta que estava fent torna a començar. «Torna a la
  Maryam» **no l'esborra**: si la xarxa falla en aquell moment, l'activitat reoberta diu «Ja està, gràcies!» i hi pot
  tornar (`tests/navegador/prova-guia.js`). L'activitat següent treu els que ja han caducat.
- **Les còpies de GitHub.** Quan step-quiz.net no està disponible, les activitats es fan servir des de
  `https://step-quiz.github.io/operacions/`. Llavors «Torna a la Maryam» porta el resultat a la Maryam de GitHub
  (`https://step-quiz.github.io/guia/`); des de step-quiz.net, a guia.step-quiz.net. Cada activitat torna sempre a la
  Maryam del seu propi domini (`destiDe`, `origenDe` a `js/guia-pur.js`).
- **Oberta per la Maryam (amb testimoni), cap activitat no mostra «Codi», «Mira com es resol» ni «Sessió 1 de 1»**
  (`body.amb-maryam`, que posa `js/guia.js`; les regles són a `css/shared.css`). Decisió del David (16/12/2026):
  ho vol sempre, a totes. Una pàgina nova que obri la Maryam ha d'enllaçar `css/shared.css` i fer servir aquests ids
  (`#codi-icona`, `#mira-com` o `.jp-enllac`, `#session-display`); `tests/guia.test.js` ho comprova.
- Amb `?guia=1` (sense testimoni) només surten els missatges d'error nous.
- Sense `guia`, res no canvia.

### Les paraules i les pissarres de la Maryam a tots els temes

Revisió «Coherència de tots els temes» de la guia (David, 19/12/2026), perquè operacions, les pissarres i repas
expliquin cada tema igual:

- **Paraules (T1, T2), només amb `guia`:** `js/paraules-maryam.js` canvia el text de cada pas de qualsevol pissarra
  (`js/resolucio/resolucio.js`) i la consigna i el diagnòstic de l'activitat d'equacions: «costat esquerre», «costat
  dret», «els dos costats», mai «membre»; «MCD» en lloc de «mcd» (el «mcm» es queda). La pissarra d'equacions
  (`passos(eq, { maryam })`) acaba cada detall amb el pont «És el que en diem «passar el 4 a l'altre costat
  restant»» (o «sumant», o «dividint»).
- **Fraccions (F1, T2), amb `guia`:** el comú denominador és «un múltiple comú de 7 i 8; el més petit és el mcm», com
  l'activitat, que n'accepta qualsevol; la fórmula del detall de simplificar diu `\text{MCD}`.
- **Teorema de Pitàgores (P1), amb `guia`:** al nivell 3, només arrels que no es poden simplificar (√13, √29…), també
  als distractors (`problemaDeNivell(n, usats, { arrelsSimples })`): ningú no ha ensenyat a fer √8 = 2√2.
- **Potències (PT1, per a tothom, el David ho va decidir):** el menú de `potencies.html` i les pissarres posen
  l'exponent zero i negatiu (repte 4, pissarra 6) abans de la notació científica (repte 3, pissarra 5), que el fa
  servir; els números de `selectRepte`, `?repte=` i `&nivell=` no canvien. **PT2:** la pissarra del quocient mai no té
  el divisor a la 1 («Tatxa 1 factors»).
- **Potències (PT3, S9), amb `guia`:** l'exemple que obre la pissarra és del tipus del primer exercici del set que la
  Maryam obre després: nivell 5, `to_sci` amb exponent positiu; nivell 6, a⁻ⁿ; nivell 7, un producte
  (`ResolucioPT.exercici(nivell, { maryam: '1' })`, que `resolucio.js` posa sempre amb `?guia=` gràcies a
  `maryamSempre` de l'activitat). Sense `?guia=`, els tipus segueixen a l'atzar. «Un altre exercici» és amagat amb la
  Maryam: l'ordre del set després del primer exemple no té efecte.
- **Potències, repte 3:** un error de veritat (un camp bo i l'altre no: «Mantissa incorrecta.», «Exponent
  incorrecte.») resta un intent com tots els altres; només els avisos suaus (la coma decimal, «no és notació
  científica») no en resten.
- **Proves:** `tests/coherencia-maryam.test.js`, `tests/potencies-repte3.test.js`.

### La prova de nivell d'equacions (el capítol 0 de la Maryam)

`equacions.html?prova=nivell&totaloperations=16&maxintents=2&totalsessions=1` (la Maryam hi afegeix
`&guia=<testimoni>`): una escala de 5 nivells, 3 equacions per nivell i una de reserva (fins a 16: `js/config.js` permet
`totaloperations` fins a 16 només amb `?prova=nivell`, `MAX_PREGUNTES_PROVA`; a la resta, fins a 10), del més fàcil al més difícil: 1 un pas (`ax = b`), 2 dos passos (`ax + b = c`), 3 la x als dos
costats, 4 parèntesis, 5 un denominador. Puja mentre l'alumne fa bé les equacions. **Segona ocasió** (decisió del
David, 19/12/2026, a totes les proves de nivell; `js/prova-reserva.js`): la primera equació que no surt bé no l'atura, la
següent és de reserva, del mateix nivell, i la prova s'atura a la segona que no surt bé; un nivell se supera amb tres
ben fetes, la de reserva inclosa. «Bé» = al 1r o al 2n intent i sense «Mira com es resol», la mateixa regla
que la Maryam; per això la Maryam l'obre amb dos intents. Des del 15/12/2026 en són 3 per nivell (versió 62 de la guia,
auditoria «Maryam i els cinc Aran» E2: amb 2, una equació de sort col·locava massa alumnes per sobre del seu nivell). Oberta per la Maryam (amb testimoni), des de la versió 54 de la guia només hi ha l'equació, quina és («Equació 3 de 16»: vegeu «Quantes preguntes hi haurà») i els intents (sense vermell): ni «Codi», ni «Mira com es resol», ni punts, ni la sessió; i a l'última, «Torna a la Maryam» directament, en una franja neutra. Cada pregunta porta el seu nivell a la Maryam (`marcaPregunta` de
`js/guia.js`), que en treu el nivell inicial de la temporada. La pantalla final no posa cap nota. Codi:
`js/equacions/prova-nivell.js` (pur), `math-engine.js` (`prova: true`), `equacions.js` i `acabaPregunta(…, { darrera })`
de `game-core.js`. Proves: `tests/prova-nivell.test.js` i `tests/navegador/prova-nivell.js`.

**«No sé com començar»** (el David, 01/01/2027; `js/equacions/equacions.js`): a les tandes d'equacions que obre la Maryam, al
primer pas de cada equació, un botó ensenya aquest pas **sense acabar**, amb la frase i la línia de la pissarra («Resta 9 als
dos costats: la igualtat es manté.», 6x = 27 − 9; `senseAcabar` de `resolucio.js`), i a l'alumne li queda fer el càlcul. No
gasta cap intent, però és una ajuda: a la Maryam li arriba amb `ajuda: true` i `comenca: true`, i l'equació no és «ben feta».
Ni a la prova de nivell («No recordo res») ni a la primera activitat. El botó és com el de «No recordo res» (`posaBotoDiscret`
de `js/game-core.js`): al costat d'«OK» si hi cap, o a sota. Proves: `tests/equacions.test.js`, `tests/navegador/prova-comenca.js`.

**«No recordo res»** (el David, 22/12/2026, a totes les proves de nivell que obre la Maryam; `js/game-core.js`,
`posaNoRecordo`): un botó discret salta la pregunta sense gastar intents ni ensenyar la solució, i passa directament a
una altra de la mateixa posició. És a la mateixa fila que «OK», ben separat, o al racó de baix a la dreta del pas si és
un pas d'opcions (`colocaNoRecordo`, el David, 24/12/2026: a sota de tot, el teclat de la tauleta el deixava fora de la
vista); només es queda a sota si tapés alguna cosa (`tests/navegador/prova-mides.js`). A la Maryam li arriba marcada (`norecorda: true`): no és cap errada; dues saltades a la
mateixa posició aturen la prova (`js/prova-reserva.js`, `dosSaltades`). Amb la Maryam substitueix «Aquest no el sé». Amb la
pregunta acabada, quan només queda «Següent», s'amaga. Un
doble clic en salta una, no dues; i si l'error d'ara encara no ha restat l'intent, el botó s'espera (si no, el restava a
la pregunta nova).

**Quantes preguntes hi haurà** (el David, 25/12/2026, a totes les proves de nivell que obre la Maryam: l'alumne no ho sabia, i no
podia preveure quanta estona hi estaria; `comptePreguntes` de `js/game-core.js`): la capçalera diu «Equació 3 de 16». El 16
(`totaloperations`: les posicions de l'escala i la de reserva) és el màxim, i la Maryam li ho ha dit abans («Et proposo 16
equacions, com a màxim»). Les que salta amb «No recordo res» no compten: la següent té el mateix número. Si s'acaba abans, la franja diu «Ja
està, gràcies!» (`TITOL_FINAL` de `js/seguent.js`). Sense la Maryam, la prova no diu de quantes.

**Una pregunta no resolta, amb la Maryam** (auditoria v140, A1; el David, 22/12/2026): la franja és neutra (ni verda ni
vermella) i diu «Passem a la següent» en lloc d'«Intents esgotats» (`js/seguent.js`, `TITOL_NO_RESOLTA_MARYAM`; als
conjunts, encara amb la solució). **Ni «Punts», ni «Intents», ni «0 punts»** (31/12/2026), a cap activitat que obri: els amaga
`css/shared.css`, i `acabaPregunta` no passa els punts a la franja; tampoc «Intents esgotats» a Fraccions i a Sistemes.
**Una resposta equivocada sense diagnosi** (A2): a Equacions, en mode guia i si encara queda un intent, una pista que diu què ha
de mirar (`js/equacions/pistes.js`; 31/12/2026): a 3x = 21, qui escriu 18 (ha restat) llegeix que el 3 multiplica la x i que, per
tant, cal dividir; als altres passos, el càlcul per repassar. No diu mai el resultat. A la prova de nivell, només la genèrica,
«Encara no. Mira el pas amb calma i torna-ho a provar.» (`js/paraules-maryam.js`, `PISTA_GENERICA`).

### La primera activitat d'un tema (quan la Maryam encara no coneix l'alumne)

`equacions.html?primera=1&totaloperations=8&totalsessions=1&maxintents=2`, i el mateix a `percentatges.html` (des del
25/12/2026), `enters.html` i `equacions-segon-grau.html` (des del 26/12/2026), i `sistemes-equacions.html`,
`fraccions.html?tipus=suma` i `?tipus=producte`, `potencies.html`, `triangle-rectangle.html` i `recta.html` (des del 29/12/2026): tots
els temes de la Maryam. La Maryam hi afegeix `&guia=<testimoni>`; sense, no
fa res. Decisions del David del 24/12/2026 («Primera activitat flexible», 17 punts, i les preguntes de després). Substitueix
la prova de nivell i la tanda que venia al darrere, que repetia el mateix: una sola activitat que troba per on ha de començar
l'alumne i, pel camí, ja li ensenya el que no li surt. La prova de nivell no s'esborra: la Maryam l'obre al final de la
temporada, i hi continua per si s'hi ha de tornar.

**El que és comú** (`js/primera/`): les regles (`regles.js`), en quin ordre surten les coses (`torns.js`), la pantalla
(`pantalla.js`) i els textos (`textos.js`: `femeni` per a «una equació» i «una operació», `masculi` per a «un problema», «un sistema» i
«un exercici»; on cada pas és una altra cosa, el següent és «diferent», no «més complex»: `diferents`). **El
que hi posa cada tema** (`js/<activitat>/primera-families.js` i `primera.js`): els exercicis de cada pas i la pissarra.

| | Els passos: els de l'escala de la Maryam | Com es respon | A mitges, què surt fet |
|---|---|---|---|
| Equacions | Sis: 3x = 12 → 3x + 5 = 20 → 3x + 5 = x + 17 → 3(x + 5) = x + 29 → (x + 5)/3 = x − 5 → 2 − (x + 5)/3 = x − 5. Cada una és l'anterior amb una sola cosa més | Pas a pas, com sempre | El que té de nou l'equació (el denominador, el parèntesi…). Des del pas 2: 3x = 12 té un sol pas |
| Percentatges | Sis: el 20 % de 80 → 12 de 40, quin percentatge és → 45 € més un 20 % → 60 € menys un 20 % → el preu d'abans de pujar un 20 % → puja un 20 % i baixa un 10 % | Amb un sol nombre, pel camí que l'alumne vulgui (el criteri del David per a les tandes, 18/12/2026): si el primer pas fos «Expressa 20 % com un decimal», ja li diríem com es fa abans de saber què sap | El mateix problema, ara pas a pas, amb el decimal, el quocient o el factor. Des del pas 1 |
| Nombres enters | Cinc: −7 + 3 → 3 · (−4) → 5 + 3 · (−4) → 5 · 2 + 3 · (−4) → 5 · 2 + 3 · (−4) − 6. Des de la segona, cada una és l'anterior amb una cosa més; a la tercera, la suma és abans que el producte, per veure si sap quina va primer | Com sempre: quina operació va ara, el signe i el valor | A les d'una sola operació, el signe, amb la regla; a les altres, la primera multiplicació, o totes dues. Des del pas 1 |
| Equacions de 2n grau | Quatre: x² − 9 = 0 → x² − 5x = 0 → x² − 5x + 6 = 0 → x² = 5x − 4 | Pas a pas, com sempre | Tot menys les solucions; el factor comú; els coeficients, el discriminant i quantes solucions hi ha; l'equació ordenada. Des del pas 1 |
| Sistemes d'equacions | Dos: per substitució, amb una lletra de coeficient 1 o −1 (2x − 3y = 7; 4x + y = 7) → per reducció, multiplicant una equació (2x + 4y = 10; 3x − 2y = −9) | Pas a pas, amb dos intents a cada pas. Aquí també compta l'avís dels factors («Amb aquests factors cap variable s'elimina»), que a la pràctica no: qui no els sap triar no en sortiria | Els primers passos, amb el que s'hi ha fet. Des del pas 1 |
| Sumes i restes de fraccions | Tres: el mateix denominador → un denominador és múltiple de l'altre → cap dels dos no ho és | Pas a pas, com sempre; val qualsevol fracció igual al resultat | El denominador comú, o les dues fraccions ja amb aquest denominador. Des del pas 2 |
| Productes i divisions de fraccions | Dos, tots dos del nivell 1 de la Maryam: un producte → una divisió | Com sempre | La segona fracció, ja girada. Des del pas 2 |
| Potències | Cinc, els reptes 1, 2, 4, 3 i 5: 10² · 10⁵ → −5² → 2⁻³ → 34000 en notació científica → (3,2 · 10⁴) · (2 · 10³) | Com sempre | Els primers passos, amb el perquè; en notació científica, la mantissa. Des del pas 1 |
| Pitàgores | Tres: la hipotenusa → un catet → amb arrels | Quatre opcions i un sol intent, com sempre | El teorema, amb els nombres i amb els càlculs. Des del pas 1 |
| La recta | Quatre: llegir-la → dibuixar-la → l'equació per dos punts → amb el pendent una fracció | Amb el joc de passos, com sempre | L'ordenada, els dos punts o el pendent. Des del pas 1 |

- **Els exercicis** són deu famílies fetes a mà, amb nombres nets; el testimoni diu en quin ordre surten. No es marca ni es
  diu mai què tenen de nou (David, 24/12/2026).
- **Dues frases, sempre a mà:** «Això em surt fàcilment» s'ha de demostrar (fa aquell exercici i, si li surt a la primera,
  puja dos passos); «Això recordo que em costava» es creu sempre i no és cap errada: en veu un de semblant resolt i després
  fa el seu. Si ja n'ha vist un i ho torna a dir, el prova igualment. Mai cap de les dues no decideix sola on ha de
  treballar: ho decideixen els exercicis (si no, qui desconfia de si mateix quedava massa avall 4 de cada 5 vegades).
- **La confiança** (`js/confianca.js`): complir la paraula en fa guanyar i no complir-la en fa perdre; el que és recent
  pesa més. A partir de 0,8 (tres vegades seguides, si no ha fallat mai), la Maryam se'l creu sense fer-li fer aquell
  exercici. És el model beta dels sistemes de reputació (Jøsang i Ismail, 2002), amb el llindar que surt de comptar que
  posar-ne un de massa difícil és quatre vegades pitjor que fer-ne fer un de més (Elkan, 2001). L'alumne no la veu.
- **Les regles** (`js/primera/regles.js`, pures): un encert per pujar fins a la primera ensopegada, i després dos de
  seguits; el primer que no surt d'un pas, resolt a la pissarra animada, al mateix lloc (KaTeX i la pissarra només es
  carreguen aquí); abans de decidir on ha de treballar, un pas enrere; al final, un o dos exercicis a mitges.
- **Les preguntes llargues** (2n grau, i les operacions combinades) donen dos intents a cada pas, i es poden acabar amb més d'un
  error. Llavors li ha sortit, però a la segona: en fa una altra de semblant abans de pujar, i no en veu la solució com si no
  l'hagués sabut fer. La Maryam en rep els errors que hi ha fet, com sempre.
- **Quants exercicis hi haurà** (David, 25/12/2026: l'alumne ha de poder preveure quanta estona hi estarà): la capçalera diu
  «Equació 3 de 8». El 8 és el màxim, i el diu la Maryam a l'adreça (`totaloperations`); si no, `MAXIM` de `regles.js`. Abans
  no n'hi havia cap, i els alumnes simulats de la guia en feien entre 3 i 18. Quan ja només hi caben els del final (`FINAL`), el pas on
  ha de treballar es decideix amb el que se sap; amb 8, comencen al seu lloc tan sovint com sense cap límit (el 83 % de
  les vegades, a un pas com a molt; abans, el 80 %). Mirar una explicació no en fa fer cap més: l'exercici que l'alumne tenia al davant conserva el
  número. Si acaba abans, la franja diu, com sempre, «Ja està, gràcies!» (el David, 29/12/2026: sense «No cal fer-ne més.»). A 2n grau són 6 (una de cada pas i les dues del final), perquè cada
  equació completa té cinc passos: la meitat dels alumnes simulats hi passa uns 8 minuts, i nou de cada deu, com a molt 13; amb 8
  equacions, 11 i 19, i no quedaven més ben situats. Als temes del 29/12/2026: 5 sistemes, 7 sumes i 5 productes de fraccions, 8 exercicis de
  potències, 7 de Pitàgores i 7 de la recta; amb un o dos més, tampoc.
- **Si un nivell de la Maryam té més d'un pas** (multiplicar i dividir fraccions), el tema diu el de cada un (`nivells`) i el que rep
  la Maryam ja va per nivells: del nivell se sap el que se sap del pas més fluix (`agrupa` de `regles.js`).
- **En un mòbil**, el que diu la Maryam i quin exercici és es queden sempre a dalt, l'OK el fa la tecla → del teclat (menys per dibuixar una
  recta, que no en té) i a Sistemes no es demana girar-lo: hi cap en vertical (`css/primera.css`).
- **Al final de cada explicació, i només llavors, diu com ho veu.** Mentre mira, cap botó, tret de les fletxes de la
  pissarra. Si no li havia sortit: «Ara ho veig clar» o «Res a dir» (en fa un de semblant), «Encara no ho veig clar» (un a
  mitges i després un de sencer), «M'havia despistat» (en fa un altre; si li surt a la primera, l'errada s'oblida, mentre la
  seva paraula valgui 0,6 o més) i «Vull veure'n una altra» o «un altre» (una sola vegada). Si l'explicació l'havia
  demanada: «Sí, ara millor» (torna al seu) i «Encara no ho veig clar».
- **Res no recorda un examen** (S1: «L'alumne ja ha escoltat massa vegades que no és bo en matemàtiques»): no es veu
  «Intents: 2» (en té dos, com sempre), ni punts, ni cap resum del que li ha sortit (`css/primera.css`).
- **El que rep la Maryam** (`posaPrimera` de `js/guia.js`; el contracte: guia, ARCHITECTURE.md §7.2): a cada pregunta, el
  pas (`nivell`), quina és (`id`: família i pas) i què n'havia dit l'alumne (`diu`: `facil` o `costava`); i un camp
  `primera`: `lloc` (el pas on ha de treballar; un més dels que té, tots li surten), `passos` (de cada un: `surt`, `recuperat`, `diu`,
  `treball` o `nose`), `mirats` (els que no cal tornar-li a explicar: hi falten els que ha acabat dient que encara no
  veia clars, o que s'havia despistat i no era cert), `explicacions` (què ha dit al final de cada una: `{ pas, diu }`; «Res
  a dir» no s'apunta) i `paraula` (la confiança). Els exercicis a mitges no són cap pregunta. La confiança d'un altre dia hi
  arriba amb `paraula=` a l'adreça.
- **Els textos** (`js/primera/textos.js`): els d'equacions, revisats frase a frase pel David el 24/12/2026; els dels altres
  temes són els mateixos, amb el seu nom («un problema», «una operació»). No diuen mai
  què té de nou l'exercici («No m'agrada que entris en detalls»): hi ha dotze maneres de dir que en ve un de més complex i nou,
  de més senzill, i no se'n repeteix cap (`perTorns` de `torns.js`). Cap no fa servir el masculí genèric.
- **La pissarra dels enters** (26/12/2026): amb la Maryam no hi ha «Vull més detall», i la regla dels signes hi era a dins; la
  pissarra només deia «Calcula 4 : (−4) = −1». Ara, amb la Maryam (aquí i a «Mira com es resol»), a les d'una sola operació surt el
  signe, per què i el valor (i, a les sumes, la recta), i a les combinades diu quina va primer (`js/enters/resolucio.js`,
  `maryam`; `js/enters/explicacions.js`). Sense la Maryam, la de sempre.
- **Sense cap salt cap als capítols** (David, 24/12/2026): a Equacions, les tandes de 5 o més de la Maryam comencen per
  dues equacions senzilles, com les d'aquí (`genSenzilla` de `math-engine.js`: una sola cosa de cada i nombres positius), i
  les altres són les de sempre; la primera pissarra que l'alumne mira de cada pas, també
  (`resolucio.html?activitat=equacions&neta=1`), i la de 2n grau també: les seves tandes ja van de les fàcils a les difícils. A
  percentatges i als enters no cal: els exercicis de les tandes són els mateixos, amb nombres menys nets.
- **Un altre tema:** a la seva pàgina, `Pantalla.comenca({ … })` (la capçalera de `pantalla.js` diu què hi ha de posar) amb
  els seus passos (`PASSOS`) i el nom de l'exercici; si es fa amb el joc de passos (`js/passos/joc-passos.js`), n'hi ha prou amb
  `config.primera`, com `equacions-segon-grau.js` i `recta.js`; si no, com `enters.js` o `fraccions.js`. Després, a la guia (docs/architecture, «The flexible first activity»).
- **Per provar-ho:** `<activitat>.html?primera=1&guia=PROVA001`. Proves:
  `tests/primera.test.js`, `tests/navegador/prova-primera.js` (la història comuna) i `prova-primera-temes.js` (els sis temes del
  29/12/2026).

### La revisió de les frases (`?frases=1`)

El David, 25/12/2026: «Per revisar les frases, no vull un artifact. Vull un mode especial del web». Amb `&frases=1`, qualsevol
activitat que obre la Maryam posa sota cada frase de la pantalla una casella amb la mateixa frase, per canviar-la. Cada canvi es
desa sol en aquest navegador; «Copiar les frases», sempre a dalt a l'esquerra, posa al porta-retalls un JSON només amb les
canviades (`{ web, lloc, original, nova }`), que el David enganxa a la conversa. Una frase que no toca es dona per bona; una casella
buida la treu.

- `js/frases.js` i `css/frases.css`: el mateix codi que a la guia (els dos fitxers es fan a partir dels seus: un canvi va als tres
  repositoris). Els engega `js/guia.js`, només amb aquest paràmetre: un alumne no en carrega res.
- Dins de la capa de la Maryam (ella obre l'activitat amb `&frases=1` si hi és), la llista i el botó són els d'ella (el que passa
  entre les dues: guia, ARCHITECTURE.md §7.1).
- De les frases que surten per torns (`variants` de `js/primera/pantalla.js`), a sota hi ha també totes les altres maneres de
  dir-ho.
- Quan un canvi arriba al codi, primer es busca la frase original; un enunciat amb nombres és una plantilla. Prova:
  `tests/navegador/prova-frases.js`.

### Percentatges amb la Maryam

- **La prova de nivell:** `percentatges.html?prova=nivell&totaloperations=7&maxintents=2&totalsessions=1`. La Maryam hi
  afegeix `&guia=<testimoni>`. Prova quatre passos de l'escala de set de la Maryam (revisió «Coherència», 18/12/2026:
  1 calcular, 2 quin % és, 3 augments, 4 rebaixes, 5 preu d'abans, 6 encadenats, 7 problemes), del més fàcil al més
  difícil, 6 problemes com a màxim (decisió B1 del David; dos dels dos primers, 16/12/2026):
  - pas 1: calcular un percentatge (2 problemes);
  - pas 3: augments (2 problemes);
  - pas 4: rebaixes (1);
  - pas 6: percentatges encadenats (1).

  Els problemes són de nivell 2. Hi ha un botó «Aquest no el sé». La prova s'atura a la segona pregunta que no surt
  bé (la regla de la Maryam, al 1r o al 2n intent); la primera té un problema de reserva del mateix pas (segona
  ocasió, 19/12/2026, `js/prova-reserva.js`). «Aquest no el sé» compta com una que no surt bé. Fins a 7 problemes.
  «Aquest no el sé» es queda, de moment, només a Percentatges (decisió del David, revisió «L'Aran i la coherència
  tutorial», A5, 19/12/2026). Cada pregunta porta el seu pas a
  la Maryam (`marcaPregunta`). Oberta per la Maryam, no mostra punts ni la sessió, i no té «Mira com es resol».
  Codi: `js/percentatges/prova-nivell.js` (pur) i `percentatges.js`. Al joc de passos comú, les opcions `darrera`,
  `ambPunts`, `noElSe` i `compte` de `iniciaJocPassos`; sense elles, res no canvia.
- **Les centèsimes:** `percentatges.html?tipus=decimal`, una activitat curta per a qui oblida dividir per 100
  (decisió D1). Hi ha una cosa per pregunta:
  - 4 % = 0,04;
  - puja un 4 % → × 1,04;
  - baixa un 4 % → × 0,96;
  - × 1,07 → puja un 7 %.

  Els percentatges són sovint d'una xifra. Les respostes falses són les errades ÷100, i `DECIMAL_5` diagnostica
  0,4 i × 1,4. És només per a la Maryam: el generador d'enllaços d'`index.html` no l'ofereix (`NOMES_MARYAM_PE`).
- **Un percentatge d'una xifra:** amb `guia`, la segona pregunta de cada tanda de càlcul o de variació de nivell 2
  porta un percentatge d'una xifra (decisió C3). Sense `guia`, l'atzar és el de sempre.
- **La revisió «Coherència» de la guia (18/12/2026), tot amb `guia`:**
  - les centèsimes en context, `?tipus=decimal&formes=calcul` (el decimal dins d'un càlcul: «Per calcular el 4 % de
    250 €, per quin nombre decimal multipliques 250?») o `&formes=variacio` (el factor d'un preu que puja o baixa, o
    llegir-lo); sense `formes`, com sempre (M4);
  - a cada tanda de variació, la primera pregunta demana el factor («Per quant es multiplica?»), i les altres només el
    preu nou, amb la consigna «Calcula el preu nou, després d'haver aplicat l'augment.» (o «… la rebaixa.»), que no
    tria cap camí (M2; frases del David);
  - el tant per cent d'una quantitat (`tipus=calcul`, també a la prova de nivell): primer el resultat, pel camí que
    vulgui l'alumne («12 % de 30 = ▢»), i després la lectura, (12 · 30)/100 = ▢ · 30, un pas lliure (`pas.lliure` de
    `js/passos/joc-passos.js`): l'error s'explica i s'apunta, però no resta intents, i a la segona es dona la línia
    (David, 18/12/2026: l'Aran pot saber fer (12 · 30)/100 sense saber que 12 % = 0,12; `resultatPrimer`);
  - la tercera pregunta d'una tanda d'augments (`signe=1`) o del preu d'abans és d'IVA: el preu amb l'IVA del 21 %, o
    el preu sense IVA a partir del preu amb l'IVA inclòs (P3);
  - consignes, noms dels passos i diagnòstics diuen «factor multiplicador» (`TEXTOS_PE.alFactor`, M3);
  - «Mira com es resol» (`resolucio.html?activitat=percentatges`): `&signe=1|-1` tria augment o rebaixa al nivell 2,
    i `&maryam=1` (que només val amb `guia`) diu «factor multiplicador» i fa servir els nombres de la tanda; al
    nivell 1, com la tanda: la proporció, (12 · 30)/100, i al final «Expressa 12 % com un decimal: 0,12» (R2, M1);
  - «Mira com es resol» d'equacions: `&formes=un-pas|dos-passos` al nivell 1, com les tandes (R2).
- **Proves:** `tests/percentatges-guia.test.js`, `tests/percentatges-pissarra.test.js` (també les variants de la
  Maryam), `tests/equacions.test.js` (les formes de la pissarra) i, al navegador,
  `tests/navegador/prova-percentatges-guia.js` (el pas lliure).

### Sistemes d'equacions amb la Maryam

- **La prova de nivell:** `sistemes-equacions.html?prova=nivell&totaloperations=5&maxintents=2&totalsessions=1` (la Maryam hi
  afegeix `&guia=<testimoni>`). Dos nivells, 2 sistemes per nivell (4 com a màxim): 1 substitució, 2 reducció
  multiplicant una equació. Comença sense el menú i s'atura al primer sistema que no surt bé. Aquí un error no gasta
  cap intent: «bé» vol dir amb un error com a molt (codi 1 o 2) i sense «Mira com es resol». Cada pregunta porta el seu
  nivell a la Maryam (`marcaPregunta`). Oberta per la Maryam, no mostra punts ni la sessió; la prova no té «Mira com
  es resol» ni «Mira-ho a la gràfica», i la pantalla final no posa nota. Codi: `js/sistemes-equacions/prova-nivell.js`
  (pur) i `sistemes-equacions.js`.
- **Només reducció multiplicant:** `sistemes-equacions.html?metode=reduccio&tipus=multiplica`, només en mode guia (com
  `formes=`): tots els sistemes de reducció són dels que cal multiplicar una equació (`genRepte2(opIdx, { tipus:
  'multiply' })`). Sense `guia`, `tipus` no fa res.
- **Proves:** `tests/sistemes-guia.test.js`.

### El joc de passos amb la Maryam (decisions P1 i P2 del David, 21/12/2026)

- **La prova de nivell, per a qualsevol activitat del joc de passos:** `ambProva(config, permesos, genera)`
  (`js/passos/prova-passos.js`) embolcalla la configuració d'`iniciaJocPassos`: amb
  `?prova=nivell&escala=1,2,3&per=2&totaloperations=7`, cada pregunta és del graó que toca i el porta a la Maryam, i la
  prova s'atura a la segona que no surt bé. Una activitat nova només ha de dir quins graons té i com se'n genera una
  pregunta. L'escala, la mateixa que Potències i Pitàgores (`js/prova-nivell.js`).
- **Dos intents a cada pas en les preguntes llargues, només amb `guia`:** si la pregunta té 4 passos o més
  (`PASSOS_LLARGA`), els intents tornen a ser dos a cada pas, com a Sistemes. Al segon error d'un mateix pas s'acaba i es
  veu la resolució. El resultat compta els errors de tota la pregunta: ben feta, amb un com a molt. També val per als
  percentatges encadenats (4 passos) i, perquè la regla no canviï d'una equació a l'altra, per a totes les de 2n grau que
  no siguin sense c (`pregunta.llarga`). Les preguntes de menys passos, i totes sense `guia`: dos intents en total.
- **Paraules:** les consignes, les notes, els botons i els diagnòstics passen per `js/paraules-maryam.js` («costat»,
  mai «membre»; «l'eix d'ordenades», mai «l'eix Y», D4, 22/12/2026) a totes les activitats del joc de passos.

### La recta i Equacions de 2n grau amb la Maryam (T2 i T3, 21/12/2026; D3–D5, 22/12/2026)

- **La recta**, quatre graons: 1 llegir (`recta.html?tipus=llegir`), 2 dibuixar (`?tipus=dibuixar`), 3 per dos punts amb
  pendent enter (`?tipus=dos-punts&nivell=1`), 4 per dos punts amb pendent fraccionari (`?tipus=dos-punts&nivell=2`, que
  amb `guia` no té mai pendent enter). Amb `guia`, llegir i dibuixar no passen dels pendents de denominador 2. Les frases
  del David per a la Maryam (la consigna de n, dues pistes i la que lliga el pendent amb el quocient d'increments, només la
  primera vegada de cada tanda) són a `js/recta/maryam.js`; sense `guia` no surten.
- **Equacions de 2n grau**, quatre graons: 1 `?tipus=sense-b`, 2 `?tipus=sense-c`, 3 `?tipus=completes`, 4
  `?tipus=ordenar`. Amb `guia`, les equacions no passen del nivell 2 de l'activitat, com les de la pissarra.
- **Prova de nivell:** els nivells d'`escala=` són aquests graons, a totes dues.
- **Les pissarres, amb `guia`** (`maryamSempre` a `js/resolucio/activitats.js`: la pàgina hi posa `maryam=1` ella sola).
  Les de 2n grau: l'equació de l'exemple té sempre dues solucions; sense b i sense c s'acaben al camí curt, sense
  repetir l'equació amb la fórmula, que al tema de la Maryam ve després (D5); les completes i les per ordenar calculen
  primer Δ en una línia pròpia i després la fórmula amb Δ, com l'activitat (D3, `formulaDelta`). Les de la recta, llegir
  i dibuixar, amb els pendents d'aquests graons. Sense `guia`, totes són les de sempre.
- **Proves:** `tests/temes-guia.test.js` i, al navegador, `tests/navegador/prova-temes-guia.js`.

### Nombres enters amb la Maryam (T5, 21/12/2026)

- **Els graons:** `enters.html?nivell=1…5`, només amb `guia`, fa totes les expressions del mateix tipus (els nivells 1–5
  de la pissarra: sumes i restes; multiplicacions i divisions; un producte i una suma; dos productes; tres termes).
  Sense `nivell`, el tipus puja amb la pregunta, com sempre.
- **La prova de nivell:** `enters.html?prova=nivell&escala=1,2,3,4,5&per=2&totaloperations=11`.
- **Dos intents a cada operació** (D1, 22/12/2026), només amb `guia` i a les expressions de més d'una operació (graons 3,
  4 i 5), com les preguntes llargues del joc de passos: ben feta vol dir un error com a molt en tota l'expressió.
- **El signe, un sol intent** (David, 30/12/2026), només amb `guia`: el resultat és zero en un 3-6 % de les operacions, i amb
  dos intents qui respon a l'atzar l'encertava sempre. Qui el falla llegeix que no ho és, quin signe té i per què
  (`corregeixSigne` de `js/enters/explicacions.js`) i calcula el valor, amb els seus dos intents. L'expressió s'acaba, però no
  compta com a ben feta (codi 4), i la franja ho diu (`AVIS_SIGNE` de `js/seguent.js`, `avis` d'`acabaPregunta`). A totes les
  operacions, també a la prova de nivell i a la primera activitat. El mateix a `potencies.html`, repte 2 (base negativa, on
  mai no és zero).
- **Pista primer** (`js/enters/pistes.js`; textos del David, revisió del 22/12/2026): cada error de càlcul té la seva pista, que
  no diu el valor, i la seva etiqueta per a la Maryam (`RESTA_NEGATIU`,
  `REGLA_SIGNES`, `PRODUCTE_ZERO`, `SIGNE_SUMA`, `VALOR_SUMA`, `VALOR_SIGNE`, `CALCUL`, `PRIORITAT`). Al darrer intent,
  cap pista: es veu la resolució sencera, una operació per línia, com la pissarra.
- **Proves:** les mateixes que a la secció anterior.

### Fraccions amb la Maryam

La Maryam en fa dos temes del tot independents (decisió del David): «Sumar i restar fraccions» i «Multiplicar i dividir
fraccions».

- **Cada nivell per l'adreça:** `fraccions.html?tipus=suma&nivell=1|2|3` (1 mateix denominador, 2 un denominador
  múltiple de l'altre, 3 denominadors qualssevol; sense `nivell`, el 3) i `fraccions.html?tipus=producte` comencen de
  seguida, sense el menú (públics, com `?metode=` dels sistemes). Sense `tipus`, el menú de sempre.
- **Les dues proves de nivell:** `fraccions.html?prova=nivell&tipus=suma&totaloperations=10&maxintents=2&totalsessions=1`
  (3 nivells, 3 operacions per nivell) i `…&tipus=producte&totaloperations=4…` (un nivell, 3 productes i divisions).
  S'aturen a la primera operació que no surt bé (al 1r o al 2n intent, sense «Mira com es resol»), i cada pregunta porta
  el seu nivell a la Maryam. Oberta per la Maryam, sense punts ni sessió, i una fallada no diu la solució: «Ja està,
  gràcies!» i «Torna a la Maryam», com la prova d'equacions. Codi: `js/fraccions/prova-nivell.js` (pur) i
  `fraccions.js`.
- **Proves:** `tests/fraccions-guia.test.js`.

### Potències i Teorema de Pitàgores amb la Maryam

Dos temes de la Maryam (decisions del David del 18/12/2026). La seva prova de nivell és la **genèrica** (T3 de la
revisió «Propostes de canvis»: un sol mòdul, l'escala a l'adreça), `js/prova-nivell.js` (pur):
`?prova=nivell&escala=<nivells de la pàgina, en l'ordre de la prova>&per=<preguntes per nivell, 1–5>[&passos=…]`.
S'atura a la segona pregunta que no surt bé (1r o 2n intent, sense «Mira com es resol»; la primera té una de reserva
del mateix nivell, `js/prova-reserva.js`, 19/12/2026), cada pregunta porta a la Maryam el seu graó (la posició a
l'escala, o el de `passos`), i com a molt 15 posicions i la de reserva. Les proves d'equacions,
percentatges, sistemes i fraccions continuen amb la seva.

- **Potències:** `potencies.html?repte=1–5` comença de seguida aquell repte (sense el menú; sense `repte`, el menú de
  sempre). La prova: `potencies.html?prova=nivell&escala=1,2,4,3,5&per=2&totaloperations=10&maxintents=2&totalsessions=1`
  (propietats, base negativa, exponent zero i negatiu, notació científica, operacions en notació científica: l'exponent
  negatiu abans de la notació científica, que ja el fa servir; 2 de cada). Cada nivell de la prova comença com un
  repte nou (`dinsDelNivell`).
- **Teorema de Pitàgores:** `triangle-rectangle.html?nivell=1|2|3` només problemes d'aquell nivell, amb nombres nous
  (1 la hipotenusa i 2 un catet, enters: ternes pitagòriques; 3 amb arrels, simplificades: √13, 2√3), i les opcions
  **totes del mateix tipus que la bona** (enters als nivells 1 i 2, arrels al 3; el David, 24/12/2026: amb un sol intent,
  una opció amb decimals es descartava sense calcular; `distractorsDelMateixTipus`); sense `nivell`, els 20 problemes de
  sempre, amb els seus distractors. Cap opció, enlloc, no té decimals (`formatVal`). Codi pur:
  `js/triangle-rectangle/problemes.js`. La prova: `triangle-rectangle.html?prova=nivell&escala=1,2,3&per=3&totaloperations=9&maxintents=1&totalsessions=1`,
  sense «Mira com es resol» ni «Ajuda». **Un sol intent per pregunta amb la Maryam** (`APP_CONFIG.opcions` de la pàgina,
  `INTENTS_GUIA_OPCIONS` de `js/config.js`): quatre opcions a la vista, un segon intent seria triar a l'atzar entre tres
  (decisió del David, com les preguntes d'opcions de repas).
- **Proves:** `tests/maryam-potencies-pitagores.test.js`, `tests/intents-guia.test.js`.

Els capítols de la Maryam separen els nivells 1 i 2 de l'escala amb `equacions.html?nivell=1&formes=un-pas` (només
`ax = b` i `b = ax`) i `&formes=dos-passos` (`ax + b = c` i `c = ax + b`, amb una de cada quatre d'un pas, de repàs).
Només en mode guia: sense `guia`, `formes` no fa res. Codi: `formes` de `MathEngine.generateEquation`.

`&curtes=1` (també només en mode guia; el David, 31/12/2026): totes les equacions de la tanda són com les dues primeres
(`genSenzilla`). La Maryam el posa a les tandes amb parèntesis (`nivell=3`: 3 i 4 passos, en lloc de fins a 9) fins que una li
surt bé.

### Equacions amb la Maryam: el nivell de cada equació i el pas que falla

Des de la versió 65 de la guia (revisió de pedagogia, decisions A1, A2 i B1 del David). Només amb `guia`; sense,
res no canvia (ni equacions, ni missatges, ni sorteig).

- **El nivell de cada equació (A2):** a les tandes (fora de la prova), cada pregunta porta a la Maryam el nivell de
  l'escala que té la seva forma (`MathEngine.nivellEscala`: 5 amb denominador, 4 amb parèntesis, 3 amb la x als dos
  costats o més d'una x, 2 dos passos, 1 un pas). Una tanda barreja nivells: cada equació porta el seu.
- **El pas que falla (A1):** cada resposta equivocada a un pas afegeix a les etiquetes d'error el tipus de pas
  (`PAS_DENOMINADOR`, `PAS_PARENTESI`, `PAS_REDUIR`, `PAS_TRANSPOSAR`, `PAS_AILLAR`) i, en treure denominadors, quina
  de les errades conegudes és (`DEN_UN_TERME`, `DEN_SUMA`, `DEN_DIVIDEIX`, `DEN_SIGNE`: els mateixos valors que els
  missatges que ja surten). Codi: `MathEngine.etiquetesError`. La Maryam no en treu cap decisió: les llegeix el seu
  analitzador («On s'equivoca»).
- **La quota del nivell (B1):** la 1a, la 3a i la 5a equació de cada tanda són sempre del nivell de la tanda (amb
  `formes=dos-passos`, sense cap d'un pas); les altres segueixen la barreja de sempre. Una tanda de 5 de nivell 4 en
  porta, doncs, com a mínim 3 amb parèntesis. Codi: `pur` a `generateEquation` (`equacions.js`, per la posició de la
  pregunta: una sessió amb llavor dona sempre les mateixes equacions).
- **Missatges dels parèntesis i de reduir (A4, textos aprovats pel David):** amb una resposta concreta, un missatge
  que orienta sense dir la solució, com els dels denominadors. Parèntesi: sense multiplicar el terme de dins
  (`PARENTESI_UN_TERME`), sumant en lloc de multiplicar (`PARENTESI_SUMA`), amb el signe canviat (`PARENTESI_SIGNE`),
  amb un menys davant sense canviar el signe (`PARENTESI_MENYS`). Si sumar i canviar el signe donen el mateix número
  (−2·(… − 2) → −4), surt només el del signe, amb els números del cas («Sembla ser que t'has equivocat quan has
  multiplicat (−2)·(−2).»), i amb un menys sol davant no hi ha missatge de sumar (decisió del David); reduir termes semblants, sumant sense els signes
  (`REDUIR_SIGNES`). Com que porten etiqueta, només surten en mode guia, i l'etiqueta va a la Maryam. Codi:
  `errorsParentesi` i `errorsReduir` de `math-engine.js`.
- **Exemples d'errades per al docent (A3, decisió del David):** en mode guia, cada pregunta porta, de les dues
  primeres respostes errònies, un exemple (`mostres`: `{ eq, etiqueta, escrit, bo }`): l'equació tal com es veu, en
  text pla (`Renderer.textTerms`), l'etiqueta més concreta de l'errada (la del missatge, si no la dels denominadors,
  si no la del pas), el valor escrit i el bo. Va a l'analitzador de la Maryam («Per comentar a classe»), mai per
  decidir. Codi: `anotaMostra` de `js/guia.js`, cridada des de `checkValue` d'`equacions.js`. Sense `guia=`, res.
- **Proves:** `tests/equacions.test.js`, grup 3; `tests/navegador/prova-mostres.js` (al navegador).
