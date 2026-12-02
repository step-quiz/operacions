/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/navegador/pissarra-demo.js
 * ROL: Controlador de tests/navegador/pissarra-demo.html, el banc de proves del motor de la
 *      «Resolució pas a pas» per a tests/navegador/prova-pissarra.js (no és una pàgina del web: fins
 *      al 01/12/2026 era pissarra-demo.html, a l'arrel; decisió 54, O1). Uns botons trien un dels guions
 *      de tests/pissarra-demos.js, que es mostra a la pissarra amb el seu reproductor.
 *      La demo triada queda a l'adreça (?demo=equacio) per poder-la enllaçar.
 *      Si la demo té detall a demanda, el reproductor hi posa «Vull més detall»
 *      als passos que en tenen (i «Menys detall» per plegar-lo).
 * DEPENDÈNCIES: js/pissarra/pissarra.js, js/pissarra/reproductor.js, tests/pissarra-demos.js. KaTeX el carrega la pàgina.
 * ============================================================================
 */
import { creaPissarra, element } from '../../js/pissarra/pissarra.js';
import { creaReproductor } from '../../js/pissarra/reproductor.js';
import { DEMOS } from '../pissarra-demos.js';

const zona = document.getElementById('demo');
const botons = document.getElementById('demos');

if (typeof katex === 'undefined') {
    zona.textContent =
        "No s'ha pogut carregar KaTeX, la biblioteca que dibuixa les fórmules. Torna a carregar la pàgina.";
} else {
    const files = Math.max(...DEMOS.map(d => d.files));
    const pissarra = creaPissarra(zona, { files });
    const reproductor = creaReproductor(zona, pissarra, { teclat: true });

    const tria = id => {
        const demo = DEMOS.find(d => d.id === id) || DEMOS[0];
        reproductor.atura();
        if (!reproductor.carrega(demo.detall ? oberts => demo.passos({ oberts }) : demo.passos())) return;
        for (const b of botons.children) b.setAttribute('aria-pressed', String(b.dataset.id === demo.id));
        try {
            history.replaceState(null, '', `${location.pathname}?demo=${demo.id}`);
        } catch (e) {
            /* alguns visors no deixen canviar l'adreça */
        }
    };
    for (const d of DEMOS) {
        const b = element('button', { 'class': 'demo-tria', 'type': 'button', 'text': d.nom, 'data-id': d.id });
        b.addEventListener('click', () => tria(d.id));
        botons.append(b);
    }
    tria(new URLSearchParams(location.search).get('demo'));
    // Per a les proves amb el navegador (tests/navegador/prova-pissarra.js)
    window.demoPissarra = Object.freeze({ pissarra, tria });
}
