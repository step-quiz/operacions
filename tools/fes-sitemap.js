/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tools/fes-sitemap.js
 * ROL: Escriu sitemap.xml a partir de les llistes d'activitats de l'índex (index.html), perquè una activitat
 *      nova hi surti sempre. Les adreces van sense .html: és com les serveix Cloudflare Pages (i la que diu el
 *      rel="canonical" de cada pàgina).
 * ÚS: node tools/fes-sitemap.js      (després d'afegir una activitat a l'índex)
 *      tests/check-repo.js comprova que el fitxer del repositori és el que surt d'aquí.
 * DEPENDÈNCIES: Cap (Node).
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ARREL = path.join(__dirname, '..');
const WEB = 'https://step-quiz.net/';
// Pàgines que no són a les llistes de l'índex i que també han de sortir
const ALTRES = ['resolucio.html'];

/** El text de sitemap.xml, amb la portada, les activitats en l'ordre de l'índex i les altres pàgines. */
function sitemap() {
    const index = fs.readFileSync(path.join(ARREL, 'index.html'), 'utf8');
    const activitats = [...index.matchAll(/\bfile: '([^']+\.html)'/g)].map(m => m[1]);
    const adreces = ['', ...new Set([...activitats, ...ALTRES])].map(f => WEB + f.replace(/\.html$/, ''));
    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...adreces.map(a => `  <url><loc>${a}</loc></url>`),
        '</urlset>',
        '',
    ].join('\n');
}

module.exports = { sitemap };

if (require.main === module) {
    fs.writeFileSync(path.join(ARREL, 'sitemap.xml'), sitemap());
    console.log(`sitemap.xml: ${sitemap().match(/<loc>/g).length} adreces`);
}
