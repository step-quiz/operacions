/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/equacions/prova-nivell.js
 * ROL: La «prova de nivell» d'equacions (equacions.html?prova=nivell): el capítol 0 d'una temporada de la Maryam
 *      (repositori guia, ARCHITECTURE.md §4.1, decisió B2 del David, 11/12/2026). Pur: sense DOM ni rellotge.
 *
 *      Una escala de 5 nivells, 3 equacions per nivell, del més fàcil al més difícil:
 *        1 un pas (ax = b)      2 dos passos (ax + b = c)      3 la x als dos costats
 *        4 parèntesis           5 un denominador
 *      La prova puja mentre l'alumne fa «bé» les equacions i s'atura a la segona que no fa bé (màxim 16
 *      equacions): un nivell se supera amb tres ben fetes. «Bé» = resolta al 1r o al 2n intent i sense «Mira com
 *      es resol»: la mateixa regla que la Maryam (guia, js/io/retorn.js, INTENTS_BONA = 2).
 *      Per què 3 (el David, 15/12/2026, versió 62 de la guia, auditoria «Maryam i els cinc Aran» E2): amb 2 per
 *      nivell, una sola equació de sort col·locava l'alumne per sobre del seu nivell; amb 3, menys sovint (simulació:
 *      del 30 % al 18 %). La Maryam l'obre amb totaloperations=16 (config.js ho permet només amb ?prova=nivell) i
 *      maxintents=2: «bé» és al 1r o al 2n intent, i un 3r no cal.
 *      Segona ocasió (David, 19/12/2026, js/prova-reserva.js): la primera equació que no surt bé no atura la prova;
 *      la següent és de reserva, del mateix nivell. La Maryam l'obre amb totaloperations=16.
 *      La pregunta següent és del nivell nivellDe(posicio(preguntes)): depèn només de les respostes d'abans.
 * ============================================================================
 */
import * as Reserva from '../prova-reserva.js';

export const NIVELLS = 5;
export const PER_NIVELL = 3;
/** Les posicions de l'escala (les preguntes ben fetes que la superen tota). */
export const POSICIONS = NIVELLS * PER_NIVELL;
/** Les preguntes de la prova com a màxim: les posicions i la de reserva (16, el totaloperations de la Maryam). */
export const MAX_PREGUNTES = Reserva.maxim(POSICIONS);

/** La posició de l'escala de la pregunta següent: les ben fetes fins ara (js/prova-reserva.js). */
export const posicio = Reserva.posicio;

/** El nivell de l'escala de la posició i (0, 1, 2… → 1, 1, 1, 2…): la de la pregunta següent és posicio(preguntes). */
export const nivellDe = i => Math.min(Math.floor(i / PER_NIVELL) + 1, NIVELLS);

/** El ?nivell= de resolucio.html i d'equacions.html que correspon a un nivell de l'escala. */
export const nivellActivitat = n => [1, 1, 1, 2, 3, 4][n] || 1;

/** Una pregunta «ben feta»: { encert, intents, ajuda }. */
export const bona = p => !!(p && p.encert && p.intents <= 2 && !p.ajuda);

/** Si la prova continua després d'aquestes preguntes (en ordre): fins a la segona que no és ben feta. */
export const continua = preguntes => Reserva.continua(preguntes, POSICIONS);

/** El nivell assolit: els nivells que omplen les preguntes ben fetes (tres cadascun, la de reserva hi compta). */
export const assolit = preguntes => Math.min(Math.floor(Reserva.bones(preguntes) / PER_NIVELL), NIVELLS);
