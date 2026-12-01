/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/resolucio/resolucio.js
 * ROL: Controlador de resolucio.html, l'escenari B de la «Resolució pas a pas»:
 *      l'alumne mira com es resol un exercici d'una activitat, pas a pas, a la
 *      pissarra (sense fer-lo ell). Amb el reproductor marca el ritme, i a cada
 *      pas que en té pot demanar «Vull més detall». «Ara fes-ho tu» porta a
 *      l'activitat (l'escenari A), amb el mateix nivell.
 * ARQUITECTURA:
 * - resolucio.html (sense activitat) és el PORTAL (decisió 39, el David, 01/12/2026), a partir de
 *   js/resolucio/activitats.js. A dalt, el cercador «Què vols veure resolt?» (js/resolucio/cerca.js,
 *   el de la PAU) i els filtres dels blocs (Totes · Nombres · …). A sota, «Continua on ho vas
 *   deixar» (les 3 últimes resolucions obertes, que desa al localStorage la pàgina de cada
 *   resolució) i l'índex: un bloc per tema i una línia per activitat (per ordre alfabètic): el nom
 *   (l'enllaç, al nivell 1), quants nivells té i la fletxa ▶ que desplega els nivells, cadascun amb
 *   el seu exercici de mostra (js/resolucio/mostra.js). Mentre es cerca, els resultats, amb els
 *   nivells on surt la paraula. En mode professor (el botó de la capçalera, que el navegador
 *   recorda, o ?professor=1), la taula activitat × nivell, amb «Copia l'enllaç» a cada fila. El
 *   peu, al final de la pàgina (no flota). L'obre el botó «Resolució pas a pas» d'index.html, en
 *   una pestanya nova (el David, 24/11/2026).
 * - resolucio.html?activitat=equacions&nivell=2: la resolució d'una activitat; el
 *   nivell, un dels seus (per defecte, el primer). Cada exercici és nou (el
 *   procediment de l'activitat el genera); el nivell queda a l'adreça per poder-la
 *   enllaçar. Una activitat que no en té mostra el portal.
 * - Disposició (css/resolucio.css; el David, 24/11/2026): la pàgina té el color del
 *   bloc de l'activitat (la classe tema-… a <html>) i és d'una pantalla: la pissarra
 *   ocupa tota l'alçada que queda (CSS, sense càlculs aquí) i els botons no es mouen
 *   d'un pas a l'altre. La capçalera: «← Resolucions» (el portal), el nom, «Ara fes-ho
 *   tu» i «Projectar»; el peu, flotant.
 * - El nivell es tria amb un desplegable (un listbox: fletxes, Inici/Fi, Retorn, Esc), on cada
 *   nivell porta el seu exercici de mostra (no a Fórmules STEAM); «Un altre exercici», a la línia de
 *   sota, és una acció, i «Nivell següent →» passa al següent (s'amaga a l'últim; decisió 39). Una activitat amb grups (Fórmules STEAM: les
 *   matèries) té abans uns botons per triar el grup, i el desplegable només mostra els nivells (les
 *   fórmules) d'aquell grup; a l'adreça, &nivell=<clau de la fórmula> (o &grup=<matèria>, el portal).
 * - Projectar (el mode professor, per al projector; el David, 16/11/2026): el botó
 *   «Projectar» (o ?professor=1) fa la pissarra gran (--pis-escala) a tota la pantalla
 *   i amaga el títol, el nivell, les frases i el peu; amb el botó, pantalla completa.
 *   Els passos es passen amb les fletxes, l'espai o un comandament (Re Pàg / Av Pàg).
 * - El número de l'exercici (decisió 29, la C1 de la decisió 23): cada exercici nou té un número
 *   (js/resolucio/llavor.js) que sembra l'atzar del procediment i queda a l'adreça (&exercici=48213);
 *   amb el mateix número, el mateix exercici. «Copia l'enllaç d'aquest exercici» copia aquesta
 *   adreça (sense el mode professor), per passar-la als alumnes.
 * DEPENDÈNCIES: pissarra.js, reproductor.js, activitats.js, llavor.js, mostra.js, cerca.js (i el procediment de
 *      cada activitat). KaTeX el carrega la pàgina.
 * ============================================================================
 */
import { creaPissarra, element } from '../pissarra/pissarra.js';
import { creaReproductor } from '../pissarra/reproductor.js';
import { ambLlavor, llegeixLlavor, novaLlavor } from './llavor.js';
import { ACTIVITATS, TEMES } from './activitats.js';
import { mostraNivell } from './mostra.js';
import { cercaResolucions, ressalta } from './cerca.js';
import { PROCEDIMENTS_PAU, TEMES_PAU, WEB_PAU } from './pau.js';

const $ = id => document.getElementById(id);
const zona = $('pissarra');
const lateral = $('lateral');
const unAltre = $('un-altre');
const fesHoTu = $('fes-ho-tu');
const botoProfessor = $('professor');
const botoPantalla = $('pantalla');
const titol = $('titol');

const parametres = new URLSearchParams(location.search);
const clau = parametres.get('activitat');
const activitat = Object.prototype.hasOwnProperty.call(ACTIVITATS, clau) ? ACTIVITATS[clau] : null;

const SVG_CHECK =
    '<svg class="nivell-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 8 7 12 13 4"/></svg>';
const SVG_COPIA =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/>' +
    '<path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>';

/** L'adreça d'una resolució; el nivell (un número o, a Fórmules STEAM, la clau d'una fórmula), si n'hi ha. */
const enllacActivitat = (k, nivell) =>
    `resolucio.html?activitat=${k}` + (nivell != null && nivell !== '' ? `&nivell=${encodeURIComponent(nivell)}` : '');
/** L'adreça del nivell i-èssim de la llista del registre (o del grup i-èssim, amb grups). */
const enllacNivell = (k, a, i) =>
    a.grups ? `${enllacActivitat(k)}&grup=${a.grups[i][0]}` : enllacActivitat(k, a.nivells[i][0]);
/** Els noms dels nivells del registre (o dels grups). */
const nomsNivells = a => (a.grups || a.nivells).map(n => n[1]);
const quantsNivells = a => {
    const n = (a.grups || a.nivells).length;
    return a.grups ? `${n} matèries` : n === 1 ? '1 nivell' : `${n} nivells`;
};

/** Copia un text al porta-retalls; si el navegador no ho deixa, torna false. */
async function copia(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (e) {
        return false;
    }
}

/** El que el navegador recorda (les últimes resolucions, el mode professor del portal): si no es pot, res. */
function llegeixLocal(clau) {
    try {
        return localStorage.getItem(clau);
    } catch (e) {
        return null;
    }
}
function desaLocal(clau, valor) {
    try {
        localStorage.setItem(clau, valor);
    } catch (e) {
        /* sense emmagatzematge (finestra privada…): no passa res */
    }
}
const CLAU_RECENTS = 'resolucio-recents';
const CLAU_PROFESSOR = 'resolucio-mode-professor';
const MAX_RECENTS = 3;

/** Les últimes resolucions obertes en aquest navegador: [{ clau, nivell, nom }] (nom: el del nivell). */
function llegeixRecents() {
    try {
        const r = JSON.parse(llegeixLocal(CLAU_RECENTS) || '[]');
        return Array.isArray(r)
            ? r.filter(x => x && Object.prototype.hasOwnProperty.call(ACTIVITATS, x.clau)).slice(0, MAX_RECENTS)
            : [];
    } catch (e) {
        return [];
    }
}
/** Una resolució oberta passa a ser la primera de les recents (una per activitat, amb l'últim nivell). */
function desaRecent(clau, nivell, nom) {
    const r = llegeixRecents().filter(x => x.clau !== clau);
    r.unshift({ clau, nivell, nom });
    desaLocal(CLAU_RECENTS, JSON.stringify(r.slice(0, MAX_RECENTS)));
}

/** Dibuixa la mostra d'un nivell (js/resolucio/mostra.js): una fórmula amb KaTeX o text pla. */
function pintaMostra(caixa, mostra) {
    if (!mostra) return;
    if (mostra.tex && typeof katex !== 'undefined')
        katex.render(mostra.tex, caixa, { throwOnError: false, displayMode: false });
    else caixa.textContent = mostra.tex || mostra.text;
}

/** Les activitats d'un bloc, per ordre alfabètic (decisió 39, O2 del David: «sempre per ordre alfabètic»). */
const activitatsDe = tema =>
    Object.entries(ACTIVITATS)
        .filter(([, a]) => a.tema === tema)
        .sort(([, a], [, b]) => a.nom.localeCompare(b.nom, 'ca'));

/**
 * Una línia de l'índex: el nom (l'enllaç, al primer nivell), quants nivells té i la fletxa ▶ que desplega els
 * nivells, cadascun amb el seu exercici de mostra (es calcula el primer cop que es desplega: cal el procediment).
 */
function filaActivitat(k, a) {
    const llista = element('ol', { class: 'fila-nivells', id: `nivells-${k}`, hidden: '' });
    const mostres = nomsNivells(a).map((nom, i) => {
        const mostra = element('span', { class: 'fila-mostra' });
        llista.append(
            element('li', {}, [
                element('a', { href: enllacNivell(k, a, i) }, [
                    element('span', { class: 'fila-num', text: String(i + 1) }),
                    element('span', { class: 'fila-nivell', text: nom }),
                    mostra,
                ]),
            ])
        );
        return mostra;
    });
    const obre = element('button', {
        'type': 'button',
        'class': 'fila-obre',
        'aria-expanded': 'false',
        'aria-controls': llista.id,
        'aria-label': `Nivells de ${a.nom}`,
        'html':
            '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" ' +
            'stroke-linejoin="round" aria-hidden="true"><polyline points="8 5 13 10 8 15"/></svg>',
    });
    let carregat = false;
    obre.addEventListener('click', async () => {
        const obert = obre.getAttribute('aria-expanded') === 'true';
        obre.setAttribute('aria-expanded', String(!obert));
        llista.hidden = obert;
        if (obert || carregat || a.grups) return;
        carregat = true;
        try {
            const procediment = await a.carrega();
            a.nivells.forEach(([v], i) => pintaMostra(mostres[i], mostraNivell(a, procediment, v)));
        } catch (e) {
            /* sense mostres: els noms ja hi són */
        }
    });
    return element('li', { 'class': 'fila', 'title': a.frase, 'data-tema': a.tema, 'data-curs': cursDe(a) }, [
        element('a', { class: 'fila-nom', href: enllacActivitat(k) }, [
            a.nom,
            // Les pissarres de Batxillerat porten una marca al costat del nom (la decisió dels logaritmes)
            a.batxillerat ? element('span', { class: 'marca-batx', text: 'Batxillerat' }) : null,
        ]),
        element('span', { class: 'fila-quants', text: quantsNivells(a) }),
        obre,
        llista,
    ]);
}

/** El curs d'una activitat (el filtre «ESO · Batxillerat»): les que porten la marca, Batxillerat. */
const cursDe = a => (a.batxillerat ? 'batx' : 'eso');

/** El tema de Step Quiz d'un bloc de la PAU (el filtre de bloc que el mostra) i el nom del bloc. */
const temaPau = bloc => TEMES_PAU.find(([b]) => b === bloc)[2];
const nomBlocPau = bloc => TEMES_PAU.find(([b]) => b === bloc)[1];
/** Els procediments de la PAU d'un bloc, per ordre alfabètic. */
const procedimentsDe = bloc =>
    Object.entries(PROCEDIMENTS_PAU)
        .filter(([, pr]) => pr.bloc === bloc)
        .sort(([, a], [, b]) => a.nom.localeCompare(b.nom, 'ca'));
/** L'enllaç a un procediment de la PAU: un altre web, en una pestanya nova (decisió 40). */
const enllacPau = (f, attrs = {}) =>
    element('a', { ...attrs, href: WEB_PAU + f, target: '_blank', rel: 'noopener' }, [
        PROCEDIMENTS_PAU[f].nom,
        element('span', { class: 'visualment-amagat', text: " (s'obre en una pestanya nova)" }),
    ]);

/** Una línia d'un procediment de la PAU: només l'enllaç (els problemes es trien a la pàgina de la PAU). */
function filaPau(f) {
    return element(
        'li',
        { 'class': 'fila fila-pau', 'data-tema': temaPau(PROCEDIMENTS_PAU[f].bloc), 'data-curs': 'batx' },
        [
            enllacPau(f, { class: 'fila-nom' }),
            element('span', { 'class': 'fila-quants', 'aria-hidden': 'true', 'text': 'PAU ↗' }),
        ]
    );
}

/**
 * L'índex: un bloc per tema (amb el seu color), en l'ordre de TEMES, i una línia per activitat; a sota, la secció
 * «Batxillerat · PAU» (decisió 40), amb els quatre blocs de la PAU i els seus colors.
 */
function fesIndex() {
    const pau = TEMES_PAU.map(([bloc, nom]) =>
        element('section', { 'class': `bloc bloc-pau tema-${temaPau(bloc)}`, 'aria-label': `PAU: ${nom}` }, [
            element('h2', { class: 'bloc-titol', text: nom }),
            element(
                'ul',
                { class: 'bloc-llista' },
                procedimentsDe(bloc).map(([f]) => filaPau(f))
            ),
        ])
    );
    return [
        ...indexEso(),
        element('div', { class: 'index-seccio' }, [
            element('h2', { text: 'Batxillerat · PAU' }),
            element('p', { text: 'Els procediments pas a pas de pau.step-quiz.net (s’obren en una pestanya nova).' }),
        ]),
        ...pau,
    ];
}

function indexEso() {
    return TEMES.map(([tema, nom]) => {
        const activitats = activitatsDe(tema);
        if (!activitats.length) return null;
        return element('section', { 'class': `bloc tema-${tema}`, 'data-tema': tema, 'aria-label': nom }, [
            element('h2', { class: 'bloc-titol', text: nom }),
            element(
                'ul',
                { class: 'bloc-llista' },
                activitats.map(([k, a]) => filaActivitat(k, a))
            ),
        ]);
    }).filter(Boolean);
}

/** El botó «Copia l'enllaç» d'una resolució (mode professor): copia l'adreça sencera (k: la clau o una adreça). */
function botoCopia(k) {
    const b = element('button', {
        type: 'button',
        class: 'copia',
        html: `${SVG_COPIA}<span>Copia l'enllaç</span>`,
        title: "Copia l'enllaç d'aquesta resolució per passar-lo als alumnes",
    });
    b.addEventListener('click', async () => {
        const url = /^https:/.test(k) ? k : new URL(enllacActivitat(k), location.href).href;
        const text = b.querySelector('span');
        text.textContent = (await copia(url)) ? 'Copiat ✓' : url;
        setTimeout(() => (text.textContent = "Copia l'enllaç"), 2500);
    });
    return b;
}

/**
 * La taula del mode professor (decisió 39, P5): una fila per activitat i una casella numerada per nivell (un
 * enllaç); el nom del nivell surt a sota en passar-hi el ratolí o amb el focus. Al final, «Copia l'enllaç».
 */
function fesTaula() {
    const max = Math.max(...Object.values(ACTIVITATS).map(a => (a.grups || a.nivells).length));
    const peu = element('p', {
        class: 'taula-peu',
        text: 'Passa el ratolí per un número per veure el nom del nivell. Cada número obre aquell nivell.',
    });
    const taula = element('table', { class: 'taula' }, [
        element('caption', { class: 'visualment-amagat', text: 'Les resolucions i els seus nivells' }),
        element('thead', {}, [
            element('tr', {}, [
                element('th', { scope: 'col', text: 'Activitat' }),
                element('th', { scope: 'col', colspan: String(max), class: 'taula-nivells', text: 'Nivells' }),
                element('th', { scope: 'col', class: 'visualment-amagat', text: 'Enllaç' }),
            ]),
        ]),
    ]);
    for (const [tema, nom] of TEMES) {
        const activitats = activitatsDe(tema);
        if (!activitats.length) continue;
        const cos = element('tbody', { 'class': `tema-${tema}`, 'data-tema': tema }, [
            element('tr', { class: 'taula-bloc' }, [element('th', { colspan: String(max + 2), text: nom })]),
        ]);
        for (const [k, a] of activitats) {
            const noms = nomsNivells(a);
            const fila = element('tr', { 'data-tema': a.tema, 'data-curs': cursDe(a) }, [
                element('th', { scope: 'row' }, [element('a', { href: enllacActivitat(k), text: a.nom })]),
            ]);
            for (let i = 0; i < max; i++) {
                const cel = element('td', { class: 'taula-cel' });
                if (i < noms.length) {
                    const enllac = element('a', {
                        'href': enllacNivell(k, a, i),
                        'title': noms[i],
                        'aria-label': `${a.nom}, ${a.grups ? 'matèria' : 'nivell'} ${i + 1}: ${noms[i]}`,
                        'text': String(i + 1),
                    });
                    const mostra = () => peu.replaceChildren(element('b', { text: a.nom }), ` · ${i + 1} · ${noms[i]}`);
                    enllac.addEventListener('mouseenter', mostra);
                    enllac.addEventListener('focus', mostra);
                    cel.append(enllac);
                }
                fila.append(cel);
            }
            fila.append(element('td', { class: 'taula-copia' }, [botoCopia(k)]));
            cos.append(fila);
        }
        taula.append(cos);
    }
    // Els procediments de la PAU (decisió 40): sense nivells, amb «Copia l'enllaç»
    for (const [bloc, nom] of TEMES_PAU) {
        const cos = element('tbody', { class: `tema-${temaPau(bloc)}` }, [
            element('tr', { class: 'taula-bloc' }, [element('th', { colspan: String(max + 2), text: `PAU · ${nom}` })]),
        ]);
        for (const [f] of procedimentsDe(bloc))
            cos.append(
                element('tr', { 'data-tema': temaPau(bloc), 'data-curs': 'batx' }, [
                    element('th', { scope: 'row' }, [enllacPau(f)]),
                    element('td', { colspan: String(max), class: 'taula-pau', text: 'PAU ↗' }),
                    element('td', { class: 'taula-copia' }, [botoCopia(WEB_PAU + f)]),
                ])
            );
        taula.append(cos);
    }
    return [element('div', { class: 'taula-embolcall' }, [taula]), peu];
}

/**
 * El portal (decisió 39, el David, 01/12/2026). A dalt, el cercador (js/resolucio/cerca.js) i els filtres dels
 * blocs; a sota, les últimes resolucions obertes en aquest navegador i l'índex, o, mentre es cerca, els resultats
 * (cada un amb els nivells on surt la paraula). En mode professor (el botó de la capçalera, que el navegador
 * recorda, o ?professor=1), la taula activitat × nivell en lloc de l'índex, amb «Copia l'enllaç».
 */
function portal() {
    document.body.classList.add('portal');
    $('portal').hidden = false;
    const index = $('index');
    const taula = $('taula');
    const resultats = $('resultats');
    const recents = $('recents');
    const cerca = $('cerca');
    const botoMode = $('mode-professor');
    let filtre = 'totes';
    let curs = 'tots';
    index.replaceChildren(...fesIndex());
    // Per al cercador: les activitats i, amb la clau «pau:<fitxer>», els procediments de la PAU (sense nivells)
    const cercables = { ...ACTIVITATS };
    for (const [f, pr] of Object.entries(PROCEDIMENTS_PAU))
        cercables[`pau:${f}`] = {
            nom: pr.nom,
            frase: `PAU ${nomBlocPau(pr.bloc)}`,
            mots: pr.mots,
            tema: temaPau(pr.bloc),
            nivells: [],
            batxillerat: true,
            pau: f,
        };
    const passa = el => (filtre === 'totes' || el.tema === filtre) && (curs === 'tots' || el.curs === curs);

    // Les últimes resolucions (les desa la pàgina de cada resolució)
    const ultimes = llegeixRecents();
    $('recents-llista').replaceChildren(
        ...ultimes.map(r => {
            const a = ACTIVITATS[r.clau];
            return element('a', { class: `recent tema-${a.tema}`, href: enllacActivitat(r.clau, r.nivell) }, [
                element('b', { text: a.nom }),
                element('span', { text: String(r.nom || '') }),
            ]);
        })
    );

    // Els filtres: «Totes» i un per bloc (decisió 39, C5)
    const filtres = [
        ['totes', 'Totes'],
        ...TEMES.filter(([t]) => activitatsDe(t).length).map(([t, , curt]) => [t, curt]),
    ];
    const botonsFiltre = filtres.map(([t, nom]) => {
        const b = element('button', { 'type': 'button', 'class': 'filtre', 'data-tema': t, 'text': nom });
        b.addEventListener('click', () => {
            filtre = t;
            pinta();
        });
        return b;
    });
    // El curs (decisió 40): Tots · ESO · Batxillerat
    const botonsCurs = [
        ['tots', 'Tots els cursos'],
        ['eso', 'ESO'],
        ['batx', 'Batxillerat'],
    ].map(([c, nom]) => {
        const b = element('button', { 'type': 'button', 'class': 'filtre filtre-curs', 'data-curs': c, 'text': nom });
        b.addEventListener('click', () => {
            curs = c;
            pinta();
        });
        return b;
    });
    $('filtres').replaceChildren(
        element('div', { 'class': 'filtres-grup', 'role': 'group', 'aria-label': 'Curs' }, botonsCurs),
        element('div', { 'class': 'filtres-grup', 'role': 'group', 'aria-label': 'Bloc' }, botonsFiltre)
    );

    function pintaResultats(q) {
        const { termes, resultats: trobats } = cercaResolucions(q, cercables, TEMES);
        const visibles = trobats.filter(r => passa({ tema: r.activitat.tema, curs: cursDe(r.activitat) }));
        resultats.replaceChildren(
            element('p', {
                class: 'resultats-resum',
                text: visibles.length
                    ? `${visibles.length} ${visibles.length === 1 ? 'resolució' : 'resolucions'} amb «${q.trim()}»`
                    : `Cap resolució amb «${q.trim()}».`,
            })
        );
        for (const { clau: k, activitat: a, nivells } of visibles) {
            const nom = element('span', { html: ressalta(a.nom, termes) });
            if (a.pau) {
                resultats.append(
                    element('div', { class: `resultat tema-${a.tema}` }, [
                        element(
                            'a',
                            { class: 'resultat-nom', href: WEB_PAU + a.pau, target: '_blank', rel: 'noopener' },
                            [
                                nom,
                                element('small', {
                                    text: `Batxillerat · PAU · ${nomBlocPau(PROCEDIMENTS_PAU[a.pau].bloc)} ↗`,
                                }),
                            ]
                        ),
                    ])
                );
                continue;
            }
            const noms = nomsNivells(a);
            resultats.append(
                element('div', { class: `resultat tema-${a.tema}` }, [
                    element('a', { class: 'resultat-nom', href: enllacActivitat(k) }, [
                        nom,
                        element('small', { text: `${TEMES.find(([t]) => t === a.tema)[1]} · ${quantsNivells(a)}` }),
                    ]),
                    nivells.length
                        ? element(
                              'div',
                              { class: 'resultat-nivells' },
                              nivells.map(i =>
                                  element('a', {
                                      class: 'resultat-nivell',
                                      href: enllacNivell(k, a, i),
                                      html: `<b>${i + 1}</b><span>${ressalta(noms[i], termes)}</span>`,
                                  })
                              )
                          )
                        : null,
                ])
            );
        }
    }

    function pinta() {
        const q = cerca.value;
        const cercant = q.trim().length >= 2;
        const professor = document.body.classList.contains('mode-professor');
        botonsFiltre.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tema === filtre)));
        botonsCurs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.curs === curs)));
        if (professor && !taula.childElementCount) taula.replaceChildren(...fesTaula());
        resultats.hidden = !cercant;
        recents.hidden = cercant || !ultimes.length;
        index.hidden = cercant || professor;
        taula.hidden = cercant || !professor;
        // Els filtres de curs i de bloc, línia a línia; un bloc sense cap línia visible s'amaga
        for (const fila of [...index.querySelectorAll('.fila'), ...taula.querySelectorAll('tr[data-tema]')])
            fila.hidden = !passa(fila.dataset);
        for (const bloc of [...index.querySelectorAll('.bloc'), ...taula.querySelectorAll('tbody')])
            bloc.hidden = ![...bloc.querySelectorAll('.fila, tr[data-tema]')].some(f => !f.hidden);
        index.querySelector('.index-seccio').hidden = ![...index.querySelectorAll('.bloc-pau')].some(b => !b.hidden);
        if (cercant) pintaResultats(q);
    }

    cerca.addEventListener('input', pinta);
    cerca.addEventListener('keydown', e => {
        if (e.key === 'Escape' && cerca.value) {
            cerca.value = '';
            pinta();
        }
    });

    // El mode professor: ?professor=1 o el que recorda el navegador
    function posaMode(actiu) {
        document.body.classList.toggle('mode-professor', actiu);
        botoMode.setAttribute('aria-pressed', String(actiu));
        botoMode.textContent = actiu ? 'Surt del mode professor' : 'Mode professor';
        pinta();
    }
    botoMode.hidden = false;
    botoMode.addEventListener('click', () => {
        const actiu = !document.body.classList.contains('mode-professor');
        desaLocal(CLAU_PROFESSOR, actiu ? '1' : '0');
        posaMode(actiu);
    });
    posaMode(parametres.get('professor') === '1' || llegeixLocal(CLAU_PROFESSOR) === '1');
}

/**
 * El desplegable del nivell (un listbox, com els menús de l'índex): el botó en mostra el número i el nom; la
 * llista s'obre cap amunt si a sota no hi cap. tria(valor) es crida quan l'alumne en tria un. Amb grups (les
 * matèries de Fórmules STEAM), cada nivell és [valor, nom, grup] i la llista només mostra els del grup triat
 * (posaGrup); aleshores el valor és una clau (no un número) i el botó no en mostra el número.
 */
function creaNivells(nivells, tria) {
    const caixa = $('nivell');
    const boto = $('nivell-boto');
    const llista = $('nivells');
    const ambNumero = nivells.every(([v]) => typeof v === 'number');
    let actual = nivells[0][0];
    let grup = nivells[0][2];
    let actiu = 0; // l'opció ressaltada amb el teclat (posició dins de les visibles)
    const opcions = nivells.map(([valor, nom], i) => {
        const o = element('div', {
            'class': 'nivell-opcio',
            'role': 'option',
            'id': `nivell-op-${i}`,
            'data-nivell': valor,
            'aria-selected': 'false',
        });
        if (ambNumero) o.append(element('span', { class: 'nivell-num', text: String(valor) }));
        // El nom i, a sota, l'exercici de mostra (decisió 39, C2), que s'hi posa després (mostres())
        o.append(element('span', { class: 'nivell-text' }, [element('span', { text: nom })]));
        o.insertAdjacentHTML('beforeend', SVG_CHECK);
        o.addEventListener('click', () => escull(i));
        llista.append(o);
        return o;
    });
    $('nivell-num').hidden = !ambNumero;
    const visibles = () => opcions.filter((o, i) => nivells[i][2] === grup);
    const obert = () => !llista.hidden;
    function ressalta(k) {
        const vs = visibles();
        actiu = (k + vs.length) % vs.length;
        opcions.forEach(o => o.classList.toggle('actiu', o === vs[actiu]));
        llista.setAttribute('aria-activedescendant', vs[actiu].id);
        vs[actiu].scrollIntoView({ block: 'nearest' });
    }
    function obre() {
        llista.hidden = false;
        caixa.classList.add('obert');
        boto.setAttribute('aria-expanded', 'true');
        // Cap amunt si a sota no hi cap (la columna de l'esquerra a les pantalles grans, el mòbil)
        caixa.classList.remove('amunt');
        const r = boto.getBoundingClientRect();
        const alt = llista.offsetHeight;
        if (innerHeight - r.bottom < alt + 70 && r.top > innerHeight - r.bottom) caixa.classList.add('amunt');
        ressalta(
            Math.max(
                0,
                visibles().findIndex(o => o.dataset.nivell === String(actual))
            )
        );
        llista.focus();
    }
    function tanca(tornaAlBoto = true) {
        if (!obert()) return;
        llista.hidden = true;
        caixa.classList.remove('obert');
        boto.setAttribute('aria-expanded', 'false');
        if (tornaAlBoto) boto.focus();
    }
    function escull(i) {
        tanca();
        tria(nivells[i][0]);
    }
    const esculVisible = k => escull(opcions.indexOf(visibles()[k]));
    boto.addEventListener('click', () => (obert() ? tanca() : obre()));
    boto.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            obre();
        }
    });
    llista.addEventListener('keydown', e => {
        const tecles = {
            'ArrowDown': () => ressalta(actiu + 1),
            'ArrowUp': () => ressalta(actiu - 1),
            'Home': () => ressalta(0),
            'End': () => ressalta(visibles().length - 1),
            'Enter': () => esculVisible(actiu),
            ' ': () => esculVisible(actiu),
            'Escape': () => tanca(),
            'Tab': () => tanca(false),
        };
        if (!tecles[e.key]) return;
        if (e.key !== 'Tab') e.preventDefault();
        tecles[e.key]();
    });
    document.addEventListener('click', e => {
        if (!caixa.contains(e.target)) tanca(false);
    });
    return {
        /** Posa sota el nom de cada nivell el seu exercici de mostra (mostraDe(valor) → { tex } | { text } | null). */
        mostres(mostraDe) {
            opcions.forEach((o, i) => {
                const caixa = element('span', { class: 'nivell-mostra' });
                pintaMostra(caixa, mostraDe(nivells[i][0]));
                if (caixa.childNodes.length) o.querySelector('.nivell-text').append(caixa);
            });
        },
        /** Marca el nivell que es veu (al botó i a la llista); amb grups, la llista passa al seu grup. */
        posa(valor) {
            actual = valor;
            const i = nivells.findIndex(([v]) => v === valor);
            grup = nivells[i][2];
            opcions.forEach((o, j) => (o.hidden = nivells[j][2] !== grup));
            $('nivell-num').textContent = String(valor);
            $('nivell-nom').textContent = nivells[i][1];
            opcions.forEach((o, j) => o.setAttribute('aria-selected', String(j === i)));
        },
    };
}

/**
 * Els grups (les matèries de Fórmules STEAM): uns botons enganxats, abans del desplegable. tria(clau) es crida
 * quan l'alumne en tria un; posa(clau) marca el que es veu.
 */
function creaGrups(grups, tria) {
    const caixa = $('grups');
    caixa.hidden = false;
    const botons = grups.map(([k, nom]) => {
        const b = element('button', {
            'type': 'button',
            'class': 'grup',
            'role': 'radio',
            'data-grup': k,
            'text': nom,
        });
        b.addEventListener('click', () => tria(k));
        caixa.append(b);
        return b;
    });
    return {
        posa(k) {
            for (const b of botons) b.setAttribute('aria-checked', String(b.dataset.grup === k));
        },
    };
}

async function inicia() {
    document.body.classList.add('activitat');
    if (activitat.tema) document.documentElement.classList.add('tema-' + activitat.tema);
    $('resolucio').hidden = false;
    $('torna').href = 'resolucio.html';
    $('torna').setAttribute('aria-label', 'Totes les resolucions');
    $('torna-text').textContent = 'Resolucions';
    titol.replaceChildren(activitat.nom, element('span', { class: 'cap-sub', text: ' · resolució pas a pas' }));
    document.title = `Resolució pas a pas — ${activitat.nom}`;
    if (typeof katex === 'undefined') {
        zona.textContent =
            "No s'ha pogut carregar KaTeX, la biblioteca que dibuixa les fórmules. Torna a carregar la pàgina.";
        return;
    }
    const procediment = await activitat.carrega();
    // Els nivells: els del registre o, amb grups, els del procediment ([valor, nom, grup]). A l'adreça, el valor
    // (un número o una clau) o, amb grups, només el grup (el primer nivell d'aquell grup).
    const nivells = activitat.nivells || procediment.NIVELLS;
    const demanat = parametres.get('nivell');
    const delGrup = activitat.grups && nivells.find(n => n[2] === parametres.get('grup'));
    let nivell = (nivells.find(([v]) => String(v) === demanat) || delGrup || nivells[0])[0];
    const grupDe = v => (nivells.find(([x]) => x === v) || [])[2];
    // Els paràmetres de l'adreça que fa servir el procediment (p. ex. &lletres=2 d'Expressions algebraiques)
    const opcions = Object.fromEntries(
        (activitat.opcions || []).map(k => [k, parametres.get(k)]).filter(([, v]) => v !== null && v !== '')
    );
    const ambOpcions = Object.entries(opcions)
        .map(([k, v]) => `&${k}=${encodeURIComponent(v)}`)
        .join('');

    fesHoTu.hidden = false;
    botoProfessor.hidden = false;
    const pissarra = creaPissarra(zona, { files: 40 });
    const reproductor = creaReproductor(zona, pissarra, { teclat: true, dalt: true });
    // El pas i els botons van a la columna de l'esquerra, a sobre del nivell (resolucio.html)
    lateral.prepend(zona.querySelector('.pis-explicacio-fila'), reproductor.element);

    const triaNivell = creaNivells(nivells, valor => {
        if (pissarra.ocupat) return;
        nivell = valor;
        nouExercici();
    });
    // Amb grups, primer el grup (la matèria) i després el nivell (la fórmula): triar un grup en mostra el primer
    const triaGrup = activitat.grups
        ? creaGrups(activitat.grups, k => {
              if (pissarra.ocupat || k === grupDe(nivell)) return;
              nivell = nivells.find(n => n[2] === k)[0];
              nouExercici();
          })
        : null;
    if (activitat.grups) $('nivell-etiqueta').textContent = 'Fórmula';
    // «Nivell següent →» (decisió 39, C1): el portal ja no mostra els nivells; a l'últim, s'amaga
    const botoSeguent = $('nivell-seguent');
    if (activitat.grups) botoSeguent.textContent = 'Fórmula següent →';
    const posicio = () => nivells.findIndex(([v]) => v === nivell);
    botoSeguent.addEventListener('click', () => {
        const i = posicio();
        if (pissarra.ocupat || i < 0 || i >= nivells.length - 1) return;
        nivell = nivells[i + 1][0];
        nouExercici();
    });

    // El número de l'exercici: el de l'adreça (el primer cop) o un de nou
    let llavor = llegeixLlavor(parametres.get('exercici'));
    /** Un exercici nou del nivell, amb el detall tancat; el nivell i el número queden a l'adreça. */
    function nouExercici() {
        reproductor.atura();
        const n = llavor ?? novaLlavor();
        llavor = null;
        numero = n;
        // L'atzar del procediment, sembrat amb el número: el mateix número, el mateix exercici (i els mateixos passos)
        // (les opcions, només a les activitats que en tenen: el segon paràmetre d'altres procediments és un altre)
        const exercici = ambLlavor(n, () =>
            activitat.opcions ? procediment.exercici(nivell, opcions) : procediment.exercici(nivell)
        );
        reproductor.carrega(oberts => ambLlavor(n, () => procediment.passos(exercici, { oberts })));
        triaNivell.posa(nivell);
        if (triaGrup) triaGrup.posa(grupDe(nivell));
        botoSeguent.hidden = posicio() >= nivells.length - 1;
        // Per a «Continua on ho vas deixar» del portal
        desaRecent(clau, nivell, (nivells[posicio()] || [])[1]);
        fesHoTu.href = activitat.enllac
            ? activitat.enllac(nivell, grupDe(nivell), opcions)
            : `${activitat.pagina}?nivell=${nivell}`;
        posaAdreca();
    }
    let numero = null;
    /** L'enllaç d'aquest exercici: l'activitat, el nivell i el número. */
    const enllacExercici = () =>
        `${location.pathname}?activitat=${clau}&nivell=${encodeURIComponent(nivell)}${ambOpcions}&exercici=${numero}`;
    /** L'adreça diu l'activitat, el nivell, el número i, si hi és, el mode professor (per poder-la enllaçar). */
    function posaAdreca() {
        const professor = document.body.classList.contains('professor') ? '&professor=1' : '';
        try {
            history.replaceState(null, '', enllacExercici() + professor);
        } catch (e) {
            /* alguns visors no deixen canviar l'adreça */
        }
    }
    unAltre.addEventListener('click', () => {
        if (!pissarra.ocupat) nouExercici();
    });
    const botoExercici = $('copia-exercici');
    botoExercici.addEventListener('click', async () => {
        const url = new URL(enllacExercici(), location.href).href;
        const text = $('copia-exercici-text');
        text.textContent = (await copia(url)) ? 'Copiat ✓' : url;
        setTimeout(() => (text.textContent = "Copia l'enllaç d'aquest exercici"), 2500);
    });

    // Projectar (el mode professor, per al projector): la pissarra gran, sense les frases. En entrar-hi amb el botó,
    // pantalla completa (el navegador només la deixa demanar després d'un clic); amb ?professor=1, el botó
    // «Pantalla completa». Esc surt de la pantalla completa; el botó, del mode.
    const enPantalla = () => Boolean(document.fullscreenElement);
    function posaProfessor(actiu, { pantalla = false } = {}) {
        document.body.classList.toggle('professor', actiu);
        botoProfessor.setAttribute('aria-pressed', String(actiu));
        botoProfessor.textContent = actiu ? 'Deixa de projectar' : 'Projectar';
        if (pantalla && actiu && !enPantalla() && document.documentElement.requestFullscreen)
            document.documentElement.requestFullscreen().catch(() => {});
        if (!actiu && enPantalla() && document.exitFullscreen) document.exitFullscreen().catch(() => {});
        botoPantalla.hidden = !actiu || enPantalla() || !document.documentElement.requestFullscreen;
        posaAdreca();
        pissarra.reajusta();
    }
    botoProfessor.addEventListener('click', () =>
        posaProfessor(!document.body.classList.contains('professor'), { pantalla: true })
    );
    botoPantalla.addEventListener('click', () => posaProfessor(true, { pantalla: true }));
    document.addEventListener('fullscreenchange', () => {
        botoPantalla.hidden = !document.body.classList.contains('professor') || enPantalla();
        pissarra.reajusta();
    });

    nouExercici();
    if (parametres.get('professor') === '1') posaProfessor(true);
    // L'exercici de mostra de cada nivell, al desplegable (sense les fórmules de Fórmules STEAM: els enunciats són
    // llargs), després de dibuixar el primer exercici
    if (!activitat.grups) setTimeout(() => triaNivell.mostres(v => mostraNivell(activitat, procediment, v)), 0);
    // Per a les proves amb el navegador (tests/navegador/prova-pissarra.js)
    window.resolucio = Object.freeze({ pissarra, reproductor, nouExercici, numero: () => numero });
}

if (activitat) inicia();
else portal();
