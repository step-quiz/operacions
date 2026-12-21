/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/arrencada.js
 * ROL: Mostra la pàgina quan l'arrencada ha acabat. Amb guia=, repte= o prova= a l'adreça, js/arrenca-guia.js (al <head>
 *      de cada activitat) hi posa la classe `arrenca-guia` (css/shared.css la manté amagada) perquè, mentre es carreguen
 *      els mòduls, no es vegi el menú de reptes ni una carcassa buida. Aquest mòdul treu la classe amb un
 *      setTimeout(0): el graf de mòduls s'avalua sencer en una sola tongada, així que el temporitzador salta
 *      quan el mòdul de la pàgina ja ha triat la pantalla (cap activitat espera res asíncron per fer-ho).
 *      Sense la classe, no fa res.
 * QUI EL CRIDA: game-core.js (l'importen totes les activitats).
 * DEPENDÈNCIES: cap.
 * ============================================================================
 */
const CLASSE = 'arrenca-guia';

export function revelaPagina() {
    document.documentElement.classList.remove(CLASSE);
}

if (typeof document !== 'undefined' && document.documentElement.classList.contains(CLASSE)) setTimeout(revelaPagina, 0);
