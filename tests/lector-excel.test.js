/**
 * El lector d'Excel de l'analitzador (vendor/xlsx-…, SheetJS): les dates del full de respostes s'han de llegir
 * a l'hora exacta, amb les mateixes opcions que js/analitzador-stepquiz/analitzador-stepquiz.js.
 * La versió 0.18.5 hi afegia 44 segons amb l'hora de Madrid, i passada la mitjanit canviava el dia.
 *
 *     node tests/lector-excel.test.js
 */
process.env.TZ = 'Europe/Madrid';
const fs = require('fs');
const path = require('path');
const ARREL = path.join(__dirname, '..');

const html = fs.readFileSync(path.join(ARREL, 'analitzador-stepquiz.html'), 'utf8');
const ruta = (html.match(/src="(vendor\/xlsx-[^"]+)"/) || [])[1];
const codi = fs.readFileSync(path.join(ARREL, 'js/analitzador-stepquiz/analitzador-stepquiz.js'), 'utf8');
let errors = 0;
const ok = (nom, be, detall = '') => {
    console.log(`  ${be ? '✓' : '✗'} ${nom}${be ? '' : ` ${detall}`}`);
    if (!be) errors++;
};

ok('la pàgina carrega el lector de vendor/', !!ruta && fs.existsSync(path.join(ARREL, ruta)), String(ruta));
ok(
    "l'analitzador llegeix amb cellDates i raw, com aquesta prova",
    codi.includes("{ type: 'array', cellDates: true }") && codi.includes('raw: true')
);

const XLSX = require(path.join(ARREL, ruta));
// Número de sèrie d'Excel (dies des del 30/12/1899) d'una hora de rellotge
const serie = (a, m, d, h, mi, s) => (Date.UTC(a, m - 1, d, h, mi, s) - Date.UTC(1899, 11, 30)) / 86400000;
const CASOS = [
    [2026, 11, 10, 10, 8, 33],
    [2026, 7, 1, 23, 59, 30],
    [2026, 11, 5, 0, 0, 1],
    [2027, 1, 31, 12, 0, 20],
];
const full = XLSX.utils.aoa_to_sheet([['Marca de temps', 'Codi'], ...CASOS.map(c => [serie(...c), 'x'])]);
CASOS.forEach((c, i) => (full[`A${i + 2}`].z = 'dd/mm/yyyy hh:mm:ss'));
const llibre = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(llibre, full, 'Respostes');
const dades = XLSX.write(llibre, { type: 'array', bookType: 'xlsx' });
const wb = XLSX.read(dades, { type: 'array', cellDates: true });
const files = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {
    header: 1,
    raw: true,
    blankrows: false,
    defval: '',
});
CASOS.forEach((c, i) => {
    const d = files[i + 1][0];
    // L'arrodoniment del número de sèrie pot fer perdre un segon
    const dif = d instanceof Date ? Math.abs(d - new Date(c[0], c[1] - 1, ...c.slice(2))) : Infinity;
    ok(`${c[2]}/${c[1]}/${c[0]} ${c.slice(3).join(':')} es llegeix a la mateixa hora`, dif <= 1000, `→ ${d}`);
});

console.log(errors ? `✗ LECTOR D'EXCEL: ${errors} errors` : "LECTOR D'EXCEL: tot correcte");
process.exit(errors ? 1 : 0);
