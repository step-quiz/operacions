/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/mitjana/resolucio.js
 * ROL: «Resolució pas a pas» de «Mitjana aritmètica» (escenari B, resolucio.html?activitat=mitjana).
 *      Decisions del David (30/11/2026, revisió «Pissarra A7 · Mitjana aritmètica» i un diàleg;
 *      docs/pissarra/STATE.md decisió 35).
 * ARQUITECTURA:
 * - Mòdul PUR (sense DOM), exportat com a ResolucioMI. exercici(nivell): les preguntes de l'activitat
 *   (question-bank.js): nivell 1, la nota mitjana del trimestre (mitjana aritmètica); nivell 2, la nota final
 *   d'una matèria, on cada examen o treball té un pes en %.
 * - La primera línia és l'enunciat amb la taula de l'activitat (HTML; les notes, els pesos i els productes en
 *   colors: cami0, cami1, cami2). La taula no canvia de mida (R4): totes les caselles hi són des del principi i
 *   s'omplen (H.canvia de la primera línia; els nombres hi volen amb extra.fusiona, perquè són de la mateixa
 *   línia). Ponderada: una fila per pas a la columna «Nota · pes», la suma dels productes i la dels pesos.
 *   Aritmètica: la suma de les notes i, en un pas a part, quantes n'hi ha.
 * - Després, en TeX i sense x̄ (el David: amb paraules): Mitjana = suma / nombre (o / suma dels pesos), i el
 *   resultat (exacte si té dos decimals o menys; si no, ≈ amb dos decimals, com a l'activitat).
 * - Ponderada: la comparació amb la mitjana sense pesos (decisió del David: «ha de quedar MOLT clara»): una
 *   línia «Sense pesos = (7 + 5,5 + 8) / 3 ≈ 6,83», les notes volant de la taula, i una altra que compara les
 *   dues mitjanes (marques solucio i tria), amb la frase de cap on mouen la mitjana les notes que pesen més.
 * - Sense «Vull més detall» (P7).
 * - Els càlculs, en centèsimes enteres (les notes són quarts: 7,25 · 100 = 725), per no arrossegar errors.
 * DEPENDÈNCIES: pissarra/formules.js, mitjana/question-bank.js.
 * ============================================================================
 */
import { fraccio, guio, historial, P, pintaTex } from '../pissarra/formules.js';
import { QuestionBank } from './question-bank.js';

export const ResolucioMI = (() => {
    const NIVELLS = Object.freeze([1, 2]);

    function exercici(nivell = 1) {
        const nv = Number(nivell) === 2 ? 2 : 1;
        const q = nv === 2 ? QuestionBank.generateWeightedMean() : QuestionBank.generateSimpleMean();
        return {
            nivell: nv,
            ponderada: nv === 2,
            context: q.context,
            files: q.rows.map(r => ({ nom: r.label, nota: r.value, pes: r.weight })),
            materia: q.dades && q.dades.materia,
        };
    }

    // ---- NOMBRES (en centèsimes enteres) ----
    const cent = x => Math.round(x * 100);
    /** Un nombre de centèsimes en text: 725 → «7,25», 750 → «7,5», 700 → «7». */
    function text(c) {
        const neg = c < 0;
        const a = Math.abs(c);
        let s = String(Math.floor(a / 100));
        const d = String(a % 100)
            .padStart(2, '0')
            .replace(/0+$/, '');
        if (d) s += ',' + d;
        return (neg ? '-' : '') + s;
    }
    const tex = c => text(c).replace(',', '{,}');
    /** Un quocient num/den (de centèsimes) amb dos decimals: { c (centèsimes arrodonides), exacte }. */
    function divideix(num, den) {
        return { c: Math.round(num / den), exacte: num % den === 0 };
    }
    /** Els decimals de més d'una divisió (per a la frase): 6,4575. */
    function textLlarg(num, den) {
        const v = num / den / 100;
        return String(Math.round(v * 1e6) / 1e6).replace('.', ',');
    }

    // ---- EL PINTOR ----
    function pinta(l, clauDe) {
        if (Array.isArray(l)) return pintaTex(l, clauDe);
        return l.pinta(clauDe);
    }
    const escapa = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    /**
     * L'enunciat i la taula. estat: { productes (quants n'hi ha d'escrits), sumaNotes, compte, sumaProd,
     * sumaPes }. Les caselles buides hi són des del principi (la taula no canvia de mida).
     */
    function taula(ex, estat) {
        return {
            taula: true,
            pinta: clauDe => {
                const cel = (id, valor, marca) =>
                    valor === null
                        ? '<td class="pis-mi-num"></td>'
                        : `<td class="pis-mi-num"><span data-k="${clauDe(id)}"${marca ? ` data-marca="${marca}"` : ''}>${escapa(valor)}</span></td>`;
                const cap = ex.ponderada
                    ? '<tr><th>Activitat</th><th>Nota</th><th>Pes (%)</th><th>Nota · pes</th></tr>'
                    : '<tr><th>Matèria</th><th>Nota</th></tr>';
                const files = ex.files.map((f, i) => {
                    let h = `<tr><td>${escapa(f.nom)}</td>${cel('n' + i, text(cent(f.nota)), 'cami0')}`;
                    if (ex.ponderada)
                        h +=
                            cel('w' + i, String(f.pes), 'cami1') +
                            cel('p' + i, i < estat.productes ? text(cent(f.nota) * f.pes) : null, 'cami2');
                    return h + '</tr>';
                });
                const sumaNotes = ex.files.reduce((s, f) => s + cent(f.nota), 0);
                const sumaProd = ex.files.reduce((s, f) => s + cent(f.nota) * f.pes, 0);
                const sumaPes = ex.files.reduce((s, f) => s + (f.pes || 0), 0);
                let peu;
                if (ex.ponderada)
                    peu =
                        '<tr class="pis-mi-total"><td>Suma</td><td class="pis-mi-num"></td>' +
                        cel('tw', estat.sumaPes ? String(sumaPes) : null, 'cami1') +
                        cel('tp', estat.sumaProd ? text(sumaProd) : null, 'cami2') +
                        '</tr>';
                else
                    peu =
                        `<tr class="pis-mi-total"><td>Suma</td>${cel('tn', estat.sumaNotes ? text(sumaNotes) : null, 'cami0')}</tr>` +
                        `<tr class="pis-mi-total"><td>Nombre de notes</td>${cel('tc', estat.compte ? String(ex.files.length) : null, '')}</tr>`;
                const pregunta = ex.ponderada
                    ? `Calcula la <strong>nota final</strong>, on cada examen o treball té un pes diferent en %.`
                    : 'Calcula la <strong>nota mitjana del trimestre</strong>.';
                return (
                    `<div class="pis-mi"><p class="pis-mi-context">${ex.context}</p>` +
                    `<table class="pis-mi-taula"><thead>${cap}</thead><tbody>${files.join('')}${peu}</tbody></table>` +
                    `<p class="pis-mi-pregunta">${pregunta}</p></div>`
                );
            },
        };
    }

    // ---- EL GUIÓ ----
    function guioDe(ex, nFiles) {
        const g = guio(nFiles);
        const H = historial(g, { prefix: 'M', pinta });
        const k = id => H.clau(0, id);
        const n = ex.files.length;
        const estat = { productes: 0, sumaNotes: false, compte: false, sumaProd: false, sumaPes: false };
        const ara = () => taula(ex, { ...estat });
        const notes = ex.files.map(f => cent(f.nota));
        const sumaNotes = notes.reduce((s, x) => s + x, 0);
        const M = P('m', '\\text{Mitjana}');
        const q = P('q', '=');

        if (!ex.ponderada) {
            H.escriu(ara(), 'Llegeix el problema: calcula la nota mitjana del trimestre.');
            estat.sumaNotes = true;
            H.canvia(ara(), `Suma totes les notes: $${notes.map(tex).join(' + ')} = ${tex(sumaNotes)}$.`, {
                extra: { fusiona: { [k('tn')]: ex.files.map((_, i) => k('n' + i)) } },
            });
            estat.compte = true;
            H.canvia(ara(), `Compta les notes: n’hi ha $${n}$.`);
            H.escriu(
                [M, q, fraccio([P('a', tex(sumaNotes), 'cami0')], [P('b', String(n))])],
                `La mitjana és la suma de les notes dividida pel nombre de notes: $\\dfrac{${tex(sumaNotes)}}{${n}}$.`,
                { mou: { a: 'tn', b: 'tc' } }
            );
            const r = divideix(sumaNotes, n);
            H.escriu(
                [M, P('q', r.exacte ? '=' : '\\approx'), P('r', tex(r.c), 'solucio')],
                r.exacte
                    ? `Divideix: la nota mitjana del trimestre és $${tex(r.c)}$.`
                    : `Divideix: $${tex(sumaNotes)} : ${n} = ${textLlarg(sumaNotes, n).replace(',', '{,}')}\\ldots$ Amb dos decimals, la nota mitjana del trimestre és $${tex(r.c)}$.`,
                { mou: { m: 'm', q: 'q' }, fusiona: { r: ['a', 'b'] }, final: true }
            );
            return g;
        }

        // ---- Ponderada ----
        const nomMat = ex.materia
            ? /^[aeiouàèéíòóú]/i.test(ex.materia)
                ? ` d’${ex.materia}`
                : ` de ${ex.materia}`
            : '';
        H.escriu(ara(), `Llegeix el problema: calcula la nota final${nomMat}. Cada nota es multiplica pel seu pes.`);
        ex.files.forEach((f, i) => {
            estat.productes = i + 1;
            const c = cent(f.nota) * f.pes;
            H.canvia(ara(), `${f.nom}: $${tex(cent(f.nota))} \\cdot ${f.pes} = ${tex(c)}$.`, {
                extra: { fusiona: { [k('p' + i)]: [k('n' + i), k('w' + i)] } },
            });
        });
        const productes = ex.files.map(f => cent(f.nota) * f.pes);
        const sumaProd = productes.reduce((s, x) => s + x, 0);
        const sumaPes = ex.files.reduce((s, f) => s + f.pes, 0);
        estat.sumaProd = true;
        H.canvia(ara(), `Suma la columna dels productes: $${productes.map(tex).join(' + ')} = ${tex(sumaProd)}$.`, {
            extra: { fusiona: { [k('tp')]: ex.files.map((_, i) => k('p' + i)) } },
        });
        estat.sumaPes = true;
        H.canvia(ara(), `Suma els pesos: $${ex.files.map(f => f.pes).join(' + ')} = ${sumaPes}$.`, {
            extra: { fusiona: { [k('tw')]: ex.files.map((_, i) => k('w' + i)) } },
        });
        H.escriu(
            [M, q, fraccio([P('a', tex(sumaProd), 'cami2')], [P('b', String(sumaPes), 'cami1')])],
            `La nota final és la suma dels productes dividida per la suma dels pesos: $\\dfrac{${tex(sumaProd)}}{${sumaPes}}$.`,
            { mou: { a: 'tp', b: 'tw' } }
        );
        const r = divideix(sumaProd, sumaPes);
        H.escriu(
            [M, P('q', r.exacte ? '=' : '\\approx'), P('r', tex(r.c), 'solucio')],
            r.exacte
                ? `Divideix entre $100$ (la coma salta dues xifres a l’esquerra): la nota final és $${tex(r.c)}$.`
                : `Divideix entre $100$ (la coma salta dues xifres a l’esquerra): $${textLlarg(sumaProd, sumaPes).replace(',', '{,}')}$. Amb dos decimals, la nota final és $${tex(r.c)}$.`,
            { mou: { m: 'm', q: 'q' }, fusiona: { r: ['a', 'b'] }, final: true }
        );
        // La comparació amb la mitjana sense pesos
        const s = divideix(sumaNotes, n);
        const linS = [
            P('m', '\\text{Sense pesos}'),
            P('q', '='),
            fraccio(
                notes.flatMap((c, i) => [...(i ? [P('s' + i, '+')] : []), P('n' + i, tex(c), 'cami0')]),
                [P('d', String(n))]
            ),
            P('i', s.exacte ? '=' : '\\approx'),
            P('r', tex(s.c), 'tria'),
        ];
        const mouS = Object.fromEntries(ex.files.map((_, i) => ['n' + i, `n${i}@${H.nombre}`]));
        H.escriu(
            linS,
            `Compara-ho amb la mitjana sense pesos: suma les notes i divideix entre $${n}$, $${s.exacte ? '' : '\\approx '}${tex(s.c)}$.`,
            { mou: mouS, classe: 'destacat' }
        );
        const rel = r.c < s.c ? '<' : r.c > s.c ? '>' : '=';
        // La frase: cap on mouen la mitjana les notes que pesen més
        const maxPes = Math.max(...ex.files.map(f => f.pes));
        const totsIguals = ex.files.every(f => f.pes === maxPes);
        const pesada = ex.files.find(f => f.pes === maxPes);
        let frase;
        if (rel === '=')
            frase = totsIguals
                ? 'Surten iguals: tots els pesos són iguals, i llavors ponderar no canvia res.'
                : 'Surten iguals: les notes que pesen més i les que pesen menys s’equilibren.';
        else {
            const verb = rel === '<' ? 'baixa' : 'puja';
            frase = `Amb els pesos, la nota ${verb} de $${tex(s.c)}$ a $${tex(r.c)}$: les notes que pesen més tiren la mitjana cap a elles.`;
            const costat = cent(pesada.nota) < s.c ? '<' : cent(pesada.nota) > s.c ? '>' : '=';
            const unica = ex.files.filter(f => f.pes === maxPes).length === 1;
            if (unica && costat === rel)
                frase += ` ${pesada.nom}, que pesa el $${maxPes}\\,\\%$, té un $${tex(cent(pesada.nota))}$, ${rel === '<' ? 'per sota' : 'per sobre'} de $${tex(s.c)}$.`;
        }
        H.escriu(
            [P('x', tex(r.c), 'solucio'), P('c', rel), P('y', tex(s.c), 'tria')],
            `Compara les dues notes. ${frase}`,
            { mou: { x: 'r@2', y: 'r' }, final: true }
        );
        return g;
    }

    const filesCache = new WeakMap();
    function files(ex) {
        if (filesCache.has(ex)) return filesCache.get(ex);
        let nf = 0;
        for (const p of guioDe(ex, 20).passos) p.files.forEach((f, i) => f && (nf = Math.max(nf, i + 1)));
        filesCache.set(ex, nf);
        return nf;
    }
    function passos(ex) {
        return guioDe(ex, files(ex)).passos;
    }

    return Object.freeze({ NIVELLS, exercici, passos, files });
})();
