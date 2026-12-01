/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/resolucio/mostra.js
 * ROL: L'exercici de mostra de cada nivell d'una «Resolució pas a pas» (decisió 39, C2 del David,
 *      01/12/2026): al costat del nom del nivell («També el 7»), un exercici d'aquell nivell
 *      («Descompon el 84 en factors primers»), perquè l'alumne reconegui el que té als deures. Surt
 *      al desplegable ▶ dels nivells del portal i al selector «Nivell» de cada resolució.
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM). mostraNivell(activitat, procediment, nivell) genera l'exercici amb una
 *   llavor fixa (LLAVOR_MOSTRA, js/resolucio/llavor.js): sempre surt el mateix. Torna { tex } (una
 *   fórmula per a KaTeX), { text } (text pla) o null (si el procediment falla). La llavor és
 *   LLAVOR_MOSTRA més el número del nivell.
 * - L'ordre: (1) la mostra pròpia del registre, activitat.mostra(exercici), si en té i no torna null
 *   (percentatges, la recta, la mitjana i Pitàgores, on el primer pas no diu l'exercici); (2) la primera
 *   fórmula $…$ de la frase del primer pas («Resol l'equació $5x = 20$.»); (3) la primera línia de la
 *   pissarra del primer pas si és TeX (la paràbola: y = x² − 4x); (4) la primera frase del primer pas
 *   («Calcula 9 + 5 · 4», «Descompon el 25 en factors primers»).
 * - Del TeX de la pissarra se'n treuen els \htmlData{…} (les claus de les peces), que KaTeX només
 *   dibuixa amb trust.
 * DEPENDÈNCIES: llavor.js.
 * ============================================================================
 */
import { ambLlavor } from './llavor.js';

export const LLAVOR_MOSTRA = 2026;

const senseClaus = tex => tex.replace(/\\htmlData\{[^}]*\}/g, '');

export function mostraNivell(activitat, procediment, nivell) {
    try {
        // Una llavor per nivell (amb la mateixa, dos nivells semblants donarien el mateix nombre: factoritzar 1 i 4)
        const llavor = LLAVOR_MOSTRA + (typeof nivell === 'number' ? nivell : 0);
        const exercici = ambLlavor(llavor, () => procediment.exercici(nivell));
        const propia = activitat.mostra ? activitat.mostra(exercici) : null;
        if (propia) return propia;
        const pas = ambLlavor(llavor, () => procediment.passos(exercici, { oberts: new Set() }))[0];
        const text = String(pas.text || '');
        const formula = text.match(/\$([^$]+)\$/);
        if (formula) return { tex: senseClaus(formula[1]) };
        const fila = (pas.files || [])[0];
        if (typeof fila === 'string' && fila.trim() && !fila.trim().startsWith('<')) return { tex: senseClaus(fila) };
        // La primera frase: fins a «. » o fins a «: » després d'una lletra («…factors primers: fes-ne l'arbre»),
        // però no als dos punts de dividir («18 : 3 · 2»)
        const frase = text.split(/\.(?:\s|$)|(?<=\p{L}):\s/u)[0].trim();
        return frase ? { text: frase } : null;
    } catch (e) {
        return null;
    }
}
