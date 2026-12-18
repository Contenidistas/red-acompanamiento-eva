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
    setCardsViewMode(window.cardsViewMode, false);
    initVisitCounter();
    renderContextoModal();
    renderFuncionamientoModal();
    renderGlosario('');
    renderIATransversalModal();
    initFeedbackStars();
    initMenuToggle();
    initAssistant();
    initGlosarioSearch();
    initVideoProgressClick();
    initConstellation();
    initKeyboardAndFocusManagement();

    // Presentación automática en cada carga o recarga (siempre cerrable)
    if (window.EVA_INTRO?.abrirAutomaticamente !== false) {
        openIntroModal(window.EVA_INTRO?.reproducirAlAbrir !== false, true);
    } else if (window.EVA_INTRO?.presentarAsistenteAlCerrar !== false) {
        showAssistantIntroCard();
    }
});

window.addEventListener('load', () => {
    initNetworkCanvas();
});
