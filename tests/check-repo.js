/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/check-repo.js
 * ROL: Comprovacions de tot el repositori (no executa cap joc):
 *   1. Sintaxi de tots els fitxers JS i dels <script> inline dels HTML.
 *   2. Enllaços locals trencats (href, src, location.href, llista d'index.html).
 *   3. Codis d'exercici (js/exercise-codes.js) coherents amb les pàgines.
 *   4. Guardes contra errors ja corregits que no han de tornar:
 *      barrejat esbiaixat, PDF.js sense isEvalSupported:false, zoom bloquejat.
 *   5. Sessions fixes: les pàgines que les ofereixen carreguen fixed-sessions.js.
 *   6. Colors comuns: tothom fa servir css/tokens.css; cada activitat té el seu
 *      tema de css/temes.css i cap fitxer escriu a mà un color d'estat.
 *   7. Mòduls ES: els import existeixen, els onclick troben la seva funció,
 *      els controladors criden window.buildLevel(), tot js/ es carrega com a
 *      mòdul i les pàgines amb joc no tenen JS dins de l'HTML.
 *   8. Mode «Esvaïment» (?esvaiment=1): no genera mai el codi de verificació, i
 *      la llista de pàgines que l'admeten quadra amb index.html i amb el codi.
 *   9. «Resolució pas a pas» (resolucio.html): una sola llista d'activitats
 *      (js/resolucio/activitats.js), cadascuna amb pàgina i procediment; index.html
 *      només hi enllaça (botó «Resolució pas a pas», pestanya nova); no canvia
 *      les sessions fixes ni els codis.
 *  10. Final de pregunta i punts: cap activitat suma punts pel seu compte
 *      (només sumaPunts() de game-core.js), ningú no fa servir la finestra
 *      antiga «Molt bé!» ni passa de pregunta sol, i les pàgines amb la franja
 *      del botó «Següent» enllacen css/seguent.css.
 *  11. Icona «Codi»: les pàgines que donen codi la posen i enllacen
 *      css/codi.css; el codi es genera un sol cop (generaCodi) i les
 *      sessions fixes i l'esvaïment no en donen.
 *  12. Teclat numèric i peces comunes: un sol teclat (js/teclat.js, amb
 *      css/teclat.css), la caseta porta a index.html i totes les activitats
 *      carreguen css/chromebook.css.
 *  13. Generador d'enllaços (index.html): les opcions pròpies de cada activitat
 *      (OPCIONS_ACTIVITAT) són d'activitats de la llista i la pàgina les llegeix;
 *      les pàgines autònomes no fan servir el motor comú; i les activitats de
 *      Batxillerat del motor comú no donen codi (APP_CONFIG.senseCodi).
 * ÚS: node tests/check-repo.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');
const { ROOT, suite, ok, eq, finish, loadModule, listFiles } = require('./harness');

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const exists = f => fs.existsSync(path.join(ROOT, f));
const htmlFiles = listFiles('.', ['.html']).sort();
const jsFiles = listFiles('.', ['.js']).sort();

// Treu comentaris HTML i blocs <style> (un "<script>" dins d'un comentari CSS
// no és un script de debò).
const stripNoise = h => h.replace(/<!--[\s\S]*?-->/g, '').replace(/<style[\s\S]*?<\/style>/gi, '');

/** Comprova la sintaxi d'un codi JS sense executar-lo. Retorna el missatge d'error o null. */
function syntaxError(code, filename, isModule) {
    if (isModule) {
        const r = spawnSync(process.execPath, ['--check', '--input-type=module'], { input: code, encoding: 'utf8' });
        return r.status === 0 ? null : r.stderr.split('\n').find(l => /Error/.test(l)) || 'error de sintaxi';
    }
    try {
        new vm.Script(code, { filename });
        return null;
    } catch (e) {
        return e.message;
    }
}

// Mòduls ES: imports, exports i codi que carrega cada pàgina (seguint els import)
const isESM = src => /^\s*(import|export)\s/m.test(src);
const IMPORT_RE = /^\s*import\s+(?:\{([^}]*)\}\s+from\s+)?['"]([^'"]+)['"]/gm;
const exportsOf = src =>
    new Set([
        ...[...src.matchAll(/^\s*export\s+(?:const|let|var|function\*?|class)\s+([\w$]+)/gm)].map(m => m[1]),
        ...[...src.matchAll(/^\s*export\s*\{([^}]*)\}/gm)].flatMap(m =>
            m[1].split(',').map(s =>
                s
                    .trim()
                    .split(/\s+as\s+/)
                    .pop()
            )
        ),
    ]);

// Codi JS de cada pàgina: els <script> inline i els fitxers que carrega,
// seguint els import dels mòduls. type: 'classic' o 'module'.
const scriptsOf = f => {
    const h = stripNoise(read(f)),
        out = [],
        seen = new Set();
    const addFile = (file, type) => {
        if (seen.has(file) || !exists(file)) return;
        seen.add(file);
        const src = read(file);
        out.push({ name: file, src, type });
        if (type === 'module') {
            for (const m of src.matchAll(IMPORT_RE)) addFile(path.join(path.dirname(file), m[2]), 'module');
        }
    };
    for (const m of h.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
        const attrs = m[1] || '';
        if (/application\/ld\+json/.test(attrs)) continue;
        const type = /type\s*=\s*["']module/.test(attrs) ? 'module' : 'classic';
        const src = attrs.match(/\bsrc\s*=\s*["']([^"'?#]+)/);
        if (src) addFile(path.join(path.dirname(f), src[1]), type);
        else if (m[2].trim()) {
            out.push({ name: `${f} (inline)`, src: m[2], type });
            if (type === 'module') {
                for (const i of m[2].matchAll(IMPORT_RE)) addFile(path.join(path.dirname(f), i[2]), 'module');
            }
        }
    }
    return out;
};

/** Ordre en què el navegador executa els mòduls d'una pàgina (cada import abans de qui l'importa). */
function moduleEvalOrder(f) {
    const order = [],
        seen = new Set();
    const visit = file => {
        if (seen.has(file) || !exists(file)) return;
        seen.add(file);
        for (const m of read(file).matchAll(IMPORT_RE)) visit(path.join(path.dirname(file), m[2]));
        order.push(file);
    };
    for (const m of stripNoise(read(f)).matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
        const attrs = m[1] || '';
        if (!/type\s*=\s*["']module/.test(attrs)) continue;
        const src = attrs.match(/\bsrc\s*=\s*["']([^"'?#]+)/);
        if (src) visit(path.join(path.dirname(f), src[1]));
        else for (const i of m[2].matchAll(IMPORT_RE)) visit(path.join(path.dirname(f), i[2]));
    }
    return order;
}
const graphOf = f => scriptsOf(f).map(s => s.name);
const GAME_CORE = path.join('js', 'game-core.js');
const FIXED = path.join('js', 'fixed-sessions.js');

// ─────────────────────────────────────────────────────────────────────────────
suite('1. Sintaxi JavaScript');
{
    const errors = [];
    for (const f of jsFiles) {
        const src = read(f);
        const isModule = /^\s*(import|export)\s/m.test(src);
        const err = syntaxError(src, f, isModule);
        if (err) errors.push(`${f}: ${err}`);
    }
    ok(`${jsFiles.length} fitxers .js sense errors de sintaxi`, !errors.length, errors.join('\n      → '));

    const inlineErrors = [];
    let count = 0;
    for (const f of htmlFiles) {
        const h = stripNoise(read(f));
        for (const m of h.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
            const attrs = m[1] || '',
                code = m[2];
            if (/\bsrc\s*=/.test(attrs) || !code.trim()) continue;
            count++;
            if (/application\/ld\+json/.test(attrs)) {
                try {
                    JSON.parse(code);
                } catch (e) {
                    inlineErrors.push(`${f} (JSON-LD): ${e.message}`);
                }
                continue;
            }
            const err = syntaxError(code, f, /type\s*=\s*["']module/.test(attrs));
            if (err) inlineErrors.push(`${f}: ${err}`);
        }
    }
    ok(`${count} blocs <script> inline sense errors de sintaxi`, !inlineErrors.length, inlineErrors.join('\n      → '));
}

// ─────────────────────────────────────────────────────────────────────────────
suite('2. Enllaços locals');
{
    const broken = [];
    const isExternal = u =>
        /^(https?:|mailto:|tel:|data:|javascript:|#|\/\/)/.test(u) || u.includes('${') || u.includes("'+") || u === '';
    const check = (from, url, baseDir) => {
        const clean = url.split(/[?#]/)[0];
        if (isExternal(url) || !clean) return;
        const target = clean.startsWith('/') ? clean.slice(1) : path.join(baseDir, clean);
        if (!exists(target) && !exists(target + '.html')) broken.push(`${from} → ${url}`);
    };
    for (const f of htmlFiles) {
        const h = stripNoise(read(f)),
            dir = path.dirname(f);
        for (const m of h.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) check(f, m[1], dir);
        for (const m of h.matchAll(/location\.href\s*=\s*['"]([^'"]+\.html)/g)) check(f, m[1], dir);
        for (const m of h.matchAll(/['"](vendor\/[^'"]+)['"]/g)) check(f, m[1], dir);
    }
    // La llista d'activitats del generador d'enllaços (index.html)
    const idx = read('index.html');
    for (const m of idx.matchAll(/\b(?:file|yt):\s*'([^']+)'/g)) check('index.html (llista)', m[1], '.');
    // Redireccions dins dels fitxers JS (relatives a la pàgina, que és a l'arrel)
    for (const f of jsFiles.filter(f => f.startsWith('js/'))) {
        for (const m of read(f).matchAll(/location\.href\s*=\s*['"]([^'"]+\.html)/g)) check(f, m[1], '.');
    }
    ok(`cap enllaç local trencat (${htmlFiles.length} pàgines)`, !broken.length, broken.join('\n      → '));
}

// ─────────────────────────────────────────────────────────────────────────────
suite("3. Codis d'exercici (js/exercise-codes.js)");
{
    const w = loadModule(['js/exercise-codes.js']);
    const codes = w.EXERCISE_CODES,
        entries = Object.entries(codes);

    const badFormat = entries.filter(([, c]) => !/^[A-Z]{2}$/.test(c)).map(([n, c]) => `${n}: ${c}`);
    ok('tots els codis són 2 lletres majúscules', !badFormat.length, badFormat.join(', '));

    const seen = {},
        dups = [];
    entries.forEach(([n, c]) => {
        if (seen[c]) dups.push(`${c} (${seen[c]}, ${n})`);
        seen[c] = n;
    });
    ok('cap codi repetit', !dups.length, dups.join(', '));

    const reserved = entries.filter(([, c]) => c === 'CB' || c === 'XX').map(([n]) => n);
    ok("no es fa servir 'CB' (projecte cb) ni 'XX' (codi d'error)", !reserved.length, reserved.join(', '));

    const noPage = entries
        .map(([n]) => n)
        .filter(n => !n.startsWith('a-') && !n.startsWith('errades-') && !exists(`${n}.html`));
    ok('cada exercici de la taula té la seva pàgina HTML', !noPage.length, noPage.join(', '));

    // Pàgines amb joc: les que acaben important game-core.js
    const gamePages = htmlFiles.filter(f => !f.includes(path.sep) && graphOf(f).includes(GAME_CORE));
    const noCode = gamePages.filter(f => !codes[f.replace(/\.html$/, '')]);
    ok(
        'game-core.js importa EXERCISE_CODES de exercise-codes.js',
        /import\s*\{[^}]*\bEXERCISE_CODES\b[^}]*\}\s*from\s*'\.\/exercise-codes\.js'/.test(read(GAME_CORE))
    );
    ok(
        `cada una de les ${gamePages.length} pàgines amb game-core.js té codi d'exercici (si no, genera 'XX')`,
        gamePages.length > 20 && !noCode.length,
        noCode.join(', ')
    );
    ok(
        "l'analitzador fa servir js/exercise-codes.js",
        graphOf('analitzador-stepquiz.html').includes(path.join('js', 'exercise-codes.js'))
    );
}

// ─────────────────────────────────────────────────────────────────────────────
suite('4. Errors corregits que no han de tornar');
{
    const sources = [...htmlFiles, ...jsFiles].filter(f => !f.startsWith('tests' + path.sep));

    // Barrejar amb sort(() => Math.random() - 0.5) NO és aleatori de manera uniforme:
    // la resposta correcta queda massa sovint a la 1a posició. Cal fer servir shuffle().
    // Detecta qualsevol .sort(...) amb Math.random dins la funció de comparació.
    const biased = /\.sort\(\s*(?:\([^)]*\)\s*=>|\w+\s*=>|function\s*\([^)]*\)\s*\{)[^;]{0,80}?Math\.random/;
    const biasedHits = sources.filter(f => biased.test(read(f)));
    ok('cap barrejat esbiaixat amb sort(() => Math.random() ...)', !biasedHits.length, biasedHits.join(', '));

    // PDF.js 3.x: cal isEvalSupported:false a cada getDocument (CVE-2024-4367)
    const pdfBad = [];
    for (const f of sources) {
        for (const m of read(f).matchAll(/getDocument\(([^)]*)\)/g)) {
            if (!/isEvalSupported\s*:\s*false/.test(m[1])) pdfBad.push(f);
        }
    }
    ok('PDF.js: totes les crides a getDocument porten isEvalSupported: false', !pdfBad.length, pdfBad.join(', '));

    // No bloquejar el zoom (WCAG 1.4.4)
    const zoomBad = htmlFiles.filter(f =>
        /<meta[^>]+name=["']viewport["'][^>]*(user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b)/i.test(read(f))
    );
    ok('cap pàgina bloqueja el zoom (user-scalable=no / maximum-scale=1)', !zoomBad.length, zoomBad.join(', '));
}

// ─────────────────────────────────────────────────────────────────────────────
suite('5. Sessions fixes (?fixed=A/B/C)');
{
    // Activitats que el generador d'enllaços ofereix amb "Sessió fixa"
    const offered = [...read('index.html').matchAll(/\{\s*file:\s*'([^']+\.html)'[^}]*\bfixed:\s*true[^}]*\}/g)].map(
        m => m[1]
    );
    ok(`index.html ofereix sessió fixa en ${offered.length} activitats`, offered.length > 0);

    const notLoaded = [],
        notFirst = [],
        noHook = [];
    for (const f of offered) {
        const graph = graphOf(f);
        if (!graph.includes(FIXED)) {
            notLoaded.push(f);
            continue;
        }
        // Sense game-core.js, la pàgina ha de tornar a sembrar ella mateixa a cada exercici
        if (!graph.includes(GAME_CORE)) {
            const own = scriptsOf(f)
                .map(x => x.src)
                .join('\n');
            if (!/FixedSessions\??\.(seed|next|wrap)\(/.test(own)) noHook.push(f);
        }
    }
    // A totes les pàgines que l'importen, s'ha d'executar abans que cap altre mòdul
    // (els altres llegeixen la URL i fan servir Math.random en carregar-se)
    for (const f of htmlFiles.filter(f => !f.includes(path.sep))) {
        const order = moduleEvalOrder(f);
        if (order.includes(FIXED) && order[0] !== FIXED) notFirst.push(`${f} (primer: ${order[0]})`);
    }
    ok("totes les que l'ofereixen importen js/fixed-sessions.js", !notLoaded.length, notLoaded.join(', '));
    ok(
        "fixed-sessions.js s'executa abans que cap altre mòdul (config.js l'importa primer)",
        !notFirst.length && /^import '\.\/fixed-sessions\.js';/m.test(read(path.join('js', 'config.js'))),
        notFirst.join(', ')
    );
    ok(
        'les pàgines sense game-core.js tornen a sembrar a cada exercici (FixedSessions.seed/next)',
        !noHook.length,
        noHook.join(', ')
    );
    ok(
        'game-core.js embolcalla buildLevel en començar el joc',
        /FixedSessions\.wrap\(\s*'buildLevel'/.test(read('js/game-core.js'))
    );
}

// ─────────────────────────────────────────────────────────────────────────────
suite('6. Colors comuns (css/tokens.css)');
{
    const tokensSrc = read('css/tokens.css');
    const CANON = [...tokensSrc.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]);
    ok(`css/tokens.css defineix ${CANON.length} colors comuns`, CANON.length >= 10);

    // Cap altre fitxer de l'arrel ni de css/ els pot redefinir
    const own = [...htmlFiles.filter(f => !f.includes(path.sep)), ...listFiles('css', ['.css'])].filter(
        f => f !== path.join('css', 'tokens.css')
    );
    const redefined = [];
    for (const f of own) {
        const hit = CANON.find(t => new RegExp(`${t}\\s*:`).test(read(f)));
        if (hit) redefined.push(`${f} (${hit})`);
    }
    ok('cap altre fitxer redefineix els colors comuns', !redefined.length, redefined.join(', '));

    // Les pàgines que els fan servir han d'enllaçar tokens.css abans de cap altre CSS
    const uses = s => CANON.some(t => s.includes(`var(${t})`) || s.includes(`var(${t},`));
    const noLink = [],
        badOrder = [];
    for (const f of htmlFiles.filter(f => !f.includes(path.sep))) {
        const h = read(f);
        const linked = [...h.matchAll(/href=["'](css\/[^"'?]+)/g)].map(m => m[1]).filter(exists);
        if (!uses(h + linked.map(read).join('\n'))) continue;
        const iTok = h.search(/href=["']css\/tokens\.css["']/);
        if (iTok < 0) {
            noLink.push(f);
            continue;
        }
        const iOther = [h.search(/href=["']css\/(?!tokens\.css)/), h.search(/<style[\s>]/)].filter(i => i >= 0);
        if (iOther.some(i => i < iTok)) badOrder.push(f);
    }
    ok('les pàgines que fan servir els colors comuns enllacen css/tokens.css', !noLink.length, noLink.join(', '));
    ok('css/tokens.css es carrega abans que cap altre estil', !badOrder.length, badOrder.join(', '));

    // ── Paleta sòbria (css/temes.css): un tema per bloc de continguts i els tons d'estat només de tokens.css
    const NO_ACTIVITATS = new Set([
        'index.html',
        'analitzador-stepquiz.html',
        'arbre.html',
        's.html',
        'setup_vocabulari.html',
        'resolucio.html',
        'area-perimetre-tutorial.html',
        'recta-numerica-tutorial.html',
        'googled9af5cf2562dfba3.html',
        '404.html',
        'tour.html',
    ]);
    const activitats = htmlFiles.filter(f => !f.includes(path.sep) && !NO_ACTIVITATS.has(f));
    const TEMES = ['nombres', 'algebra', 'geometria', 'estadistica', 'funcions'];
    const senseTema = activitats.filter(f => {
        const h = read(f);
        const m = h.match(/<html[^>]*class="[^"]*\btema-([a-z]+)/);
        const iTok = h.search(/href=["']css\/tokens\.css["']/);
        const iTem = h.search(/href=["']css\/temes\.css["']/);
        const iAltre = h.search(/href=["']css\/(?!tokens\.css|temes\.css)/);
        return !m || !TEMES.includes(m[1]) || iTem < iTok || (iAltre >= 0 && iAltre < iTem);
    });
    ok(
        `les ${activitats.length} activitats tenen tema (class="tema-…" a <html>) i enllacen css/temes.css just després de tokens.css`,
        activitats.length >= 36 && !senseTema.length,
        senseTema.join(', ')
    );
    const VARS_TEMA =
        /(^|[\s;{])--(primary|primary-light|primary-dark|primary-hover|bg-color|accent|accent-light|accent-dark)\s*:/m;
    const defineixenTema = [...activitats, ...listFiles('css', ['.css'])].filter(
        f => f !== path.join('css', 'temes.css') && VARS_TEMA.test(read(f))
    );
    ok('només css/temes.css defineix les variables de tema', !defineixenTema.length, defineixenTema.join(', '));

    // Verd = encert, vermell = error, ambre = avís: cap fitxer no els escriu a mà (surten de tokens.css).
    // Fora: el dibuix (canvas, atributs SVG) i aquests fitxers, on el color va lligat a un significat propi:
    const COLORS_PROPIS = new Set([
        'grafica-funcio-i-derivada.html', // --func-red: el botó «La Gràfica Vermella» té el color de la corba
        path.join('js', 'grafica-funcio-i-derivada', 'grafica-funcio-i-derivada.js'), // colors de les corbes
        path.join('js', 'descripcio-grafica', 'svg-renderer.js'), // creixent/decreixent i signe a la gràfica
        path.join('js', 'estadistica', 'estadistica.js'), // colors de les barres de l'histograma (dades)
        path.join('js', 'vocabulari', 'vocabulari-figures.js'), // dibuix de les figures
        path.join('js', 'pissarra', 'formules.js'), // \\textcolor de KaTeX (ratllat)
        path.join('js', 'fixed-sessions.js'), // estil d'un missatge de la consola
    ]);
    const familia = (r, g, b) => {
        const mx = Math.max(r, g, b) / 255,
            mn = Math.min(r, g, b) / 255,
            l = (mx + mn) / 2,
            d = mx - mn;
        if (!d) return null;
        const sat = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
        if (sat < 0.15 || l > 0.96 || l < 0.08) return null;
        let h;
        if (mx === r / 255) h = ((g - b) / 255 / d) % 6;
        else if (mx === g / 255) h = (b - r) / 255 / d + 2;
        else h = (r - g) / 255 / d + 4;
        h = (h * 60 + 360) % 360;
        if (h >= 85 && h <= 170) return 'verd';
        if (h <= 15 || h >= 340) return 'vermell';
        if (h >= 18 && h <= 55) return 'ambre';
        return null;
    };
    const ambit = [
        ...activitats,
        ...listFiles('css', ['.css']).filter(f => f !== path.join('css', 'tokens.css')),
        ...jsFiles.filter(f => f.startsWith('js' + path.sep) && !f.includes('analitzador-stepquiz')),
    ].filter(f => !COLORS_PROPIS.has(f));
    const aMa = [];
    for (const f of ambit) {
        read(f)
            .split('\n')
            .forEach((linia, i) => {
                if (/(fillStyle|strokeStyle|shadowColor)\s*=|\b(fill|stroke|stop-color)=["']/.test(linia)) return;
                for (const m of linia.matchAll(/(?<!&)#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b(?![-_])/g)) {
                    if (/var\(--[\w-]+,\s*$/.test(linia.slice(0, m.index))) continue; // var(--x, #reserva)
                    const c = m[1].length === 3 ? [...m[1]].map(x => x + x).join('') : m[1];
                    if (familia(...[0, 2, 4].map(k => parseInt(c.slice(k, k + 2), 16))))
                        aMa.push(`${f}:${i + 1} ${m[0]}`);
                }
                for (const m of linia.matchAll(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g)) {
                    if (familia(+m[1], +m[2], +m[3])) aMa.push(`${f}:${i + 1} ${m[0]}`);
                }
            });
    }
    ok(
        "cap fitxer escriu a mà un color d'estat (verd, vermell, ambre): surten de css/tokens.css",
        !aMa.length,
        aMa.slice(0, 15).join('\n      → ')
    );

    // Fons fix: cap activitat no canvia el color de fons a cada pregunta
    const fonsCanviant = jsFiles.filter(
        f => f.startsWith('js' + path.sep) && /body\.style\.background(Color)?\s*=/.test(read(f))
    );
    ok('cap activitat canvia el color de fons a cada pregunta', !fonsCanviant.length, fonsCanviant.join(', '));
}

// ─────────────────────────────────────────────────────────────────────────────
suite('7. Mòduls ES (import/export)');
{
    // 1) Cada import apunta a un fitxer que existeix (camí relatiu amb .js) i que exporta aquells noms
    const importSources = [
        ...jsFiles
            .filter(f => f.startsWith('js' + path.sep))
            .map(f => ({ name: f, src: read(f), dir: path.dirname(f) })),
        ...htmlFiles.flatMap(f =>
            scriptsOf(f)
                .filter(s => s.name.endsWith('(inline)'))
                .map(s => ({ ...s, dir: path.dirname(f) }))
        ),
    ];
    const badImports = [];
    let nImports = 0;
    for (const { name, src, dir } of importSources) {
        for (const m of src.matchAll(IMPORT_RE)) {
            nImports++;
            const [, names, spec] = m;
            if (!/^\.\.?\//.test(spec) || !spec.endsWith('.js')) {
                badImports.push(`${name}: '${spec}' (cal un camí relatiu acabat en .js)`);
                continue;
            }
            const target = path.join(dir, spec);
            if (!exists(target)) {
                badImports.push(`${name}: '${spec}' no existeix`);
                continue;
            }
            const exported = exportsOf(read(target));
            for (const n of (names || '')
                .split(',')
                .map(s => s.trim().split(/\s+as\s+/)[0])
                .filter(Boolean)) {
                if (!exported.has(n)) badImports.push(`${name}: '${spec}' no exporta ${n}`);
            }
        }
    }
    ok(
        `${nImports} import: el fitxer existeix i exporta el que s'hi demana`,
        !badImports.length,
        badImports.join('\n      → ')
    );

    // 2) Un fitxer amb import/export s'ha de carregar amb type="module" (si no, el navegador no l'executa)
    const notModule = [];
    for (const f of htmlFiles) {
        for (const m of stripNoise(read(f)).matchAll(/<script(\s[^>]*)>/gi)) {
            const src = m[1].match(/\bsrc\s*=\s*["']([^"'?#]+)/);
            if (!src || /type\s*=\s*["']module/.test(m[1])) continue;
            const file = path.join(path.dirname(f), src[1]);
            if (exists(file) && isESM(read(file))) notModule.push(`${f} → ${src[1]}`);
        }
    }
    ok('els mòduls ES es carreguen amb <script type="module">', !notModule.length, notModule.join(', '));

    // 3) Les funcions cridades des dels atributs on…="…" (onclick, onchange, onmouseenter…)
    //    han de ser globals. Dins d'un mòdul
    //    NO ho són: cal exposar-les amb window.X = … o Object.assign(window, { … }).
    const KEYWORDS = new Set(['if', 'for', 'while', 'switch', 'return', 'function', 'typeof', 'new', 'catch', 'void']);
    const BROWSER = [
        'alert',
        'confirm',
        'prompt',
        'event',
        'window',
        'document',
        'location',
        'history',
        'navigator',
        'open',
        'close',
        'print',
        'scrollTo',
        'fetch',
        'requestAnimationFrame',
        'getComputedStyle',
    ];
    const handlerCalls = src => {
        const calls = [];
        for (const m of src.matchAll(/\bon[a-z]+\s*=\s*\\?(["'])([\s\S]*?)\\?\1/g)) {
            // Fora el contingut dels textos entre cometes ('scale(1.05)', 'var(--x)'…): no són crides
            const code = m[2].replace(/\$\{[^}]*\}/g, '0').replace(/'[^']*'|`[^`]*`/g, "''");
            for (const c of code.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)\s*\(/g)) {
                if (!KEYWORDS.has(c[1])) calls.push(c[1]);
            }
        }
        return calls;
    };
    const unexposed = [];
    let nHandlers = 0;
    for (const f of htmlFiles) {
        const scripts = scriptsOf(f);
        const globalsHere = new Set([...Object.getOwnPropertyNames(globalThis), ...BROWSER]);
        for (const { src, type } of scripts) {
            if (type === 'classic') {
                for (const m of src.matchAll(/\bfunction\s+([\w$]+)\s*\(/g)) globalsHere.add(m[1]);
                for (const m of src.matchAll(/^\s*(?:const|let|var)\s+([\w$]+)\s*=/gm)) globalsHere.add(m[1]);
            }
            for (const m of src.matchAll(/\bwindow\.([\w$]+)\s*=/g)) globalsHere.add(m[1]);
            for (const m of src.matchAll(/Object\.assign\(\s*window\s*,\s*\{([^}]*)\}/g)) {
                m[1].split(',').forEach(s => globalsHere.add(s.trim().split(/\s*:/)[0]));
            }
        }
        const texts = [{ name: f, src: stripNoise(read(f)).replace(/<script[\s\S]*?<\/script>/gi, '') }, ...scripts];
        for (const { name, src } of texts) {
            for (const fn of handlerCalls(src)) {
                nHandlers++;
                if (!globalsHere.has(fn)) unexposed.push(`${name}: ${fn}() (pàgina ${f})`);
            }
        }
    }
    ok(
        `${nHandlers} crides des d'onclick/onchange… a funcions accessibles globalment`,
        !unexposed.length,
        [...new Set(unexposed)].join('\n      → ')
    );

    // 4) Els controladors que exposen buildLevel l'han de fer servir sempre com a
    //    window.buildLevel: les sessions fixes (js/fixed-sessions.js) substitueixen
    //    window.buildLevel per una versió que sembra cada pregunta, i una referència
    //    directa (buildLevel() o setTimeout(buildLevel, …)) se la saltaria.
    const noComments = src =>
        src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
    const esmFiles = jsFiles.filter(f => f.startsWith('js' + path.sep) && isESM(read(f)));
    const bareRefs = [];
    for (const f of esmFiles) {
        const src = noComments(read(f));
        if (!/Object\.assign\(\s*window\s*,\s*\{[^}]*\bbuildLevel\b/.test(src)) continue;
        const code = src
            .replace(/\bfunction\s+buildLevel\s*\(/g, '')
            .replace(/Object\.assign\(\s*window\s*,\s*\{[^}]*\}/g, m => m.replace(/[^\n]/g, ' '));
        code.split('\n').forEach((line, i) => {
            if (/(?<![\w$.'"`])buildLevel\b(?!\s*:)/.test(line)) bareRefs.push(`${f}:${i + 1}`);
        });
    }
    ok('els mòduls fan servir window.buildLevel, mai buildLevel directament', !bareRefs.length, bareRefs.join(', '));

    // 5) Els mòduls exporten els seus espais de noms; no els tornen a posar a window
    const nsOnWindow = esmFiles.filter(f => /\bwindow\.[A-Z][\w$]*\s*=\s*\(/.test(read(f)));
    ok(
        `cap dels ${esmFiles.length} mòduls ES defineix espais de noms a window (window.X = (() => …))`,
        !nsOnWindow.length,
        nsOnWindow.join(', ')
    );

    // 6) Tot el JS del projecte (js/…) es carrega com a mòdul: un script clàssic no pot
    //    fer import ni veuria res del que exporten els altres.
    //    L'única excepció: js/arrenca-guia.js, que no importa res i ha de ser clàssic i síncron al <head> perquè
    //    s'executi abans del primer dibuix (amaga la pàgina mentre arrenca; vegeu js/arrencada.js).
    const CLASSICS_PERMESOS = ['js/arrenca-guia.js'];
    const rootPages = htmlFiles.filter(f => !f.includes(path.sep));
    const classicLocal = [];
    for (const f of rootPages) {
        for (const m of stripNoise(read(f)).matchAll(/<script(\s[^>]*)>/gi)) {
            const src = m[1].match(/\bsrc\s*=\s*["']([^"'?#]+)/);
            if (
                src &&
                /^js\//.test(src[1]) &&
                !CLASSICS_PERMESOS.includes(src[1]) &&
                !/type\s*=\s*["']module/.test(m[1])
            )
                classicLocal.push(`${f} → ${src[1]}`);
        }
    }
    ok('cap pàgina carrega js/… com a script clàssic', !classicLocal.length, classicLocal.join(', '));

    // 7) Les pàgines que fan servir la base tenen el JS a js/, no dins de l'HTML
    //    (només s'hi admet la configuració window.APP_CONFIG = {…}).
    const BASE_FILES = ['fixed-sessions', 'utils', 'config', 'exercise-codes', 'game-core'].map(b =>
        path.join('js', `${b}.js`)
    );
    const inlineJs = rootPages.filter(f => {
        const sc = scriptsOf(f);
        return (
            sc.some(x => BASE_FILES.includes(x.name)) &&
            sc.some(x => x.name.endsWith('(inline)') && !/^\s*window\.APP_CONFIG\s*=/.test(x.src))
        );
    });
    ok(
        "les pàgines que fan servir la base no tenen JS dins de l'HTML (només window.APP_CONFIG)",
        !inlineJs.length,
        inlineJs.join(', ')
    );
}

// ─────────────────────────────────────────────────────────────────────────────
suite('8. Mode «Esvaïment» (?esvaiment=1)');
{
    const src = read('js/esvaiment.js');
    const llista = src.match(/export const SUPORTA_ESVAIMENT\s*=\s*\[([^\]]*)\]/);
    const suporta = llista ? [...llista[1].matchAll(/'([^']+)'/g)].map(m => m[1]).sort() : [];
    ok(`js/esvaiment.js declara les pàgines que l'admeten (${suporta.join(', ')})`, suporta.length > 0);
    const codi = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''); // sense comentaris
    ok('js/esvaiment.js no fa servir Math.random (no canvia les sessions fixes)', !/Math\.random/.test(codi));

    // El generador d'enllaços ofereix la casella exactament a les mateixes activitats
    const idx = read('index.html');
    const ambCasella = [...idx.matchAll(/\{\s*file:\s*'([^']+)\.html'[^}]*\besvaiment:\s*true[^}]*\}/g)]
        .map(m => m[1])
        .sort();
    ok(
        "index.html ofereix l'esvaïment a les mateixes activitats que SUPORTA_ESVAIMENT",
        JSON.stringify(ambCasella) === JSON.stringify(suporta),
        `index.html: ${ambCasella.join(', ') || '—'} · SUPORTA_ESVAIMENT: ${suporta.join(', ')}`
    );

    // Cada pàgina que l'admet existeix i el seu controlador importa ESVAIMENT
    const senseImport = suporta.filter(p => {
        const ctrl = path.join('js', p, `${p}.js`);
        return (
            !exists(`${p}.html`) ||
            !exists(ctrl) ||
            !/import\s*\{[^}]*\bESVAIMENT\b[^}]*\}\s*from\s*'\.\.\/esvaiment\.js'/.test(read(ctrl))
        );
    });
    ok(
        "cada pàgina que l'admet existeix i el controlador importa ESVAIMENT",
        !senseImport.length,
        senseImport.join(', ')
    );

    // Cap codi de verificació en aquest mode: copiarResultats() surt de seguida,
    // i el botó «Copiar codi» s'amaga (com a les sessions fixes)
    const core = read('js/game-core.js');
    const cos = core.match(/export async function copiarResultats\(\)\s*\{([\s\S]*?)\n\}/);
    const primera = cos
        ? cos[1]
              .replace(/\/\/[^\n]*/g, '')
              .trim()
              .split('\n')[0]
              .trim()
        : '';
    eq('copiarResultats() comença amb «if (ESVAIMENT) return;»', primera, 'if (ESVAIMENT) return;');
    ok(
        'el botó «Copiar codi» s’amaga en mode esvaïment',
        /if \(SESSIO_FIXA \|\| ESVAIMENT( \|\| SENSE_CODI)?\) finalScreen\.querySelector\('#btn-copiar'\)/.test(core)
    );

    // L'analitzador i la lletra de control no en saben res (no hi ha codis «d'esvaïment»)
    const analitzador = [
        'analitzador-stepquiz.html',
        'js/codi-verificacio.js',
        ...listFiles('js/analitzador-stepquiz', ['.js']),
    ];
    const toquen = analitzador.filter(f => exists(f) && /esvaiment/i.test(read(f)));
    ok("l'analitzador i js/codi-verificacio.js no tenen res de l'esvaïment", !toquen.length, toquen.join(', '));
}

// ─────────────────────────────────────────────────────────────────────────────
suite('9. «Resolució pas a pas» (resolucio.html, l’escenari B)');
{
    // La llista única: les claus de js/resolucio/activitats.js
    const reg = exists('js/resolucio/activitats.js') ? read('js/resolucio/activitats.js') : '';
    const registrades = [...reg.matchAll(/^ {4}'?([\w-]+)'?: Object\.freeze\(\{/gm)].map(m => m[1]).sort();
    ok('js/resolucio/activitats.js registra alguna activitat', registrades.length > 0, registrades.join(', '));
    ok(
        'no hi ha cap altra llista de les activitats amb resolució (js/pissarra/mode.js ja no hi és)',
        !exists('js/pissarra/mode.js')
    );
    // Una clau repetida en un objecte de JS no dona cap error: la segona tapa la primera sense avisar
    const repetides = llista => llista.filter((k, i) => llista.indexOf(k) !== i);
    ok(
        'cap activitat no és dues vegades a js/resolucio/activitats.js',
        !repetides(registrades).length,
        repetides(registrades).join(', ')
    );
    const pau = exists('js/resolucio/pau.js') ? read('js/resolucio/pau.js') : '';
    const clausPau = [...pau.matchAll(/^ {4}'([\w-]+)': p\(/gm)].map(m => m[1]);
    ok(
        'cap procediment no és dues vegades a js/resolucio/pau.js',
        !repetides(clausPau).length,
        repetides(clausPau).join(', ')
    );
    const pauMalFets = [...pau.matchAll(/^ {4}'([\w-]+)': p\((?!'[a-z]+', '[^'\n]+'\),$)/gm)].map(m => m[1]);
    ok(
        "cada procediment de js/resolucio/pau.js és p('bloc', 'nom'), en una línia i sense res més (decisió 44: sense paraules de cerca)",
        !pauMalFets.length,
        pauMalFets.join(', ')
    );
    // La demo del motor és un banc de proves, no una pàgina del web (decisió 54, O1)
    ok(
        'pissarra-demo.html no és a l’arrel del web (és tests/navegador/pissarra-demo.html)',
        !exists('pissarra-demo.html') && exists('tests/navegador/pissarra-demo.html')
    );

    // Cap fitxer de la pissarra fa servir Math.random (les sessions fixes no canvien)
    const senseComentaris = f =>
        read(f)
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/\/\/[^\n]*/g, '');
    const random = listFiles('js/pissarra', ['.js']).filter(f => /Math\.random/.test(senseComentaris(f)));
    ok('cap fitxer de js/pissarra/ fa servir Math.random', !random.length, random.join(', '));

    // index.html: un botó que obre el portal (resolucio.html) en una pestanya nova, i res més
    const idx = read('index.html');
    ok(
        'index.html té el botó «Resolució pas a pas», que obre resolucio.html en una pestanya nova',
        /<a id="btn-resolucio"[^>]*href="resolucio\.html"[^>]*target="_blank"/.test(idx)
    );
    ok(
        'index.html ja no té l’interruptor «Activar la resolució pas a pas» ni les marques «pissarra: true»',
        !/btn-pissarra|resolucioPasAPas|resolucio-pas-a-pas|\bpissarra:\s*true/.test(idx)
    );

    // L'escenari B: resolucio.html i el procediment de cada activitat (js/<activitat>/resolucio.js)
    const pagina = exists('resolucio.html') ? read('resolucio.html') : '';
    ok(
        'resolucio.html carrega js/resolucio/resolucio.js, css/pissarra.css, css/resolucio.css i el peu (css/peu.css)',
        /src="js\/resolucio\/resolucio\.js"/.test(pagina) &&
            ['pissarra', 'pissarra-figures', 'resolucio', 'peu'].every(c =>
                new RegExp(`href=["']css/${c}\\.css["']`).test(pagina)
            )
    );
    ok('resolucio.html no porta estils a dins (són a css/resolucio.css)', !/<style[\s>]/.test(pagina));
    const senseProcediment = registrades.filter(
        p => !exists(`${p}.html`) || !exists(path.join('js', p, 'resolucio.js'))
    );
    ok(
        'cada activitat amb resolució té la seva pàgina i el seu procediment (js/<activitat>/resolucio.js)',
        !senseProcediment.length,
        senseProcediment.join(', ')
    );

    // L'escenari A és independent: cap controlador d'activitat no fa servir la pissarra
    const activitats = [...idx.matchAll(/\{\s*file:\s*'([^']+)\.html'/g)].map(m => m[1]);
    const ambPissarraA = activitats.filter(p => {
        const ctrl = path.join('js', p, `${p}.js`);
        return exists(ctrl) && /from\s*'\.\.\/pissarra\//.test(read(ctrl));
    });
    ok(
        'cap activitat (escenari A) no importa js/pissarra/: la resolució pas a pas és a resolucio.html',
        !ambPissarraA.length,
        ambPissarraA.join(', ')
    );

    // És només visual: l'analitzador i la lletra de control no en saben res
    const analitzador = [
        'analitzador-stepquiz.html',
        'js/codi-verificacio.js',
        ...listFiles('js/analitzador-stepquiz', ['.js']),
    ];
    const toquen = analitzador.filter(f => exists(f) && /pissarra/i.test(read(f)));
    ok("l'analitzador i js/codi-verificacio.js no tenen res de la pissarra", !toquen.length, toquen.join(', '));
}

// ─────────────────────────────────────────────────────────────────────────────
suite('10. Final de pregunta i punts (botó «Següent», js/punts.js)');
{
    const codiJs = jsFiles.filter(f => f.startsWith('js' + path.sep) && !f.includes('analitzador-stepquiz'));
    const sensComentaris = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');

    // Els punts només entren a la sessió per sumaPunts() (valida que siguin un enter de 0 a 10)
    const sumenPelSeuCompte = codiJs.filter(
        f => f !== path.join('js', 'game-core.js') && /sessionScore\s*(\+=|-=|\+\+|--)/.test(sensComentaris(read(f)))
    );
    ok(
        'cap activitat suma punts pel seu compte a state.sessionScore (tot passa per sumaPunts)',
        !sumenPelSeuCompte.length,
        sumenPelSeuCompte.join(', ')
    );
    ok(
        'game-core.js: sumaPunts() valida els punts amb validaPunts() de js/punts.js',
        /export function sumaPunts\([^)]*\)\s*\{[^}]*validaPunts\(/.test(read('js/game-core.js'))
    );

    // La finestra antiga «Molt bé!» (que tapava l'exercici i avançava sola) no torna
    const finestraAntiga = [...codiJs, ...htmlFiles, ...listFiles('css', ['.css'])].filter(f =>
        /showMiniOverlay|hideMiniOverlay|mini-victory-overlay/.test(sensComentaris(read(f)))
    );
    ok(
        'ningú no fa servir la finestra antiga (showMiniOverlay, #mini-victory-overlay)',
        !finestraAntiga.length,
        finestraAntiga.join(', ')
    );

    // Les pàgines que mostren la franja enllacen el seu estil
    const ambFranja = htmlFiles.filter(h =>
        graphOf(h)
            .filter(exists)
            .some(f => /acabaPregunta\(|mostraSeguent\(/.test(sensComentaris(read(f))))
    );
    const senseEstil = ambFranja.filter(h => !/href=["']css\/seguent\.css["']/.test(read(h)));
    ok(
        `les ${ambFranja.length} pàgines amb la franja «Següent» enllacen css/seguent.css`,
        ambFranja.length >= 30 && !senseEstil.length,
        senseEstil.join(', ')
    );
}

// ─────────────────────────────────────────────────────────────────────────────
suite('11. Icona «Codi» (js/codi-finestra.js)');
{
    const sensComentaris = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
    const codiDe = h =>
        graphOf(h)
            .filter(exists)
            .map(f => sensComentaris(read(f)))
            .join('\n');
    // Pàgines que donen codi: les que munten les pantalles comunes (injectSharedHTML) i les que el generen pel seu compte
    const ambCodi = htmlFiles.filter(h =>
        /injectSharedHTML\(\)|generaCodi\(/.test(codiDe(h).replace(/function generaCodi[\s\S]*?\n\}/, ''))
    );
    const sensIcona = ambCodi.filter(
        h => !/posaIconaCodi\(/.test(codiDe(h)) || !/href=["']css\/codi\.css["']/.test(read(h))
    );
    ok(
        `les ${ambCodi.length} pàgines que donen codi tenen la icona «Codi» i enllacen css/codi.css`,
        ambCodi.length >= 28 && !sensIcona.length,
        sensIcona.join(', ')
    );
    for (const p of ['pla-cartesia.html', 'asimptotes.html', 'vocabulari.html']) {
        ok(`${p} dona codi`, ambCodi.includes(p));
    }

    // Només js/codi-finestra.js munta codis v2 (l'analitzador i les proves a part)
    const munten = jsFiles.filter(
        f =>
            f.startsWith('js' + path.sep) &&
            !f.includes('analitzador-stepquiz') &&
            f !== path.join('js', 'codi-verificacio.js') &&
            f !== path.join('js', 'codi-finestra.js') &&
            /construeixCodiV2\(/.test(sensComentaris(read(f)))
    );
    ok('només js/codi-finestra.js (generaCodi) munta codis v2', !munten.length, munten.join(', '));

    // Un sol codi per partida: game-core.js el desa i no en torna a fer cap
    const core = sensComentaris(read('js/game-core.js'));
    ok(
        'game-core.js genera el codi un sol cop (codiFinal el desa a _codiFinal)',
        /export function codiFinal\(\)\s*\{[\s\S]*?if \(!_codiFinal\)\s*\{\s*const nomFitxer[\s\S]*?_codiFinal = generaCodi\(/.test(
            core
        )
    );
    ok(
        'game-core.js no posa la icona en sessions fixes, en esvaïment ni a les activitats sense codi',
        /if \(!SESSIO_FIXA && !ESVAIMENT && !SENSE_CODI\) \{\s*posaIconaCodi\(/.test(core)
    );
}

// ─────────────────────────────────────────────────────────────────────────────
suite('12. Teclat numèric (js/teclat.js), caseta i css/chromebook.css');
{
    const sensComentaris = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
    // Un sol teclat: cap altre fitxer en defineix les funcions ni el posa a l'HTML
    const copies = jsFiles.filter(
        f =>
            f.startsWith('js' + path.sep) &&
            f !== path.join('js', 'teclat.js') &&
            /function (showCustomKeyboard|hideCustomKeyboard|initCustomKeyboard)\b/.test(sensComentaris(read(f)))
    );
    ok('només js/teclat.js defineix les funcions del teclat numèric', !copies.length, copies.join(', '));
    const ambMarcatge = htmlFiles.filter(f => /id=["']customKeyboard["']/.test(read(f)));
    ok(
        "cap pàgina no porta el teclat escrit a l'HTML (el posa injectaTeclat)",
        !ambMarcatge.length,
        ambMarcatge.join(', ')
    );

    // Les pàgines que fan servir el teclat enllacen css/teclat.css
    const ambTeclat = htmlFiles.filter(h =>
        graphOf(h)
            .filter(exists)
            .some(f => /\binitCustomKeyboard\(/.test(sensComentaris(read(f))) && f !== path.join('js', 'teclat.js'))
    );
    const senseCss = ambTeclat.filter(h => !/href=["']css\/teclat\.css["']/.test(read(h)));
    ok(
        `les ${ambTeclat.length} pàgines amb teclat numèric enllacen css/teclat.css`,
        ambTeclat.length >= 22 && !senseCss.length,
        senseCss.join(', ')
    );
    for (const p of [
        'complexos.html',
        'ruffini.html',
        'esglaonar-matriu.html',
        'inversa-matriu.html',
        'rectes-plans.html',
        'estadistica.html',
    ]) {
        ok(`${p} té el teclat numèric propi`, ambTeclat.includes(p));
    }

    // La caseta porta a l'índex del mateix lloc (també al Codespace i a les previsualitzacions)
    const casetaFora = htmlFiles.filter(h => {
        const m = read(h).match(/<a[^>]*href=["']([^"']+)["'][^>]*class=["']home-icon-link/);
        return m && m[1] !== 'index.html';
    });
    ok('la caseta de totes les pàgines porta a index.html', !casetaFora.length, casetaFora.join(', '));

    // Ajustos per a Chromebook i tàctils grans a totes les activitats
    const NO_ACT = new Set([
        'index.html',
        'analitzador-stepquiz.html',
        'arbre.html',
        's.html',
        'googled9af5cf2562dfba3.html',
    ]);
    const senseChromebook = htmlFiles.filter(
        f =>
            !f.includes(path.sep) &&
            !NO_ACT.has(f) &&
            /class=["']tema-/.test(read(f)) &&
            !/href=["']css\/chromebook\.css["']/.test(read(f))
    );
    ok('totes les activitats carreguen css/chromebook.css', !senseChromebook.length, senseChromebook.join(', '));
}

// ─────────────────────────────────────────────────────────────────────────────
suite("13. Generador d'enllaços: opcions pròpies, pàgines autònomes i Batxillerat sense codi");
{
    // El primer <script> d'index.html només té dades (les llistes d'activitats i la taula
    // d'opcions): s'executa en un context aïllat per llegir-les tal com les veu el navegador.
    const idx = stripNoise(read('index.html'));
    const dades = idx.match(/<script>([\s\S]*?)<\/script>/)[1];
    let llistes = null;
    try {
        llistes = vm.runInNewContext(`${dades}\n({ ACTIVITIES_ESO, ACTIVITIES_BATX, OPCIONS_ACTIVITAT });`);
    } catch (e) {
        ok(
            "el primer <script> d'index.html defineix ACTIVITIES_ESO, ACTIVITIES_BATX i OPCIONS_ACTIVITAT",
            false,
            e.message
        );
    }
    if (llistes) {
        const { ACTIVITIES_ESO, ACTIVITIES_BATX, OPCIONS_ACTIVITAT } = llistes;
        const eso = ACTIVITIES_ESO.filter(a => !a.separator);
        const batx = ACTIVITIES_BATX.filter(a => !a.separator);
        const totes = [...eso, ...batx];

        // DRY: cada activitat es declara un sol cop (mai repetida, tampoc entre els dos menús)
        const vistes = new Set(),
            repetides = [];
        for (const a of totes) {
            if (vistes.has(a.file)) repetides.push(a.file);
            vistes.add(a.file);
        }
        ok(
            `cap de les ${totes.length} activitats surt repetida a les llistes`,
            !repetides.length,
            repetides.join(', ')
        );

        // Opcions pròpies: d'una activitat de la llista, ben formades, i llegides per la pàgina
        const GENERICS = [
            'totalsessions',
            'totaloperations',
            'maxintents',
            'maxenllocmitjana',
            'nivell',
            'fixed',
            'esvaiment',
            'inici',
            'pissarra',
        ];
        const malament = [];
        let nOpcions = 0;
        for (const [file, opcions] of Object.entries(OPCIONS_ACTIVITAT)) {
            if (!vistes.has(file)) {
                malament.push(`${file}: no és a cap llista d'activitats`);
                continue;
            }
            if (!Array.isArray(opcions) || !opcions.length) {
                malament.push(`${file}: la llista d'opcions és buida`);
                continue;
            }
            const codi = scriptsOf(file)
                .map(x => x.src)
                .join('\n');
            const params = new Set();
            for (const o of opcions) {
                nOpcions++;
                const on = `${file} · ${o.param}`;
                if (!/^[a-z]+$/.test(o.param || ''))
                    malament.push(`${on}: el paràmetre ha de ser en minúscules, sense espais`);
                if (GENERICS.includes(o.param)) malament.push(`${on}: és un paràmetre comú del generador d'enllaços`);
                if (params.has(o.param)) malament.push(`${on}: paràmetre repetit`);
                params.add(o.param);
                if (!o.label) malament.push(`${on}: falta el text de la fila (label)`);
                const valors = Array.isArray(o.valors) ? o.valors : [];
                const benFets = valors.every(
                    v =>
                        Array.isArray(v) &&
                        v.length === 2 &&
                        typeof v[0] === 'string' &&
                        typeof v[1] === 'string' &&
                        v[1]
                );
                if (valors.length < 2 || !benFets)
                    malament.push(`${on}: calen dos valors o més, cadascun [valor, text]`);
                if (new Set(valors.map(v => v[0])).size !== valors.length)
                    malament.push(`${on}: hi ha valors repetits`);
                if (!new RegExp(`['"\`]${o.param}['"\`]`).test(codi))
                    malament.push(`${on}: la pàgina no llegeix aquest paràmetre`);
            }
        }
        ok(
            `${nOpcions} opcions pròpies (OPCIONS_ACTIVITAT): ben formades i llegides per la seva pàgina`,
            nOpcions > 0 && !malament.length,
            malament.join('\n      → ')
        );
        ok(
            'index.html crea les files a partir de la taula i afegeix «param=valor» a l’enllaç',
            /for \(const o of OPCIONS_ACTIVITAT\[dropdown\.getValue\(\)\] \|\| \[\]\)/.test(idx) &&
                /opcSel\.forEach\(\(sel, param\) => \{ if \(sel\.value\) qs\.append\(param, sel\.value\); \}\);/.test(
                    idx
                )
        );

        // Pàgines autònomes: l'enllaç no porta sessions ni intents, o sigui que no poden dependre del motor comú
        const autonomes = totes.filter(a => a.autonoma).map(a => a.file);
        const ambMotor = autonomes.filter(f => graphOf(f).includes(GAME_CORE) || totes.find(a => a.file === f).fixed);
        ok(
            `les pàgines autònomes (${autonomes.join(', ') || '—'}) no fan servir game-core.js ni ofereixen sessió fixa`,
            !ambMotor.length,
            ambMotor.join(', ')
        );

        // Batxillerat sense codi: les pàgines que mostren la pantalla final comuna porten senseCodi: true
        // (asimptotes, que no fa servir el motor comú, genera el seu codi AS pel seu compte: suite 11)
        const ambPantallaFinal = f =>
            scriptsOf(f).some(x => x.name !== GAME_CORE && /\binjectSharedHTML\(\)/.test(x.src));
        const senseCodi = f => /window\.APP_CONFIG\s*=\s*\{[^}]*\bsenseCodi:\s*true\b[^}]*\}/.test(stripNoise(read(f)));
        const batxAmbCodi = batx.map(a => a.file).filter(f => ambPantallaFinal(f) && !senseCodi(f));
        ok(
            'les activitats de Batxillerat del motor comú no donen codi (porten senseCodi: true)',
            !batxAmbCodi.length,
            batxAmbCodi.join(', ')
        );
        // Excepció decidida pel David (17/11/2026): Fórmules STEAM no dona codi
        const ESO_SENSE_CODI = ['formules-steam.html'];
        const esoSenseCodi = eso.map(a => a.file).filter(f => senseCodi(f) && !ESO_SENSE_CODI.includes(f));
        ok(
            "cap activitat d'ESO porta senseCodi: true (llevat de Fórmules STEAM)",
            !esoSenseCodi.length,
            esoSenseCodi.join(', ')
        );
        const core = read('js/game-core.js');
        ok(
            'game-core.js: amb senseCodi no hi ha icona «Codi» ni botó «Copiar codi» i no es genera cap codi',
            /if \(SESSIO_FIXA \|\| ESVAIMENT \|\| SENSE_CODI\) finalScreen\.querySelector\('#btn-copiar'\)\.style\.display = 'none';/.test(
                core
            ) &&
                /if \(!SESSIO_FIXA && !ESVAIMENT && !SENSE_CODI\) \{\s*posaIconaCodi\(/.test(core) &&
                /export function codiFinal\(\)\s*\{\s*if \(SESSIO_FIXA \|\| ESVAIMENT \|\| SENSE_CODI\) return null;/.test(
                    core
                ) &&
                /if \(SENSE_CODI\) return;/.test(core) &&
                /if \(SESSIO_FIXA \|\| ESVAIMENT \|\| SENSE_CODI\) \{\s*const b = document\.getElementById\('btn-copiar-hist'\);/.test(
                    core
                )
        );
    }
}

/** « — 3: a, b, c» per a una llista de fitxers amb problemes, o res. */
const mostra = llista => (llista.length ? ` — ${llista.length}: ${llista.slice(0, 4).join(', ')}` : '');

suite('14. El web publicat: adreces, cercadors i cap petició a tercers');
{
    const WEB = 'https://step-quiz.net/';
    const pagines = htmlFiles.filter(f => !f.includes(path.sep) && f !== '404.html' && !f.startsWith('google'));
    const canonica = f => WEB + (f === 'index.html' ? '' : f.replace(/\.html$/, ''));
    const mal = pagines.filter(f => !read(f).includes(`<link rel="canonical" href="${canonica(f)}">`));
    ok(`cada pàgina diu quina és la seva adreça (rel="canonical")${mostra(mal)}`, !mal.length);
    const senseDesc = pagines.filter(f => !/<meta name="description" content="[^"]{20,}/.test(read(f)));
    ok(`cada pàgina té descripció${mostra(senseDesc)}`, !senseDesc.length);
    ok(
        'sitemap.xml surt de les llistes de l’índex (si no: node tools/fes-sitemap.js)',
        read('sitemap.xml') === require('../tools/fes-sitemap').sitemap()
    );
    ok('hi ha 404.html: una adreça que no existeix no ensenya la portada', fs.existsSync(path.join(ROOT, '404.html')));

    // vendor/README.md: el navegador de l'alumne no demana res a servidors de tercers (lletres, icones…)
    const recurs = /(?:src=|@import (?:url\()?|<link[^>]+href=)["']?https?:\/\/(?!step-quiz\.net)[^"')\s]+/g;
    const tercers = [...htmlFiles, ...listFiles('css', ['.css'])]
        .filter(f => !f.startsWith(`tests${path.sep}`) && !f.startsWith('vendor'))
        .flatMap(f =>
            (
                read(f)
                    .replace(/<!--[\s\S]*?-->/g, '')
                    .match(recurs) || []
            ).map(u => `${f}: ${u}`)
        );
    ok(`cap pàgina ni cap CSS carrega res d’un altre servidor${mostra(tercers)}`, !tercers.length);
    ok(
        'l’índex fa els enllaços amb l’adreça des d’on s’ha obert (també a la còpia de GitHub)',
        /const BASE_URL = new URL\('\.', window\.location\.href\)\.href;/.test(read('index.html'))
    );
}

// ─────────────────────────────────────────────────────────────────────────────
suite('15. El tour pels webs i les activitats (tour.html)');
{
    // El primer <script> només té les dades: els blocs, cadascun amb les seves parades
    const dades = stripNoise(read('tour.html')).match(/<script>([\s\S]*?)<\/script>/)[1];
    const blocs = vm.runInNewContext(`${dades}\nBLOCS;`);
    const parades = blocs.flatMap(b => b.parades);
    ok(
        `els ${blocs.length} blocs tenen nom i alguna parada`,
        blocs.every(b => b.bloc && b.parades.length)
    );
    // Una parada és un altre web (repo) o una activitat d'aquest (pagina), mai totes dues coses
    const clau = p => p.repo || p.pagina;
    const mal = parades.filter(
        p => !p.repo === !p.pagina || !/^[a-z0-9-]+$/.test(clau(p)) || !p.nom || typeof p.text !== 'string'
    );
    ok(
        `les ${parades.length} parades tenen repo o pagina, nom i text`,
        parades.length > 0 && !mal.length,
        mal.map(p => clau(p) || p.nom).join(', ')
    );
    const falten = parades.filter(p => p.pagina && !exists(`${p.pagina}.html`)).map(p => p.pagina);
    ok('la pàgina de cada activitat del tour existeix', !falten.length, falten.join(', '));
    const repetides = parades.map(clau).filter((r, i, tots) => tots.indexOf(r) !== i);
    ok('cap web ni cap activitat no hi surt dues vegades', !repetides.length, repetides.join(', '));
}

finish('COMPROVACIONS DEL REPOSITORI');
