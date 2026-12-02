/**
 * Configuració d'ESLint (revisor de codi) del projecte.
 * ÚS (des de l'arrel del repositori):
 *   tools/lint/node_modules/.bin/eslint -c tools/lint/eslint.config.mjs .
 *
 * Només s'activen regles que troben ERRORS (variables no definides, codi
 * inabastable, claus repetides…), no qüestions d'estil: de l'estil se
 * n'encarrega Prettier.
 */
import js from '@eslint/js';
import globals from 'globals';

// Llibreries de vendor/ que les pàgines carreguen amb <script> clàssic i que,
// per tant, són globals (window.katex…).
const VENDOR = Object.fromEntries(
    ['katex', 'renderMathInElement', 'XLSX', 'ExcelJS'].map(n => [n, 'readonly'])
);

export default [
    { ignores: ['vendor/**', 'tools/**'] },
    js.configs.recommended,
    {
        // Tot el JS de js/ són mòduls ES: el que un fitxer necessita d'un altre
        // s'importa (import { randInt } from '../utils.js'), no hi ha globals
        // compartides. Un nom sense declarar ni importar és un error.
        files: ['js/**/*.js'],
        ignores: ['js/derivades/run-tests.js'],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: 'module',
            globals: { ...globals.browser, ...VENDOR },
        },
        rules: {
            'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }],
            // Un valor assignat que després no es llegeix: codi sobrer, no un error
            'no-useless-assignment': 'warn',
        },
    },
    {
        files: ['tests/**/*.js', 'js/derivades/run-tests.js'],
        languageOptions: { ecmaVersion: 2022, sourceType: 'commonjs', globals: { ...globals.node } },
        rules: { 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }] },
    },
    {
        // Proves amb el navegador (Playwright): el codi de dins de page.evaluate()
        // s'executa a la pàgina, on hi ha window, document…
        files: ['tests/navegador/**/*.js'],
        languageOptions: { globals: { ...globals.node, ...globals.browser } },
    },
    {
        // El banc de proves del motor de la pissarra (decisió 54, O1): mòduls ES que carrega una pàgina
        // (tests/navegador/pissarra-demo.html) i, els guions, també tests/pissarra.test.js
        files: ['tests/pissarra-demos.js', 'tests/navegador/pissarra-demo.js'],
        languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: { ...globals.browser, ...VENDOR } },
    },
];
