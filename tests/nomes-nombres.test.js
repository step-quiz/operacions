/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/nomes-nombres.test.js
 * ROL: A cap casella d'una activitat no s'hi pot escriure res que no sigui un nombre (decisió del David, 1/1/2027: cap
 *   alumne no hi ha de poder posar una frase ni cap dada personal). La regla, pura (nomesNombre de js/teclat.js), i que
 *   cap pàgina amb caselles no se n'escapi. Al navegador: tests/navegador/prova-nomes-nombres.js.
 * ÚS: node tests/nomes-nombres.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');

const llegeix = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// Les pàgines on no escriu cap alumne, i l'arbre, que és autònom i porta la regla a dins
const PROFESSORAT = ['analitzador-stepquiz.html', 'setup_vocabulari.html'];
const AUTONOMES = ['arbre.html'];

/** Tots els mòduls que una pàgina carrega, també els que importen els altres. */
function moduls(f, vistos = new Set()) {
    if (vistos.has(f) || !fs.existsSync(path.join(ROOT, f))) return vistos;
    vistos.add(f);
    const s = llegeix(f);
    for (const m of s.matchAll(/(?:from|import)\s*['"](\.[^'"]+)['"]/g))
        moduls(path.posix.join(path.posix.dirname(f), m[1]), vistos);
    return vistos;
}
/** Els mòduls d'una pàgina (menys la revisió de frases, que només obre el professorat amb ?frases=1). */
const modulsDe = pagina =>
    [...llegeix(pagina).matchAll(/type="module"\s+src="([^"]+)"/g)]
        .flatMap(m => [...moduls(m[1])])
        .filter(m => m !== 'js/frases.js');

const CASELLA = /<input(?![^>]*type="(?:checkbox|radio|button|hidden|range|file)")|createElement\(\s*'input'\s*\)/;
const TEXT_LLARG = /<textarea|createElement\(\s*'textarea'|contenteditable/i;

(async () => {
    const { nomesNombre } = await import(pathToFileURL(path.join(ROOT, 'js/teclat.js')).href);

    suite('La regla (nomesNombre)');
    for (const [escrit, queda] of [
        ['Carrer Major', ''],
        ['3 pomes', '3'],
        ['x = -4', '-4'],
        ['Em dic Aran', ''],
        ['aran@centre.cat', '.'],
        ['1 250', '1250'],
        ['4,40 €', '4,40'],
        ['2e5', '25'],
    ])
        eq(`«${escrit}» → «${queda}»`, nomesNombre(escrit), queda);
    for (const nombre of ['0', '-12', '−12', '–3', '+6', '0,5', '3.25', '-3/4', '1250'])
        eq(`«${nombre}» no canvia`, nomesNombre(nombre), nombre);

    suite('Cap pàgina d’alumnes no se n’escapa');
    const pagines = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && !PROFESSORAT.includes(f));
    const hiHa = (re, f) => re.test(llegeix(f)) || modulsDe(f).some(m => re.test(llegeix(m)));
    const ambCaselles = pagines.filter(f => hiHa(CASELLA, f));
    ok('més de 25 pàgines tenen caselles', ambCaselles.length > 25, String(ambCaselles.length));
    const lliures = ambCaselles.filter(f => !AUTONOMES.includes(f) && !modulsDe(f).includes('js/teclat.js'));
    ok('totes carreguen js/teclat.js', !lliures.length, lliures.join(', '));
    ok('l’arbre porta la regla a dins', /\('input', e => \{ const i = e\.target;.*\\D/.test(llegeix('arbre.html')));
    const llargs = pagines.filter(f => hiHa(TEXT_LLARG, f));
    ok('cap no té un camp de text llarg', !llargs.length, llargs.join(', '));
    finish('Només nombres');
})();
