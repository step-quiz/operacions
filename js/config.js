/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/config.js
 * ROL: Gestió de la configuració de la partida i paràmetres URL.
 * ARQUITECTURA:
 * - Permet al professorat configurar la partida via paràmetres GET a la URL
 * (ex: ?totalsessions=3&maxintents=2).
 * - Inclou mecanismes de seguretat defensiva i fallbacks (límits min/max) per
 * evitar comportaments anòmals si l'usuari manipula la URL.
 * - També llegeix de window.APP_CONFIG si la pàgina no dona codi (senseCodi).
 * - Mòdul ES. Importa primer fixed-sessions.js: si la URL porta ?fixed=A/B/C,
 *   aquest afegeix paràmetres a la URL (5 preguntes, 1 sessió…) i s'ha
 *   d'executar ABANS que aquí es llegeixin.
 * DEPENDÈNCIES: fixed-sessions.js, utils.js (getIntParam).
 * ============================================================================
 */
import './fixed-sessions.js';
import { getIntParam } from './utils.js';

const DEFAULT_TOTAL_SESSIONS = window.APP_CONFIG?.defaultSessions ?? 1;
const DEFAULT_TOTAL_OPERATIONS = window.APP_CONFIG?.defaultOperations ?? 3;
const DEFAULT_MAX_INTENTS = window.APP_CONFIG?.defaultIntents ?? 4;
const DEFAULT_MAX_ENLLOC_MITJANA = window.APP_CONFIG?.defaultEnllocMitjana ?? 1;

// Activitats que no donen codi de verificació (APP_CONFIG.senseCodi: true): totes les de
// Batxillerat. game-core.js no hi mostra «Copiar codi» ni en genera cap.
export const SENSE_CODI = window.APP_CONFIG?.senseCodi === true;

// Els màxims de sessions i preguntes coincideixen amb el que pot representar
// el codi de verificació v2 (S = 1-5, QQ = 01-10) i amb el que ofereix index.html.
// La prova de nivell d'equacions (?prova=nivell, 1 sessió) en pot tenir 16 (js/equacions/prova-nivell.js,
// MAX_PREGUNTES: 15 posicions i la pregunta de reserva, js/prova-reserva.js): 1 × 16 resultats hi caben (RRR).
export const MAX_PREGUNTES_PROVA = 16;
export const PROVA_NIVELL = new URLSearchParams(window.location.search).get('prova') === 'nivell';
export const LIMITS = {
    totalsessions: { min: 1, max: 5 },
    totaloperations: { min: 1, max: PROVA_NIVELL ? MAX_PREGUNTES_PROVA : 10 },
    maxintents: { min: 1, max: 10 },
    maxenllocmitjana: { min: 0, max: 1 },
};

export const urlParams = new URLSearchParams(window.location.search);

export const TOTAL_SESSIONS = getIntParam(
    urlParams,
    'totalsessions',
    DEFAULT_TOTAL_SESSIONS,
    LIMITS.totalsessions.min,
    LIMITS.totalsessions.max
);
export const TOTAL_OPERATIONS = getIntParam(
    urlParams,
    'totaloperations',
    DEFAULT_TOTAL_OPERATIONS,
    LIMITS.totaloperations.min,
    LIMITS.totaloperations.max
);
// Una activitat oberta per la Maryam (?guia=) dona SEMPRE dos intents per pregunta, digui el que digui
// l'adreça (?maxintents=): és la regla de «ben feta» de la Maryam (1r o 2n intent). Decisió del David, per a
// totes les activitats d'ara i les que vinguin.
export const INTENTS_GUIA = 2;
// L'única excepció (decisió del David, 18/12/2026, com les preguntes d'opcions de repas): una activitat de preguntes
// d'opció múltiple (APP_CONFIG.opcions: triangle-rectangle.html) en dona UN: amb quatre opcions a la vista, un segon
// intent seria triar a l'atzar entre tres.
export const INTENTS_GUIA_OPCIONS = 1;
export const MAX_INTENTS = urlParams.has('guia')
    ? window.APP_CONFIG?.opcions === true
        ? INTENTS_GUIA_OPCIONS
        : INTENTS_GUIA
    : getIntParam(urlParams, 'maxintents', DEFAULT_MAX_INTENTS, LIMITS.maxintents.min, LIMITS.maxintents.max);
export const MAX_ENLLOC_MITJANA = getIntParam(
    urlParams,
    'maxenllocmitjana',
    DEFAULT_MAX_ENLLOC_MITJANA,
    LIMITS.maxenllocmitjana.min,
    LIMITS.maxenllocmitjana.max
);
