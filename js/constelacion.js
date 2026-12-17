/* ============================================================================
   ARCHIVO: js/constelacion.js
   ============================================================================
   PROPÓSITO:
     Controla el mapa dinámico de la Red pedagógica (#constellationSvg):
       1. Los 6 nodos temáticos permanecen fijos en una disposición equilibrada
          alrededor del núcleo central, con resaltado interactivo al pasar el
          cursor o enfocar por teclado.
       2. Solo el satélite "Puente con IA" orbita suavemente alrededor del
          núcleo central, actualizando su arco dinámico.
       3. Registro persistente de nodos visitados (localStorage) coloreados
          dentro de la paleta institucional EDyTIC (naranja suave, ocre y azul).
       4. Control manual de pausa/reanudación de la órbita de IA y respeto
          automático al modo de accesibilidad "Reducir animaciones".
   ============================================================================ */

(function () {
    const STORAGE_KEY = 'eva_dges_visited_nodes';
    const NODE_ORDER = ['diseno', 'situaciones', 'rol_docente', 'evaluacion', 'comunicacion', 'ia_eva'];

    // Posición fija equilibrada (Diseño arriba-izq, Situaciones arriba-centro, etc.)
    const FIXED_BASE_ANGLE = (-Math.PI * 5) / 6;

    // Geometrías adaptativas de la constelación (escritorio horizontal vs. celular vertical)
    const DESKTOP_LAYOUT = {
        viewBox: '0 0 760 400',
        cx: 380,
        cy: 192,
        orbitRx: 274,
        orbitRy: 126,
        orbitTilt: 0,
        orbitTiltDeg: 0,
        glowRx: 310,
        glowRy: 145,
        iaRx: 168,
        iaRy: 78,
        iaTilt: -0.14,
        iaTiltDeg: -8,
        iaArcOffset: 24,
        iaCircleR: 22,
        iaLabelY: 34,
        coreRect: { x: 274, y: 146, width: 212, height: 92, rx: 22 },
        coreText: { x: 380, y: 172, fontSize: 14.5, dy: 19, lines: ['Enseñanza y aprendizaje', 'en entornos virtuales', 'de aprendizaje'] },
        iaSpeed: 0.00024,
        labelFontSize: 12.5
    };

    const MOBILE_LAYOUT = {
        viewBox: '0 0 390 480',
        cx: 195,
        cy: 232,
        orbitRx: 130,
        orbitRy: 164,
        orbitTilt: 0,
        orbitTiltDeg: 0,
        glowRx: 168,
        glowRy: 196,
        iaRx: 88,
        iaRy: 92,
        iaTilt: -0.08,
        iaTiltDeg: -4.6,
        iaArcOffset: 16,
        iaCircleR: 19,
        iaLabelY: 31,
        coreRect: { x: 133, y: 202, width: 124, height: 60, rx: 16 },
        coreText: { x: 195, y: 220, fontSize: 10.8, dy: 14, lines: ['Enseñanza y', 'aprendizaje en', 'entornos virtuales'] },
        iaSpeed: 0.00018,
        labelFontSize: 11.8
    };

    // Etiquetas en 2 líneas para evitar recortes laterales en pantallas angostas
    const MOBILE_LABELS = {
        diseno: ['Diseño de', 'entorno'],
        situaciones: ['Situaciones de', 'aprendizaje'],
        rol_docente: ['Rol docente', 'en línea'],
        evaluacion: ['Evaluación'],
        comunicacion: ['Comunicación'],
        ia_eva: ['IA en entornos', 'virtuales']
    };

    let activeLayout = DESKTOP_LAYOUT;

    // Estado de la animación (solo para el satélite de IA)
    let iaAngle = 0.55;
    let currentIaSpeed = DESKTOP_LAYOUT.iaSpeed;
    let lastTimestamp = null;

    let userPaused = false;
    let hoveredNodeId = null;
    let iaNodeHovered = false;
    let visitedSet = loadVisitedNodes();

    // Referencias cacheadas al DOM SVG
    let svgEl = null;
    let orbitGlowEl = null;
    let orbitOuterEl = null;
    let orbitInnerEl = null;
    let coreRectEl = null;
    let coreTextEl = null;
    const nodeGroups = {};
    const nodeDefaultLabels = {};
    const radialEdges = {};
    const ringEdges = [];
    let iaNodeGroup = null;
    let iaArcPath = null;
    let orbitPulseA = null;
    let orbitPulseB = null;
    const nodeCoords = {};

    function loadVisitedNodes() {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            return new Set(Array.isArray(raw) ? raw.filter(id => NODE_ORDER.includes(id)) : []);
        } catch {
            return new Set();
        }
    }

    function saveVisitedNodes() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify([...visitedSet]));
        } catch {
            // Ignorar si el navegador bloquea localStorage
        }
    }

    function getVisitedNodes() {
        return [...visitedSet];
    }

    function isNodeVisited(nodeId) {
        return visitedSet.has(nodeId);
    }

    function markNodeVisited(nodeId) {
        if (!NODE_ORDER.includes(nodeId)) return;
        const already = visitedSet.has(nodeId);
        visitedSet.add(nodeId);
        saveVisitedNodes();
        applyVisitedVisuals();
        updateProgressUI();
        if (!already && typeof window.renderModulesGrid === 'function') {
            window.renderModulesGrid();
        }
    }

    function resetVisitedNodes() {
        visitedSet.clear();
        saveVisitedNodes();
        applyVisitedVisuals();
        updateProgressUI();
        if (typeof window.renderModulesGrid === 'function') {
            window.renderModulesGrid();
        }
    }

    function isMotionReduced() {
        return Boolean(
            window.a11yState?.reduceMotion ||
            window.a11yState?.highContrast ||
            document.body.classList.contains('reduce-motion')
        );
    }

    function computeEllipsePoint(angle, rx, ry, tilt) {
        const x0 = Math.cos(angle) * rx;
        const y0 = Math.sin(angle) * ry;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);
        return {
            x: activeLayout.cx + (x0 * cosT - y0 * sinT),
            y: activeLayout.cy + (x0 * sinT + y0 * cosT)
        };
    }

    function applyResponsiveSvgLayout() {
        if (!svgEl) return;
        const mobileNow = window.matchMedia('(max-width: 639px)').matches;
        activeLayout = mobileNow ? MOBILE_LAYOUT : DESKTOP_LAYOUT;
        const L = activeLayout;

        svgEl.setAttribute('viewBox', L.viewBox);

        if (orbitGlowEl) {
            orbitGlowEl.setAttribute('cx', L.cx);
            orbitGlowEl.setAttribute('cy', L.cy);
            orbitGlowEl.setAttribute('rx', L.glowRx);
            orbitGlowEl.setAttribute('ry', L.glowRy);
        }
        if (orbitOuterEl) {
            orbitOuterEl.setAttribute('cx', L.cx);
            orbitOuterEl.setAttribute('cy', L.cy);
            orbitOuterEl.setAttribute('rx', L.orbitRx);
            orbitOuterEl.setAttribute('ry', L.orbitRy);
            orbitOuterEl.setAttribute('transform', `rotate(${L.orbitTiltDeg} ${L.cx} ${L.cy})`);
        }
        if (orbitInnerEl) {
            orbitInnerEl.setAttribute('cx', L.cx);
            orbitInnerEl.setAttribute('cy', L.cy);
            orbitInnerEl.setAttribute('rx', L.iaRx);
            orbitInnerEl.setAttribute('ry', L.iaRy);
            orbitInnerEl.setAttribute('transform', `rotate(${L.iaTiltDeg} ${L.cx} ${L.cy})`);
        }
        if (coreRectEl) {
            coreRectEl.setAttribute('x', L.coreRect.x);
            coreRectEl.setAttribute('y', L.coreRect.y);
            coreRectEl.setAttribute('width', L.coreRect.width);
            coreRectEl.setAttribute('height', L.coreRect.height);
            coreRectEl.setAttribute('rx', L.coreRect.rx);
        }
        if (coreTextEl) {
            coreTextEl.setAttribute('x', L.coreText.x);
            coreTextEl.setAttribute('y', L.coreText.y);
            coreTextEl.setAttribute('font-size', L.coreText.fontSize);
            coreTextEl.innerHTML = L.coreText.lines.map((line, idx) =>
                idx === 0
                    ? `<tspan x="${L.coreText.x}">${line}</tspan>`
                    : `<tspan x="${L.coreText.x}" dy="${L.coreText.dy}">${line}</tspan>`
            ).join('');
        }

        // Ajustar tamaño del satélite IA en móviles
        if (iaNodeGroup) {
            const iaCircle = iaNodeGroup.querySelector('.node-circle');
            const iaText = iaNodeGroup.querySelector('text');
            if (iaCircle) iaCircle.setAttribute('r', L.iaCircleR);
            if (iaText) iaText.setAttribute('y', L.iaLabelY);
        }

        // Etiquetas en 2 líneas en celulares para evitar recortes laterales
        NODE_ORDER.forEach(id => {
            const g = nodeGroups[id];
            if (!g) return;
            const labelEl = g.querySelector('.node-label');
            if (!labelEl) return;
            labelEl.setAttribute('font-size', L.labelFontSize);

            if (mobileNow && MOBILE_LABELS[id]) {
                const lines = MOBILE_LABELS[id];
                labelEl.setAttribute('y', '43');
                labelEl.innerHTML = lines.map((line, idx) =>
                    idx === 0
                        ? `<tspan x="0">${line}</tspan>`
                        : `<tspan x="0" dy="13.5">${line}</tspan>`
                ).join('');
            } else {
                labelEl.setAttribute('y', '45');
                labelEl.textContent = nodeDefaultLabels[id] || labelEl.textContent;
            }
        });

        // Ocultar pulsos sobre la órbita exterior para que solo se mueva el nodo de IA
        if (orbitPulseA) orbitPulseA.style.opacity = '0';
        if (orbitPulseB) orbitPulseB.style.opacity = '0';

        positionFixedNodes();
        updateIaPosition();
    }

    function positionFixedNodes() {
        const count = NODE_ORDER.length;
        const L = activeLayout;

        for (let i = 0; i < count; i++) {
            const id = NODE_ORDER[i];
            const theta = FIXED_BASE_ANGLE + (i * (Math.PI * 2)) / count;
            const pt = computeEllipsePoint(theta, L.orbitRx, L.orbitRy, L.orbitTilt);
            nodeCoords[id] = pt;

            const g = nodeGroups[id];
            if (g) {
                g.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
            }

            const spoke = radialEdges[id];
            if (spoke) {
                spoke.setAttribute('x1', L.cx);
                spoke.setAttribute('y1', L.cy);
                spoke.setAttribute('x2', pt.x.toFixed(2));
                spoke.setAttribute('y2', pt.y.toFixed(2));
            }
        }

        for (const edgeObj of ringEdges) {
            const p1 = nodeCoords[edgeObj.a];
            const p2 = nodeCoords[edgeObj.b];
            if (p1 && p2) {
                edgeObj.el.setAttribute('x1', p1.x.toFixed(2));
                edgeObj.el.setAttribute('y1', p1.y.toFixed(2));
                edgeObj.el.setAttribute('x2', p2.x.toFixed(2));
                edgeObj.el.setAttribute('y2', p2.y.toFixed(2));
            }
        }
    }

    function updateIaPosition() {
        const L = activeLayout;
        const iaPt = computeEllipsePoint(iaAngle, L.iaRx, L.iaRy, L.iaTilt);
        if (iaNodeGroup) {
            iaNodeGroup.setAttribute('transform', `translate(${iaPt.x.toFixed(2)} ${iaPt.y.toFixed(2)})`);
        }

        if (iaArcPath && nodeCoords.ia_eva) {
            const src = nodeCoords.ia_eva;
            const ctrlX = (src.x + iaPt.x) / 2;
            const ctrlY = (src.y + iaPt.y) / 2 + L.iaArcOffset;
            iaArcPath.setAttribute(
                'd',
                `M ${src.x.toFixed(1)} ${src.y.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${iaPt.x.toFixed(1)} ${iaPt.y.toFixed(1)}`
            );
        }
    }

    function applyVisitedVisuals() {
        NODE_ORDER.forEach(id => {
            const g = nodeGroups[id];
            if (!g) return;
            const visited = visitedSet.has(id);
            g.classList.toggle('is-visited', visited);
            const labelBase = g.getAttribute('data-base-label') || g.getAttribute('aria-label') || '';
            if (!g.getAttribute('data-base-label')) {
                g.setAttribute('data-base-label', labelBase);
            }
            g.setAttribute('aria-label', visited ? `${labelBase} (visitado)` : labelBase);
        });
        applyEdgeStyles();
    }

    function applyNodeHoverVisuals() {
        NODE_ORDER.forEach(id => {
            const g = nodeGroups[id];
            if (!g) return;
            g.classList.toggle('is-hovered', hoveredNodeId === id);
        });
    }

    function applyEdgeStyles() {
        document.querySelectorAll('.constellation-edge').forEach(edge => {
            const nodeId = edge.dataset.node;
            const pair = edge.dataset.pair ? edge.dataset.pair.split('-') : null;

            // Si hay un nodo en foco/hover, priorizar sus conexiones
            if (hoveredNodeId) {
                const isDirect = nodeId === hoveredNodeId || (pair && pair.includes(hoveredNodeId));
                if (isDirect) {
                    edge.setAttribute('stroke', '#FF9027');
                    edge.setAttribute('stroke-opacity', '0.95');
                    edge.setAttribute('stroke-width', '3');
                } else {
                    edge.setAttribute('stroke', '#005DA8');
                    edge.setAttribute('stroke-opacity', '0.12');
                    edge.setAttribute('stroke-width', '1.5');
                }
                return;
            }

            // Sin hover: colorear en ocre/naranja institucional las aristas de nodos ya visitados
            const isVisitedEdge =
                (nodeId && visitedSet.has(nodeId)) ||
                (pair && visitedSet.has(pair[0]) && visitedSet.has(pair[1]));

            const isHalfVisitedRing =
                pair && (visitedSet.has(pair[0]) || visitedSet.has(pair[1])) && !isVisitedEdge;

            if (isVisitedEdge) {
                edge.setAttribute('stroke', '#CC8747');
                edge.setAttribute('stroke-opacity', nodeId ? '0.68' : '0.78');
                edge.setAttribute('stroke-width', '2.3');
            } else if (isHalfVisitedRing) {
                edge.setAttribute('stroke', '#CC8747');
                edge.setAttribute('stroke-opacity', '0.42');
                edge.setAttribute('stroke-width', '1.8');
            } else {
                edge.setAttribute('stroke', '#005DA8');
                edge.setAttribute('stroke-opacity', '0.25');
                edge.setAttribute('stroke-width', '1.7');
            }
        });
    }

    function updateProgressUI() {
        const count = visitedSet.size;
        const total = NODE_ORDER.length;
        const counterEl = document.getElementById('visitedProgressText');
        const barEl = document.getElementById('visitedProgressBar');
        const resetBtn = document.getElementById('btnResetVisited');

        if (counterEl) {
            counterEl.textContent = `${count} de ${total} nodos visitados`;
        }
        if (barEl) {
            barEl.style.width = `${Math.round((count / total) * 100)}%`;
        }
        if (resetBtn) {
            resetBtn.classList.toggle('hidden', count === 0);
        }
    }

    function updateOrbitToggleUI() {
        const btn = document.getElementById('btnToggleOrbit');
        if (!btn) return;
        const paused = userPaused || isMotionReduced();
        btn.setAttribute('aria-pressed', String(paused));
        btn.innerHTML = paused
            ? '<i class="fa-solid fa-play text-edytic-orange"></i><span>Reanudar IA</span>'
            : '<i class="fa-solid fa-pause text-edytic-blue"></i><span>Pausar IA</span>';
    }

    function toggleConstellationOrbit() {
        if (window.a11yState?.reduceMotion && typeof window.toggleA11yOption === 'function') {
            userPaused = false;
            window.toggleA11yOption('reduceMotion');
            return;
        }
        userPaused = !userPaused;
        updateOrbitToggleUI();
    }

    function syncConstellationMotion() {
        updateOrbitToggleUI();
        updateIaPosition();
    }

    function highlightNode(nodeId) {
        if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;
        hoveredNodeId = nodeId;
        applyNodeHoverVisuals();
        applyEdgeStyles();
    }

    function clearNodeHighlight() {
        hoveredNodeId = null;
        applyNodeHoverVisuals();
        applyEdgeStyles();
    }

    function animate(timestamp) {
        if (lastTimestamp === null) lastTimestamp = timestamp;
        const dt = Math.min(50, timestamp - lastTimestamp);
        lastTimestamp = timestamp;

        const targetSpeed = activeLayout.iaSpeed;
        const shouldMoveIa = !userPaused && !isMotionReduced() && !iaNodeHovered;
        const goalSpeed = shouldMoveIa ? targetSpeed : 0;

        // Interpolación exponencial suave para frenar y arrancar el satélite de IA sin saltos
        currentIaSpeed += (goalSpeed - currentIaSpeed) * 0.1;

        if (currentIaSpeed > 0.000001) {
            iaAngle -= currentIaSpeed * dt;
            updateIaPosition();
        }

        requestAnimationFrame(animate);
    }

    function initConstellation() {
        const svg = document.getElementById('constellationSvg');
        if (!svg) return;
        svgEl = svg;

        orbitGlowEl = document.getElementById('orbitGlowEllipse');
        orbitOuterEl = document.getElementById('orbitOuterEllipse');
        orbitInnerEl = document.getElementById('orbitInnerEllipse');
        coreRectEl = document.getElementById('constellationCoreRect');
        coreTextEl = document.getElementById('constellationCoreText');

        // Cachear nodos, etiquetas originales y aristas
        NODE_ORDER.forEach(id => {
            const group = svg.querySelector(`.constellation-node[data-id="${id}"]`);
            nodeGroups[id] = group;
            if (group) {
                const labelEl = group.querySelector('.node-label');
                if (labelEl) nodeDefaultLabels[id] = labelEl.textContent.trim();
            }
            radialEdges[id] = svg.querySelector(`.constellation-edge[data-node="${id}"]`);
        });

        svg.querySelectorAll('.constellation-edge[data-pair]').forEach(el => {
            const [a, b] = el.dataset.pair.split('-');
            ringEdges.push({ a, b, el });
        });

        iaNodeGroup = document.getElementById('iaSatelliteNode');
        iaArcPath = document.getElementById('iaDynamicArc');
        orbitPulseA = document.getElementById('orbitPulseA');
        orbitPulseB = document.getElementById('orbitPulseB');

        // Pausar suavemente solo cuando el cursor o el foco están sobre el nodo móvil de IA
        if (iaNodeGroup) {
            iaNodeGroup.addEventListener('pointerenter', (e) => {
                if (e.pointerType !== 'touch') iaNodeHovered = true;
            });
            iaNodeGroup.addEventListener('pointerleave', () => {
                iaNodeHovered = false;
            });
            iaNodeGroup.addEventListener('focusin', () => { iaNodeHovered = true; });
            iaNodeGroup.addEventListener('focusout', () => { iaNodeHovered = false; });
        }

        svg.addEventListener('pointerleave', () => {
            iaNodeHovered = false;
            hoveredNodeId = null;
            applyNodeHoverVisuals();
            applyEdgeStyles();
        });

        const mq = window.matchMedia('(max-width: 639px)');
        const onViewportChange = () => applyResponsiveSvgLayout();
        if (typeof mq.addEventListener === 'function') {
            mq.addEventListener('change', onViewportChange);
        } else if (typeof mq.addListener === 'function') {
            mq.addListener(onViewportChange);
        }

        applyResponsiveSvgLayout();
        applyVisitedVisuals();
        updateProgressUI();
        updateOrbitToggleUI();

        requestAnimationFrame(animate);
    }

    window.initConstellation = initConstellation;
    window.markNodeVisited = markNodeVisited;
    window.resetVisitedNodes = resetVisitedNodes;
    window.isNodeVisited = isNodeVisited;
    window.getVisitedNodes = getVisitedNodes;
    window.toggleConstellationOrbit = toggleConstellationOrbit;
    window.syncConstellationMotion = syncConstellationMotion;
    window.highlightNode = highlightNode;
    window.clearNodeHighlight = clearNodeHighlight;
})();
