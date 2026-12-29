/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: tests/primera.test.js
 * ROL: «La primera activitat» que obre la Maryam (?primera=1 als deu temes d'ESO; David, 24/12/2026): la confiança en la paraula de l'alumne (js/confianca.js), les regles, l'ordre dels exercicis i els textos
 *      (js/primera/), i els exercicis de cada tema (primera-families.js).
 *      Al navegador, tests/navegador/prova-primera.js.
 * ÚS: node tests/primera.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { ROOT, suite, ok, eq, finish } = require('./harness');
const load = f => import(pathToFileURL(path.join(ROOT, f)).href);
const llegeix = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

/** Un atzar amb llavor (Mulberry32): si una prova falla, es pot repetir. */
const atzar = llavor => () => {
    llavor = (llavor + 0x6d2b79f5) | 0;
    let t = Math.imul(llavor ^ (llavor >>> 15), 1 | llavor);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

(async () => {
    const C = await load('js/confianca.js');
    const R = await load('js/primera/regles.js');
    const T_ = await load('js/primera/torns.js');
    const F = await load('js/equacions/primera-families.js');
    const { MathEngine: M } = await load('js/equacions/math-engine.js');
    const { Renderer } = await load('js/equacions/renderer.js');

    suite('La confiança: complir la paraula en fa guanyar, i no complir-la en fa perdre');
    const despres = (...ys) => ys.reduce(C.afegeix, C.inicial());
    const V = (...ys) => C.valor(despres(...ys));
    ok('al principi, ni se’l creu ni en desconfia', V() < C.CREU && V() >= C.SALT);
    ok(
        'complir-la dues vegades no n’hi ha prou perquè se’l cregui; tres, sí',
        V(1, 1) < C.CREU && V(1, 1, 1) >= C.CREU
    );
    ok('una sola mentida, i la frase deixa de fer-lo pujar de pressa', V(0) < C.SALT);
    ok(
        'la recupera a poc a poc: després d’una mentida, amb cinc de seguides encara no; amb sis, sí',
        V(0, 1, 1, 1, 1, 1) < C.CREU && V(0, 1, 1, 1, 1, 1, 1) >= C.CREU
    );
    ok('una mitja veritat (bé a la segona) en treu menys que una mentida', V(0.5) > V(0) && V(0.5) < V(1));
    ok(
        'el que és recent pesa més que el que és antic',
        V(0, 0, 0, 1, 1, 1) > V(1, 1, 1, 0, 0, 0),
        `${V(0, 0, 0, 1, 1, 1)} ${V(1, 1, 1, 0, 0, 0)}`
    );
    const molts = n => Array(n).fill(1);
    ok(
        'mai no és certesa: ni complint-la sempre ni mentint sempre',
        V(...molts(500)) < 0.95 && V(...Array(500).fill(0)) > 0.05
    );
    eq(
        'compta quantes n’ha dit, quantes li han sortit a la primera i quantes a la segona',
        JSON.stringify((({ dites, certes, mitges }) => [dites, certes, mitges])(despres(1, 0, 0.5, 1))),
        '[4,2,1]'
    );
    eq('la certesa de cada resultat', [1, 2, 0].map(C.certesa).join(), '1,0.5,0');
    eq(
        'la que la Maryam ja en tenia, a l’adreça',
        JSON.stringify(C.llegeix('4.71_1.5_4_3_1')),
        '{"a":4.71,"b":1.5,"dites":4,"certes":3,"mitges":1}'
    );
    ok(
        '… i si no hi és, o no és bona, la del principi',
        [null, '', '4.71', '4.71_1.5_4_3', '1_1_0_0_0', '3_1_1_1_1', '3_1_1_1_0_', '-3_1_1_1_0', '3,1,1,1,0'].every(
            t => JSON.stringify(C.llegeix(t)) === JSON.stringify(C.inicial())
        )
    );

    suite('Les regles: la pujada i les dues frases');
    // (sense arribar mai al màxim d'exercicis, que té les seves proves més avall)
    const comenca = confianca => R.inicial(confianca, { maxim: 99 });
    const fa = (...fs_) => fs_.reduce(R.fet, comenca());
    const veu = e => {
        const m = e.mostra;
        return m.tipus === 'exercici' ? `${m.pas}${m.com}` : m.tipus === 'fi' ? 'fi' : `${m.pas}${m.tipus}`;
    };
    const B = { r: 1 };
    const S = { r: 2 };
    const X = { r: 0 };
    const facil = { diu: 'facil' };
    const costava = { diu: 'costava' };
    const vist = { vist: 'clar' };
    const recordo = { vist: 'recordo' };
    const encaraNo = { vist: 'encaraNo' };
    const despistat = { vist: 'despistat' };
    const altra = { vist: 'altra' };
    const res = { vist: 'res' };
    eq('comença per la més curta', veu(fa()), '1nova');
    eq('un encert, un pas', veu(fa(B, B)), '3nova');
    eq('«em surt fàcilment»: encara ha de fer aquella', veu(fa(B, facil)), '2nova');
    eq('… i si li surt a la primera, puja dos passos', veu(fa(B, facil, B)), '4nova');
    ok('… i el pas saltat queda com «ho diu ell»', R.resum(fa(B, facil, B)).passos[2] === 'diu');
    eq('… però si no li surt, la hi expliquem', veu(fa(B, facil, X)), '2pissarra');
    ok('… i la paraula val menys', C.valor(fa(B, facil, X).confianca) < C.SALT);
    eq(
        'qui ha complert la paraula tres vegades: se’l creu sense fer-li fer la següent',
        veu(R.fet(comenca(despres(1, 1, 1)), facil)),
        '2nova'
    );
    ok(
        '… però l’última equació de totes es fa sempre',
        veu([B, B, B, B, B, facil].reduce(R.fet, comenca(despres(...molts(9))))) === '6nova'
    );
    ok(
        '… i després d’una ensopegada, també ho ha de demostrar',
        veu([B, X, vist, B, facil].reduce(R.fet, comenca(despres(...molts(9))))) === '2semblant'
    );
    eq('«em costava»: en veu una de resolta abans de fallar', veu(fa(B, costava)), '2pissarra');
    eq('… i després fa la seva', veu(fa(B, costava, recordo)), '2seva');
    ok('… i no toca la confiança', C.valor(fa(B, costava, recordo, X).confianca) === C.valor(C.inicial()));
    const dubta = fa(B, costava, recordo, costava);
    ok(
        '… si l’hi torna a dir després de veure’n una, la prova igualment: la mateixa equació',
        veu(dubta) === '2seva' && dubta.mostra.dubta && R.mateixa(dubta.mostra) && dubta.lloc === null
    );
    eq('… i si li surt, continua', veu([B, costava, B].reduce(R.fet, dubta)), '3nova');
    ok('… si no, aquí és on ha de treballar', [X, B].reduce(R.fet, dubta).lloc === 2);
    ok(
        'l’última frase és la que val: «em surt fàcilment» després d’«em costava», i al revés',
        R.fet(dubta, facil).mostra.segur &&
            !R.fet(dubta, facil).mostra.dubta &&
            !R.fet(R.fet(dubta, facil), costava).mostra.segur
    );
    const nomesDubta = (e, n = 0) =>
        e.mostra.tipus === 'fi' || n > 200
            ? e
            : nomesDubta(
                  R.fet(
                      e,
                      e.mostra.tipus === 'pissarra'
                          ? recordo
                          : e.mostra.tipus === 'mitges' || e.mostra.dubta
                            ? B
                            : costava
                  ),
                  n + 1
              );
    eq('qui diu a cada una que li costava, però li surten totes, arriba a dalt', nomesDubta(comenca()).lloc, 7);
    eq('bé a la segona: una altra de semblant abans de pujar', veu(fa(B, S)), '2dubte');
    eq('… i si surt, puja', veu(fa(B, S, B)), '3nova');
    eq('no li surt: la pissarra, i una de semblant', veu(fa(B, X, vist)), '2semblant');
    eq('després de la primera ensopegada, en calen dos de seguits', veu(fa(B, X, vist, B)), '2semblant');
    eq('… i amb dos, puja', veu(fa(B, X, vist, B, B)), '3nova');
    eq('… i el pas queda com a recuperat', R.resum(fa(B, X, vist, B, B)).passos[1], 'recuperat');
    eq('… i entre els que ha vist resolts', R.resum(fa(B, X, vist, B, B)).mirats.join(), '2');
    eq('ni amb la pissarra: abans de decidir, un pas enrere', veu(fa(B, X, vist, X)), '1enrere');
    eq('… i si surt, ja sap on ha de treballar: una equació a mitges', veu(fa(B, X, vist, X, B)), '2mitges');
    eq('… amb un pas més llarg si li surt, i s’acaba', veu(fa(B, X, vist, X, B, B, B)), 'fi');
    eq('el lloc', fa(B, X, vist, X, B, B, B).lloc, 2);
    eq('qui ho sap tot: sis equacions, i els problemes', fa(B, B, B, B, B, B).lloc, R.PASSOS + 1);
    eq('… amb «em surt fàcilment», quatre', veu(fa(facil, B, facil, B, facil, B, B)), 'fi');

    suite('Les regles: el que diu al final d’una explicació (el David, 24/12/2026)');
    const opcions = (...f) => fa(...f).mostra.opcions.join(' ');
    eq('d’una que no li ha sortit, cinc opcions', opcions(B, X), 'clar encaraNo despistat altra res');
    eq('d’una que ha demanat, dues', opcions(B, costava), 'recordo encaraNo');
    eq('«res a dir»: com «ara ho veig clar», una de semblant', veu(fa(B, X, res)), '2semblant');
    ok(
        '… i se sap que ja l’hi hem explicat, però no què n’ha dit',
        R.resum(fa(B, X, res)).explicacions.length === 0 && R.resum(fa(B, X, res)).mirats.join() === '2'
    );
    eq('«encara no ho veig clar»: primer, una a mitges', veu(fa(B, B, X, encaraNo)), '3mitges');
    ok('… on el que té de nou ja surt fet', fa(B, B, X, encaraNo).mostra.ajuda === true);
    eq('… després, una de sencera', veu(fa(B, B, X, encaraNo, B)), '3semblant');
    eq('… i si li surten dues, puja', veu(fa(B, B, X, encaraNo, B, B, B)), '4nova');
    eq('… si no li surt ni a mitges, un pas enrere', veu(fa(B, B, X, encaraNo, X)), '2enrere');
    const noHoVeu = fa(B, B, X, encaraNo, B, X, B);
    ok('… si no li surt la sencera, aquí és on ha de treballar', noHoVeu.lloc === 3 && noHoVeu.mostra.ajuda === true);
    eq('… i s’acaba amb una a mitges, com la que li ha sortit', veu(R.fet(noHoVeu, B)), 'fi');
    eq('… la Maryam li ho ha de tornar a explicar', R.resum(noHoVeu).mirats.join(), '');
    eq('… (si havia dit que ho veia clar, no)', R.resum(fa(B, B, X, vist, X, B)).mirats.join(), '3');
    eq('al primer pas no hi ha res a mitges: una altra explicació', veu(fa(X, encaraNo)), '1pissarra');
    eq('… i si encara no, ho prova', veu(fa(X, encaraNo, encaraNo)), '1semblant');
    eq('l’ha demanada i encara no ho veu clar: una a mitges…', veu(fa(B, B, costava, encaraNo)), '3mitges');
    eq('… i després, la seva', veu(fa(B, B, costava, encaraNo, B)), '3seva');
    eq('«m’havia despistat»: en fa una altra', veu(fa(B, X, despistat)), '2despistat');
    eq('… li surt a la primera: l’errada s’oblida, i un sol encert el fa pujar', veu(fa(B, X, despistat, B)), '3nova');
    ok(
        '… i no queda com a recuperat: ja en sabia',
        R.resum(fa(B, X, despistat, B)).passos[1] === 'surt' && R.resum(fa(B, X, despistat, B)).mirats.length === 0
    );
    const val = (...f) => C.valor(fa(...f).confianca);
    ok('… la paraula val més', val(B, X, despistat, B) > C.valor(C.inicial()));
    ok('… si no li surt, val menys', val(B, X, despistat, X) < val(B, X, despistat));
    eq('… i aquí és on ha de treballar', fa(B, B, X, despistat, X, B).lloc, 3);
    eq('… bé, però a la segona: una altra abans de decidir', veu(fa(B, X, despistat, S)), '2dubte');
    const malaFama = comenca(despres(0, 0));
    eq('qui ja no és de fiar: l’errada no s’oblida', veu([B, X, despistat, B].reduce(R.fet, malaFama)), '2semblant');
    eq(
        '… un sol cop a cada pas: si hi torna a ensopegar, el botó ja no hi és',
        opcions(B, X, vist, B, B, X, despistat, B, X),
        'clar encaraNo res'
    );
    eq('«vull veure’n una altra»: una segona explicació, d’una altra equació', veu(fa(B, X, altra)), '2pissarra');
    ok('… de la mateixa mena', fa(B, X, altra).mostra.altra === true);
    eq('… i ja no en pot demanar cap més', opcions(B, X, altra), 'clar encaraNo despistat res');
    ok(
        '… una opció que no hi és no fa res',
        veu(fa(B, X, altra, altra)) === '2pissarra' && veu(fa(B, X, { vist: true })) === '2pissarra'
    );
    eq('… si llavors diu que s’havia despistat, també val', veu(fa(B, X, altra, despistat, B)), '3nova');
    eq(
        'la Maryam en sap què n’ha dit, i de quin pas',
        JSON.stringify(R.resum(fa(B, X, altra, encaraNo, B, B, B, costava, recordo)).explicacions),
        JSON.stringify([
            { pas: 2, diu: 'altra' },
            { pas: 2, diu: 'encaraNo' },
            { pas: 3, diu: 'recordo' },
        ])
    );
    ok(
        'si la pissarra no es pot carregar, continua, i la Maryam sap que encara li ho ha d’explicar',
        veu(fa(B, X, { vist: 'sense' })) === '2semblant' &&
            veu(fa(B, costava, { vist: 'sense' })) === '2seva' &&
            JSON.stringify(R.resum(fa(B, X, { vist: 'sense' }))).includes('"mirats":[],"explicacions":[]')
    );

    suite('Les regles: quants exercicis hi haurà, com a màxim (el David, 25/12/2026)');
    const amb = (maxim, ...f) => f.reduce(R.fet, R.inicial(undefined, { maxim }));
    const vuit = (...f) => f.reduce(R.fet, R.inicial());
    eq('si la Maryam no en diu cap altre, vuit', [R.MAXIM, R.inicial().maxim].join(), '8,8');
    eq(
        'el número de cada un',
        [fa(), fa(B), fa(B, X), fa(B, X, vist), fa(B, X, vist, B)].map(e => e.n).join(),
        '1,2,2,3,4'
    );
    eq(
        'demanar una explicació no en fa fer cap més: la seva té el mateix número',
        [fa(B, B), fa(B, B, costava), fa(B, B, costava, recordo)].map(e => e.n).join(),
        '3,3,3'
    );
    eq('qui ho sap tot n’acaba sis, i no en queda cap a mitges', veu(vuit(B, B, B, B, B, B)), 'fi');
    eq('quan ja només hi caben els del final, el pas on era', veu(vuit(B, B, B, X, vist, B, X)), '4mitges');
    eq('… (abans, encara no)', veu(fa(B, B, B, X, vist, B, X)), '3enrere');
    ok(
        '… si l’últim li ha sortit sense que l’hi hagin explicat, el de després',
        vuit(B, B, S, B, B, B).lloc === 5 && amb(8, B, B, S, B, B).lloc === null
    );
    ok(
        '… i si l’hi havien explicat, aquell',
        vuit(B, B, X, vist, X, B).lloc === 3 && amb(6, B, X, vist, B, X).lloc === 2
    );
    ok(
        'l’explicació de l’últim que no li surt, la veu igualment, i després ja ve el final',
        veu(vuit(B, B, B, B, B, X)) === '6pissarra' && veu(vuit(B, B, B, B, B, X, vist)) === '6mitges'
    );
    eq('… també si diu que encara no ho veu clar', veu(vuit(B, B, B, B, B, X, encaraNo)), '6mitges');
    ok(
        '… i si demana l’explicació de l’últim, després encara fa la seva',
        veu(vuit(B, B, B, B, B, costava, recordo)) === '6seva' && vuit(B, B, B, B, B, costava, recordo).n === 6
    );
    eq('si el del final li surt, s’ha acabat: amb un que li ha sortit', veu(vuit(B, B, B, B, B, X, vist, B)), 'fi');
    ok(
        '… i si no, encara n’hi ha un altre, el vuitè',
        vuit(B, B, B, B, B, X, vist, X).n === 8 && veu(vuit(B, B, B, B, B, X, vist, X, X)) === 'fi'
    );
    const Um = atzar(25122026);
    const maxims = {};
    let passats = '';
    for (const maxim of [3, 4, 5, 6, 7, 8, 9, 10, 12])
        for (const mitgesDes of [1, 2])
            for (let i = 0; i < 4000; i++) {
                let e = R.inicial(Um() < 0.3 ? despres(...molts(6)) : undefined, { maxim, mitgesDes });
                const encert = Um();
                let contestats = 0;
                let ultim = null;
                while (e.mostra.tipus !== 'fi') {
                    const m = e.mostra;
                    let f;
                    if (m.tipus === 'pissarra') f = { vist: m.opcions[Math.floor(Um() * m.opcions.length)] };
                    else if (m.tipus === 'exercici' && !R.mateixa(m) && Um() < 0.3) f = Um() < 0.5 ? facil : costava;
                    else {
                        f = Um() < encert ? B : Um() < 0.5 ? S : X;
                        contestats++;
                        ultim = { ...f, altra: !!m.altra };
                    }
                    e = R.fet(e, f);
                    if (e.n > maxim) passats = `número ${e.n} de ${maxim}`;
                }
                if (contestats > maxim) passats = `${contestats} exercicis de ${maxim}`;
                if (!e.lloc) passats = 'sense lloc';
                if (e.lloc <= R.PASSOS && !ultim.r && !ultim.altra)
                    passats = 'acaba amb un que no li ha sortit, i sense un altre';
                maxims[maxim] = Math.max(maxims[maxim] || 0, contestats);
            }
    ok('72.000 seqüències a l’atzar: ni els exercicis ni el número no passen mai del màxim', !passats, passats);
    ok(
        '… i sempre n’hi ha que hi arriben',
        Object.entries(maxims).every(([m, n]) => n === +m),
        JSON.stringify(maxims)
    );

    suite('Les regles: qualsevol seqüència de fets s’acaba, i les regles no toquen l’estat d’abans');
    const U = atzar(24122026);
    let llarga = 0;
    let dolenta = '';
    const fites = new Set();
    for (let i = 0; i < 60000 && !dolenta; i++) {
        let e = comenca(U() < 0.3 ? despres(...molts(6)) : undefined);
        let n = 0;
        const boniques = {};
        while (e.mostra.tipus !== 'fi' && n < 300) {
            const m = e.mostra;
            const u = U();
            let f;
            if (m.tipus === 'pissarra') f = { vist: m.opcions[Math.floor(u * m.opcions.length)] };
            else if (m.tipus === 'mitges') f = [X, B, S][Math.floor(u * 3)];
            else f = u < 0.25 ? facil : u < 0.4 ? costava : [X, B, S][Math.floor(U() * 3)];
            const abans = JSON.stringify(e);
            const nou = R.fet(e, f);
            if (JSON.stringify(e) !== abans) dolenta = 'toca l’estat d’abans';
            if (m.pas < 1 || m.pas > R.PASSOS) dolenta = `pas ${m.pas}`;
            if (m.tipus === 'exercici') boniques[m.pas] = (boniques[m.pas] || 0) + 1;
            e = nou;
            n++;
        }
        if (n >= 300) dolenta = 'no s’acaba';
        const r = R.resum(e);
        if (!(r.lloc >= 1 && r.lloc <= R.PASSOS + 1) || r.passos.length !== R.PASSOS) dolenta = `lloc ${r.lloc}`;
        if (r.lloc <= R.PASSOS && r.passos.slice(r.lloc).some(p => p !== 'nose'))
            dolenta = 'sap més amunt d’on treballa';
        if (r.passos.slice(0, r.lloc - 1).includes('nose')) dolenta = `un forat a sota: ${r.lloc} ${r.passos}`;
        fites.add(r.lloc);
        llarga = Math.max(llarga, n);
    }
    ok(`60.000 seqüències a l’atzar s’acaben (la més llarga, ${llarga} fets)`, !dolenta && llarga < 80, dolenta);
    eq('i arriben a tots els passos', [...fites].sort().join(), '1,2,3,4,5,6,7');

    suite('Les regles: una escala de quatre o cinc passos');
    const curta = (passos, ...f) => f.reduce(R.fet, R.inicial(undefined, { passos, mitgesDes: 1, maxim: passos + 2 }));
    eq('qui ho sap tot: un exercici de cada pas', [4, 5].map(p => curta(p, ...Array(p).fill(B)).lloc).join(), '5,6');
    eq(
        '«Això em surt fàcilment» puja dos passos, però mai per sobre de l’últim',
        [curta(4, facil, B, facil, B), curta(5, facil, B, facil, B)].map(veu).join(),
        '4nova,5nova'
    );
    ok(
        'l’últim es fa sempre, encara que se’l cregui',
        [B, B, B, facil].reduce(R.fet, R.inicial(despres(...molts(9)), { passos: 4 })).mostra.segur === true
    );
    eq(
        'el resum té els passos del tema',
        [curta(4, B, X, vist, X), curta(5, B, X, vist, X)].map(e => R.resum(e).passos.join(' ')).join(' · '),
        'surt nose nose nose · surt nose nose nose nose'
    );
    let mal = '';
    const llocs = { 4: new Set(), 5: new Set() };
    for (const passos of [4, 5])
        for (let i = 0; i < 20000; i++) {
            let e = R.inicial(undefined, { passos, mitgesDes: 1, maxim: passos === 4 ? 6 : 8 });
            while (e.mostra.tipus !== 'fi') {
                const m = e.mostra;
                if (m.pas < 1 || m.pas > passos) mal = `pas ${m.pas} de ${passos}`;
                const f =
                    m.tipus === 'pissarra'
                        ? { vist: m.opcions[Math.floor(U() * m.opcions.length)] }
                        : m.tipus === 'exercici' && !R.mateixa(m) && U() < 0.3
                          ? U() < 0.5
                              ? facil
                              : costava
                          : [X, B, B, S][Math.floor(U() * 4)];
                e = R.fet(e, f);
            }
            const { lloc, passos: ps } = R.resum(e);
            if (!(lloc >= 1 && lloc <= passos + 1) || ps.length !== passos || e.n > e.maxim)
                mal = `lloc ${lloc}, ${ps}`;
            llocs[passos].add(lloc);
        }
    ok('40.000 seqüències a l’atzar no en surten mai', !mal, mal);
    eq('… i arriben a tots els passos', [4, 5].map(p => [...llocs[p]].sort().join('')).join(' '), '12345 123456');

    suite('Les famílies: cada equació és l’anterior amb una cosa més');
    const textos = new Set();
    const malament = [];
    F.FAMILIES.forEach((f, i) => {
        for (let p = 1; p <= R.PASSOS; p++) {
            const e = F.equacio(i, p);
            const passos = M.determineSteps(e);
            const t = `${Renderer.textTerms(e.dispLeft)} = ${Renderer.textTerms(e.dispRight)}`;
            textos.add(t);
            if (M.nivellEscala(e) !== p) malament.push(`${t}: nivell ${M.nivellEscala(e)}`);
            if (passos[passos.length - 1].answer !== e.xSol || !(e.xSol > 0)) malament.push(`${t}: solució`);
            if (passos.some(s => !Number.isInteger(s.answer) || Math.abs(s.answer) > 99))
                malament.push(`${t}: nombres`);
            if (p > 1 && f.x[p - 1] === f.x[p - 2]) malament.push(`${t}: la mateixa solució que l’anterior`);
            if (e.dispRight.some(q => (q.k === 'n' ? q.v : q.c) === 0)) malament.push(`${t}: un zero`);
        }
    });
    ok(
        `${textos.size} equacions, totes diferents, amb solució entera i positiva`,
        !malament.length,
        malament.slice(0, 5).join(' · ')
    );
    eq('deu famílies de sis passos', textos.size, F.FAMILIES.length * R.PASSOS);
    const o = T_.ordre('ABCD2345', F.FAMILIES.length);
    ok(
        'l’ordre: totes les famílies, sempre igual per al mateix testimoni i diferent per a un altre',
        [...o].sort((a, b) => a - b).join() === F.FAMILIES.map((_, i) => i).join() &&
            o.join() === T_.ordre('ABCD2345', F.FAMILIES.length).join() &&
            o.join() !== T_.ordre('ABCD2346', F.FAMILIES.length).join()
    );

    const reparteix = T_.repartidor('ABCD2345', F.FAMILIES.length);
    const surt = (...ms) => ms.map(m => (e => `${e.familia}.${e.pas}`)(reparteix(m)));
    const eq_ = (pas, com = 'nova') => ({ tipus: 'exercici', pas, com });
    eq(
        'el repartidor: la mateixa família mentre puja, una altra per a una de semblant, i la seva quan hi torna',
        surt(
            eq_(1),
            eq_(2),
            { tipus: 'pissarra', pas: 2, de: 'errada' },
            eq_(2, 'semblant'),
            eq_(3),
            { tipus: 'pissarra', pas: 3, de: 'demanada' },
            eq_(3, 'seva'),
            { tipus: 'mitges', pas: 3, meus: 1 }
        ).join(),
        [o[0] + '.1', o[0] + '.2', o[0] + '.2', o[1] + '.2', o[0] + '.3', o[1] + '.3', o[0] + '.3', o[2] + '.3'].join()
    );
    const reparteix2 = T_.repartidor('ABCD2345', F.FAMILIES.length);
    eq(
        '… una segona explicació és d’una altra família, i la seva l’espera encara que pel mig n’acabi una a mitges',
        [
            eq_(2),
            { tipus: 'pissarra', pas: 2, de: 'errada' },
            { tipus: 'pissarra', pas: 2, de: 'errada', altra: true },
            eq_(3),
            { tipus: 'pissarra', pas: 3, de: 'demanada' },
            { tipus: 'mitges', pas: 3, ajuda: true, de: 'demanada' },
            eq_(3, 'seva'),
        ]
            .map(m => (e => `${o.indexOf(e.familia)}.${e.pas}`)(reparteix2(m)))
            .join(),
        '0.2,0.2,1.2,0.3,1.3,2.3,0.3'
    );
    ok(
        'el que té de nou cada pas: sempre queda alguna cosa per fer, i ja es veu el que és nou',
        F.FAMILIES.every((_, i) =>
            [2, 3, 4, 5, 6].every(p => {
                const tipus = M.determineSteps(F.equacio(i, p)).map(q => q.type);
                const [fets, queden] = [tipus.slice(0, F.nous(p)), tipus.slice(F.nous(p))];
                const nou = {
                    2: 'group_num',
                    3: 'group_x',
                    4: 'distribute_left',
                    5: 'clear_den',
                    6: 'distribute_left',
                }[p];
                return fets.includes(nou) && queden.length > 0 && !queden.includes(nou);
            })
        ) && F.nous(1) === 0
    );

    const { Resolucio } = await load('js/equacions/resolucio.js');
    ok(
        'la primera pissarra de cada pas (&neta=1) és com les d’aquí: del mateix pas, i amb tots els nombres positius',
        [
            [1, 'un-pas', 1],
            [1, 'dos-passos', 2],
            [2, null, 3],
            [3, null, 4],
            [4, null, 5],
            [5, null, 6],
        ].every(([nivell, formes, pas]) =>
            Array.from({ length: 200 }, () => Resolucio.exercici(nivell, { formes, neta: '1' })).every(
                e =>
                    M.nivellEscala(e) === pas &&
                    !/−/.test(Renderer.textTerms(e.dispLeft).slice(pas === 6 ? 5 : 0)) &&
                    e.xSol > 0
            )
        ) && /opcions: Object\.freeze\(\['formes', 'neta'\]\)/.test(llegeix('js/resolucio/activitats.js'))
    );

    suite('Percentatges: els problemes');
    const P = await load('js/percentatges/primera-families.js');
    const { corregeixPas } = await load('js/passos/correccio.js');
    const { ResolucioPE } = await load('js/percentatges/resolucio.js');
    const TIPUS = ['calcul', 'inversPart', 'variacio', 'variacio', 'inversPreu', 'encadenats'];
    const cada = f => P.FAMILIES.flatMap((_, i) => [1, 2, 3, 4, 5, 6].map(pas => f(P.problema(i, pas), pas, i)));
    const resposta = q => Object.values(q.passos[0].solucio)[0];
    eq('deu famílies de sis passos, sense repetir-ne cap', new Set(cada(q => q.enunciat)).size, 60);
    ok(
        'un problema del tipus de cada pas, amb un sol nombre per respondre i sense dir per quin camí',
        cada(
            (q, pas) =>
                q.tipus === TIPUS[pas - 1] &&
                (q.tipus !== 'variacio' || q.dades.signe === (pas === 3 ? 1 : -1)) &&
                q.passos.length === 1 &&
                q.passos[0].enunciat === '' &&
                q.passos[0].plantilla.every(t => t.camp || !/\d/.test(t.tex))
        ).every(Boolean)
    );
    ok(
        'la resposta és un enter, no surt a l’enunciat i no és la del problema d’abans',
        P.FAMILIES.every((_, i) =>
            [1, 2, 3, 4, 5, 6].every((pas, k) => {
                const q = P.problema(i, pas);
                const r = resposta(q);
                return (
                    Number.isInteger(r) &&
                    r > 0 &&
                    !(q.enunciat.match(/\d+/g) || []).map(Number).includes(r) &&
                    (k === 0 || r !== resposta(P.problema(i, pas - 1)))
                );
            })
        )
    );
    ok(
        'el joc de passos la dona per bona, i sumar els percentatges encadenats és un error reconegut',
        cada((q, pas) => {
            const [pasQ] = q.passos;
            const [camp] = Object.keys(pasQ.camps);
            const r = corregeixPas(pasQ, { [camp]: { v: String(pasQ.solucio[camp]), p: '' } });
            return (
                r.estat === 'ok' && (pas !== 6 || pasQ.dades.distractors.v.some(([, e]) => e === 'SUMA_PERCENTATGES'))
            );
        }).every(Boolean)
    );
    ok(
        'a mitges: el mateix problema pas a pas, i el que té de nou no és mai tot el problema',
        cada((q, pas, i) => {
            const m = P.problema(i, pas, { aMitges: true });
            return (
                m.enunciat === q.enunciat &&
                m.passos.length > 1 &&
                P.nous(pas) >= 1 &&
                P.nous(pas) < m.passos.length &&
                m.solucio === q.solucio
            );
        }).every(Boolean)
    );
    ok(
        'la pissarra resol aquell mateix problema',
        cada(q => {
            const ps = ResolucioPE.passos({
                nivell: ResolucioPE.nivellDe(q.tipus),
                tipus: q.tipus,
                enunciat: q.enunciat,
                dades: q.dades,
                maryam: true,
            });
            return ps.length > 2 && JSON.stringify(ps[ps.length - 1]).includes(String(resposta(q)));
        }).every(Boolean)
    );
    const FILES = Number(/export const FILES = (\d+);/.exec(llegeix('js/primera/pantalla.js'))[1]);
    const files = passos => Math.max(...passos.flatMap(p => p.files.map((tex, i) => (tex ? i + 1 : 0))));
    ok(
        'a la pissarra hi caben totes les línies de cada explicació (si no, es perdia l’última: el resultat)',
        [...F.FAMILIES.keys()].every(i =>
            [1, 2, 3, 4, 5, 6].every(
                pas =>
                    files(Resolucio.passos(F.equacio(i, pas), { oberts: new Set(), intermedi: true, maryam: true })) <=
                    FILES
            )
        ) &&
            cada(q => files(ResolucioPE.passos({ ...q, nivell: ResolucioPE.nivellDe(q.tipus), maryam: true }))).every(
                n => n <= FILES
            )
    );
    const passosDe = { equacions: F.PASSOS, percentatges: P.PASSOS };
    eq('equacions i percentatges en tenen sis, de passos', Object.values(passosDe).join(), `${R.PASSOS},${R.PASSOS}`);
    ok(
        'el primer pas també es pot deixar a mitges (el càlcul en té dos: el decimal i multiplicar)',
        (() => {
            const e = [X, { vist: 'encaraNo' }].reduce(R.fet, R.inicial(undefined, { mitgesDes: 1 }));
            return e.mostra.tipus === 'mitges' && e.mostra.pas === 1 && e.mostra.ajuda === true;
        })()
    );

    suite('Nombres enters: les operacions');
    const EN = await load('js/enters/primera-families.js');
    const { valorExpressio, calculate } = await load('js/enters/math-engine.js');
    const { ResolucioEN } = await load('js/enters/resolucio.js');
    const { passosEN } = await load('js/enters/explicacions.js');
    const quantesEN = [1, 2, 3, 4, 5];
    const cadaEN = f => EN.FAMILIES.flatMap((_, i) => quantesEN.map(pas => f(EN.operacio(i, pas), pas, i)));
    eq('deu famílies de cinc passos, sense repetir-ne cap', new Set(EN.FAMILIES.flat()).size, 10 * EN.PASSOS);
    const MENA = [/^n[-+]n$/, /^n[·:]n$/, /^n[-+]n[·:]n$/, /^n[·:]n[-+]n[·:]n$/, /^(?=(.*[·:]){2})(?=.*[-+]).{9}$/];
    ok(
        'cada una és del seu pas: una suma o una resta; un producte o un quocient; un nombre i un producte; dos productes; tres termes',
        cadaEN((ts, pas) => MENA[pas - 1].test(ts.map(t => (t.type === 'op' ? t.val : 'n')).join(''))).every(Boolean)
    );
    ok(
        'després de la suma, cada una és l’anterior amb una cosa més',
        EN.FAMILIES.every(f =>
            [1, 2, 3].every(k => {
                const [abans, ara] = [f[k], f[k + 1]].map(t => t.replace(/ /g, ''));
                const mes = ara.length - abans.length;
                return Array.from(
                    { length: abans.length + 1 },
                    (_, i) => ara.slice(0, i) + ara.slice(i + mes)
                ).includes(abans);
            })
        )
    );
    ok(
        'les divisions són exactes, cap resultat no és 0 i, a cada família, són tots diferents',
        cadaEN(ts => passosEN(ts).every(p => Number.isInteger(p.r) && p.r !== 0 && Math.abs(p.r) < 50)).every(
            Boolean
        ) && EN.FAMILIES.every((_, i) => new Set(quantesEN.map(pas => valorExpressio(EN.operacio(i, pas)))).size === 5)
    );
    ok(
        'al pas 3, d’esquerra a dreta donaria un altre resultat: es veu si sap quina va primer',
        EN.FAMILIES.every((_, i) => {
            const [a, o, b, p, c] = EN.operacio(i, 3).map(t => t.val);
            return calculate(calculate(a, o, b), p, c) !== valorExpressio(EN.operacio(i, 3));
        })
    );
    ok(
        'a mitges: el que té de nou ja surt fet, i sempre en queda alguna cosa (com les del pas d’abans, si n’hi ha)',
        cadaEN((ts, pas) => {
            const quants = pas < 3 ? 2 : (ts.length - 1) / 2; // el signe i el valor, o les operacions
            const n = EN.nous(pas);
            if (pas < 3) return n === 1;
            const queda = passosEN(ts)[n - 1].tokens;
            return n < quants && (pas !== 4 || MENA[2].test(queda.map(t => (t.type === 'op' ? t.val : 'n')).join('')));
        }).every(Boolean)
    );
    ok(
        'la pissarra resol aquella mateixa operació, i hi cap tota',
        cadaEN((ts, pas) => {
            const ps = ResolucioEN.passos({ nivell: pas, tokens: ts }, { maryam: true });
            return (
                files(ps) <= FILES && ps.length > 2 && JSON.stringify(ps.at(-1)).includes(String(valorExpressio(ts)))
            );
        }).every(Boolean)
    );

    suite('Equacions de 2n grau: les equacions');
    const SG = await load('js/equacions-segon-grau/primera-families.js');
    const { resolEquacioSG } = await load('js/equacions-segon-grau/math-engine.js');
    const { ResolucioSG } = await load('js/equacions-segon-grau/resolucio.js');
    const cadaSG = f => SG.FAMILIES.flatMap((_, i) => [1, 2, 3, 4].map(pas => f(SG.equacio(i, pas), pas, i)));
    eq('deu famílies de quatre passos, sense repetir-ne cap', new Set(cadaSG(q => q.text)).size, 10 * SG.PASSOS);
    eq(
        'cada una és del seu pas',
        [...new Set(cadaSG((q, pas) => `${pas} ${q.tipus}`))].sort().join(),
        '1 senseB,2 senseC,3 completa,4 ordenar'
    );
    const solucions = q => resolEquacioSG(q).map(([n, d]) => n / d);
    ok(
        'tenen dues solucions enteres, i no són mai les de la d’abans',
        cadaSG((q, pas, i) => {
            const s = solucions(q);
            return (
                s.length === 2 &&
                s.every(Number.isInteger) &&
                (pas === 1 || solucions(SG.equacio(i, pas - 1)).join() !== s.join())
            );
        }).every(Boolean)
    );
    ok(
        'del pas 2 al 4, cada una és l’anterior amb una cosa més: el mateix terme en x, el terme independent, i sense ordenar',
        SG.FAMILIES.every((_, i) => {
            const [dos, tres, quatre] = [2, 3, 4].map(pas => SG.equacio(i, pas));
            return (
                dos.b === tres.b &&
                tres.b === quatre.b &&
                tres.text.startsWith(dos.text.replace(' = 0', '')) &&
                !/ = 0$/.test(quatre.text)
            );
        })
    );
    ok(
        'la solució en text diu el mateix que l’últim pas, i cap no es parteix en dues línies',
        cadaSG(q => {
            const [a, b] = q.solucio.match(/-?\d+/g).map(Number);
            const ultim = q.passos.at(-1);
            return (
                [a, b].sort((x, y) => y - x).join() === solucions(q).join() &&
                ultim.solucio.x1 === a &&
                ultim.linia.includes(`{x_1 = ${a}}`) &&
                ultim.linia.includes(`{x_2 = ${b}}`)
            );
        }).every(Boolean)
    );
    ok(
        'dos intents a cada pas, menys a les de dos passos, com a les tandes',
        cadaSG((q, pas) => q.llarga === (pas !== 2) && (q.passos.length === 2) === (pas === 2)).every(Boolean)
    );
    ok(
        'a mitges: en queda alguna cosa, i a les per ordenar, una de completa',
        cadaSG((q, pas) => {
            const fets = Math.min(q.passos.length - 1, SG.nous(pas));
            return fets >= 1 && (pas !== 4 || q.passos.slice(0, fets).every(p => p.mena === 'ordena'));
        }).every(Boolean)
    );
    ok(
        'la pissarra resol aquella mateixa equació, i hi cap tota',
        cadaSG((q, pas) => {
            const ps = ResolucioSG.passos({ ...q, nivell: pas, lletra: 'x' }, { maryam: true });
            const final = JSON.stringify(ps.at(-1).files);
            return files(ps) <= FILES && ps.length > 2 && solucions(q).every(x => final.includes(`= ${x}`));
        }).every(Boolean)
    );

    ok(
        'la primera pissarra de cada pas (&neta=1) és com les d’aquí: amb x, solucions enteres i, al pas 3, x² sense coeficient',
        [1, 2, 3, 4].every(nivell =>
            Array.from({ length: 200 }, () => ResolucioSG.exercici(nivell, { maryam: '1', neta: '1' })).every(
                e =>
                    e.lletra === 'x' &&
                    solucions(e).length === 2 &&
                    solucions(e).every(Number.isInteger) &&
                    (nivell === 1 || e.a === 1)
            )
        ) && /opcions: Object\.freeze\(\['maryam', 'neta'\]\)/.test(llegeix('js/resolucio/activitats.js'))
    );

    suite('Sistemes, fraccions, potències, Pitàgores i la recta: els exercicis de cada família');
    const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));
    const perTots = (F, prova) =>
        F.FAMILIES.length === 10 &&
        F.FAMILIES.every((_, f) => Array.from({ length: F.PASSOS }, (_x, i) => i + 1).every(p => prova(f, p)));
    const diferentsEn = (F, exercici) =>
        Array.from({ length: F.PASSOS }, (_, i) => i + 1).every(
            p => new Set(F.FAMILIES.map((_f, f) => JSON.stringify(exercici(f, p)))).size === 10
        );
    {
        const Suma = await load('js/fraccions/primera-families.js');
        const Producte = await load('js/fraccions/primera-families-producte.js');
        const { Resolucio } = await load('js/fraccions/resolucio.js');
        const net = ({ n, d }) => pgcd(n, d) === 1;
        const positiu = o => Resolucio.resultat(o).n > 0;
        const pissarra = o => Resolucio.passos(o, { oberts: new Set(['2']), maryam: true }).length > 1;
        ok(
            'suma: mateix denominador; un, múltiple de l’altre; cap dels dos no ho és. El resultat, positiu',
            perTots(Suma, (f, p) => {
                const o = Suma.operacio(f, p);
                const m = (o.a.d * o.b.d) / pgcd(o.a.d, o.b.d);
                const tipus = o.a.d === o.b.d ? 1 : [o.a.d, o.b.d].includes(m) ? 2 : 3;
                return tipus === p && (p === 1 || (net(o.a) && net(o.b))) && positiu(o) && pissarra(o);
            }) && diferentsEn(Suma, Suma.operacio)
        );
        ok(
            'producte: primer, multiplicar; després, dividir. Fraccions irreductibles',
            perTots(Producte, (f, p) => {
                const o = Producte.operacio(f, p);
                return o.op === (p === 1 ? '·' : ':') && net(o.a) && net(o.b) && pissarra(o);
            }) && diferentsEn(Producte, Producte.operacio)
        );
        eq('producte: tots dos passos són el mateix nivell de la Maryam', String(Producte.NIVELLS), '1,1');
        const resum = (lloc, passos, mirats = []) => ({
            lloc,
            passos,
            mirats,
            explicacions: [{ pas: 2, diu: 'clar' }],
        });
        const agrupat = (...x) => JSON.stringify(R.agrupa(resum(...x), Producte.NIVELLS));
        eq(
            'agrupa: multiplicar li surt i dividir no → el nivell 1, per treballar, ja explicat',
            agrupat(2, ['surt', 'treball'], [2]),
            '{"lloc":1,"passos":["treball"],"mirats":[1],"explicacions":[{"pas":1,"diu":"clar"}]}'
        );
        eq(
            'agrupa: si ha de treballar dividir i només s’ha mirat multiplicar, encara se li ha d’explicar',
            agrupat(2, ['recuperat', 'treball'], [1]),
            '{"lloc":1,"passos":["treball"],"mirats":[],"explicacions":[{"pas":1,"diu":"clar"}]}'
        );
        eq(
            'agrupa: si li surten totes dues, passa del nivell 1',
            agrupat(3, ['surt', 'surt']),
            '{"lloc":2,"passos":["surt"],"mirats":[],"explicacions":[{"pas":1,"diu":"clar"}]}'
        );
    }
    {
        const Rc = await load('js/recta/primera-families.js');
        const { puntsEntersRC } = await load('js/recta/math-engine.js');
        const { ResolucioRC } = await load('js/recta/resolucio.js');
        const caben = (...ns) => ns.flat().every(v => Math.abs(v) <= 5);
        ok(
            'la recta: tot es veu a la quadrícula, i el pendent només és una fracció a l’últim pas',
            perTots(Rc, (f, p) => {
                const r = Rc.recta(f, p);
                const punts =
                    p === 1 ? puntsEntersRC(r.m, r.n).length >= 2 : p === 2 ? caben(r.a, r.y1) : caben(r.A, r.B);
                return punts && caben(r.n) && Array.isArray(r.m) === (p === 4) && ResolucioRC.passos(r).length > 2;
            }) && diferentsEn(Rc, Rc.recta)
        );
    }
    {
        const Tr = await load('js/triangle-rectangle/primera-families.js');
        const { nivellDelProblema } = await load('js/triangle-rectangle/problemes.js');
        const { ResolucioTR } = await load('js/triangle-rectangle/resolucio.js');
        const LL = { a: 'a', b: 'b', c: 'c' };
        const quadrat = v => (v.startsWith('√') ? Number(v.slice(1)) : Number(v) ** 2);
        ok(
            'Pitàgores: la hipotenusa, un catet i les arrels, com a l’escala; el resultat compleix el teorema',
            perTots(Tr, (f, p) => {
                const t = Tr.problema(f, p);
                const c = { ...t.given, [t.find]: t.answer };
                return (
                    nivellDelProblema(t) === p &&
                    quadrat(c.a) === quadrat(c.b) + quadrat(c.c) &&
                    ResolucioTR.passos(Tr.pissarra(f, p)).length > 3
                );
            }) && diferentsEn(Tr, Tr.problema)
        );
        eq(
            'Pitàgores: el que ja surt fet d’un exercici a mitges, amb els càlculs',
            Tr.fets({ find: 'b', given: { a: '10', c: '6' }, answer: '8' }, LL)
                .join(' ')
                .replace(/\u00a0/g, ' '),
            'El teorema de Pitàgores: a² = b² + c². Amb els nombres: 10² = b² + 6². Els càlculs: b² = 100 − 36 = 64.'
        );
    }
    {
        const Pt = await load('js/potencies/primera-families.js');
        const { ResolucioPT } = await load('js/potencies/resolucio.js');
        const REPTES = [1, 2, 4, 3, 5];
        ok(
            'potències: els cinc reptes, en l’ordre de l’escala de la Maryam, amb la solució i la pissarra de cada un',
            perTots(
                Pt,
                (f, p) =>
                    Pt.exercici(f, p).repte === REPTES[p - 1] &&
                    Pt.solucio(f, p).length > 0 &&
                    ResolucioPT.passos(Pt.pissarra(f, p)).length > 1
            ) && diferentsEn(Pt, Pt.exercici)
        );
    }
    {
        const Se = await load('js/sistemes-equacions/primera-families.js');
        const { ResolucioSE } = await load('js/sistemes-equacions/resolucio.js');
        ok(
            'sistemes: una lletra amb coeficient 1 o −1 per aïllar-la; o un sol factor perquè en desaparegui una. Solució entera',
            perTots(Se, (f, p) => {
                const s = Se.sistema(f, p);
                const compleix = [1, 2].every(i => s[`a${i}`] * s.x0 + s[`b${i}`] * s.y0 === s[`c${i}`]);
                const [k1, k2] = s.elimEq === 1 ? [s.factor, 1] : [1, s.factor];
                const coef = (i, v) => s[`${v === 'x' ? 'a' : 'b'}${i}`];
                const pas =
                    p === 1
                        ? Math.abs(coef(s.isoEq, s.isoVar)) === 1
                        : k1 * coef(1, s.elimVar) + k2 * coef(2, s.elimVar) === 0;
                return (
                    compleix &&
                    pas &&
                    Number.isInteger(s.x0) &&
                    Number.isInteger(s.y0) &&
                    ResolucioSE.passos(s).length > 3
                );
            }) && diferentsEn(Se, Se.sistema)
        );
    }

    suite('Els textos i la pàgina');
    const { diferents, diferentsMasculi, femeni, masculi } = await load('js/primera/textos.js');
    const TEMES = {
        'equacions': [femeni, 'equació', 'Resol-la', 'una'],
        'percentatges': [masculi, 'problema', 'Resol-lo', 'un'],
        'enters': [femeni, 'operació', 'Fes-la', 'una'],
        'equacions-segon-grau': [femeni, 'equació', 'Resol-la', 'una', { complexa: diferents('equació') }],
        'fraccions': [femeni, 'operació', 'Fes-la', 'una'],
        'sistemes-equacions': [masculi, 'sistema', 'Resol-lo', 'un', { complexa: diferentsMasculi('sistema') }],
        'potencies': [masculi, 'exercici', 'Fes-lo', 'un', { complexa: diferentsMasculi('exercici') }],
        'triangle-rectangle': [masculi, 'exercici', 'Fes-lo', 'un', { complexa: diferentsMasculi('exercici') }],
        'recta': [masculi, 'exercici', 'Fes-lo', 'un', { complexa: diferentsMasculi('exercici') }],
    };
    const perAct = Object.fromEntries(
        Object.entries(TEMES).map(([act, [f, nom, fes, , canvis]]) => [act, f(nom, fes, canvis)])
    );
    ok(
        'els mateixos textos a tots els temes',
        new Set(Object.values(perAct).map(t => `${Object.keys(t.textos)} ${Object.keys(t.finals)}`)).size === 1
    );
    for (const [act, [fn, nom, fes, un]] of Object.entries(TEMES)) {
        const { textos, finals } = perAct[act];
        const { complexa, senzilla } = textos;
        const T = Object.values(textos).flat().concat(Object.values(finals));
        ok(
            `${act}: hi ha els textos, amb ${complexa.length} maneres de dir que ve ${un} ${nom} de més dificultat i ${senzilla.length}, de menys`,
            T.length > 40 && complexa.length >= 10 && senzilla.length >= 8 && new Set(T).size === T.length,
            String(T.length)
        );
        const avalua = /\bintents?\b|punts?\b|nota|examen|prova de|encert|error|malament|membre|nivell/i;
        ok(
            `${act}: cap no recorda una avaluació ni diu «membre» (S1 del David; js/paraules-maryam.js)`,
            !T.some(t => avalua.test(t)),
            T.filter(t => avalua.test(t)).join(' · ')
        );
        ok(
            `${act}: cap no entra en detalls de què té de nou, ni fa servir el masculí genèric (el David)`,
            !T.some(t =>
                /parèntesi|fracci|denominador|menys (al )?davant|signe|cosa més|augment|rebaixa|encadena|multiplica|divisi|producte|fórmula|\bjunts\b|\bplegats\b|\btots dos\b|\bsol\b/i.test(
                    t
                )
            )
        );
        const noms = ['equació', 'operació', 'problema', 'sistema', 'exercici'];
        ok(
            `${act}: diu «${un} ${nom}», i no el nom de cap altre tema`,
            T.some(t => t.includes(`${un} ${nom}`)) &&
                !T.some(t => noms.some(x => x !== nom && new RegExp(`\\b(un|una) ${x}`).test(t))) &&
                llegeix(`js/${act}/primera.js`).includes(`...${fn.name}('${nom}', '${fes}'`)
        );
        const torns = T_.perTorns('ABCD2345complexa', complexa);
        const surten = complexa.map(torns);
        ok(
            `${act}: no se’n repeteix cap fins que han sortit totes, en el mateix ordre per al mateix testimoni`,
            new Set(surten).size === complexa.length &&
                torns() === surten[0] &&
                T_.perTorns('ABCD2345complexa', complexa)() === surten[0] &&
                [...'ABCDEFGH'].some(c => T_.perTorns(c, complexa)() !== surten[0])
        );
        ok(`${act}: la pàgina en porta l’estil`, llegeix(`${act}.html`).includes('href="css/primera.css"'));
    }
    ok(
        'les dues frases són les del David',
        Object.values(perAct).every(
            ({ textos }) =>
                textos.facil === 'Això em surt fàcilment' && textos.costava === 'Això recordo que em costava'
        )
    );
    ok(
        '«Intents» i els punts no es veuen (css/primera.css)',
        /\.primera #score-display,\s*\.primera #attempts-display \{\s*display: none !important/.test(
            llegeix('css/primera.css')
        )
    );
    const eqs = llegeix('js/equacions/equacions.js');
    ok(
        'només si l’obre la Maryam: AMB_MARYAM && ?primera=1',
        /const PRIMERA = AMB_MARYAM && Primera\.demanada\(window\.location\.search\);/.test(eqs) &&
            ['percentatges', 'enters', 'equacions-segon-grau'].every(act =>
                /const PRIMERA = MODE_GUIA && !!TESTIMONI && Primera\.demanada\(window\.location\.search\);/.test(
                    llegeix(`js/${act}/${act}.js`)
                )
            )
    );

    finish('LA PRIMERA ACTIVITAT');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
