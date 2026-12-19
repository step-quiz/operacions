/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/sistemes-equacions/prova-nivell.js
 * ROL: La «prova de nivell» de sistemes (sistemes-equacions.html?prova=nivell): el capítol 0 de la temporada
 *      «Sistemes d'equacions» de la Maryam (repositori guia, TOPIC-SISTEMES.md, decisió A2). Pur: sense DOM ni rellotge.
 *
 *      Una escala de 2 nivells, PER_NIVELL sistemes per nivell, del més fàcil al més difícil:
 *        1 substitució (una lletra amb coeficient ±1)
 *        2 reducció multiplicant una equació (decisió E3 del David: «sempre reducció multiplicant»)
 *      Els problemes amb sistemes (el nivell 3 de la Maryam) no es proven, com el nivell 6 d'Equacions.
 *      La prova puja mentre l'alumne fa «bé» els sistemes i s'atura al segon que no fa bé (el primer té un sistema
 *      de reserva del mateix nivell: segona ocasió, David, 19/12/2026, js/prova-reserva.js): un nivell se supera amb
 *      PER_NIVELL sistemes ben fets. «Bé» = la regla de la Maryam (guia, js/io/retorn.js, INTENTS_BONA = 2): en
 *      aquesta activitat un error no gasta cap intent, i recordResult hi posa 1 (cap error), 2 (un), 3 (més) o 4
 *      (resolt per la pàgina); per tant, «bé» és amb un error com a molt, i sense «Mira com es resol» (la prova no
 *      el mostra).
 *      La pregunta següent és del nivell nivellDe(posicio(preguntes)): depèn només de les respostes d'abans.
 * ============================================================================
 */
import * as Reserva from '../prova-reserva.js';

export const NIVELLS = 2;
// 2 per nivell (4 com a màxim): un sistema pas a pas és llarg. La guia ho llegeix amb provaEscala { passos: [1, 2],
// perPas: 2 } a content/temes.json. Si es canvia aquí, cal canviar-ho també allà.
export const PER_NIVELL = 2;
export const POSICIONS = NIVELLS * PER_NIVELL;
/** Les preguntes com a màxim, amb la de reserva (5, el totaloperations de la Maryam). */
export const MAX_PREGUNTES = Reserva.maxim(POSICIONS);
/** La posició de l'escala de la pregunta següent: les ben fetes fins ara (js/prova-reserva.js). */
export const posicio = Reserva.posicio;

/** El nivell de l'escala de la pregunta i (0, 1 → 1; 2, 3 → 2). */
export const nivellDe = i => Math.min(Math.max(Math.floor(i / PER_NIVELL) + 1, 1), NIVELLS);

/** El repte de l'activitat (selectRepte) i el tipus de reducció de la pregunta i. */
export const repteDe = i => (nivellDe(i) === 1 ? { repte: 1 } : { repte: 2, tipus: 'multiply' });

/** El ?nivell= de resolucio.html de cada nivell de l'escala (substitució 1, reducció multiplicant 3). */
export const nivellResolucio = n => (n === 1 ? 1 : 3);

/** Una pregunta «ben feta»: { encert, intents, ajuda }. */
export const bona = p => !!(p && p.encert && p.intents <= 2 && !p.ajuda);

/** Si la prova continua després d'aquestes preguntes (en ordre): fins al segon que no és ben fet. */
export const continua = preguntes => Reserva.continua(preguntes, POSICIONS);

/** El nivell assolit: el que omplen els sistemes ben fets, PER_NIVELL cada nivell. */
export const assolit = preguntes => Math.min(Math.floor(Reserva.bones(preguntes) / PER_NIVELL), NIVELLS);
