/* Fondo independiente del catálogo. Inserta una sola capa decorativa al cargar. */
(() => {
    function mountCatalogBackdrop() {
        if (document.body.querySelector(":scope > .catalog-backdrop")) return;

        /* Dibuja un nervio curvo y sus foliolos como trazados SVG propios. */
        const blades = [];
        for (let index = 2; index <= 17; index += 1) {
            const progress = index / 18;
            const x = Math.round(300 * progress);
            const y = Math.round(-172 * progress * (1 - progress) - 52 * progress);
            const length = Math.sin(Math.PI * progress) ** .86;
            const variation = 1 + Math.sin(index * 2.3) * .11;
            const upperTip = Math.round(74 * length * variation);
            const lowerTip = Math.round(61 * length / variation);
            blades.push(
                `<path d="M${x} ${y} q${upperTip / 5} ${-upperTip * .62} ${upperTip * .83} ${-upperTip}
                    q${-upperTip * .24} ${upperTip * .65} ${4 - upperTip * .83} ${upperTip + 1}Z"/>`,
                `<path d="M${x - 4} ${y} q${lowerTip * .63} ${lowerTip * .15} ${lowerTip} ${lowerTip * .84}
                    q${-lowerTip * .6} ${-lowerTip * .12} ${3 - lowerTip} ${1 - lowerTip * .84}Z"/>`
            );
        }

        const frond = `<path d="M0 0 Q150 -111 300 -52 Q150 -103 0 4Z"/>${blades.join("")}`;
        const branches = [
            [46, 52, -13, .85],
            [54, 61, 12, 1.02],
            [49, 65, 39, .93],
            [40, 63, 65, .83],
            [34, 58, 91, .71],
            [31, 52, 117, .55],
        ].map(([x, y, angle, scale]) =>
            `<use href="#catalog-palm-frond" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"/>`
        ).join("");
        const palm = `
            <path d="M-12 -16 C15 6 30 35 59 62 L52 68 C24 44 9 14 -16 -5Z"/>
            ${branches}`;
        const palmSvg = (includeFrond) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 365 365" focusable="false" fill="currentColor">
            ${includeFrond ? `<defs><g id="catalog-palm-frond">${frond}</g></defs>` : ""}
            ${palm}
        </svg>`;

        /* El contenedor solo incluye elementos decorativos, fuera del flujo y del foco. */
        const backdrop = document.createElement("div");
        backdrop.className = "catalog-backdrop";
        backdrop.setAttribute("aria-hidden", "true");
        backdrop.innerHTML = `
            <div class="catalog-backdrop__grid"></div>
            <div class="catalog-backdrop__window"></div>
            <div class="catalog-backdrop__palm">${palmSvg(true)}</div>
            <div class="catalog-backdrop__palm catalog-backdrop__palm--opposite">${palmSvg(false)}</div>
            <div class="catalog-backdrop__corners"></div>
            <div class="catalog-backdrop__halo"><div class="catalog-backdrop__lit-grid"></div></div>
        `;
        document.body.prepend(backdrop);

        const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
        const touchInput = window.matchMedia("(any-pointer: coarse)");
        const halo = backdrop.querySelector(".catalog-backdrop__halo");
        const center = { x: 0, y: 0 };
        const target = { x: 0, y: 0 };
        const current = { x: 0, y: 0 };
        const lightTarget = { x: 0, y: 0 };
        const light = { x: 0, y: 0, opacity: 0 };
        let pointerActive = false;
        let touchOrigin = null;
        let hasUsedTouch = false;
        let scrollOffset = 0;
        let haloRadius = 0;
        let gridStep = 0;
        let frameId = 0;
        let lastFrame = 0;
        let elapsed = 0;

        /* Lee las medidas al iniciar o redimensionar, fuera del bucle de animación. */
        function measure() {
            center.x = Math.max(1, backdrop.clientWidth / 2);
            center.y = Math.max(1, backdrop.clientHeight / 2);
            haloRadius = halo.offsetWidth / 2;
            gridStep = Number.parseFloat(getComputedStyle(backdrop).getPropertyValue("--catalog-grid-step")) || 44;
        }

        /* La deriva se suma al parallax y todas las capas se mueven mediante transform. */
        function render(time) {
            const delta = lastFrame ? Math.min(time - lastFrame, 50) : 16;
            elapsed += delta;
            lastFrame = time;
            const interpolation = 1 - Math.exp(-delta / 105);
            current.x += (target.x - current.x) * interpolation;
            current.y += (target.y + scrollOffset - current.y) * interpolation;

            const style = backdrop.style;
            style.setProperty("--catalog-x", `${(current.x + 15 * Math.sin(elapsed / 8300)).toFixed(2)}px`);
            style.setProperty("--catalog-y", `${(current.y + 12 * Math.sin(elapsed / 10400)).toFixed(2)}px`);
            style.setProperty("--catalog-sway", `${(2.4 * Math.sin(elapsed / 5900)).toFixed(2)}deg`);

            /* Interpola el halo y compensa el movimiento para conservar alineado el reflejo rojo. */
            if (pointerActive || light.opacity > .005) {
                light.x += (lightTarget.x - light.x) * interpolation;
                light.y += (lightTarget.y - light.y) * interpolation;
                light.opacity += ((pointerActive ? .88 : 0) - light.opacity) * interpolation;
                const left = light.x - haloRadius;
                const top = light.y - haloRadius;
                style.setProperty("--catalog-light-x", `${left.toFixed(2)}px`);
                style.setProperty("--catalog-light-y", `${top.toFixed(2)}px`);
                style.setProperty("--catalog-grid-x", `${(-(left % gridStep)).toFixed(2)}px`);
                style.setProperty("--catalog-grid-y", `${(-(top % gridStep)).toFixed(2)}px`);
                style.setProperty("--catalog-light-opacity", light.opacity.toFixed(3));
            } else if (light.opacity > 0) {
                light.opacity = 0;
                style.setProperty("--catalog-light-opacity", "0");
            }

            frameId = window.requestAnimationFrame(render);
        }

        /* Reanuda tras volver a la pestaña sin avanzar la animación durante la pausa. */
        function syncMotion() {
            if (frameId) window.cancelAnimationFrame(frameId);
            frameId = 0;
            lastFrame = 0;
            resetInput();
            if (document.hidden || motionPreference.matches) return;
            measure();
            updateScrollOffset();
            frameId = window.requestAnimationFrame(render);
        }

        function resetInput() {
            pointerActive = false;
            touchOrigin = null;
            target.x = 0;
            target.y = 0;
        }

        /* Persigue el cursor con un halo local y un desplazamiento limitado. */
        window.addEventListener("pointermove", (event) => {
            if (!frameId || event.pointerType === "touch") return;
            if (!pointerActive && light.opacity < .02) {
                light.x = event.clientX;
                light.y = event.clientY;
            }
            pointerActive = true;
            lightTarget.x = event.clientX;
            lightTarget.y = event.clientY;
            target.x = ((event.clientX - center.x) / center.x) * 26;
            target.y = ((event.clientY - center.y) / center.y) * 20;
        }, { passive: true });

        window.addEventListener("pointerout", (event) => {
            if (!event.relatedTarget && event.pointerType !== "touch") resetInput();
        }, { passive: true });

        /* El dedo desplaza el fondo y el scroll añade profundidad sin interceptar gestos. */
        window.addEventListener("touchstart", (event) => {
            if (!frameId) return;
            resetInput();
            hasUsedTouch = true;
            if (event.touches.length !== 1) return;
            const { clientX: x, clientY: y } = event.touches[0];
            touchOrigin = { x, y };
        }, { passive: true });

        window.addEventListener("touchmove", (event) => {
            if (!touchOrigin || event.touches.length !== 1) return;
            const touch = event.touches[0];
            target.x = Math.max(-30, Math.min(30, (touch.clientX - touchOrigin.x) * .24));
            target.y = Math.max(-24, Math.min(24, (touch.clientY - touchOrigin.y) * .24));
        }, { passive: true });

        window.addEventListener("touchend", resetInput, { passive: true });
        window.addEventListener("touchcancel", resetInput, { passive: true });

        function updateScrollOffset() {
            scrollOffset = touchInput.matches || hasUsedTouch ? Math.sin(window.scrollY / 340) * 18 : 0;
        }

        window.addEventListener("scroll", updateScrollOffset, { passive: true });
        window.addEventListener("resize", () => {
            if (frameId) measure();
        }, { passive: true });
        document.addEventListener("visibilitychange", syncMotion);
        motionPreference.addEventListener("change", syncMotion);
        syncMotion();
    }

    /* Admite el script diferido en el head y la carga al final del body. */
    if (document.body) {
        mountCatalogBackdrop();
    } else {
        document.addEventListener("DOMContentLoaded", mountCatalogBackdrop, { once: true });
    }
})();
