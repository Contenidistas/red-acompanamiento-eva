/* ============================================================================
   ARCHIVO: js/fondo-red.js
   ============================================================================
   PROPÓSITO:
     Anima el lienzo de fondo (#networkBgCanvas) con nodos azules y naranjas.
     Respeta automáticamente las opciones de accesibilidad (reducir animaciones
     y alto contraste).
   ============================================================================ */

(function () {
    let networkNodes = [];
    const mousePos = { x: null, y: null };

    function createNetworkNodes(w, h) {
        const isSmall = w < 640;
        const count = isSmall
            ? Math.min(18, Math.max(12, Math.floor((w * h) / 36000)))
            : Math.min(48, Math.max(22, Math.floor((w * h) / 28000)));
        networkNodes = [];
        for (let i = 0; i < count; i++) {
            const isOrange = i % 4 === 0;
            networkNodes.push({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.38,
                vy: (Math.random() - 0.5) * 0.38,
                r: isOrange ? (Math.random() * 2.5 + 3.2) : (Math.random() * 2 + 2.2),
                isOrange
            });
        }
    }

    function drawNetworkFrame(ctx, w, h, move) {
        ctx.clearRect(0, 0, w, h);
        const maxDist = 145;

        for (let i = 0; i < networkNodes.length; i++) {
            const n = networkNodes[i];
            if (move) {
                n.x += n.vx;
                n.y += n.vy;

                if (n.x < 0 || n.x > w) n.vx *= -1;
                if (n.y < 0 || n.y > h) n.vy *= -1;

                if (mousePos.x !== null && mousePos.y !== null) {
                    const dx = mousePos.x - n.x;
                    const dy = mousePos.y - n.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 150 && dist > 1) {
                        n.x -= (dx / dist) * 0.25;
                        n.y -= (dy / dist) * 0.25;
                    }
                }
            }

            for (let j = i + 1; j < networkNodes.length; j++) {
                const m = networkNodes[j];
                const dist = Math.hypot(n.x - m.x, n.y - m.y);
                if (dist < maxDist) {
                    const alpha = (1 - dist / maxDist) * 0.22;
                    ctx.beginPath();
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(m.x, m.y);
                    ctx.strokeStyle = (n.isOrange || m.isOrange)
                        ? `rgba(255, 144, 39, ${alpha * 1.15})`
                        : `rgba(0, 90, 156, ${alpha})`;
                    ctx.lineWidth = 1.1;
                    ctx.stroke();
                }
            }

            if (mousePos.x !== null && mousePos.y !== null) {
                const mDist = Math.hypot(n.x - mousePos.x, n.y - mousePos.y);
                if (mDist < 130) {
                    ctx.beginPath();
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(mousePos.x, mousePos.y);
                    ctx.strokeStyle = `rgba(255, 144, 39, ${(1 - mDist / 130) * 0.28})`;
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                }
            }

            ctx.beginPath();
            ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
            ctx.fillStyle = n.isOrange ? 'rgba(255, 144, 39, 0.45)' : 'rgba(0, 90, 156, 0.32)';
            ctx.fill();
        }
    }

    function initNetworkCanvas() {
        const canvas = document.getElementById('networkBgCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            createNetworkNodes(canvas.width, canvas.height);
            drawNetworkFrame(ctx, canvas.width, canvas.height, false);
        }

        window.addEventListener('resize', resizeCanvas);
        window.addEventListener('mousemove', (e) => {
            mousePos.x = e.clientX;
            mousePos.y = e.clientY;
        });
        window.addEventListener('mouseleave', () => {
            mousePos.x = null;
            mousePos.y = null;
        });

        resizeCanvas();

        function loop() {
            const state = window.a11yState || {};
            if (!state.reduceMotion && !state.highContrast) {
                drawNetworkFrame(ctx, canvas.width, canvas.height, true);
            }
            requestAnimationFrame(loop);
        }
        loop();
    }

    window.initNetworkCanvas = initNetworkCanvas;
})();
