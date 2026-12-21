/**
 * ============================================================================
 * PROJECTE: Motor Educatiu Step Quiz (Vanilla JS)
 * FITXER: js/arrenca-guia.js
 * ROL: Script CLÀSSIC (no és un mòdul) que cada activitat carrega síncron al <head>, abans de les fulles d'estil.
 *      Quan l'adreça porta guia= (la Maryam l'obre), repte= (un repte triat) o prova= (la prova de nivell), posa
 *      la classe `arrenca-guia` a <html>: css/shared.css amaga la pàgina fins que l'arrencada ha acabat, perquè no
 *      surti abans el menú de reptes ni una carcassa buida. js/arrencada.js treu la classe quan el mòdul de la
 *      pàgina ja ha triat la pantalla; si no hi arriba mai (un mòdul que no es carrega), aquest script la treu als
 *      4 s i la pàgina es mostra igualment. Sense aquests paràmetres no fa res. Ha de ser clàssic i síncron: un
 *      mòdul s'executaria després del primer dibuix, que és justament el que s'evita.
 * QUI EL CRIDA: el <head> de cada activitat (tests/arrencada-guia.test.js comprova quines).
 * DEPENDÈNCIES: cap.
 * ============================================================================
 */
(function () {
    if (!/[?&](guia|repte|prova)=/.test(location.search)) return;
    var arrel = document.documentElement;
    arrel.classList.add('arrenca-guia');
    setTimeout(function () {
        arrel.classList.remove('arrenca-guia');
    }, 4000);
})();
