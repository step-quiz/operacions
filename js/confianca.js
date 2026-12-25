/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/confianca.js
 * ROL: Fins a quin punt la Maryam es pot refiar de la paraula de l'alumne quan diu «Això em surt fàcilment» (decisió
 *      del David, 24/12/2026: «Un alumne incoherent anirà acumulant un historial de mitges veritats […]. A mida que
 *      vagi dient la veritat, anirà recuperant la confiança de Maryam», amb «equilibri entre falsos positius i falsos
 *      negatius»). Pur: sense DOM ni rellotge.
 *
 *      El model és el dels sistemes de reputació beta (Jøsang i Ismail, 2002): cada vegada que la paraula es pot
 *      comprovar suma a favor (a) o en contra (b), i la confiança és a / (a + b), la probabilitat que el que diu sigui
 *      veritat. Les proves velles pesen cada cop menys (MEMORIA) i tornen cap a l'opinió inicial: qui torna a dir la
 *      veritat recupera la confiança, i un sol encert no esborra un historial de mitges veritats.
 *
 *      L'equilibri: creure'l quan no ho sap (fals positiu) és posar-li una pregunta massa difícil; no creure'l quan ho
 *      sap (fals negatiu) és fer-li fer una pregunta de més. Convé creure'l quan la confiança passa de
 *      cost(fals positiu) / (cost(fals positiu) + cost(fals negatiu)) (Elkan, 2001). El David: el primer error és
 *      pitjor; comptat quatre vegades pitjor, el llindar és 4 / 5 = CREU. A la pràctica, cal que hagi complert tres
 *      vegades seguides; si n'ha fallat una, sis.
 *
 *      Simulat amb els cinc Aran de la guia (6 temes seguits): quan se'l creu, s'equivoca 1 de cada 15 vegades.
 *
 *   inicial()               → la confiança en un alumne que encara no ha dit res: { a, b, dites, certes, mitges }
 *                             (certes: li ha sortit a la primera; mitges, a la segona: només per al professor)
 *   valor(c)                → la probabilitat que el que diu sigui veritat (0–1)
 *   afegeix(c, certesa)     → la confiança després de comprovar la seva paraula (certesa: 1, 0,5 o 0)
 *   certesa(r)              → bé a la primera, 1; a la segona, 0,5 (una mitja veritat); no li ha sortit, 0
 *   llegeix(text)           → la que la Maryam ja en tenia: paraula=<a>_<b>_<dites>_<certes>_<mitges>, a l'adreça de
 *                             l'activitat; sense, o si no és bona, la inicial
 * ============================================================================
 */

/** L'opinió inicial: sense cap prova, 2 de cada 3 vegades és veritat. */
const A = 2;
const B = 1;
/** El que conserva cada prova d'abans, a cada prova nova. */
export const MEMORIA = 0.9;
/** Per sota d'això, que li surti el que deia que li sortia ja no el fa pujar de pressa. */
export const SALT = 0.6;
/** A partir d'això, la Maryam se'l creu sense comprovar-ho. */
export const CREU = 0.8;

export const inicial = () => ({ a: A, b: B, dites: 0, certes: 0, mitges: 0 });

export const valor = c => c.a / (c.a + c.b);

export const certesa = r => (r === 1 ? 1 : r === 2 ? 0.5 : 0);

export const afegeix = (c, y) => ({
    a: A + MEMORIA * (c.a - A) + y,
    b: B + MEMORIA * (c.b - B) + 1 - y,
    dites: c.dites + 1,
    certes: c.certes + (y === 1 ? 1 : 0),
    mitges: c.mitges + (y === 0.5 ? 1 : 0),
});

export function llegeix(text) {
    if (!/^\d{1,2}(\.\d{1,2})?_\d{1,2}(\.\d{1,2})?_\d{1,4}_\d{1,4}_\d{1,4}$/.test(text || '')) return inicial();
    const [a, b, dites, certes, mitges] = text.split('_').map(Number);
    return a >= A && b >= B && certes + mitges <= dites ? { a, b, dites, certes, mitges } : inicial();
}
