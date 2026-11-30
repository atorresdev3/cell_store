/* Fondo decorativo de Nosotros con grano de aluminio, portátil y teclas. */
(() => {
    function mountAboutFinish() {
        if (document.body.querySelector(":scope > .about-finish")) return;

        /* El contorno continuo comparte recorrido con el destello. La perspectiva separa pantalla y base. */
        const laptop = "M107 153 L89 35 Q87 23 100 23 L356 40 Q367 41 369 52 L383 168 L437 209 Q439 211 436 215 L427 221 Q423 224 417 224 L88 206 Q78 205 74 201 L69 195 Q67 193 70 190 L107 153 L383 168";
        const background = document.createElement("div");
        background.className = "about-finish";
        background.setAttribute("aria-hidden", "true");
        background.innerHTML = `
            <canvas class="about-finish__grain"></canvas>
            <svg class="about-finish__laptop" viewBox="0 0 480 244" focusable="false">
                <g class="about-finish__laptop-detail">
                    <path class="about-finish__surface" d="M99 37 Q98 32 105 32 L353 49 Q359 49 360 56 L373 159 L114 146 Z" />
                    <path class="about-finish__surface about-finish__deck" d="M107 153 L383 168 L437 209 L69 193 Z" />
                    <path d="M126 159 L361 172 L381 186 L109 172 Z M123 164 L368 177 M117 168 L374 182
                        M148 160 L136 174 M171 161 L162 175 M195 163 L187 176 M219 164 L213 177 M243 165 L240 179
                        M267 166 L267 180 M291 168 L294 181 M315 169 L320 183 M339 170 L347 184
                        M201 181 L289 186 L303 200 L187 194 Z M74 198 L435 214" />
                </g>
                <path class="about-finish__outline" d="${laptop}" pathLength="1" />
                <path class="about-finish__spark" d="${laptop}" pathLength="1" />
            </svg>
            <span class="about-finish__key about-finish__key--command">⌘</span>
            <span class="about-finish__key about-finish__key--option">⌥</span>
            <span class="about-finish__key about-finish__key--shift">⇧</span>
            <div class="about-finish__halo"></div>
        `;
        document.body.prepend(background);

        const canvas = background.querySelector("canvas");
        const context = canvas.getContext("2d");
        const halo = background.querySelector(".about-finish__halo");
        const keys = [...background.querySelectorAll(".about-finish__key")];
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const accent = getComputedStyle(background).getPropertyValue("--about-red").trim() || "#b30715";
        const traceDuration = 1.9;
        const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, strength: 0, active: false };
        let width = 1;
        let height = 1;
        let step = 31;
        let frame = 0;
        let lastDraw = 0;
        let elapsed = 0;

        /* Ajusta el espaciado y el búfer de Canvas sin consultar medidas en cada cuadro. */
        function resize() {
            width = Math.max(1, canvas.clientWidth);
            height = Math.max(1, canvas.clientHeight);
            step = width < 760 ? 44 : 31;
            if (!context) return;

            const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1_800_000 / (width * height)));
            canvas.width = Math.max(1, Math.floor(width * scale));
            canvas.height = Math.max(1, Math.floor(height * scale));
            context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
            if (!document.hidden) drawGrain(motion.matches);
        }

        /* Curva cada línea con una onda localizada y añade un reflejo rojo sobre su centro. */
        function drawGrain(still) {
            if (!context) return;
            const reach = width < 760 ? 130 : 210;
            const phase = still ? 0 : elapsed;
            const strength = still ? 0 : pointer.strength;
            let red;
            if (strength > .01) {
                red = context.createLinearGradient(pointer.x - reach, 0, pointer.x + reach, 0);
                red.addColorStop(0, "transparent");
                red.addColorStop(.5, accent);
                red.addColorStop(1, "transparent");
            }
            context.clearRect(0, 0, width, height);
            context.lineWidth = .7;
            for (let y = 13; y < height; y += step) {
                const vertical = Math.max(0, 1 - Math.abs(y - pointer.y) / reach);
                const bend = strength * vertical ** 2;
                context.beginPath();
                for (let x = 0; x < width + 16; x += 16) {
                    const relative = (x - pointer.x) / reach;
                    const envelope = Math.max(0, 1 - relative ** 2) ** 2;
                    const ambient = still ? 0 : 1.2 * Math.sin(x / 145 + phase * .42 + y / 110);
                    const wave = 26 * bend * envelope * Math.sin(relative * 4 + y / 110 + phase * .62);
                    if (x === 0) context.moveTo(x, y + ambient + wave);
                    else context.lineTo(x, y + ambient + wave);
                }
                context.strokeStyle = "#101319";
                context.globalAlpha = .115;
                context.stroke();
                if (red && bend > .025) {
                    context.strokeStyle = red;
                    context.globalAlpha = bend * .43;
                    context.stroke();
                }
            }
            context.globalAlpha = 1;
        }

        /* El destello avanza por delante de la línea y desaparece al completar el dibujo. */
        function drawLaptop() {
            const progress = Math.min(1, elapsed / traceDuration);
            const traced = 1 - (1 - progress) ** 1.65;
            background.style.setProperty("--about-finish-trace", (1 - traced).toFixed(4));
            background.style.setProperty("--about-finish-spark", (.075 - traced).toFixed(4));
            background.style.setProperty("--about-finish-spark-opacity", (Math.sin(Math.PI * progress) * .9).toFixed(3));
            background.style.setProperty("--about-finish-detail", Math.max(0, (progress - .48) / .52).toFixed(3));
        }

        /* El halo y las teclas se mueven con transform, con una deriva de distinta amplitud. */
        function moveLayers(delta) {
            const blend = 1 - Math.exp(-delta * 7);
            pointer.x += (pointer.targetX - pointer.x) * blend;
            pointer.y += (pointer.targetY - pointer.y) * blend;
            pointer.strength += (Number(pointer.active) - pointer.strength) * blend;
            halo.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`;
            halo.style.opacity = pointer.strength.toFixed(3);

            const tiltX = (pointer.x / width - .5) * pointer.strength;
            const tiltY = (pointer.y / height - .5) * pointer.strength;
            keys.forEach((key, index) => {
                const depth = [27, -15, 39][index];
                const x = tiltX * depth + Math.sin(elapsed * .63 + index) * 3;
                const y = tiltY * depth + Math.sin(elapsed * .81 + index * 2) * 6;
                key.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
            });
        }

        /* Una sola actualización por cuadro, limitada a unas 30 por segundo. */
        function animate(now) {
            if (document.hidden || motion.matches) {
                syncMotion();
                return;
            }
            if (!lastDraw || now - lastDraw >= 32) {
                const delta = lastDraw ? Math.min(.06, (now - lastDraw) / 1000) : .032;
                lastDraw = now;
                const tracing = elapsed <= traceDuration;
                elapsed += delta;
                if (tracing) drawLaptop();
                moveLayers(delta);
                drawGrain(false);
            }
            frame = window.requestAnimationFrame(animate);
        }

        /* Congela el tiempo al ocultar la pestaña y dibuja un único estado con movimiento reducido. */
        function syncMotion() {
            window.cancelAnimationFrame(frame);
            frame = 0;
            lastDraw = 0;
            pointer.active = false;
            pointer.strength = 0;
            halo.style.opacity = "0";
            if (document.hidden) return;
            if (motion.matches) {
                elapsed = Math.max(elapsed, traceDuration);
                drawLaptop();
                keys.forEach((key) => { key.style.transform = ""; });
                drawGrain(true);
                return;
            }
            frame = window.requestAnimationFrame(animate);
        }

        /* Eventos en pasivo para conservar el scroll, los enlaces y los gestos de la página. */
        function aim(x, y) {
            if (!frame) return;
            if (pointer.strength < .02) {
                pointer.x = x;
                pointer.y = y;
            }
            pointer.targetX = x;
            pointer.targetY = y;
            pointer.active = true;
        }

        function release() {
            pointer.active = false;
        }

        function touch(event) {
            if (event.touches.length !== 1) {
                release();
                return;
            }
            const finger = event.touches[0];
            aim(finger.clientX, finger.clientY);
        }

        window.addEventListener("pointermove", (event) => {
            if (event.isPrimary && event.pointerType !== "touch") aim(event.clientX, event.clientY);
        }, { passive: true });
        window.addEventListener("pointerout", (event) => {
            if (!event.relatedTarget && event.pointerType !== "touch") release();
        }, { passive: true });
        window.addEventListener("touchstart", touch, { passive: true });
        window.addEventListener("touchmove", touch, { passive: true });
        window.addEventListener("touchend", release, { passive: true });
        window.addEventListener("touchcancel", release, { passive: true });
        window.addEventListener("blur", release);
        window.addEventListener("resize", resize, { passive: true });
        document.addEventListener("visibilitychange", syncMotion);
        motion.addEventListener("change", syncMotion);

        resize();
        syncMotion();
    }

    /* Admite carga diferida o al final del documento. */
    if (document.body) {
        mountAboutFinish();
    } else {
        document.addEventListener("DOMContentLoaded", mountAboutFinish, { once: true });
    }
})();
