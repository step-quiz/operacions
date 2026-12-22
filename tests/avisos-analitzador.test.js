/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/avisos-analitzador.test.js
 * ROL: Els avisos de l'analitzador (js/analitzador-stepquiz/avisos.js): el mateix codi enviat per dos
 *      alumnes, un codi d'un altre dia i un d'enviat abans de fer-lo.
 * ÚS: node tests/avisos-analitzador.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, finish } = require('./harness');

const importa = f => import(pathToFileURL(path.join(ROOT, f)).href);

(async () => {
    const { construeixCodiV2 } = await importa('js/codi-verificacio.js');
    const { parseCode } = await importa('js/analitzador-stepquiz/llegeix-codi.js');
    const { posaAvisos, minutsFinsEnviar } = await importa('js/analitzador-stepquiz/avisos.js');

    const codi = (ara, salt = 'abc') =>
        construeixCodiV2({
            salt,
            ara,
            exCode: 'EQ',
            dif: '2',
            sessions: '1',
            questions: '06',
            notaInt: 50,
            results: '444111'.padEnd(30, '0'),
        });
    let idx = 0;
    const fila = (student, rawCode, dateStr, sendTime) => ({
        idx: idx++,
        raw: { rawCode },
        parsed: parseCode(rawCode),
        student,
        dateStr,
        sendTime,
    });
    const C = codi(new Date(2026, 10, 10, 10, 5)); // 10/11/2026 10:05
    const avisos = (...files) => posaAvisos(files, 15).map(r => `${r.status}: ${r.avisos.join(' · ')}`);
    const igual = (nom, rebut, esperat) =>
        ok(nom, JSON.stringify(rebut) === JSON.stringify(esperat), JSON.stringify(rebut));

    suite('El mateix codi');
    igual('un sol alumne, enviat 3 minuts després: cap avís', avisos(fila('anna', C, '2026-11-10', '10:08')), ['ok: ']);
    igual(
        'dos alumnes amb el mateix codi: avís a tots dos',
        avisos(fila('anna', C, '2026-11-10', '10:08'), fila('biel', ` ${C} `, '2026-11-10', '10:09')),
        ['warn: Mateix codi que biel', 'warn: Mateix codi que anna']
    );
    igual(
        'el mateix alumne dues vegades: cap avís',
        avisos(fila('anna', C, '2026-11-10', '10:08'), fila('anna', C, '2026-11-10', '10:09')),
        ['ok: ', 'ok: ']
    );
    ok(
        "cinc alumnes: se'n diuen tres i quants més",
        avisos(...'abcde'.split('').map(a => fila(a, C, '2026-11-10', '10:08')))[0] ===
            'warn: Mateix codi que b, c, d i 1 més'
    );
    igual(
        'dos codis diferents: cap avís',
        avisos(
            fila('anna', C, '2026-11-10', '10:08'),
            fila('biel', codi(new Date(2026, 10, 10, 10, 5), 'xyz'), '2026-11-10', '10:09')
        ),
        ['ok: ', 'ok: ']
    );

    suite("El dia i l'hora");
    igual('enviat 35 dies després, a la mateixa hora', avisos(fila('anna', C, '2026-12-15', '10:09')), [
        "warn: Codi d'un altre dia (10/11)",
    ]);
    igual('enviat 35 minuts abans', avisos(fila('anna', C, '2026-11-10', '09:30')), ['warn: Enviat abans de fer-lo']);
    igual('enviat el dia abans', avisos(fila('anna', C, '2026-11-09', '10:08')), ['warn: Enviat abans de fer-lo']);
    igual("el rellotge de l'alumne va 4 minuts avançat: cap avís", avisos(fila('anna', C, '2026-11-10', '10:01')), [
        'ok: ',
    ]);
    const nit = codi(new Date(2026, 10, 10, 23, 58));
    igual('fet a les 23:58 i enviat a les 00:03: cap avís', avisos(fila('anna', nit, '2026-11-11', '00:03')), ['ok: ']);
    const capDany = codi(new Date(2026, 11, 31, 23, 50));
    igual("de cap d'any: 31/12 a les 23:50 i 1/1 a les 00:01", avisos(fila('anna', capDany, '2027-01-01', '00:01')), [
        'ok: ',
    ]);
    igual(
        '20 minuts després, el mateix dia: sospitós, sense cap altre avís',
        avisos(fila('anna', C, '2026-11-10', '10:25')),
        ['warn: ']
    );
    igual("sense data d'enviament, només compta l'hora", minutsFinsEnviar(fila('anna', C, '', '10:09')), 4);
    igual(
        'una data impossible (format dels EUA) no fa saltar cap avís',
        avisos(fila('anna', C, '2026-25-11', '10:09')),
        ['ok: ']
    );
    igual(
        'un codi que no quadra continua sent invàlid, sense avisos',
        avisos(fila('anna', C.replace('-050-', '-051-'), '2026-11-10', '10:08')),
        ['invalid: ']
    );

    suite('La pàgina no pot enviar res a fora');
    const html = fs.readFileSync(path.join(ROOT, 'analitzador-stepquiz.html'), 'utf8');
    const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
    ok(
        "té la política amb connect-src 'none' i form-action 'none'",
        /connect-src 'none'/.test(csp) && /form-action 'none'/.test(csp)
    );
    ok('cap directiva no deixa passar una altra adreça', !/https?:|\*|\/\//.test(csp), csp);
    ok('la política va abans del primer script', html.indexOf('Content-Security-Policy') < html.indexOf('<script'));
    finish("Avisos de l'analitzador");
})();
