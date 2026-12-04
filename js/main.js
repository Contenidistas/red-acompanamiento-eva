/* ============================================================================
   ARCHIVO: js/main.js
   ============================================================================
   PROPÓSITO:
     Punto de entrada principal. Inicializa las distintas capas del sitio en
     orden una vez cargados los archivos de contenidos y la estructura HTML.
   ============================================================================ */

document.addEventListener('DOMContentLoaded', () => {
    applySiteConfig();
    applyA11yState();
    setProfile(window.currentProfile, false);
    initVisitCounter();
    renderContextoModal();
    renderGlosario('');
    renderIATransversalModal();
    initFeedbackStars();
    initMenuToggle();
    initAssistant();
    initGlosarioSearch();
    initVideoProgressClick();
    initConstellation();
    initKeyboardAndFocusManagement();
});

window.addEventListener('load', () => {
    initNetworkCanvas();
});
