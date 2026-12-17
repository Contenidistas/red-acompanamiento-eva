/* ============================================================================
   ARCHIVO: js/asistente-drive.js
   ============================================================================
   PROPÓSITO:
     Gestiona el chatbot interno ("ASISTENTE") con dos modos de operación:
       1. MODO DRIVE + IA: Cuando contenidos/configuracion.js tiene una URL
          válida en asistente.appsScriptUrl, envía la consulta a Google Apps
          Script, que lee las carpetas de Google Drive y consulta Gemini API
          con la clave protegida en el servidor de Google.
       2. MODO LOCAL (y respaldo automático): Busca pasajes relevantes dentro
          de los textos editoriales de contenidos/nodos.js. Si Drive falla o
          aún no está configurado, responde igualmente sin interrupciones.
   ============================================================================ */

(function () {
    const driveFilesCache = {};
    const chatHistory = [];
    let editorialCorpus = [];

    function getAssistantConfig() {
        return window.EVA_CONFIG?.asistente || {};
    }

    function isDriveAssistantEnabled() {
        const cfg = getAssistantConfig();
        return cfg.modo !== 'local' && typeof cfg.appsScriptUrl === 'string' && cfg.appsScriptUrl.trim().startsWith('http');
    }

    function stripInlineMarks(str) {
        return String(str ?? '')
            .replace(/\*\*(.+?)\*\*/g, '$1')
            .replace(/\*(?!\s)([^*]+?)(?<!\s)\*/g, '$1');
    }

    function flattenPuntos(puntos) {
        return (puntos || []).flatMap(p => {
            if (typeof p === 'string') return [stripInlineMarks(p)];
            return [
                stripInlineMarks(p.texto),
                ...(p.subpuntos || []).map(stripInlineMarks)
            ];
        });
    }

    function buildEditorialCorpus() {
        editorialCorpus = (window.EVA_NODOS || []).flatMap(m => {
            const p = m.profundizacion || {};
            const status = m.estado || 'Borrador';
            const propuestasItems = p.propuestasCompletas
                ? [
                    {
                        titulo: p.propuestasCompletas.titulo || 'Propuestas de diseño',
                        extracto: [
                            p.propuestasCompletas.subtitulo,
                            ...(p.propuestasCompletas.introParrafos || []),
                            p.propuestasCompletas.sugerenciaTexto
                        ].filter(Boolean).map(stripInlineMarks).join(' '),
                        depth: 'deep',
                        tab: 'ejemplos'
                    },
                    ...(p.propuestasCompletas.claves || []).map(c => ({
                        titulo: c.titulo,
                        extracto: (c.bloques || []).flatMap(b => {
                            if (b.tipo === 'p') return [b.texto];
                            if (b.tipo === 'lista') return b.items || [];
                            if (b.tipo === 'subgrupo') return [b.titulo, ...(b.items || [])];
                            return [];
                        }).map(stripInlineMarks).join(' '),
                        depth: 'deep',
                        tab: 'ejemplos'
                    }))
                ]
                : (p.ejemplosDGES || []).map((x, i) => ({
                    titulo: `Propuesta de diseño ${i + 1}`,
                    extracto: stripInlineMarks(x),
                    depth: 'deep',
                    tab: 'ejemplos'
                }));

            const items = [
                {
                    titulo: 'Síntesis docente',
                    extracto: [
                        m.limpia?.docente?.subtitulo,
                        m.limpia?.docente?.intro,
                        ...flattenPuntos(m.limpia?.docente?.puntos),
                        m.limpia?.docente?.tip,
                        m.limpia?.docente?.access
                    ].filter(Boolean).map(stripInlineMarks).join(' '),
                    depth: 'clean',
                    tab: 'teoria',
                    perfilPreferido: 'docente'
                },
                {
                    titulo: 'Síntesis estudiante',
                    extracto: [
                        m.limpia?.estudiante?.subtitulo,
                        m.limpia?.estudiante?.intro,
                        ...flattenPuntos(m.limpia?.estudiante?.puntos),
                        m.limpia?.estudiante?.tip
                    ].filter(Boolean).map(stripInlineMarks).join(' '),
                    depth: 'clean',
                    tab: 'teoria',
                    perfilPreferido: 'estudiante'
                },
                ...(p.teoriaParrafos || (p.teoria ? [p.teoria] : [])).map((x, i) => ({
                    titulo: `Fundamentos ${i + 1}`,
                    extracto: stripInlineMarks(x),
                    depth: 'deep',
                    tab: 'teoria'
                })),
                ...propuestasItems,
                ...(p.iaSecciones || (p.rolIA ? [{ title: 'Puente con IA', text: p.rolIA }] : [])).map(x => ({
                    titulo: x.title,
                    extracto: stripInlineMarks(x.text),
                    depth: 'deep',
                    tab: 'ia'
                }))
            ];

            return items.map(x => ({
                ...x,
                carpetaId: m.id,
                nodo: m.titulo,
                status
            }));
        });
    }

    function renderAssistantUI() {
        const cfg = getAssistantConfig();
        const driveOn = isDriveAssistantEnabled();

        // Actualizar subtítulo e insignia de estado (DRIVE + IA vs LOCAL)
        const subtitle = document.getElementById('assistantSubtitle');
        const badge = document.getElementById('assistantModeBadge');
        const welcome = document.getElementById('assistantWelcomeText');
        const privacy = document.getElementById('assistantPrivacyNote');

        if (subtitle) {
            subtitle.textContent = driveOn
                ? (cfg.subtituloDrive || 'Consulta sobre carpetas de Google Drive + IA')
                : (cfg.subtituloLocal || 'Consulta de textos de los nodos');
        }
        if (badge) {
            badge.innerHTML = driveOn
                ? '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Drive + IA'
                : '<span class="w-1.5 h-1.5 rounded-full bg-edytic-orange"></span> Local';
        }
        if (welcome) {
            welcome.innerHTML = `<strong>Asistente de consulta EDyTIC - DGES.</strong> ${escapeHtml(
                driveOn ? cfg.saludoDrive : cfg.saludoLocal
            )}`;
        }
        if (privacy && cfg.avisoPrivacidad) {
            privacy.textContent = cfg.avisoPrivacidad;
        }

        // Poblar selector de carpetas desde contenidos/nodos.js
        const select = document.getElementById('ragFolderSelect');
        if (select) {
            select.innerHTML = [
                '<option value="todas">Todas las carpetas temáticas</option>',
                ...(window.EVA_NODOS || []).map(mod =>
                    `<option value="${escapeHtml(mod.id)}">📁 ${escapeHtml(mod.carpeta)} (${escapeHtml(mod.titulo)})</option>`
                )
            ].join('');
        }

        // Poblar botones de consultas sugeridas desde contenidos/configuracion.js
        const suggestions = document.getElementById('assistantSuggestions');
        if (suggestions && Array.isArray(cfg.consultasSugeridas)) {
            suggestions.innerHTML = cfg.consultasSugeridas.map(item => `
                <button type="button" data-question="${escapeHtml(item.pregunta)}"
                    class="assistant-suggestion-btn text-xs sm:text-[11px] bg-edytic-softBlue hover:bg-edytic-softOrange hover:text-edytic-orangeDark text-edytic-deep px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-full transition font-semibold">
                    ${escapeHtml(item.etiqueta)}
                </button>
            `).join('');

            suggestions.querySelectorAll('.assistant-suggestion-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const q = btn.getAttribute('data-question');
                    if (q) handleAssistantQuery(q);
                });
            });
        }
    }

    function appendChatMessage(sender, htmlContent) {
        const container = document.getElementById('chatMessages');
        if (!container) return null;
        const wrapper = document.createElement('div');

        if (sender === 'user') {
            wrapper.className = 'flex justify-end';
            wrapper.innerHTML = `
                <div class="bg-edytic-blue text-white rounded-2xl rounded-tr-sm px-3.5 py-2.5 max-w-[85%] text-xs sm:text-sm font-medium shadow-sm">
                    ${escapeHtml(htmlContent)}
                </div>
            `;
        } else {
            wrapper.className = 'flex items-start gap-2.5';
            wrapper.innerHTML = `
                <div class="w-7 h-7 rounded-full bg-edytic-orange text-white flex items-center justify-center shrink-0 text-xs mt-0.5">
                    <i class="fa-solid fa-circle-nodes"></i>
                </div>
                <div class="bg-white border border-edytic-blue/15 rounded-2xl rounded-tl-sm p-3 text-slate-700 shadow-sm text-xs sm:text-sm leading-relaxed max-w-[88%] space-y-2 font-medium">
                    ${htmlContent}
                </div>
            `;
        }

        container.appendChild(wrapper);
        container.scrollTop = container.scrollHeight;
        return wrapper;
    }

    function formatMarkdownSafe(text) {
        const safe = escapeHtml(text || '');
        const lines = safe.split(/\r?\n/);
        let html = '';
        let inList = false;

        for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line) {
                if (inList) { html += '</ul>'; inList = false; }
                continue;
            }
            const formatted = line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
            if (/^[-*•]\s+/.test(formatted)) {
                if (!inList) { html += '<ul class="list-disc pl-4 space-y-1">'; inList = true; }
                html += `<li>${formatted.replace(/^[-*•]\s+/, '')}</li>`;
            } else {
                if (inList) { html += '</ul>'; inList = false; }
                html += `<p>${formatted}</p>`;
            }
        }
        if (inList) html += '</ul>';
        return html || `<p>${safe}</p>`;
    }

    function runLocalSearch(userQuestion, folder) {
        const docs = editorialCorpus.filter(d => folder === 'todas' || d.carpetaId === folder);
        const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const stop = new Set([
            'como', 'cual', 'cuales', 'para', 'sobre', 'puedo', 'puede', 'debo', 'donde',
            'cuando', 'quiero', 'tengo', 'hacer', 'esta', 'esto', 'entre', 'desde',
            'unas', 'unos', 'esos', 'este', 'del', 'las', 'los', 'que', 'una', 'por',
            'con', 'sin', 'son', 'hay', 'tambien', 'mas', 'muy', 'sus'
        ]);
        const terms = [...new Set(
            norm(userQuestion).split(/[^a-z0-9]+/).filter(w => w.length >= 2 && !stop.has(w))
        )];

        const scored = docs.map(d => {
            const hay = norm(`${d.titulo} ${d.extracto} ${d.nodo}`);
            const score = terms.reduce(
                (n, w) => n + (hay.includes(w) ? 1 : 0) + (norm(d.titulo).includes(w) ? 1 : 0),
                0
            );
            return { d, score };
        })
            .filter(x => x.score > 0)
            .sort((a, b) =>
                b.score - a.score ||
                Number(b.d.perfilPreferido === window.currentProfile) - Number(a.d.perfilPreferido === window.currentProfile)
            );

        if (!scored.length) {
            return '<p>No se encontraron coincidencias en los textos editoriales disponibles. Reformular la consulta o seleccionar otra carpeta.</p>';
        }

        return `
            <p class="font-semibold text-edytic-deep">Pasajes relacionados (búsqueda local)</p>
            ${scored.slice(0, 3).map(({ d }) => `
                <div class="mt-2 border-t border-edytic-blue/10 pt-2 space-y-1">
                    <p class="font-semibold text-edytic-deep">${escapeHtml(d.nodo)} · ${escapeHtml(d.titulo)}</p>
                    <p class="text-slate-600">${escapeHtml(d.extracto)}</p>
                    <div class="flex items-center justify-between gap-2 pt-0.5">
                        <span class="text-[11px] text-slate-500">${escapeHtml(d.status)}</span>
                        <button type="button" class="text-xs font-bold text-edytic-blue underline"
                            onclick="openModuleModal('${escapeHtml(d.carpetaId)}', '${escapeHtml(d.depth)}', '${escapeHtml(d.tab)}')">
                            Abrir nodo
                        </button>
                    </div>
                </div>
            `).join('')}
        `;
    }

    async function queryDriveAppsScript(question, folder) {
        const cfg = getAssistantConfig();
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), cfg.timeoutMs || 25000);

        try {
            // IMPORTANTE: Se envía como text/plain para evitar preflight CORS (OPTIONS),
            // que Google Apps Script Web Apps no procesa.
            const response = await fetch(cfg.appsScriptUrl.trim(), {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({
                    action: 'ask',
                    question,
                    folder,
                    profile: window.currentProfile || 'docente',
                    history: chatHistory.slice(-4)
                }),
                signal: controller.signal
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();
            if (!data || data.ok === false) {
                throw new Error(data?.error || 'Respuesta inválida del conector de Drive.');
            }
            return data;
        } finally {
            clearTimeout(timer);
        }
    }

    function renderDriveResponseHtml(data) {
        const modeLabel = data.mode === 'drive-ai'
            ? 'Respuesta asistida por IA sobre carpetas de Google Drive'
            : 'Pasajes encontrados en carpetas de Google Drive';

        let html = `
            <div class="inline-flex items-center gap-1.5 text-[11px] font-display font-bold bg-edytic-softBlue text-edytic-blue px-2.5 py-0.5 rounded-full">
                <i class="fa-brands fa-google-drive"></i> ${escapeHtml(modeLabel)}
            </div>
            <div class="space-y-1.5 text-slate-700">${formatMarkdownSafe(data.answer)}</div>
        `;

        if (Array.isArray(data.sources) && data.sources.length > 0) {
            html += `
                <div class="pt-2 border-t border-edytic-blue/15 space-y-1.5">
                    <p class="text-[11px] font-display font-bold text-edytic-deep">Fuentes consultadas en Drive:</p>
                    <div class="space-y-1.5">
                        ${data.sources.map(src => `
                            <div class="p-2 rounded-xl bg-edytic-surface border border-edytic-blue/15 text-xs flex items-start justify-between gap-2">
                                <div class="min-w-0">
                                    <p class="font-semibold text-edytic-deep truncate">${escapeHtml(src.title || 'Documento sin título')}</p>
                                    ${src.folderName ? `<span class="text-[10px] text-slate-500">${escapeHtml(src.folderName)}</span>` : ''}
                                </div>
                                ${src.url ? `
                                    <a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer"
                                        class="shrink-0 text-[11px] font-bold text-edytic-blue hover:text-edytic-orangeDark underline">
                                        Abrir <i class="fa-solid fa-arrow-up-right-from-square text-[9px]"></i>
                                    </a>
                                ` : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        return html;
    }

    async function handleAssistantQuery(userQuestion) {
        const submitBtn = document.getElementById('chatSubmitBtn');
        if (submitBtn?.disabled) return;

        appendChatMessage('user', userQuestion);
        const folder = document.getElementById('ragFolderSelect')?.value || 'todas';

        if (!isDriveAssistantEnabled()) {
            const localHtml = runLocalSearch(userQuestion, folder);
            appendChatMessage('bot', localHtml);
            return;
        }

        if (submitBtn) submitBtn.disabled = true;
        const loadingBubble = appendChatMessage(
            'bot',
            `<div class="flex items-center gap-2 text-xs text-slate-500">
                <span>Consultando carpetas de Google Drive</span>
                <span class="inline-flex gap-1"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></span>
            </div>`
        );

        try {
            const data = await queryDriveAppsScript(userQuestion, folder);
            loadingBubble?.remove();
            appendChatMessage('bot', renderDriveResponseHtml(data));
            chatHistory.push({ role: 'user', text: userQuestion });
            chatHistory.push({ role: 'model', text: String(data.answer || '').slice(0, 600) });
        } catch (err) {
            loadingBubble?.remove();
            const fallbackHtml = runLocalSearch(userQuestion, folder);
            appendChatMessage(
                'bot',
                `<div class="p-2.5 rounded-xl bg-edytic-softOrange border border-edytic-orange/35 text-xs text-edytic-deep">
                    <strong>Aviso:</strong> No fue posible conectar con Google Drive en este momento (${escapeHtml(err.message || 'error de red')}). Se muestran resultados de respaldo sobre los textos locales.
                </div>
                ${fallbackHtml}`
            );
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    }

    async function loadDriveFilesForNode(nodeId) {
        const listEl = document.getElementById('driveFilesList');
        if (!listEl || !isDriveAssistantEnabled()) return;

        if (driveFilesCache[nodeId]) {
            renderDriveFilesList(listEl, driveFilesCache[nodeId]);
            return;
        }

        const cfg = getAssistantConfig();
        try {
            const sep = cfg.appsScriptUrl.includes('?') ? '&' : '?';
            const url = `${cfg.appsScriptUrl.trim()}${sep}action=files&folder=${encodeURIComponent(nodeId)}`;
            const resp = await fetch(url);
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const data = await resp.json();
            const files = Array.isArray(data.files) ? data.files : [];
            driveFilesCache[nodeId] = files;
            renderDriveFilesList(listEl, files);
        } catch {
            listEl.innerHTML = '<p class="text-xs text-slate-500">No se pudo cargar el listado en vivo desde Drive. Podés consultar directamente desde el asistente.</p>';
        }
    }

    function renderDriveFilesList(container, files) {
        if (!files.length) {
            container.innerHTML = '<p class="text-xs text-slate-500">Aún no hay documentos cargados en la carpeta de Drive para este nodo.</p>';
            return;
        }
        container.innerHTML = `
            <ul class="space-y-1.5 mt-1">
                ${files.map(f => `
                    <li class="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-edytic-blue/15">
                        <span class="truncate font-semibold text-edytic-deep">
                            <i class="fa-regular fa-file-lines text-edytic-orange mr-1.5"></i>${escapeHtml(f.title)}
                        </span>
                        ${f.url ? `
                            <a href="${escapeHtml(f.url)}" target="_blank" rel="noopener noreferrer"
                                class="shrink-0 text-edytic-blue underline font-bold">
                                Ver en Drive <i class="fa-solid fa-arrow-up-right-from-square text-[9px]"></i>
                            </a>
                        ` : ''}
                    </li>
                `).join('')}
            </ul>
        `;
    }

    function initAssistant() {
        buildEditorialCorpus();
        renderAssistantUI();

        const form = document.getElementById('chatForm');
        form?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const input = document.getElementById('chatInput');
            const question = input?.value.trim();
            if (!question) return;
            input.value = '';
            await handleAssistantQuery(question);
        });
    }

    window.initAssistant = initAssistant;
    window.isDriveAssistantEnabled = isDriveAssistantEnabled;
    window.askSuggestedQuestion = handleAssistantQuery;
    window.loadDriveFilesForNode = loadDriveFilesForNode;
})();
