/* ============================================================================
   ARCHIVO: js/accesibilidad.js
   ============================================================================
   PROPÓSITO:
     - Perfiles de accesibilidad (Alto Contraste, Lectura Amigable, escala de
       texto A-/A/A+/A++, reducir animaciones).
     - Lectura en voz alta en español (es-UY) mediante Web Speech API.
     - Gestión de foco (focus trap), bloqueo de scroll en modales y tecla Escape.
   ============================================================================ */

window.a11yState = (function () {
    try {
        return JSON.parse(localStorage.getItem('eva_dges_a11y')) || {
            highContrast: false,
            readable: false,
            textScale: 'normal',
            reduceMotion: false
        };
    } catch {
        return {
            highContrast: false,
            readable: false,
            textScale: 'normal',
            reduceMotion: false
        };
    }
})();

let isSpeaking = false;

function syncBodyScrollLock() {
    const anyModalOpen = [...document.querySelectorAll('[data-modal-overlay]')].some(
        el => !el.classList.contains('hidden')
    );
    const a11yOpen = !document.getElementById('a11yPanel')?.classList.contains('translate-x-full');
    document.body.style.overflow = (anyModalOpen || a11yOpen) ? 'hidden' : '';
}

function openA11yPanel() {
    const backdrop = document.getElementById('a11yBackdrop');
    const panel = document.getElementById('a11yPanel');
    if (!backdrop || !panel) return;
    backdrop.classList.remove('hidden');
    panel.classList.remove('translate-x-full');
    panel.setAttribute('aria-hidden', 'false');
    syncBodyScrollLock();
}

function closeA11yPanel() {
    const backdrop = document.getElementById('a11yBackdrop');
    const panel = document.getElementById('a11yPanel');
    if (!backdrop || !panel) return;
    backdrop.classList.add('hidden');
    panel.classList.add('translate-x-full');
    panel.setAttribute('aria-hidden', 'true');
    syncBodyScrollLock();
}

function toggleA11yOption(key) {
    window.a11yState[key] = !window.a11yState[key];
    saveAndApplyA11y();
}

function setTextScale(scale) {
    window.a11yState.textScale = scale;
    saveAndApplyA11y();
}

function resetA11y() {
    window.a11yState.highContrast = false;
    window.a11yState.readable = false;
    window.a11yState.textScale = 'normal';
    window.a11yState.reduceMotion = false;
    stopSpeechReading();
    saveAndApplyA11y();
}

function saveAndApplyA11y() {
    try {
        localStorage.setItem('eva_dges_a11y', JSON.stringify(window.a11yState));
    } catch {
        // Ignorar si el navegador bloquea almacenamiento local
    }
    applyA11yState();
}

function applyA11yState() {
    const html = document.documentElement;
    const body = document.body;
    const state = window.a11yState;

    body.classList.toggle('a11y-high-contrast', !!state.highContrast);
    body.classList.toggle('a11y-readable', !!state.readable);
    body.classList.toggle('reduce-motion', !!state.reduceMotion);

    html.classList.remove('text-scale-sm', 'text-scale-lg', 'text-scale-xl');
    if (state.textScale === 'sm') html.classList.add('text-scale-sm');
    if (state.textScale === 'lg') html.classList.add('text-scale-lg');
    if (state.textScale === 'xl') html.classList.add('text-scale-xl');

    updateA11yBadge('badgeHighContrast', state.highContrast, 'btnToggleHighContrast');
    updateA11yBadge('badgeReadable', state.readable, 'btnToggleReadable');
    updateA11yBadge('badgeReduceMotion', state.reduceMotion, 'btnToggleReduceMotion');

    const scaleSizes = { sm: 'text-xs', normal: 'text-sm', lg: 'text-base', xl: 'text-lg' };
    ['sm', 'normal', 'lg', 'xl'].forEach(sc => {
        const el = document.getElementById(`btnScale${sc.charAt(0).toUpperCase() + sc.slice(1)}`);
        if (el) {
            const active = state.textScale === sc;
            el.setAttribute('aria-pressed', String(active));
            el.className = active
                ? `py-2.5 rounded-xl border-2 border-edytic-orange bg-edytic-softOrange text-edytic-deep font-display font-bold ${scaleSizes[sc]} transition`
                : `py-2.5 rounded-xl border border-edytic-blue/25 text-slate-600 font-display font-bold ${scaleSizes[sc]} transition`;
        }
    });

    if (typeof window.syncConstellationMotion === 'function') {
        window.syncConstellationMotion();
    }
}

function updateA11yBadge(id, isOn, toggleBtnId = null) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = isOn ? 'ON' : 'OFF';
        el.className = isOn
            ? 'a11y-status-badge a11y-status-on text-[11px] font-bold px-2.5 py-1 rounded-full bg-edytic-orange text-white'
            : 'a11y-status-badge a11y-status-off text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600';
    }
    if (toggleBtnId) {
        const btn = document.getElementById(toggleBtnId);
        if (btn) btn.setAttribute('aria-pressed', String(!!isOn));
    }
}

function startSpeechReading(customText = null) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    let textToRead = customText;
    if (!textToRead) {
        if (window.activeModuleId) {
            textToRead = document.getElementById('moduleModalBody')?.innerText || '';
        } else {
            const titulo = document.querySelector('h1')?.innerText || '';
            const sub = document.getElementById('heroProfileSubtitle')?.innerText || '';
            const nodos = (window.EVA_NODOS || []).map(n => n.titulo).join(', ');
            textToRead = `${titulo}. ${sub}. Los seis nodos de la red son: ${nodos}.`;
        }
    }

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'es-UY';
    utterance.rate = 0.98;
    utterance.onend = () => { isSpeaking = false; updateQuickSpeechBtn(); };
    utterance.onerror = () => { isSpeaking = false; updateQuickSpeechBtn(); };

    isSpeaking = true;
    updateQuickSpeechBtn();
    window.speechSynthesis.speak(utterance);
}

function stopSpeechReading() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    isSpeaking = false;
    updateQuickSpeechBtn();
}

function toggleQuickSpeech() {
    if (isSpeaking) stopSpeechReading();
    else startSpeechReading();
}

function readCurrentModalAloud() {
    if (isSpeaking) {
        stopSpeechReading();
    } else {
        const title = document.getElementById('modModalTitle')?.innerText || '';
        const bodyText = document.getElementById('moduleModalBody')?.innerText || '';
        startSpeechReading(`${title}. ${bodyText}`);
    }
}

function readFuncionamientoAloud() {
    if (isSpeaking) {
        stopSpeechReading();
    } else {
        const title = document.getElementById('funcionamientoModalTitle')?.innerText || '';
        const bodyText = document.getElementById('funcionamientoModalBody')?.innerText || '';
        startSpeechReading(`${title}. ${bodyText}`);
    }
}

function updateQuickSpeechBtn() {
    const btn = document.getElementById('btnQuickSpeech');
    if (!btn) return;
    btn.innerHTML = isSpeaking
        ? '<i class="fa-solid fa-stop text-edytic-orange"></i><span>Detener<span class="hidden sm:inline"> lectura</span></span>'
        : '<i class="fa-solid fa-volume-high text-edytic-blue"></i><span>Escuchar<span class="hidden sm:inline"> resumen</span></span>';
}

function initKeyboardAndFocusManagement() {
    // Permitir activar nodos de la constelación SVG con Enter o Barra Espaciadora
    document.querySelectorAll('.constellation-node').forEach(node => {
        node.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                node.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            }
        });
    });

    // Cerrar cualquier diálogo, panel o menú con la tecla Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const introOpen = !document.getElementById('introModal')?.classList.contains('hidden');
            if (introOpen && typeof closeIntroModal === 'function') {
                closeIntroModal();
                return;
            }
            if (typeof closeAssistantIntroCard === 'function') closeAssistantIntroCard();
            if (typeof closeModuleModal === 'function') closeModuleModal();
            if (typeof closeIAModal === 'function') closeIAModal();
            if (typeof closeContextoModal === 'function') closeContextoModal();
            if (typeof closeFuncionamientoModal === 'function') closeFuncionamientoModal();
            if (typeof closeGlosarioModal === 'function') closeGlosarioModal();
            closeA11yPanel();
            if (typeof closeQuickMenu === 'function') closeQuickMenu();
        }
    });

    // Trampa de foco (Tab) y retorno de foco al elemento que abrió el diálogo
    const dialogs = [...document.querySelectorAll('[role="dialog"]')];
    let current = null;
    let opener = null;

    const isDialogVisible = (d) => {
        if (d.id === 'a11yPanel') return !d.classList.contains('translate-x-full');
        return !d.classList.contains('hidden');
    };
    const visible = () => dialogs.find(isDialogVisible);
    const focusable = (d) => [
        ...d.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select,textarea,summary,[tabindex="0"]')
    ].filter(el => el.getClientRects().length);

    new MutationObserver(() => {
        const next = visible();
        if (next === current) return;
        if (next) {
            if (!current) opener = document.activeElement;
            current = next;
            const targets = focusable(next);
            (targets[0] || next).focus();
        } else {
            current = null;
            if (opener && document.contains(opener)) opener.focus();
        }
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });

    document.addEventListener('keydown', (e) => {
        const d = visible();
        if (!d || e.key !== 'Tab') return;
        const els = focusable(d);
        if (!els.length) return;
        if (e.shiftKey && document.activeElement === els[0]) {
            e.preventDefault();
            els[els.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === els[els.length - 1]) {
            e.preventDefault();
            els[0].focus();
        }
    });

    // Respetar preferencia del sistema operativo si el usuario aún no configuró nada
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches && !localStorage.getItem('eva_dges_a11y')) {
        window.a11yState.reduceMotion = true;
        applyA11yState();
    }
}

window.syncBodyScrollLock = syncBodyScrollLock;
window.openA11yPanel = openA11yPanel;
window.closeA11yPanel = closeA11yPanel;
window.toggleA11yOption = toggleA11yOption;
window.setTextScale = setTextScale;
window.resetA11y = resetA11y;
window.applyA11yState = applyA11yState;
window.startSpeechReading = startSpeechReading;
window.stopSpeechReading = stopSpeechReading;
window.toggleQuickSpeech = toggleQuickSpeech;
window.readCurrentModalAloud = readCurrentModalAloud;
window.readFuncionamientoAloud = readFuncionamientoAloud;
window.initKeyboardAndFocusManagement = initKeyboardAndFocusManagement;
