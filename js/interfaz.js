/* ============================================================================
   ARCHIVO: js/interfaz.js
   ============================================================================
   PROPÓSITO:
     Controla el renderizado y la interacción de toda la interfaz:
       - Textos configurables de portada, modal IA y footer (desde configuracion.js)
       - Constelación SVG interactiva
       - Selector de perfil Docente / Estudiante
       - Grilla y modal detallado de los 6 nodos (desde nodos.js)
       - Modales de Intro (1 min), IA Transversal, Contexto DGES y Glosario
       - Contador de visitas local y valoración en localStorage
   ============================================================================ */

window.currentProfile = localStorage.getItem('eva_dges_profile') || 'docente';
window.siteViewMode = (function () {
    try {
        const saved = localStorage.getItem('eva_dges_view_mode') || localStorage.getItem('eva_dges_cards_mode');
        return saved === 'extended' ? 'extended' : 'minimal';
    } catch {
        return 'minimal';
    }
})();
window.cardsViewMode = window.siteViewMode;
window.activeModuleId = null;
window.activeModuleDepth = 'clean'; // 'clean' | 'deep'
window.activeDeepTab = 'teoria';    // 'teoria' | 'ejemplos' | 'ia' | 'bibliografia'

let selectedRating = 0;
let videoSeconds = 0;
let videoTimer = null;
let isVideoPlaying = false;

function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[m]));
}

function formatRichText(str) {
    return escapeHtml(str)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(?!\s)([^*]+?)(?<!\s)\*/g, '<em>$1</em>');
}

/* ----------------------------------------------------------------------------
   1. APLICACIÓN DE TEXTOS CONFIGURABLES DESDE contenidos/configuracion.js
----------------------------------------------------------------------------- */
function applySiteConfig() {
    const cfg = window.EVA_CONFIG;
    if (!cfg) return;

    if (cfg.sitio) {
        document.title = cfg.sitio.tituloPestana;
        setText('heroBadgeText', cfg.sitio.etiquetaPortada);
        setText('heroTitle', cfg.sitio.tituloPrincipal);
        setText('statusBarNote', cfg.sitio.notaBarraEstado);

        const anepColor = document.getElementById('headerAnepLogoColor');
        if (anepColor && cfg.sitio.logoAnepRuta) {
            anepColor.src = cfg.sitio.logoAnepRuta;
            anepColor.alt = cfg.sitio.logoAnepTextoAlternativo || 'ANEP - Educación Secundaria';
        }
        const anepWhite = document.getElementById('headerAnepLogoWhite');
        if (anepWhite && cfg.sitio.logoAnepBlancoRuta) {
            anepWhite.src = cfg.sitio.logoAnepBlancoRuta;
            anepWhite.alt = cfg.sitio.logoAnepTextoAlternativo || 'ANEP - Educación Secundaria';
        }
        const footerAnep = document.getElementById('footerAnepLogo');
        if (footerAnep && cfg.sitio.logoAnepBlancoRuta) {
            footerAnep.src = cfg.sitio.logoAnepBlancoRuta;
            footerAnep.alt = cfg.sitio.logoAnepTextoAlternativo || 'ANEP - Educación Secundaria';
        }

        const logo = document.getElementById('headerLogoImg');
        if (logo && cfg.sitio.logoRuta) {
            logo.src = cfg.sitio.logoRuta;
            logo.alt = cfg.sitio.logoTextoAlternativo || 'EDyTIC';
        }
    }

    if (cfg.modalIA) {
        setText('iaModalEyebrow', cfg.modalIA.etiquetaSuperior);
        setText('iaModalTitle', cfg.modalIA.titulo);
        setText('iaModalIntro', cfg.modalIA.introduccion);
        setText('iaModalPrincipleTitle', cfg.modalIA.principioRectorTitulo);
        setText('iaModalPrincipleText', cfg.modalIA.principioRectorTexto);
    }

    if (cfg.footer) {
        setText('footerTitle', cfg.footer.titulo);
        setText('footerDesc', cfg.footer.descripcion);
        setText('footerCopyright', cfg.footer.copyright);
        setText('footerAttributes', cfg.footer.atributos);

        const linksContainer = document.getElementById('footerLinks');
        if (linksContainer && Array.isArray(cfg.footer.enlaces)) {
            linksContainer.innerHTML = cfg.footer.enlaces.map((item, idx) => `
                ${idx > 0 ? '<span class="hidden sm:inline-block w-5 h-0.5 bg-white/25" aria-hidden="true"></span>' : ''}
                <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer"
                    class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-edytic-orange text-white text-xs sm:text-sm font-display font-bold border border-white/20 transition">
                    <span class="w-2.5 h-2.5 rounded-full ${escapeHtml(item.colorPunto || 'bg-edytic-orange')}"></span>
                    <span>${escapeHtml(item.texto)}</span>
                    <i class="fa-solid fa-arrow-up-right-from-square text-[10px] opacity-80"></i>
                </a>
            `).join('');
        }
    }

    // Textos iniciales de la ventana Intro y presentación del Asistente desde contenidos/intro.js
    const intro = window.EVA_INTRO;
    if (intro) {
        setText('introModalEyebrow', intro.etiquetaSuperior);
        setText('introModalTitle', intro.tituloModal);
        setText('introModalFootNote', intro.notaPie);
        setText('introModalCloseLabel', intro.textoBotonCierre);

        if (intro.presentacionAsistente) {
            setText('assistantIntroEyebrow', intro.presentacionAsistente.etiqueta);
            setText('assistantIntroTitle', intro.presentacionAsistente.titulo);
            setText('assistantIntroDesc', intro.presentacionAsistente.descripcion);
            setText('assistantIntroActionBtn', intro.presentacionAsistente.botonConsultar);
            setText('assistantIntroCloseBtn', intro.presentacionAsistente.botonCerrar);
        }
    }
}

function setText(id, value) {
    const el = document.getElementById(id);
    if (el && typeof value === 'string') el.textContent = value;
}

/* ----------------------------------------------------------------------------
   2. PERFIL DOCENTE / ESTUDIANTE Y GRILLA DE NODOS
   (Nota: la constelación orbital y highlightNode viven en js/constelacion.js)
----------------------------------------------------------------------------- */
function setProfile(profile, save = true) {
    window.currentProfile = profile === 'estudiante' ? 'estudiante' : 'docente';
    if (save) {
        try {
            localStorage.setItem('eva_dges_profile', window.currentProfile);
        } catch {
            // Ignorar si el almacenamiento está bloqueado
        }
    }

    const btnDoc = document.getElementById('btnPerfilDocente');
    const btnEst = document.getElementById('btnPerfilEstudiante');
    const subtitle = document.getElementById('heroProfileSubtitle');
    const label = document.getElementById('activeProfileLabel');
    const sitio = window.EVA_CONFIG?.sitio || {};

    if (window.currentProfile === 'docente') {
        btnDoc.className = 'flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-full text-xs sm:text-sm font-display font-bold transition shadow-sm bg-white text-edytic-deep';
        btnEst.className = 'flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-full text-xs sm:text-sm font-display font-bold transition text-white/90 hover:bg-white/15';
        btnDoc.setAttribute('aria-pressed', 'true');
        btnEst.setAttribute('aria-pressed', 'false');
        subtitle.textContent = sitio.subtituloDocente || '';
        label.textContent = 'Docente';
    } else {
        btnEst.className = 'flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-full text-xs sm:text-sm font-display font-bold transition shadow-sm bg-white text-edytic-deep';
        btnDoc.className = 'flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-2 rounded-full text-xs sm:text-sm font-display font-bold transition text-white/90 hover:bg-white/15';
        btnEst.setAttribute('aria-pressed', 'true');
        btnDoc.setAttribute('aria-pressed', 'false');
        subtitle.textContent = sitio.subtituloEstudiante || '';
        label.textContent = 'Estudiante';
    }

    renderModulesGrid();
    if (window.activeModuleId) renderModuleModalContent();
}

function toggleProfileFromModal() {
    setProfile(window.currentProfile === 'docente' ? 'estudiante' : 'docente');
}

function setSiteViewMode(mode, save = true) {
    window.siteViewMode = mode === 'extended' ? 'extended' : 'minimal';
    window.cardsViewMode = window.siteViewMode;

    if (save) {
        try {
            localStorage.setItem('eva_dges_view_mode', window.siteViewMode);
            localStorage.setItem('eva_dges_cards_mode', window.siteViewMode);
        } catch {
            // Ignorar si el almacenamiento está bloqueado
        }
    }

    const isExtended = window.siteViewMode === 'extended';
    document.body.classList.toggle('site-mode-extended', isExtended);
    document.body.classList.toggle('site-mode-minimal', !isExtended);

    const btnMin = document.getElementById('btnSiteMinimal');
    const btnExt = document.getElementById('btnSiteExtended');
    const hint = document.getElementById('cardsModeHint');

    if (btnMin && btnExt) {
        btnMin.setAttribute('aria-pressed', String(!isExtended));
        btnExt.setAttribute('aria-pressed', String(isExtended));

        btnMin.className = !isExtended
            ? 'inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-xs font-display font-bold transition shadow-sm bg-edytic-blue text-white whitespace-nowrap'
            : 'inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-xs font-display font-bold transition text-slate-600 hover:text-edytic-deep hover:bg-edytic-softBlue/70 whitespace-nowrap';

        btnExt.className = isExtended
            ? 'inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-xs font-display font-bold transition shadow-sm bg-edytic-blue text-white whitespace-nowrap'
            : 'inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-xs font-display font-bold transition text-slate-600 hover:text-edytic-deep hover:bg-edytic-softBlue/70 whitespace-nowrap';
    }

    if (hint) {
        hint.textContent = isExtended
            ? 'Vista extendida · resúmenes, etiquetas y conexiones visibles'
            : 'Vista minimalista · tocá un nodo para explorar';
    }

    renderModulesGrid();
}

function setCardsViewMode(mode, save = true) {
    setSiteViewMode(mode, save);
}

function renderModulesGrid() {
    const grid = document.getElementById('modulesGrid');
    const modules = window.EVA_NODOS || [];
    if (!grid) return;

    const isExtended = window.cardsViewMode === 'extended';
    grid.className = isExtended
        ? 'grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5'
        : 'grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5';

    grid.innerHTML = modules.map(mod => {
        const resumen = window.currentProfile === 'docente' ? mod.resumenDocente : mod.resumenEstudiante;
        const conexionesTxt = (mod.conexiones || []).join(' · ');
        const visited = typeof window.isNodeVisited === 'function' && window.isNodeVisited(mod.id);

        if (!isExtended) {
            return `
                <article
                    onmouseenter="highlightNode('${escapeHtml(mod.id)}')" onmouseleave="clearNodeHighlight()"
                    class="group relative ${visited ? 'bg-gradient-to-br from-white to-edytic-softOrange/45 border-edytic-orange/55' : 'bg-white/95 border-edytic-blue/15'} backdrop-blur-sm rounded-2xl border hover:border-edytic-orange p-3.5 sm:p-4 shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-between gap-3 overflow-hidden hc-card">

                    <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <div class="relative w-9 h-9 rounded-full ${visited ? 'bg-edytic-orange text-edytic-deep' : 'bg-edytic-blue group-hover:bg-edytic-orange text-white'} font-display font-bold text-xs sm:text-sm flex items-center justify-center shadow-sm transition shrink-0">
                            ${escapeHtml(mod.numero)}
                            ${visited ? `
                                <span class="sr-only"> (visitado)</span>
                                <span class="node-mini-visited-check absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-edytic-blue text-white text-[8px] flex items-center justify-center ring-2 ring-white" aria-hidden="true">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                            ` : ''}
                        </div>
                        <div class="w-8 h-8 rounded-full ${visited ? 'bg-edytic-softOrange text-edytic-orangeDark' : 'bg-edytic-softBlue group-hover:bg-edytic-softOrange text-edytic-blue group-hover:text-edytic-orange'} flex items-center justify-center text-xs sm:text-sm transition shrink-0">
                            <i class="${escapeHtml(mod.icono)}"></i>
                        </div>
                        <h3 class="font-display text-sm sm:text-[15px] font-bold text-edytic-deep group-hover:text-edytic-blue transition leading-snug min-w-0">
                            ${escapeHtml(mod.titulo)}
                        </h3>
                    </div>

                    <button type="button" onclick="openModuleModal('${escapeHtml(mod.id)}', 'clean')"
                        aria-label="Abrir nodo ${escapeHtml(mod.numero)}: ${escapeHtml(mod.titulo)}"
                        class="after:content-[''] after:absolute after:inset-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ${visited ? 'bg-edytic-softOrange text-edytic-orangeDark group-hover:bg-edytic-orange group-hover:text-white' : 'bg-edytic-softBlue/80 text-edytic-blue group-hover:bg-edytic-blue group-hover:text-white'} font-display font-bold text-xs transition shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-edytic-orange">
                        <span>Abrir</span>
                        <i class="fa-solid fa-arrow-right text-[10px]"></i>
                    </button>
                </article>
            `;
        }

        return `
            <article
                onmouseenter="highlightNode('${escapeHtml(mod.id)}')" onmouseleave="clearNodeHighlight()"
                class="group ${visited ? 'bg-gradient-to-br from-white to-edytic-softOrange/55 border-edytic-orange/60' : 'bg-white/95 border-edytic-blue/15'} backdrop-blur-sm rounded-2xl sm:rounded-3xl border hover:border-edytic-orange p-4 sm:p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between relative overflow-hidden hc-card">

                <div class="absolute top-0 right-0 w-24 h-16 pointer-events-none opacity-25 group-hover:opacity-60 transition" aria-hidden="true">
                    <svg viewBox="0 0 100 65" fill="none">
                        <line x1="25" y1="38" x2="72" y2="18" stroke="#FF9027" stroke-width="1.8"/>
                        <circle cx="72" cy="18" r="5" fill="#FF9027"/>
                        <circle cx="25" cy="38" r="3" fill="#005DA8"/>
                    </svg>
                </div>

                <div>
                    <div class="flex items-center gap-2 mb-3">
                        <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-full ${visited ? 'bg-edytic-orange text-edytic-deep' : 'bg-edytic-blue group-hover:bg-edytic-orange text-white'} font-display font-bold text-sm flex items-center justify-center shadow-sm transition shrink-0">
                            ${escapeHtml(mod.numero)}
                        </div>
                        <span class="w-4 sm:w-6 h-0.5 ${visited ? 'bg-edytic-orange/70' : 'bg-edytic-blue/25 group-hover:bg-edytic-orange'} transition shrink-0" aria-hidden="true"></span>
                        <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full ${visited ? 'bg-edytic-softOrange text-edytic-orangeDark' : 'bg-edytic-softBlue group-hover:bg-edytic-softOrange text-edytic-blue group-hover:text-edytic-orange'} flex items-center justify-center text-sm transition shrink-0">
                            <i class="${escapeHtml(mod.icono)}"></i>
                        </div>
                        <div class="ml-auto flex flex-wrap items-center justify-end gap-1.5">
                            ${visited ? `
                                <span class="inline-flex items-center gap-1 text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-edytic-blue text-white">
                                    <i class="fa-solid fa-check text-[9px]"></i> Visitado
                                </span>
                            ` : ''}
                            <span class="text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full ${
                                mod.estado === 'Borrador'
                                    ? 'bg-slate-100 text-slate-600'
                                    : 'bg-edytic-softOrange text-edytic-orangeDark'
                            }">
                                ${escapeHtml(mod.estado || 'Borrador')}
                            </span>
                        </div>
                    </div>

                    <h3 class="font-display text-base sm:text-lg font-bold text-edytic-deep group-hover:text-edytic-blue transition leading-snug">
                        ${escapeHtml(mod.titulo)}
                    </h3>

                    <p class="text-[13px] sm:text-sm text-slate-600 mt-2 leading-relaxed font-medium">
                        ${escapeHtml(resumen)}
                    </p>

                    <div class="mt-3 inline-flex items-start sm:items-center gap-1.5 text-[11px] font-semibold text-edytic-blue bg-edytic-softBlue/80 px-3 py-1.5 rounded-xl sm:rounded-full leading-snug">
                        <i class="fa-solid fa-link text-edytic-orange text-[10px] mt-0.5 sm:mt-0 shrink-0"></i>
                        <span>Conectado con: ${escapeHtml(conexionesTxt)}</span>
                    </div>
                </div>

                <div class="mt-4 sm:mt-5 pt-3 border-t border-edytic-blue/10 flex flex-wrap items-center justify-between gap-2">
                    <button type="button" onclick="openModuleModal('${escapeHtml(mod.id)}', 'clean')"
                        class="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-edytic-softBlue/70 hover:bg-edytic-softBlue text-xs font-display font-bold text-edytic-blue hover:text-edytic-deep transition">
                        <i class="fa-solid fa-feather"></i> Síntesis
                    </button>
                    <button type="button" onclick="openModuleModal('${escapeHtml(mod.id)}', 'deep')"
                        class="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-edytic-softOrange hover:bg-edytic-orange text-edytic-orangeDark hover:text-white font-display font-bold text-xs transition shadow-sm flex-1 sm:flex-none">
                        <span>Ampliar<span class="hidden min-[380px]:inline"> para profundizar</span></span>
                        <i class="fa-solid fa-arrow-right text-[10px]"></i>
                    </button>
                </div>
            </article>
        `;
    }).join('');
}

/* ----------------------------------------------------------------------------
   4. MODAL DETALLADO DE CADA NODO TEMÁTICO
----------------------------------------------------------------------------- */
function openModuleModal(moduleId, depth = 'clean', initialTab = 'teoria') {
    window.activeModuleId = moduleId;
    window.activeModuleDepth = depth;
    window.activeDeepTab = initialTab;

    if (typeof window.clearNodeHighlight === 'function') {
        window.clearNodeHighlight();
    }
    if (typeof window.markNodeVisited === 'function') {
        window.markNodeVisited(moduleId);
    }

    const modal = document.getElementById('moduleModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    syncBodyScrollLock();

    renderModuleModalContent();
}

function closeModuleModal() {
    const modal = document.getElementById('moduleModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    window.activeModuleId = null;
    stopSpeechReading();
    syncBodyScrollLock();
}

function switchModuleDepth(depth) {
    window.activeModuleDepth = depth;
    renderModuleModalContent();
}

function switchDeepTab(tab) {
    window.activeModuleDepth = 'deep';
    window.activeDeepTab = tab;
    renderModuleModalContent();
}

function renderModuleModalContent() {
    const mod = (window.EVA_NODOS || []).find(m => m.id === window.activeModuleId);
    if (!mod) return;

    document.getElementById('modModalIcon').innerHTML = `<i class="${escapeHtml(mod.icono)}"></i>`;
    document.getElementById('modModalBadge').textContent = `Nodo ${mod.numero} · ${mod.estado || 'Borrador'}`;
    document.getElementById('modModalTitle').textContent = mod.titulo;
    document.getElementById('modModalProfileTag').textContent = window.currentProfile === 'docente' ? 'Perfil docente' : 'Perfil estudiante';
    document.getElementById('btnSwitchProfileModalLabel').textContent = window.currentProfile === 'docente' ? 'Ver como estudiante' : 'Ver como docente';

    const isDeep = window.activeModuleDepth === 'deep';
    const isIA = isDeep && window.activeDeepTab === 'ia';

    document.getElementById('modalNodeBreadcrumb').innerHTML = `
        <button type="button" onclick="closeModuleModal()" class="inline-flex items-center gap-1 sm:gap-1.5 text-slate-500 hover:text-edytic-blue transition">
            <span class="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full border-2 border-edytic-blue bg-white shrink-0"></span>
            <span>Inicio</span>
        </button>
        <i class="fa-solid fa-chevron-right text-[9px] text-edytic-blue/40" aria-hidden="true"></i>
        <button type="button" onclick="switchModuleDepth('clean')" class="inline-flex items-center gap-1 sm:gap-1.5 ${!isDeep ? 'text-edytic-deep font-bold' : 'text-edytic-blue hover:underline'}">
            <span class="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0 ${!isDeep ? 'bg-edytic-orange ring-2 ring-edytic-orange/30' : 'bg-edytic-blue'}"></span>
            <span class="sm:hidden">Síntesis</span>
            <span class="hidden sm:inline">${escapeHtml(mod.titulo)}</span>
        </button>
        <i class="fa-solid fa-chevron-right text-[9px] text-edytic-blue/40" aria-hidden="true"></i>
        <button type="button" onclick="switchModuleDepth('deep')" class="inline-flex items-center gap-1 sm:gap-1.5 ${isDeep && !isIA ? 'text-edytic-deep font-bold' : 'text-slate-500 hover:text-edytic-blue'}">
            <span class="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0 ${isDeep && !isIA ? 'bg-edytic-orange ring-2 ring-edytic-orange/30' : (isDeep ? 'bg-edytic-blue' : 'border-2 border-slate-300 bg-white')}"></span>
            <span>Profundización</span>
        </button>
        <i class="fa-solid fa-chevron-right text-[9px] text-edytic-blue/40" aria-hidden="true"></i>
        <button type="button" onclick="switchDeepTab('ia')" class="inline-flex items-center gap-1 sm:gap-1.5 ${isIA ? 'text-edytic-orangeDark font-bold' : 'text-slate-500 hover:text-edytic-orange'}">
            <span class="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0 ${isIA ? 'bg-edytic-orange ring-2 ring-edytic-orange/30' : 'border-2 border-edytic-orange/60 bg-white'}"></span>
            <span>Eje IA</span>
        </button>
    `;

    const body = document.getElementById('moduleModalBody');

    if (!isDeep) {
        const content = mod.limpia[window.currentProfile];
        const renderPunto = (p, idx) => {
            if (typeof p === 'string') {
                return `
                    <li class="flex items-start gap-3 p-3.5 rounded-2xl bg-edytic-surface border border-edytic-blue/10 text-sm text-slate-700 font-medium leading-relaxed">
                        <span class="w-6 h-6 rounded-full bg-edytic-blue text-white font-display text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">${idx + 1}</span>
                        <span>${formatRichText(p)}</span>
                    </li>
                `;
            }
            return `
                <li class="flex items-start gap-3 p-3.5 rounded-2xl bg-edytic-surface border border-edytic-blue/10 text-sm text-slate-700 font-medium leading-relaxed">
                    <span class="w-6 h-6 rounded-full bg-edytic-blue text-white font-display text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">${idx + 1}</span>
                    <div class="space-y-2 min-w-0">
                        <p>${formatRichText(p.texto)}</p>
                        ${Array.isArray(p.subpuntos) && p.subpuntos.length ? `
                            <ul class="list-disc pl-5 space-y-1.5 text-slate-600">
                                ${p.subpuntos.map(sp => `<li>${formatRichText(sp)}</li>`).join('')}
                            </ul>
                        ` : ''}
                    </div>
                </li>
            `;
        };

        body.innerHTML = `
            <div class="rounded-2xl bg-edytic-softBlue border border-edytic-blue/20 p-4 sm:p-5 space-y-1.5">
                <div class="inline-flex items-center gap-2 text-xs font-display font-bold text-edytic-blue">
                    <span class="w-2 h-2 rounded-full bg-edytic-orange"></span>
                    Síntesis · ${window.currentProfile === 'docente' ? 'Enfoque docente' : 'Enfoque estudiante'}
                </div>
                ${content.subtitulo ? `
                    <h3 class="font-display font-bold text-edytic-deep text-base sm:text-lg leading-snug">
                        ${escapeHtml(content.subtitulo)}
                    </h3>
                ` : ''}
                <p class="text-edytic-deep text-sm sm:text-base font-medium leading-relaxed">
                    ${formatRichText(content.intro)}
                </p>
            </div>

            <div>
                <h3 class="font-display font-bold text-edytic-deep text-sm sm:text-base mb-3 flex items-center gap-2">
                    <i class="fa-solid fa-circle-nodes text-edytic-orange"></i> ${escapeHtml(content.tituloClaves || 'Claves esenciales de este nodo')}
                </h3>
                <ul class="space-y-2.5">
                    ${(content.puntos || []).map(renderPunto).join('')}
                </ul>
            </div>

            <div class="rounded-2xl bg-edytic-softOrange border border-edytic-orange/35 p-4 flex items-start gap-3">
                <i class="fa-solid fa-lightbulb text-edytic-orange text-lg mt-0.5 shrink-0"></i>
                <div class="text-sm text-edytic-deep font-medium leading-relaxed">
                    <strong>Sugerencia práctica:</strong> ${formatRichText(content.tip)}
                </div>
            </div>

            ${content.access ? `
                <div class="p-4 rounded-2xl bg-edytic-softBlue border border-edytic-blue/15 text-sm text-edytic-deep">
                    <strong>Accesibilidad y DUA:</strong> ${formatRichText(content.access)}
                </div>
            ` : ''}

            <div class="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-edytic-blue/15">
                <p class="text-xs text-slate-500 font-medium">
                    Ampliar para consultar fundamentos, propuestas de diseño, el puente con IA y la bibliografía.
                </p>
                <button type="button" onclick="switchModuleDepth('deep')"
                    class="w-full sm:w-auto px-5 py-2.5 rounded-full bg-edytic-orange hover:bg-edytic-orangeDark text-white font-display font-bold text-xs sm:text-sm shadow-sm transition flex items-center justify-center gap-2 shrink-0">
                    <i class="fa-solid fa-diagram-project"></i>
                    <span>Ampliar para profundizar</span>
                </button>
            </div>
        `;
        return;
    }

    const prof = mod.profundizacion || {};
    const tabs = [
        { id: 'teoria', label: 'Teoría', icon: 'fa-solid fa-book' },
        { id: 'ejemplos', label: 'Propuestas de diseño', icon: 'fa-solid fa-school' },
        { id: 'ia', label: 'Puente con IA', icon: 'fa-solid fa-circle-nodes' },
        { id: 'bibliografia', label: 'Bibliografía', icon: 'fa-solid fa-folder-open' }
    ];

    let tabPanelHtml = '';
    if (window.activeDeepTab === 'teoria') {
        const parrafos = prof.teoriaParrafos || (prof.teoria ? [prof.teoria] : []);
        tabPanelHtml = `
            <div class="p-5 rounded-2xl bg-edytic-surface border border-edytic-blue/15 space-y-3">
                <h3 class="font-display font-bold text-edytic-deep text-base flex items-center gap-2">
                    <i class="fa-solid fa-book text-edytic-blue"></i> Marco teórico y fundamentos
                </h3>
                ${parrafos.map(p => `<p class="reading-paragraph">${formatRichText(p)}</p>`).join('')}
            </div>
        `;
    } else if (window.activeDeepTab === 'ejemplos') {
        if (prof.propuestasCompletas) {
            const pc = prof.propuestasCompletas;
            const renderBloque = (b) => {
                if (b.tipo === 'lista') {
                    return `
                        <ul class="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed mt-2">
                            ${(b.items || []).map(it => `<li>${formatRichText(it)}</li>`).join('')}
                        </ul>
                    `;
                }
                if (b.tipo === 'subgrupo') {
                    return `
                        <div class="mt-3 p-3.5 rounded-xl bg-edytic-surface border border-edytic-blue/10 space-y-1.5">
                            <p class="text-sm font-semibold text-edytic-deep"><em>${escapeHtml(b.titulo)}</em></p>
                            <ul class="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                                ${(b.items || []).map(it => `<li>${formatRichText(it)}</li>`).join('')}
                            </ul>
                        </div>
                    `;
                }
                return `<p class="reading-paragraph mt-2">${formatRichText(b.texto)}</p>`;
            };

            tabPanelHtml = `
                <div class="space-y-4">
                    <div class="p-4 sm:p-5 rounded-2xl bg-edytic-softBlue/70 border border-edytic-blue/20 space-y-2">
                        <h3 class="font-display font-bold text-edytic-deep text-base sm:text-lg flex items-center gap-2">
                            <i class="fa-solid fa-school text-edytic-blue shrink-0"></i>
                            <span>${escapeHtml(pc.titulo)}</span>
                        </h3>
                        ${pc.subtitulo ? `<p class="text-sm font-display font-bold text-edytic-blue">${escapeHtml(pc.subtitulo)}</p>` : ''}
                        ${(pc.introParrafos || []).map(p => `<p class="reading-paragraph">${formatRichText(p)}</p>`).join('')}
                    </div>

                    <div class="space-y-2.5">
                        <h4 class="font-display font-bold text-edytic-deep text-sm sm:text-base flex items-center gap-2">
                            <i class="fa-solid fa-circle-nodes text-edytic-orange"></i> ${escapeHtml(pc.tituloClaves || 'Claves de diseño')}
                        </h4>
                        ${(pc.claves || []).map((clave, idx) => `
                            <details class="reading-details" ${idx === 0 ? 'open' : ''}>
                                <summary>${idx + 1}. ${escapeHtml(clave.titulo)}</summary>
                                <div class="pt-1 space-y-2">
                                    ${(clave.bloques || []).map(renderBloque).join('')}
                                </div>
                            </details>
                        `).join('')}
                    </div>

                    ${pc.sugerenciaTexto ? `
                        <div class="rounded-2xl bg-edytic-softOrange border border-edytic-orange/35 p-4 flex items-start gap-3">
                            <i class="fa-solid fa-lightbulb text-edytic-orange text-lg mt-0.5 shrink-0"></i>
                            <div class="text-sm text-edytic-deep font-medium leading-relaxed">
                                <strong>${escapeHtml(pc.sugerenciaTitulo || 'Sugerencia práctica')}:</strong> ${formatRichText(pc.sugerenciaTexto)}
                            </div>
                        </div>
                    ` : ''}
                </div>
            `;
        } else {
            tabPanelHtml = `
                <div class="space-y-3">
                    <h3 class="font-display font-bold text-edytic-deep text-base flex items-center gap-2">
                        <i class="fa-solid fa-school text-edytic-blue"></i> Propuestas de diseño y aplicación
                    </h3>
                    ${(prof.ejemplosDGES || []).map((ej, idx) => `
                        <div class="p-4 rounded-2xl bg-edytic-softBlue/70 border border-edytic-blue/20 flex items-start gap-3">
                            <span class="w-6 h-6 rounded-full bg-edytic-blue text-white font-display text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">${idx + 1}</span>
                            <p class="text-sm text-slate-800 leading-relaxed font-medium">${formatRichText(ej)}</p>
                        </div>
                    `).join('')}
                </div>
            `;
        }
    } else if (window.activeDeepTab === 'ia') {
        tabPanelHtml = `
            <div class="p-5 rounded-2xl bg-edytic-softOrange border border-edytic-orange/40 space-y-3">
                <div class="inline-flex items-center gap-1.5 text-xs font-display font-bold text-edytic-orangeDark bg-white px-3 py-1 rounded-full shadow-sm">
                    <i class="fa-solid fa-circle-nodes text-edytic-orange"></i> Puente transversal con IA
                </div>
                <h3 class="font-display font-bold text-edytic-deep text-base">Cómo la IA atraviesa "${escapeHtml(mod.titulo)}"</h3>
                ${prof.iaSecciones
                    ? prof.iaSecciones.map((item, i) => `
                        <details class="reading-details" ${i === 0 ? 'open' : ''}>
                            <summary>${i + 1}. ${escapeHtml(item.title)}</summary>
                            <p class="reading-paragraph">${formatRichText(item.text)}</p>
                        </details>
                    `).join('')
                    : `<p class="reading-paragraph">${formatRichText(prof.rolIA || '')}</p>`
                }
            </div>
        `;
    } else if (window.activeDeepTab === 'bibliografia') {
        const driveEnabled = typeof isDriveAssistantEnabled === 'function' && isDriveAssistantEnabled();
        tabPanelHtml = `
            <div class="space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <h3 class="font-display font-bold text-edytic-deep text-sm sm:text-base flex items-center gap-2">
                        <i class="fa-solid fa-folder-open text-edytic-orange"></i>
                        <span>Carpeta: <code class="text-xs sm:text-sm bg-edytic-softBlue px-2.5 py-0.5 rounded-lg text-edytic-deep">${escapeHtml(mod.carpeta)}</code></span>
                    </h3>
                    <button type="button" onclick="consultFolderInAssistant('${escapeHtml(mod.id)}')"
                        class="px-4 py-2 rounded-full bg-edytic-orange hover:bg-edytic-orangeDark text-white font-display text-xs font-bold transition shadow-sm">
                        <i class="fa-solid fa-robot mr-1"></i> Consultar al asistente
                    </button>
                </div>

                ${driveEnabled && window.EVA_CONFIG?.asistente?.mostrarArchivosDriveEnModales ? `
                    <div id="driveFilesPanel" class="p-4 rounded-2xl bg-edytic-softBlue/60 border border-edytic-blue/20 space-y-2">
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-xs font-display font-bold text-edytic-deep flex items-center gap-2">
                                <i class="fa-brands fa-google-drive text-edytic-blue"></i> Documentos conectados en Google Drive
                            </span>
                            <span class="text-[11px] text-slate-500">Sincronizado</span>
                        </div>
                        <div id="driveFilesList" class="text-xs text-slate-600">Cargando documentos de la carpeta de Drive...</div>
                    </div>
                ` : ''}

                <p class="text-xs text-slate-500 font-medium">
                    ${driveEnabled
                        ? 'Referencias editoriales del nodo. El asistente consulta además los archivos vigentes en la carpeta de Google Drive asociada.'
                        : 'Referencias editoriales de trabajo. Al configurar Google Drive en contenidos/configuracion.js, los documentos reales de la carpeta se mostrarán y consultarán automáticamente.'
                    }
                </p>

                <div class="space-y-2.5">
                    ${prof.referencias
                        ? prof.referencias.map(ref => `
                            <article class="reference-item">
                                <p>${formatRichText(ref.titulo)}</p>
                                ${ref.url
                                    ? `<a href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer" class="text-edytic-blue underline font-semibold">Consultar referencia <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>`
                                    : ''
                                }
                            </article>
                        `).join('')
                        : (prof.documentos || []).map(doc => `
                            <div class="p-4 rounded-2xl bg-white border border-edytic-blue/15 flex items-start gap-3 shadow-sm">
                                <div class="w-10 h-10 rounded-xl bg-edytic-softOrange text-edytic-orange flex items-center justify-center shrink-0">
                                    <i class="fa-solid fa-file-pdf text-lg"></i>
                                </div>
                                <div class="min-w-0">
                                    <p class="font-display font-bold text-edytic-deep text-sm">${escapeHtml(doc.titulo)}</p>
                                    <p class="text-xs text-slate-500 mt-0.5 font-medium">${escapeHtml(doc.autor)}</p>
                                    <code class="inline-block mt-1.5 text-[11px] bg-edytic-softBlue text-edytic-blue px-2.5 py-0.5 rounded-md break-all font-semibold">${escapeHtml(doc.archivo)}</code>
                                </div>
                            </div>
                        `).join('')
                    }
                </div>
            </div>
        `;
    }

    body.innerHTML = `
        <div class="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 sm:gap-2 border-b border-edytic-blue/15 pb-3" role="tablist">
            ${tabs.map(t => `
                <button type="button" role="tab" aria-selected="${window.activeDeepTab === t.id}"
                    onclick="switchDeepTab('${t.id}')"
                    class="px-2.5 sm:px-4 py-2 rounded-xl sm:rounded-full text-xs sm:text-sm font-display font-bold transition flex items-center justify-center gap-1.5 text-center leading-tight ${
                        window.activeDeepTab === t.id
                            ? (t.id === 'ia' ? 'bg-edytic-orange text-white shadow-sm' : 'bg-edytic-blue text-white shadow-sm')
                            : 'bg-edytic-surface text-edytic-deep hover:bg-edytic-softBlue'
                    }">
                    <i class="${t.icon} shrink-0"></i>
                    <span>${escapeHtml(t.label)}</span>
                </button>
            `).join('')}
        </div>

        <div>${tabPanelHtml}</div>

        <div class="pt-3 flex flex-col sm:flex-row sm:flex-wrap justify-between items-start sm:items-center gap-2.5 sm:gap-2 border-t border-edytic-blue/15">
            <button type="button" onclick="switchModuleDepth('clean')"
                class="text-xs sm:text-sm font-display font-bold text-edytic-blue hover:text-edytic-deep flex items-center gap-1.5 py-1 transition">
                <i class="fa-solid fa-arrow-left"></i> Volver a la síntesis
            </button>
            <button type="button" onclick="consultFolderInAssistant('${escapeHtml(mod.id)}')"
                class="text-xs sm:text-sm font-display font-bold text-edytic-orangeDark hover:underline flex items-center gap-1.5 py-1">
                <i class="fa-solid fa-robot"></i> Preguntar al asistente sobre este nodo
            </button>
        </div>
    `;

    // Si estamos en Bibliografía y Drive está conectado, cargar el listado real de archivos
    if (window.activeDeepTab === 'bibliografia' && typeof loadDriveFilesForNode === 'function') {
        loadDriveFilesForNode(mod.id);
    }
}

function isCoarsePointer() {
    return Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
}

function consultFolderInAssistant(folderId) {
    closeModuleModal();
    const select = document.getElementById('ragFolderSelect');
    if (select) select.value = folderId;
    const isMobile = window.innerWidth < 1024;
    document.getElementById('sec-asistente')?.scrollIntoView({ behavior: 'smooth', block: isMobile ? 'start' : 'center' });
    const input = document.getElementById('chatInput');
    if (input) {
        input.placeholder = `Consultar sobre /carpeta_${folderId}/...`;
        if (!isCoarsePointer()) input.focus();
    }
}

/* ----------------------------------------------------------------------------
   5. MODALES SECUNDARIOS (INTRO 1 MIN, IA TRANSVERSAL, CONTEXTO, GLOSARIO)
----------------------------------------------------------------------------- */
function toggleModal(id, show) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.toggle('hidden', !show);
    m.classList.toggle('flex', show);
    syncBodyScrollLock();
}

let introOpenedOnStartup = false;
let assistantSpotlightTimer = null;

function openIntroModal(autoPlay = false, isStartup = false) {
    introOpenedOnStartup = Boolean(isStartup);
    toggleModal('introModal', true);
    if (autoPlay) {
        videoSeconds = 0;
        updateVideoUI();
        if (!window.a11yState?.reduceMotion) {
            playIntroVideo();
        }
    } else {
        updateVideoUI();
    }
}

function closeIntroModal(skipAssistantIntro = false) {
    const modal = document.getElementById('introModal');
    const wasOpen = modal && !modal.classList.contains('hidden');
    pauseIntroVideo();
    toggleModal('introModal', false);

    if (
        wasOpen &&
        introOpenedOnStartup &&
        !skipAssistantIntro &&
        window.EVA_INTRO?.presentarAsistenteAlCerrar !== false
    ) {
        introOpenedOnStartup = false;
        showAssistantIntroCard();
    } else if (wasOpen) {
        introOpenedOnStartup = false;
    }
}

function showAssistantIntroCard() {
    const card = document.getElementById('assistantIntroCard');
    if (card) card.classList.remove('hidden');
    highlightAssistantPanel();
}

function closeAssistantIntroCard() {
    const card = document.getElementById('assistantIntroCard');
    if (card) card.classList.add('hidden');
}

function highlightAssistantPanel() {
    const panel = document.querySelector('#sec-asistente > div');
    if (!panel) return;
    panel.classList.add('assistant-spotlight');
    clearTimeout(assistantSpotlightTimer);
    assistantSpotlightTimer = setTimeout(() => {
        panel.classList.remove('assistant-spotlight');
    }, 5500);
}

function focusAssistantFromIntro() {
    closeAssistantIntroCard();
    const isMobile = window.innerWidth < 1024;
    document.getElementById('sec-asistente')?.scrollIntoView({ behavior: 'smooth', block: isMobile ? 'start' : 'center' });
    highlightAssistantPanel();
    const input = document.getElementById('chatInput');
    if (input && !isCoarsePointer()) {
        setTimeout(() => input.focus(), 350);
    }
}

function goToAssistantFromIntro() {
    closeIntroModal(true);
    focusAssistantFromIntro();
}
function openIAModal() { toggleModal('iaModal', true); }
function closeIAModal() { toggleModal('iaModal', false); }
function openContextoModal() { toggleModal('contextoModal', true); }
function closeContextoModal() { toggleModal('contextoModal', false); }
function openFuncionamientoModal() { toggleModal('funcionamientoModal', true); }
function closeFuncionamientoModal() {
    toggleModal('funcionamientoModal', false);
    if (typeof stopSpeechReading === 'function') stopSpeechReading();
}
function openGlosarioModal() {
    toggleModal('glosarioModal', true);
    if (!isCoarsePointer()) {
        document.getElementById('glosarioSearch')?.focus();
    }
}
function closeGlosarioModal() { toggleModal('glosarioModal', false); }

function toggleIntroVideo() {
    if (isVideoPlaying) {
        pauseIntroVideo();
    } else {
        if (videoSeconds >= 60) videoSeconds = 0;
        playIntroVideo();
    }
}

function playIntroVideo() {
    isVideoPlaying = true;
    document.getElementById('videoPlayIcon').className = 'fa-solid fa-pause';
    document.getElementById('videoPlayLabel').textContent = 'Pausar';
    updateVideoUI();

    clearInterval(videoTimer);
    videoTimer = setInterval(() => {
        videoSeconds += 1;
        if (videoSeconds >= 60) {
            videoSeconds = 60;
            updateVideoUI();
            pauseIntroVideo();
        } else {
            updateVideoUI();
        }
    }, 1000);
}

function pauseIntroVideo() {
    isVideoPlaying = false;
    clearInterval(videoTimer);
    const icon = document.getElementById('videoPlayIcon');
    const label = document.getElementById('videoPlayLabel');
    if (icon) icon.className = 'fa-solid fa-play';
    if (label) label.textContent = videoSeconds >= 60 ? 'Ver de nuevo' : 'Reproducir';
}

function resetIntroVideo() {
    videoSeconds = 0;
    updateVideoUI();
    playIntroVideo();
}

function updateVideoUI() {
    const chapters = window.EVA_INTRO?.capitulos || [];
    if (!chapters.length) return;

    const pct = (videoSeconds / 60) * 100;
    document.getElementById('videoProgressBar').style.width = `${pct}%`;

    const mins = String(Math.floor(videoSeconds / 60)).padStart(2, '0');
    const secs = String(videoSeconds % 60).padStart(2, '0');
    document.getElementById('videoTimeDisplay').textContent = `${mins}:${secs} / 01:00`;

    const chapter = chapters.find(c => videoSeconds >= c.start && videoSeconds < c.end) || chapters[chapters.length - 1];
    document.getElementById('videoChapterBadge').textContent = chapter.badge;
    document.getElementById('videoSceneTitle').textContent = chapter.title;
    document.getElementById('videoSubtitle').textContent =
        (videoSeconds === 0 && !isVideoPlaying && window.EVA_INTRO?.subtituloInicial)
            ? window.EVA_INTRO.subtituloInicial
            : chapter.subtitle;
    document.getElementById('videoVisualIcon').innerHTML = `<i class="${escapeHtml(chapter.icon)}"></i>`;
    document.getElementById('videoBackdrop').className = `absolute inset-0 bg-gradient-to-br ${chapter.bg} transition-all duration-700`;
}

function initVideoProgressClick() {
    const bar = document.getElementById('videoProgressContainer');
    if (!bar) return;
    bar.addEventListener('click', (e) => {
        const rect = bar.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        videoSeconds = Math.round(ratio * 60);
        updateVideoUI();
    });
}

function renderIATransversalModal() {
    const grid = document.getElementById('iaTransversalGrid');
    if (!grid) return;

    grid.innerHTML = (window.EVA_NODOS || []).map(mod => {
        const resumenIA = mod.profundizacion?.iaSecciones
            ? mod.profundizacion.iaSecciones[0].text
            : (mod.profundizacion?.rolIA || '');

        return `
            <div class="p-4 rounded-2xl bg-edytic-surface border border-edytic-blue/15 hover:border-edytic-orange transition flex flex-col justify-between">
                <div>
                    <div class="flex items-center gap-2 mb-1.5">
                        <span class="w-6 h-6 rounded-full bg-edytic-orange text-white font-display text-[11px] font-bold flex items-center justify-center shrink-0">${escapeHtml(mod.numero)}</span>
                        <h3 class="font-display font-bold text-edytic-deep text-sm">${escapeHtml(mod.titulo)}</h3>
                    </div>
                    <p class="text-xs text-slate-600 leading-relaxed font-medium">${escapeHtml(resumenIA)}</p>
                </div>
                <button type="button" onclick="closeIAModal(); openModuleModal('${escapeHtml(mod.id)}', 'deep', 'ia');"
                    class="mt-3 text-left text-xs font-display font-bold text-edytic-orangeDark hover:underline">
                    Explorar el puente en este nodo <i class="fa-solid fa-arrow-right ml-0.5"></i>
                </button>
            </div>
        `;
    }).join('');
}

function renderContextoModal() {
    const data = window.EVA_CONTEXTO;
    if (!data) return;

    setText('contextoModalTitle', data.titulo);
    setText('contextoIntro', data.introduccion);

    const styleMap = {
        azul: { card: 'bg-edytic-softBlue border-edytic-blue/20', dot: 'bg-edytic-orange' },
        naranja: { card: 'bg-edytic-softOrange border-edytic-orange/30', dot: 'bg-edytic-blue' },
        suaveAzul: { card: 'bg-edytic-surface border-edytic-blue/15', dot: 'bg-edytic-blue' },
        suaveNaranja: { card: 'bg-edytic-surface border-edytic-orange/25', dot: 'bg-edytic-orange' }
    };

    const grid = document.getElementById('contextoGrid');
    if (!grid) return;

    grid.innerHTML = (data.modalidades || []).map(item => {
        const st = styleMap[item.estilo] || styleMap.azul;
        return `
            <div class="p-4 rounded-2xl border ${st.card}">
                <h3 class="font-display font-bold text-edytic-deep flex items-center gap-2 mb-1.5 text-sm">
                    <span class="w-2.5 h-2.5 rounded-full ${st.dot}"></span>
                    <span>${escapeHtml(item.titulo)}</span>
                </h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${escapeHtml(item.descripcion)}</p>
            </div>
        `;
    }).join('');
}

function renderFuncionamientoModal() {
    const data = window.EVA_FUNCIONAMIENTO;
    if (!data) return;

    setText('funcionamientoModalEyebrow', data.etiquetaSuperior);
    setText('funcionamientoModalTitle', data.titulo);
    setText('funcionamientoIntro', data.introduccion);
    setText('funcionamientoNoteTitle', data.notaCierreTitulo);
    setText('funcionamientoNoteText', data.notaCierreTexto);

    const styleMap = {
        azul: { card: 'bg-edytic-softBlue/80 border-edytic-blue/20', iconBg: 'bg-edytic-blue text-white' },
        naranja: { card: 'bg-edytic-softOrange/90 border-edytic-orange/30', iconBg: 'bg-edytic-orange text-white' },
        suaveAzul: { card: 'bg-edytic-surface border-edytic-blue/15', iconBg: 'bg-edytic-softBlue text-edytic-blue' },
        suaveNaranja: { card: 'bg-edytic-surface border-edytic-orange/25', iconBg: 'bg-edytic-softOrange text-edytic-orangeDark' }
    };

    const grid = document.getElementById('funcionamientoGrid');
    if (!grid) return;

    grid.innerHTML = (data.secciones || []).map(item => {
        const st = styleMap[item.estilo] || styleMap.azul;
        return `
            <div class="p-4 rounded-2xl border ${st.card} flex items-start gap-3">
                <div class="w-9 h-9 rounded-xl ${st.iconBg} border border-transparent flex items-center justify-center shrink-0 mt-0.5 text-sm shadow-sm">
                    <i class="${escapeHtml(item.icono || 'fa-solid fa-circle-info')}"></i>
                </div>
                <div class="min-w-0">
                    <h3 class="font-display font-bold text-edytic-deep text-sm leading-snug mb-1">
                        ${escapeHtml(item.titulo)}
                    </h3>
                    <p class="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-medium">
                        ${escapeHtml(item.descripcion)}
                    </p>
                </div>
            </div>
        `;
    }).join('');
}

function initGlosarioSearch() {
    document.getElementById('glosarioSearch')?.addEventListener('input', (e) => {
        renderGlosario(e.target.value);
    });
}

function renderGlosario(filterText) {
    const list = document.getElementById('glosarioList');
    if (!list) return;

    const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const q = norm(filterText.trim());

    const filtered = (window.EVA_GLOSARIO || []).filter(item =>
        norm(item.termino).includes(q) || norm(item.definicion).includes(q) || norm(item.categoria).includes(q)
    );

    if (filtered.length === 0) {
        list.innerHTML = `<p class="sm:col-span-2 text-sm text-slate-500 text-center py-6 font-medium">No se encontraron nodos conceptuales para "${escapeHtml(filterText)}".</p>`;
        return;
    }

    list.innerHTML = filtered.map(item => `
        <div class="p-4 rounded-2xl bg-edytic-surface border border-edytic-blue/15 hover:border-edytic-orange transition relative">
            <div class="flex items-start justify-between gap-2 mb-1.5">
                <h3 class="font-display font-bold text-edytic-deep text-sm flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-edytic-orange shrink-0"></span>
                    <span>${escapeHtml(item.termino)}</span>
                </h3>
            </div>
            <span class="inline-block mb-2 text-[11px] font-display font-bold bg-edytic-softBlue text-edytic-blue px-2.5 py-0.5 rounded-full">${escapeHtml(item.categoria)}</span>
            <p class="text-xs text-slate-600 leading-relaxed font-medium">${escapeHtml(item.definicion)}</p>
        </div>
    `).join('');
}

/* ----------------------------------------------------------------------------
   6. MENÚ SUPERIOR, CONTADOR DE VISITAS Y VALORACIÓN LOCAL
----------------------------------------------------------------------------- */
function initMenuToggle() {
    const btn = document.getElementById('btnToggleMenu');
    const menu = document.getElementById('quickNavMenu');
    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
        const isHidden = menu.classList.contains('hidden');
        menu.classList.toggle('hidden');
        btn.setAttribute('aria-expanded', String(isHidden));
    });

    document.querySelectorAll('.nav-link-item').forEach(link => {
        link.addEventListener('click', closeQuickMenu);
    });
}

function closeQuickMenu() {
    const menu = document.getElementById('quickNavMenu');
    const btn = document.getElementById('btnToggleMenu');
    if (menu) menu.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
}

function initVisitCounter() {
    const display = document.getElementById('visitCounterDisplay');
    if (!display) return;
    try {
        let visits = parseInt(localStorage.getItem('eva_dges_beta2_visits') || '0', 10);
        if (!sessionStorage.getItem('eva_dges_beta2_visit_counted')) {
            visits += 1;
            localStorage.setItem('eva_dges_beta2_visits', String(visits));
            sessionStorage.setItem('eva_dges_beta2_visit_counted', 'true');
        }
        display.textContent = visits.toLocaleString('es-UY');
    } catch {
        display.textContent = '1';
    }
}

function initFeedbackStars() {
    const stars = document.querySelectorAll('.star-btn');
    const ratingText = document.getElementById('ratingText');
    const form = document.getElementById('feedbackForm');
    if (!form) return;

    const labels = ['', 'Necesita mejoras', 'Regular', 'Bueno', 'Muy bueno', '¡Excelente!'];

    stars.forEach(btn => {
        btn.addEventListener('click', () => {
            selectedRating = parseInt(btn.dataset.value, 10);
            stars.forEach(s => {
                const val = parseInt(s.dataset.value, 10);
                s.setAttribute('aria-pressed', String(val === selectedRating));
                s.classList.toggle('text-edytic-orange', val <= selectedRating);
                s.classList.toggle('text-slate-300', val > selectedRating);
            });
            ratingText.textContent = `${selectedRating}/5 • ${labels[selectedRating]}`;
        });
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const comment = document.getElementById('feedbackComment').value.trim();
        const successBox = document.getElementById('feedbackSuccess');
        const errorBox = document.getElementById('feedbackError');

        if (selectedRating === 0 && !comment) {
            errorBox.classList.remove('hidden');
            successBox.classList.add('hidden');
            return;
        }

        errorBox.classList.add('hidden');
        try {
            const values = JSON.parse(localStorage.getItem('eva_beta2_feedback') || '[]');
            values.push({ rating: selectedRating, comment, date: new Date().toISOString() });
            localStorage.setItem('eva_beta2_feedback', JSON.stringify(values));
            successBox.classList.remove('hidden');
            document.getElementById('feedbackComment').value = '';
        } catch {
            errorBox.textContent = 'No se pudo guardar la valoración en este navegador.';
            errorBox.classList.remove('hidden');
            successBox.classList.add('hidden');
        }
    });
}

// Exponer funciones globales utilizadas por los eventos de index.html
window.escapeHtml = escapeHtml;
window.applySiteConfig = applySiteConfig;
window.setProfile = setProfile;
window.toggleProfileFromModal = toggleProfileFromModal;
window.setSiteViewMode = setSiteViewMode;
window.setCardsViewMode = setCardsViewMode;
window.renderModulesGrid = renderModulesGrid;
window.openModuleModal = openModuleModal;
window.closeModuleModal = closeModuleModal;
window.switchModuleDepth = switchModuleDepth;
window.switchDeepTab = switchDeepTab;
window.consultFolderInAssistant = consultFolderInAssistant;
window.openIntroModal = openIntroModal;
window.closeIntroModal = closeIntroModal;
window.showAssistantIntroCard = showAssistantIntroCard;
window.closeAssistantIntroCard = closeAssistantIntroCard;
window.focusAssistantFromIntro = focusAssistantFromIntro;
window.goToAssistantFromIntro = goToAssistantFromIntro;
window.toggleIntroVideo = toggleIntroVideo;
window.resetIntroVideo = resetIntroVideo;
window.initVideoProgressClick = initVideoProgressClick;
window.renderIATransversalModal = renderIATransversalModal;
window.openIAModal = openIAModal;
window.closeIAModal = closeIAModal;
window.renderContextoModal = renderContextoModal;
window.openContextoModal = openContextoModal;
window.closeContextoModal = closeContextoModal;
window.renderFuncionamientoModal = renderFuncionamientoModal;
window.openFuncionamientoModal = openFuncionamientoModal;
window.closeFuncionamientoModal = closeFuncionamientoModal;
window.openGlosarioModal = openGlosarioModal;
window.closeGlosarioModal = closeGlosarioModal;
window.initGlosarioSearch = initGlosarioSearch;
window.renderGlosario = renderGlosario;
window.initMenuToggle = initMenuToggle;
window.closeQuickMenu = closeQuickMenu;
window.initVisitCounter = initVisitCounter;
window.initFeedbackStars = initFeedbackStars;
