/* ============================================================================
   ARCHIVO: js/constelacion.js
   ============================================================================
   PROPÓSITO:
     Controla el mapa dinámico de la Red Pedagógica (#constellationSvg):
       1. Órbita fluida y continua de los 6 nodos temáticos + satélite IA
          alrededor del núcleo central, actualizando en tiempo real todas
          las conexiones de red y pulsos luminosos.
       2. Desaceleración suave (pausa automática) al pasar el cursor o enfocar
          un nodo por teclado, para facilitar la selección sin esfuerzo.
       3. Registro persistente de nodos visitados (localStorage) coloreados
          dentro de la paleta institucional EDyTIC (naranja suave, ocre y azul).
       4. Control manual de pausa/reanudación y respeto automático al modo
          de accesibilidad "Reducir animaciones".
   ============================================================================ */

(function () {
    const STORAGE_KEY = 'eva_dges_visited_nodes';
    const NODE_ORDER = ['diseno', 'situaciones', 'rol_docente', 'evaluacion', 'comunicacion', 'ia_eva'];

    // Geometría de la órbita elíptica dentro del viewBox 760 x 395
    const CENTER_X = 380;
    const CENTER_Y = 192;
    const ORBIT_RX = 278;
    const ORBIT_RY = 126;
    const ORBIT_TILT = -0.10; // Inclinación sutil en radianes (~ -5.7°)

    // Estado de la animación orbital
    let baseAngle = -Math.PI * 0.78; // Posición inicial equilibrada (Diseño arriba-izq)
    let iaAngle = 0.55;
    let pulsePhase = 0;
    let currentSpeed = 0.00014; // rad/ms (~45 segundos por vuelta completa, sereno y elegante)
    const TARGET_SPEED = 0.00014;
    let lastTimestamp = null;

    let userPaused = false;
    let hoveredNodeId = null;
    let pointerInsideSvg = false;
    let visitedSet = loadVisitedNodes();

    // Referencias cacheadas al DOM SVG
    const nodeGroups = {};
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
            x: CENTER_X + (x0 * cosT - y0 * sinT),
            y: CENTER_Y + (x0 * sinT + y0 * cosT)
        };
    }

    function updatePositions() {
        const count = NODE_ORDER.length;

        // 1. Posicionar los 6 nodos en órbita elíptica con ligera flotación orgánica
        for (let i = 0; i < count; i++) {
            const id = NODE_ORDER[i];
            const theta = baseAngle + (i * (Math.PI * 2)) / count;
            const wobble = Math.sin(pulsePhase * 1.4 + i * 1.1) * 3.5;
            const pt = computeEllipsePoint(theta, ORBIT_RX + wobble, ORBIT_RY + wobble * 0.6, ORBIT_TILT);
            nodeCoords[id] = pt;

            const g = nodeGroups[id];
            if (g) {
                g.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
            }

            const spoke = radialEdges[id];
            if (spoke) {
                spoke.setAttribute('x1', CENTER_X);
                spoke.setAttribute('y1', CENTER_Y);
                spoke.setAttribute('x2', pt.x.toFixed(2));
                spoke.setAttribute('y2', pt.y.toFixed(2));
            }
        }

        // 2. Actualizar aristas perimetrales entre nodos contiguos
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

        // 3. Posicionar el satélite "Puente con IA" en una contra-órbita interior sutil
        const iaPt = computeEllipsePoint(iaAngle, 168, 80, -0.18);
        if (iaNodeGroup) {
            iaNodeGroup.setAttribute('transform', `translate(${iaPt.x.toFixed(2)} ${iaPt.y.toFixed(2)})`);
        }

        // Arco dinámico que conecta el nodo 6 (IA en EVA) con el satélite "Puente con IA" y el núcleo
        if (iaArcPath && nodeCoords.ia_eva) {
            const src = nodeCoords.ia_eva;
            const ctrlX = (src.x + iaPt.x) / 2;
            const ctrlY = (src.y + iaPt.y) / 2 + 28;
            iaArcPath.setAttribute(
                'd',
                `M ${src.x.toFixed(1)} ${src.y.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${iaPt.x.toFixed(1)} ${iaPt.y.toFixed(1)}`
            );
        }

        // 4. Pulsos luminosos viajando por la órbita (pausados en modo reduce-motion)
        if (orbitPulseA && orbitPulseB) {
            const showPulses = !isMotionReduced();
            orbitPulseA.style.opacity = showPulses ? '0.85' : '0';
            orbitPulseB.style.opacity = showPulses ? '0.75' : '0';

            if (showPulses) {
                const pA = computeEllipsePoint(pulsePhase * 0.9, ORBIT_RX, ORBIT_RY, ORBIT_TILT);
                const pB = computeEllipsePoint(pulsePhase * 0.9 + Math.PI, ORBIT_RX, ORBIT_RY, ORBIT_TILT);
                orbitPulseA.setAttribute('cx', pA.x.toFixed(2));
                orbitPulseA.setAttribute('cy', pA.y.toFixed(2));
                orbitPulseB.setAttribute('cx', pB.x.toFixed(2));
                orbitPulseB.setAttribute('cy', pB.y.toFixed(2));
            }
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
            ? '<i class="fa-solid fa-play text-edytic-orange"></i><span>Reanudar red</span>'
            : '<i class="fa-solid fa-pause text-edytic-blue"></i><span>Pausar red</span>';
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
        updatePositions();
    }

    function highlightNode(nodeId) {
        hoveredNodeId = nodeId;
        applyEdgeStyles();
    }

    function clearNodeHighlight() {
        hoveredNodeId = null;
        applyEdgeStyles();
    }

    function animate(timestamp) {
        if (lastTimestamp === null) lastTimestamp = timestamp;
        const dt = Math.min(50, timestamp - lastTimestamp);
        lastTimestamp = timestamp;

        const shouldMove = !userPaused && !isMotionReduced() && !hoveredNodeId && !pointerInsideSvg;
        const goalSpeed = shouldMove ? TARGET_SPEED : 0;

        // Interpolación exponencial suave para frenar y arrancar sin saltos bruscos
        currentSpeed += (goalSpeed - currentSpeed) * 0.08;

        if (currentSpeed > 0.000001) {
            baseAngle += currentSpeed * dt;
            iaAngle -= currentSpeed * 1.35 * dt; // Contra-órbita sutil del puente IA
            pulsePhase += currentSpeed * 4.5 * dt;
            updatePositions();
        } else if (!isMotionReduced() && !userPaused) {
            // Mantener los pulsos sutiles incluso al inspeccionar con el cursor
            pulsePhase += TARGET_SPEED * 2.2 * dt;
            updatePositions();
        }

        requestAnimationFrame(animate);
    }

    function initConstellation() {
        const svg = document.getElementById('constellationSvg');
        if (!svg) return;

        // Cachear nodos y aristas
        NODE_ORDER.forEach(id => {
            nodeGroups[id] = svg.querySelector(`.constellation-node[data-id="${id}"]`);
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

        // Pausar suavemente al entrar el puntero o enfocar un nodo con el teclado
        svg.addEventListener('mouseenter', () => { pointerInsideSvg = true; });
        svg.addEventListener('mouseleave', () => { pointerInsideSvg = false; });
        svg.addEventListener('focusin', () => { pointerInsideSvg = true; });
        svg.addEventListener('focusout', () => { pointerInsideSvg = false; });

        updatePositions();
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
