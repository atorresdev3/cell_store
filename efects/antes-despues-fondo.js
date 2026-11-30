/* Constelación decorativa en Canvas 2D para la página Antes y después. */
(() => {
    function mountConstellation() {
        if (document.body.querySelector(":scope > .ba-constellation")) return;

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) return;

        /* Inserta un único lienzo detrás del contenido y fuera del árbol accesible. */
        canvas.className = "ba-constellation";
        canvas.setAttribute("aria-hidden", "true");
        document.body.prepend(canvas);

        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const accent = getComputedStyle(canvas).getPropertyValue("--ba-red").trim() || "#fd0002";
        const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, active: false, strength: 0 };
        let points = [];
        let width = 0;
        let height = 0;
        let linkRadius = 0;
        let pointerRadius = 0;
        let frame = 0;
        let lastDraw = 0;
        let elapsed = 0;

        /* Distribuye los puntos con variación en cada celda. Reduce la densidad en móvil. */
        function seedPoints() {
            const count = Math.min(100, Math.max(23, Math.round(width / 17)));
            const columns = Math.min(count, Math.max(1, Math.round(Math.sqrt(count * width / height))));
            const rows = Math.ceil(count / columns);
            points = Array.from({ length: count }, (_, index) => ({
                homeX: ((index % columns + .14 + Math.random() * .72) / columns) * width,
                homeY: ((Math.floor(index / columns) + .14 + Math.random() * .72) / rows) * height,
                phase: Math.random() * Math.PI * 2,
                speed: .12 + Math.random() * .16,
                drift: 8 + Math.random() * 16,
                size: .65 + Math.random() * .8,
                opacity: .26 + Math.random() * .3,
                offsetX: 0,
                offsetY: 0,
                x: 0,
                y: 0,
                light: 0,
            }));
        }

        /* Limita la densidad de píxeles y el tamaño total del búfer, incluso en pantallas Retina. */
        function resize() {
            const nextWidth = canvas.clientWidth;
            const nextHeight = canvas.clientHeight;
            if (!nextWidth || !nextHeight) return;
            const resolution = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2_200_000 / (nextWidth * nextHeight)));
            const pixelWidth = Math.max(1, Math.floor(nextWidth * resolution));
            const pixelHeight = Math.max(1, Math.floor(nextHeight * resolution));
            if (width === nextWidth && height === nextHeight && canvas.width === pixelWidth && canvas.height === pixelHeight) return;

            width = nextWidth;
            height = nextHeight;
            canvas.width = pixelWidth;
            canvas.height = pixelHeight;
            context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
            linkRadius = Math.min(155, Math.max(103, width * .115));
            pointerRadius = Math.min(155, Math.max(100, width * .12));
            seedPoints();
            if (!document.hidden) draw(0);
        }

        /* El halo sigue la entrada suavemente y los puntos vuelven a su deriva al soltar. */
        function positionPoints(delta) {
            const moving = !motion.matches;
            const blend = 1 - Math.exp(-delta * 7);
            const time = moving ? elapsed : 0;
            pointer.x += (pointer.targetX - pointer.x) * blend;
            pointer.y += (pointer.targetY - pointer.y) * blend;
            pointer.strength = moving
                ? pointer.strength + (Number(pointer.active) - pointer.strength) * blend
                : 0;

            for (const point of points) {
                const baseX = point.homeX + Math.sin(point.phase + time * point.speed) * point.drift;
                const baseY = point.homeY + Math.cos(point.phase * 1.7 + time * point.speed * .83) * point.drift * .75;
                const dx = baseX - pointer.x;
                const dy = baseY - pointer.y;
                const distance = Math.hypot(dx, dy);
                const proximity = Math.max(0, 1 - distance / pointerRadius) * pointer.strength;
                const push = (proximity * proximity * 64) / Math.max(distance, 1);
                point.offsetX = moving ? point.offsetX + (dx * push - point.offsetX) * blend : 0;
                point.offsetY = moving ? point.offsetY + (dy * push - point.offsetY) * blend : 0;
                point.x = baseX + point.offsetX;
                point.y = baseY + point.offsetY;
                point.light = proximity;
            }
        }

        /* Pinta conexiones cercanas y reserva el rojo para un destello alrededor del puntero. */
        function draw(delta) {
            positionPoints(delta);
            context.globalAlpha = 1;
            context.clearRect(0, 0, width, height);
            if (pointer.strength > .01) {
                const radius = pointerRadius * 1.2;
                const halo = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, radius);
                halo.addColorStop(0, accent);
                halo.addColorStop(1, "transparent");
                context.fillStyle = halo;
                context.globalAlpha = pointer.strength * .1;
                context.fillRect(pointer.x - radius, pointer.y - radius, radius * 2, radius * 2);
            }

            const linkDistanceSquared = linkRadius * linkRadius;
            context.lineWidth = .65;
            for (let i = 0; i < points.length; i += 1) {
                const point = points[i];
                for (let j = i + 1; j < points.length; j += 1) {
                    const neighbor = points[j];
                    const dx = point.x - neighbor.x;
                    const dy = point.y - neighbor.y;
                    const distanceSquared = dx * dx + dy * dy;
                    if (distanceSquared >= linkDistanceSquared) continue;

                    const fade = 1 - Math.sqrt(distanceSquared) / linkRadius;
                    const glow = (point.light + neighbor.light) / 2;
                    context.beginPath();
                    context.moveTo(point.x, point.y);
                    context.lineTo(neighbor.x, neighbor.y);
                    context.strokeStyle = "#c5cad3";
                    context.globalAlpha = fade * .24;
                    context.stroke();
                    if (glow > .02) {
                        context.strokeStyle = accent;
                        context.globalAlpha = glow * fade * .66;
                        context.stroke();
                    }
                }
            }

            context.fillStyle = "#d3d7df";
            for (const point of points) {
                context.globalAlpha = point.opacity;
                context.beginPath();
                context.arc(point.x, point.y, point.size, 0, Math.PI * 2);
                context.fill();
            }
            context.globalAlpha = 1;
        }

        /* Un solo bucle, limitado a unas 30 actualizaciones por segundo. */
        function animate(now) {
            if (document.hidden || motion.matches) {
                syncMotion();
                return;
            }
            if (!lastDraw || now - lastDraw >= 32) {
                const delta = lastDraw ? Math.min((now - lastDraw) / 1000, .06) : .032;
                lastDraw = now;
                elapsed += delta;
                draw(delta);
            }
            frame = window.requestAnimationFrame(animate);
        }

        /* Detiene el bucle en pestañas ocultas y renderiza una sola vez con movimiento reducido. */
        function syncMotion() {
            window.cancelAnimationFrame(frame);
            frame = 0;
            lastDraw = 0;
            clearPointer();
            pointer.strength = 0;
            if (document.hidden) return;
            if (motion.matches) {
                draw(0);
                return;
            }
            frame = window.requestAnimationFrame(animate);
        }

        function clearPointer() {
            pointer.active = false;
        }

        function updatePointer(x, y) {
            if (!frame) return;
            if (pointer.strength < .02) {
                pointer.x = x;
                pointer.y = y;
            }
            pointer.targetX = x;
            pointer.targetY = y;
            pointer.active = true;
        }

        /* Escucha en pasivo para conservar los controles de comparación y los gestos nativos. */
        window.addEventListener("pointermove", (event) => {
            if (event.isPrimary && event.pointerType !== "touch") updatePointer(event.clientX, event.clientY);
        }, { passive: true });
        window.addEventListener("pointerout", (event) => {
            if (!event.relatedTarget && event.pointerType !== "touch") clearPointer();
        }, { passive: true });

        function followTouch(event) {
            if (event.touches.length !== 1) {
                clearPointer();
                return;
            }
            const touch = event.touches[0];
            updatePointer(touch.clientX, touch.clientY);
        }

        window.addEventListener("touchstart", followTouch, { passive: true });
        window.addEventListener("touchmove", followTouch, { passive: true });
        window.addEventListener("touchend", clearPointer, { passive: true });
        window.addEventListener("touchcancel", clearPointer, { passive: true });
        window.addEventListener("blur", clearPointer);
        window.addEventListener("resize", resize, { passive: true });
        document.addEventListener("visibilitychange", syncMotion);
        motion.addEventListener("change", syncMotion);

        resize();
        syncMotion();
    }

    /* Admite carga diferida o un enlace al final del documento. */
    if (document.body) {
        mountConstellation();
    } else {
        document.addEventListener("DOMContentLoaded", mountConstellation, { once: true });
    }
})();
