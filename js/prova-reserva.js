/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/prova-reserva.js
 * ROL: La segona ocasió de les proves de nivell (decisió del David, 19/12/2026: «la primera ocasió que l'Aran no
 *      encerta una qüestió en 2 intents, ja ha de tornar a la Maryam; jo faria que hi tornés després de dues ocasions
 *      de no èxit»; opció «Pregunta de reserva», a totes les proves). Pur: sense DOM ni rellotge.
 *
 *      Una pregunta que no surt «bé» no atura la prova: la següent és una pregunta de reserva del mateix pas (la
 *      mateixa posició de l'escala). La prova s'acaba a la SEGONA pregunta que no surt bé, o quan s'han fet bé totes
 *      les posicions de l'escala. Un pas se supera amb les seves preguntes ben fetes (la de reserva hi compta), i els
 *      d'abans també: per tant, el nivell assolit és el que omplen les preguntes ben fetes, en ordre.
 *      «Bé» = la regla de la Maryam (guia, js/io/retorn.js, INTENTS_BONA = 2): al 1r o al 2n intent i sense
 *      «Mira com es resol» (la prova no el mostra).
 *
 *      posicio(preguntes): la posició de l'escala de la pregunta següent (0, 1, 2…) = les ben fetes fins ara. Cada
 *        prova continua dient quin nivell té cada posició (nivellDe, pasDe…): la pregunta de reserva té la mateixa
 *        posició que la que no ha sortit. Les preguntes depenen només de les respostes d'abans: es pot reprendre.
 *      continua(preguntes, posicions): menys de ERRADES_MAX preguntes no ben fetes i menys de `posicions` ben fetes.
 *      maxim(posicions): quantes preguntes pot arribar a tenir la prova (posicions + les de reserva).
 *      La guia ho llegeix igual (js/engine/temporada.js, nivellDeProva) i el contracte en té vectors.
 * ============================================================================
 */
export const ERRADES_MAX = 2;
/** Preguntes de reserva de tota la prova: una menys que les errades que l'aturen. */
export const RESERVES = ERRADES_MAX - 1;

/** Una pregunta «ben feta»: { encert, intents, ajuda }. */
export const bona = p => !!(p && p.encert && p.intents <= 2 && !p.ajuda);

export const bones = preguntes => (preguntes || []).filter(bona).length;
export const errades = preguntes => (preguntes || []).length - bones(preguntes);

/** La posició de l'escala de la pregunta següent: les ben fetes fins ara. */
export const posicio = preguntes => bones(preguntes);

/** Si la prova continua després d'aquestes preguntes (en ordre). */
export const continua = (preguntes, posicions) => errades(preguntes) < ERRADES_MAX && bones(preguntes) < posicions;

/** Quantes preguntes pot tenir la prova, com a màxim. */
export const maxim = posicions => posicions + RESERVES;
