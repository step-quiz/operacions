/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/percentatges/percentatges.js
 * ROL: Controlador de «Percentatges» (percentatges.html): diu al joc de passos comú
 *      (js/passos/joc-passos.js) quin problema toca i com es diagnostiquen els errors.
 * PARÀMETRES: ?tipus= (buit: segons el nivell · calcul · variacio · preu · part ·
 *      invers, els dos inversos · encadenats · decimal, les centèsimes) i ?nivell=1-3 (0 o absent:
 *      progressiu). ?prova=nivell: la prova de nivell de la Maryam (prova-nivell.js), un problema dels
 *      passos 2, 3, 5 i 6 de la seva escala, amb «Aquest no el sé». ?primera=1 (només si l'obre la Maryam): «la primera
 *      activitat», quan encara no sap què recorda l'alumne (js/percentatges/primera.js).
 *      Amb la Maryam (?guia=, js/guia.js), cada tanda de càlcul o de variació de nivell 2 porta almenys
 *      un percentatge d'una xifra (decisió C3 del David): la segona pregunta. Sense ?guia=, res no canvia.
 * DEPENDÈNCIES: Mòdul ES (<script type="module">). KaTeX (global, vendor/).
 * ============================================================================
 */

import { urlParams } from '../config.js';
import { fixaResumFinal } from '../game-core.js';
import { MODE_GUIA, TESTIMONI, dadesRetorn, marcaPregunta } from '../guia.js';
import { iniciaJocPassos } from '../passos/joc-passos.js';
import { diagnosticaPE } from './errors.js';
import { TIPUS_PE, generaPreguntaPE, textRespostaPE, tipusPE } from './math-engine.js';
import * as Primera from './primera.js';
import * as Prova from './prova-nivell.js';
import { TEXTOS_PE } from './strings.js';

const tipusUrl = urlParams.get('tipus') || '';
const OPCIO = Object.prototype.hasOwnProperty.call(TIPUS_PE, tipusUrl) ? tipusUrl : '';
// Amb la Maryam: ?signe=1 només augments, ?signe=-1 només rebaixes; i les variacions admeten els dos camins (el tant
// per cent i sumar o restar, o l'índex). Sense ?guia=, com sempre.
const SIGNE = MODE_GUIA ? Number(urlParams.get('signe')) : 0;
const DOS_CAMINS = MODE_GUIA;
// Amb la Maryam (revisió «Coherència» de la guia, 18/12/2026): ?formes=calcul|variacio a les centèsimes (M4, en
// context); a cada tanda de variació, la primera pregunta demana el factor (M2) i, als augments i al preu d'abans, la
// tercera és d'IVA (P3); i els textos diuen «factor multiplicador» (M3).
const FORMES = MODE_GUIA ? urlParams.get('formes') : null;
const textGuia = t => (MODE_GUIA && typeof t === 'string' ? TEXTOS_PE.alFactor(t) : t);
function ambFactor(pregunta) {
    if (!MODE_GUIA) return pregunta;
    pregunta.passos = pregunta.passos.map(p => ({ ...p, enunciat: textGuia(p.enunciat), nom: textGuia(p.nom) }));
    return pregunta;
}

// Quin problema toca, a la primera activitat, ho decideix js/primera/pantalla.js; aquí es fa com sempre
const PRIMERA = MODE_GUIA && !!TESTIMONI && Primera.demanada(window.location.search);
const PROVA = !PRIMERA && urlParams.get('prova') === 'nivell';
// La prova oberta per la Maryam: ni punts ni «Sessió 1 de 1» (percentatges.html, .prova-maryam)
const PROVA_MARYAM = PROVA && MODE_GUIA && !!TESTIMONI;
if (PROVA_MARYAM) document.body.classList.add('prova-maryam');
const provaLocal = []; // sense mode guia, les preguntes de la prova: { encert, intents, ajuda }
// Les preguntes ja acabades de la prova: en mode guia, les de la Maryam (també les d'abans de reprendre)
const fetesProva = () => (MODE_GUIA ? dadesRetorn().preguntes : provaLocal);

/** «Mira com es resol»: el nivell de la pissarra de cada tipus (decisió 33); decimal no en té. */
const PISSARRA = { calcul: 1, variacio: 2, inversPreu: 3, inversPart: 4, encadenats: 5 };

iniciaJocPassos({
    element: TEXTOS_PE.element,
    generaPregunta({ nivell, index, total }) {
        if (PROVA) {
            // la posició de l'escala, els problemes ben fets fins ara (la segona ocasió repeteix la posició: un
            // problema de reserva del mateix pas, js/prova-reserva.js)
            const i = Prova.posicio(fetesProva());
            marcaPregunta({ nivell: Prova.pasDe(i) }); // el pas de l'escala va amb la pregunta a la Maryam
            return ambFactor(
                generaPreguntaPE(Prova.tipusDe(i), Prova.NIVELL, {
                    signe: Prova.signeDe(i),
                    dosCamins: MODE_GUIA,
                    resultatPrimer: MODE_GUIA,
                })
            );
        }
        const tipus = tipusPE(OPCIO, nivell);
        // (generaPreguntaPE només en fa cas a calcul i variacio de nivell 2)
        const unaXifra = MODE_GUIA && index === Math.min(1, total - 1);
        const ambIva = MODE_GUIA && index === 2 && ((tipus === 'variacio' && SIGNE === 1) || tipus === 'inversPreu');
        const pregunta = ambFactor(
            generaPreguntaPE(tipus, nivell, {
                unaXifra,
                signe: SIGNE,
                dosCamins: DOS_CAMINS && index !== 0,
                iva: ambIva,
                formes: FORMES,
                // la Maryam: primer el resultat, pel camí que vulgui; després, el decimal (David, 18/12/2026)
                resultatPrimer: MODE_GUIA,
            })
        );
        if (PISSARRA[tipus])
            pregunta.enllac = {
                href: `resolucio.html?activitat=percentatges&nivell=${PISSARRA[tipus]}`,
                text: TEXTOS_PE.enllac,
            };
        return pregunta;
    },
    diagnostica: (pas, valors) => {
        const d = diagnosticaPE(pas, valors);
        return d && MODE_GUIA ? { ...d, etiqueta: textGuia(d.etiqueta), missatge: textGuia(d.missatge) } : d;
    },
    textResposta: textRespostaPE,
    // Decimals: el teclat numèric porta la coma (i no el signe menys)
    teclat: { decimalComma: true },
    ...(PROVA
        ? {
              // La prova s'acaba a la segona pregunta que no surt bé (la primera té una de reserva), o quan totes les
              // posicions de l'escala estan ben fetes (js/prova-reserva.js)
              darrera(codi) {
                  if (!MODE_GUIA) provaLocal.push({ encert: codi <= 3, intents: codi, ajuda: false });
                  return !Prova.continua(fetesProva());
              },
              ambPunts: !PROVA_MARYAM,
              // amb la Maryam, el botó comú «No recordo res» (game-core.js) en lloc d'«Aquest no el sé»
              ...(MODE_GUIA ? {} : { noElSe: TEXTOS_PE.noElSe }),
              capcalera: i => `${TEXTOS_PE.element} ${i + 1}`,
          }
        : {}),
    ...(PRIMERA
        ? {
              capcalera: i => `${TEXTOS_PE.element} ${i + 1}`,
              primera: {
                  comenca: joc => Primera.comenca({ ...joc, posa: (q, opcions) => joc.posa(ambFactor(q), opcions) }),
                  esPregunta: Primera.esPregunta,
                  acabada: Primera.acabada,
              },
          }
        : {}),
});

// La prova de nivell no posa nota: diu que ja està (i, amb la Maryam, que hi torni)
if (PROVA)
    fixaResumFinal(
        () =>
            `<p class="prova-feta" style="font-size:1.1em;line-height:1.5;max-width:28em;">${TEXTOS_PE.provaFeta} ${
                MODE_GUIA ? TEXTOS_PE.provaTorna : TEXTOS_PE.provaGracies
            }</p>`
    );
