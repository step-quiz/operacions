/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/primera/torns.js
 * ROL: En quin ordre surten les coses a «la primera activitat» (js/primera/pantalla.js): els exercicis de cada tema i les
 *      maneres de dir una mateixa cosa. L'ordre surt del testimoni de l'obertura: cada alumne en té un de diferent, i si
 *      tanca la pestanya i hi torna, és el mateix. Pur: sense DOM ni atzar.
 *
 *   ordre(testimoni, quants)          → els nombres 0..quants−1, barrejats (sempre igual per al mateix testimoni)
 *   perTorns(testimoni, llista)       → una funció que cada vegada torna un altre element de la llista: no en repeteix cap
 *                                       fins que han sortit tots
 *   repartidor(testimoni, families)   → una funció que, a cada cosa que han de mostrar les regles (regles.js, mostra), diu
 *                                       quin exercici toca: { familia, pas } (families: quantes n'hi ha)
 * ============================================================================
 */

/** Una llista de nombres repartits a l'atzar, sempre igual per al mateix testimoni (FNV-1a i Fisher-Yates). */
export function ordre(testimoni, quants) {
    let h = 2166136261;
    for (const c of String(testimoni || '')) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const atzar = n => {
        h = (Math.imul(h ^ (h >>> 15), 2246822519) + 3266489917) >>> 0;
        return (h >>> 8) % n;
    };
    const t = Array.from({ length: quants }, (_, i) => i);
    for (let i = t.length - 1; i > 0; i--) {
        const j = atzar(i + 1);
        [t[i], t[j]] = [t[j], t[i]];
    }
    return t;
}

// (surt del testimoni: si l'alumne tanca la pestanya i hi torna, veu les mateixes frases)
export function perTorns(testimoni, llista) {
    const t = ordre(testimoni, llista.length);
    let n = 0;
    return () => llista[t[n++ % t.length]];
}

/**
 * De cada pas, les famílies surten en ordre: els primers exercicis són de la mateixa família, i un de semblant és d'una
 * altra. «Ara et toca a tu» torna al que l'alumne tenia al davant quan ha dit que li costava, encara que pel mig n'hagi vist dos
 * o n'hagi acabat un a mitges.
 */
export function repartidor(testimoni, families) {
    const llista = ordre(testimoni, families);
    const usades = {}; // quantes n'han sortit de cada pas
    let ara = null;
    let seva = null;
    return m => {
        if (m.tipus === 'pissarra' && !m.altra) {
            if (m.de === 'errada') return ara; // la que no li ha sortit
            seva = ara;
        }
        if (m.com === 'seva' && seva) {
            ara = seva;
            seva = null;
            return ara;
        }
        const i = usades[m.pas] || 0;
        usades[m.pas] = i + 1;
        ara = { familia: llista[i % llista.length], pas: m.pas };
        return ara;
    };
}
