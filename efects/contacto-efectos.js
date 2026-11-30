/* Experiencia de Contacto. Observa los pasos validados sin controlar el envío. */
(() => {
    const page = document.querySelector(".contact-page");
    const form = document.getElementById("formulario-contacto");
    if (!page || !form) return;

    const workbench = document.querySelector(".request-workbench");
    const formArea = document.querySelector(".request-form-area");
    const progressSlot = document.querySelector(".request-progress-slot");
    const siteBar = document.querySelector(".site-bar");
    const hero = document.querySelector(".request-hero");
    const title = document.getElementById("titulo-contacto");
    const preview = document.querySelector(".request-message-preview");
    const visibleMessage = document.getElementById("request-message-typing");
    const readableMessage = document.getElementById("request-message-readable");
    const stepCount = document.getElementById("request-step-count");
    const successTitle = document.getElementById("request-success-title");
    const successCopy = document.getElementById("request-success-copy");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(width < 48rem)");
    const tiltAllowed = matchMedia("(min-width: 64rem) and (hover: hover) and (pointer: fine)");
    const surface = document.createElement("div");
    surface.className = "request-circuit";
    surface.setAttribute("aria-hidden", "true");
    surface.innerHTML = '<canvas></canvas><div class="request-circuit__halo"></div>';
    page.prepend(surface);
    const canvas = surface.querySelector("canvas");
    const pen = canvas.getContext("2d");
    const halo = surface.querySelector(".request-circuit__halo");

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, strength: 0, active: false, mouse: false };
    const panelMotion = { x: 0, y: 0, light: 0 };
    let activeChoice = null;
    let width = 1;
    let height = 1;
    let scroll = 0;
    let boardBounds;
    let chip;
    let tracks = [];
    let route = [];
    let currentStep = 0;
    let draftReady = false;
    let whatsappOpened = false;
    let completed = 0;
    let pulses = [];
    let flash = 0;
    let frame = 0;
    let needsLayout = true;
    let lastFrame = 0;
    let message = visibleMessage.textContent;
    let typed = message.length;
    let typeDelay = 0;

    const localized = (spanish, english) => page.lang === "en" ? english : spanish;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

    /* Enmascara las palabras del titular conservando su texto para el traductor. */
    function wrapTitle(animate) {
        let index = 0;
        title.querySelectorAll(".request-title-line").forEach((line) => {
            const words = line.textContent.trim().split(/\s+/);
            const pieces = [];
            words.forEach((word, position) => {
                const mask = document.createElement("span");
                const text = document.createElement("span");
                mask.className = "request-word";
                mask.style.setProperty("--request-word-index", index++);
                text.textContent = word;
                mask.append(text);
                if (position) pieces.push(" ");
                pieces.push(mask);
            });
            line.replaceChildren(...pieces);
            line.toggleAttribute("data-word-enter", animate && !motion.matches);
        });
    }
    wrapTitle(true);

    /* Mide la placa en píxeles CSS, con resolución limitada, y distribuye las pistas. */
    function layout() {
        scroll = window.scrollY;
        const nextWidth = canvas.clientWidth;
        const nextHeight = canvas.clientHeight;
        if (pen && nextWidth && nextHeight) {
            const scale = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1_800_000 / (nextWidth * nextHeight)));
            const pixelWidth = Math.max(1, Math.floor(nextWidth * scale));
            const pixelHeight = Math.max(1, Math.floor(nextHeight * scale));
            if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
                canvas.width = pixelWidth;
                canvas.height = pixelHeight;
            }
            width = nextWidth;
            height = nextHeight;
            pen.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
        }

        boardBounds = workbench.getBoundingClientRect();
        const formBounds = formArea.getBoundingClientRect();
        const view = window.visualViewport;
        const viewHeight = view?.height ?? window.innerHeight;
        const viewTop = view?.offsetTop ?? 0;
        const docked = compact.matches && formBounds.top < viewTop + viewHeight * .58 && formBounds.bottom > viewTop + 205;
        page.toggleAttribute("data-request-dock", docked);
        const dockProgress = docked && progressSlot.getBoundingClientRect().top <= siteBar.getBoundingClientRect().bottom + 8;
        page.toggleAttribute("data-request-progress-dock", dockProgress);
        const keyboard = docked ? Math.max(0, window.innerHeight - viewHeight - viewTop) : 0;
        page.style.setProperty("--request-keyboard-inset", `${keyboard}px`);
        if (!pen) return;

        const top = boardBounds.top + scroll;
        const lower = boardBounds.bottom + scroll;
        const rail = Math.min(width - 5, boardBounds.right + (compact.matches ? 6 : 16));
        const heroBounds = hero.getBoundingClientRect();
        chip = {
            x: width * (compact.matches ? .83 : .765),
            y: heroBounds.top + scroll + heroBounds.height * (compact.matches ? .29 : .55),
            size: clamp(width * .156, 56, 156),
        };
        const terminal = [chip.x, chip.y + chip.size * .38];
        const entry = [rail, top + 42];
        const connector = terminal[1] + clamp((top - terminal[1]) * .35, 15, 60);
        const corner = clamp((rail - chip.x) * .2, 7, 27);
        const a = [rail, top + (lower - top) * .29];
        const b = [rail, top + (lower - top) * .59];
        const c = [rail, top + (lower - top) * .84];
        route = [
            [terminal, [chip.x, connector], [chip.x + corner, connector + corner],
                [rail - corner, connector + corner], [rail, connector + corner * 2], entry],
            [entry, a],
            [a, b],
            [b, c],
        ];

        /* Repite módulos abiertos en los márgenes a medida que la página se desplaza. */
        tracks = [];
        const block = 485;
        const start = Math.floor(scroll / block) - 1;
        const end = Math.ceil((scroll + height) / block);
        const density = compact.matches ? 2 : 4;
        for (let row = start; row <= end; row += 1) {
            for (let i = 0; i < density; i += 1) {
                const y = row * block + 48 + i * 66;
                const span = width * (compact.matches ? .08 + i * .018 : .13 + i * .025);
                const corner = Math.min(24, span * .24);
                tracks.push([[0, y], [span - corner, y], [span, y + corner], [span, y + corner + 52 + i * 9]]);
                tracks.push([[width, y + 100], [width - span + corner, y + 100],
                    [width - span, y + 100 + corner], [width - span, y + 151 + corner + i * 5]]);
            }
        }

        /* Conecta los pines del procesador con pistas secundarias de la cabecera. */
        const half = chip.size / 2;
        const pins = compact.matches ? 3 : 5;
        for (let i = 0; i < pins; i += 1) {
            const y = chip.y - half * .52 + i * (half * 1.04 / (pins - 1));
            const right = chip.x + half;
            const left = chip.x - half;
            const extension = chip.size * (.33 + i * .19);
            tracks.push([[right, y], [right + extension, y], [right + extension + 22, y - 22], [width, y - 22]]);
            tracks.push([[left, y], [left - extension, y], [left - extension - 23, y + 23], [left - extension - 23, y + 55]]);
        }
    }

    /* Dibuja las pistas en coordenadas de página y el halo en coordenadas de pantalla. */
    function trace(points) {
        pen.moveTo(points[0][0], points[0][1] - scroll);
        for (let i = 1; i < points.length; i += 1) pen.lineTo(points[i][0], points[i][1] - scroll);
    }

    function node(x, y, radius, color) {
        pen.beginPath();
        pen.arc(x, y - scroll, radius, 0, Math.PI * 2);
        pen.strokeStyle = color;
        pen.stroke();
    }

    function drawChip() {
        const { x, y, size } = chip;
        const left = x - size / 2;
        const top = y - scroll - size * .38;
        pen.strokeStyle = "#76666f";
        pen.fillStyle = "#211b23";
        pen.lineWidth = 1;
        pen.beginPath();
        pen.roundRect(left, top, size, size * .76, size * .085);
        pen.fill();
        pen.stroke();
        pen.beginPath();
        pen.roundRect(left + size * .12, top + size * .12, size * .76, size * .52, size * .045);
        pen.strokeStyle = "#4e3d48";
        pen.stroke();
        const d = size * .115;
        pen.beginPath();
        trace([[x, y - d], [x + d, y], [x, y + d], [x - d, y], [x, y - d]]);
        pen.strokeStyle = completed ? "#ed566f" : "#955368";
        pen.stroke();
    }

    /* Avanza un pulso a velocidad uniforme por los segmentos de una misma pista. */
    function pointAlong(points, amount) {
        const segments = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
        let remaining = segments.reduce((total, length) => total + length, 0) * clamp(amount, 0, 1);
        for (let i = 0; i < segments.length; i += 1) {
            const length = segments[i];
            if (remaining <= length && length) {
                const fraction = remaining / length;
                const [x, y] = points[i];
                const [nextX, nextY] = points[i + 1];
                return [x + (nextX - x) * fraction, y + (nextY - y) * fraction];
            }
            remaining -= length;
        }
        return points.at(-1);
    }

    function lightAt([x, y], radius, strength) {
        const localY = y - scroll;
        if (localY < -radius || localY > height + radius) return;
        const glow = pen.createRadialGradient(x, localY, 0, x, localY, radius);
        glow.addColorStop(0, "#fff0e9");
        glow.addColorStop(.19, "#ff5270");
        glow.addColorStop(1, "transparent");
        pen.fillStyle = glow;
        pen.globalAlpha = strength;
        pen.fillRect(x - radius, localY - radius, radius * 2, radius * 2);
        pen.globalAlpha = 1;
    }

    function draw() {
        if (!pen || !chip) return;
        pen.clearRect(0, 0, width, height);
        pen.lineCap = "round";
        pen.lineJoin = "round";
        pen.lineWidth = .8;
        pen.beginPath();
        tracks.forEach(trace);
        pen.strokeStyle = "#4b414a";
        pen.stroke();
        if (!motion.matches && pointer.strength > .01) {
            const light = pen.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, compact.matches ? 122 : 180);
            light.addColorStop(0, "#f06e85");
            light.addColorStop(1, "transparent");
            pen.strokeStyle = light;
            pen.globalAlpha = pointer.strength * .82;
            pen.stroke();
            pen.globalAlpha = 1;
        }
        tracks.forEach((points) => {
            const [x, y] = points.at(-1);
            if (x !== width) node(x, y, width < 768 ? 1.65 : 2.3, "#75626f");
        });
        drawChip();

        route.forEach((path, index) => {
            pen.beginPath();
            trace(path);
            pen.lineWidth = index < completed ? 1.25 : .85;
            pen.strokeStyle = index < completed ? "#e64a66" : "#76636f";
            pen.stroke();
            node(...path.at(-1), index < completed ? 3.1 : 2.45, pen.strokeStyle);
        });
        pulses.forEach(({ index, time }) => lightAt(pointAlong(route[index], time / .74), 12, .88));
        if (flash > 0) lightAt(route.at(-1).at(-1), 35, flash * .86);
    }

    /* Escribe solo la parte que cambió y entrega el mensaje completo a tecnologías de asistencia. */
    function setMessage(value) {
        const target = value || localized("Tu mensaje se irá armando aquí.", "Your message will appear here.");
        if (target === message) return;
        message = target;
        readableMessage.textContent = message;
        if (!value || motion.matches || draftReady) {
            finishTyping();
            return;
        }
        const shown = visibleMessage.textContent;
        let common = 0;
        while (common < shown.length && shown[common] === message[common]) common += 1;
        typed = common;
        typeDelay = .05;
        visibleMessage.textContent = message.slice(0, typed);
        preview.setAttribute("data-typing", "");
    }

    function finishTyping() {
        typed = message.length;
        visibleMessage.textContent = message;
        preview.removeAttribute("data-typing");
    }

    function typeMessage(delta) {
        if (typeDelay > 0) {
            typeDelay -= delta;
            return;
        }
        typed += delta * Math.max(95, (message.length - typed) * 3.8);
        if (typed >= message.length) {
            finishTyping();
        } else {
            visibleMessage.textContent = message.slice(0, typed);
        }
    }

    /* Mueve el halo y limita la inclinación y el magnetismo al mouse de escritorio. */
    function moveLight(delta) {
        const blend = 1 - Math.exp(-delta * 12);
        pointer.x += (pointer.targetX - pointer.x) * blend;
        pointer.y += (pointer.targetY - pointer.y) * blend;
        pointer.strength += (Number(pointer.active) - pointer.strength) * blend;
        halo.style.opacity = pointer.strength.toFixed(3);
        halo.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`;
        if (!boardBounds || !tiltAllowed.matches) return;

        const x = (pointer.x - boardBounds.left) / boardBounds.width;
        const y = (pointer.y - boardBounds.top) / boardBounds.height;
        const onPanel = pointer.active && pointer.mouse && x >= 0 && x <= 1 && y >= 0 && y <= 1;
        panelMotion.x += ((onPanel ? (.5 - y) * 3.6 : 0) - panelMotion.x) * blend;
        panelMotion.y += ((onPanel ? (x - .5) * 3.6 : 0) - panelMotion.y) * blend;
        panelMotion.light += ((onPanel ? 1 : 0) - panelMotion.light) * blend;
        workbench.style.setProperty("--request-tilt-x", `${panelMotion.x.toFixed(2)}deg`);
        workbench.style.setProperty("--request-tilt-y", `${panelMotion.y.toFixed(2)}deg`);
        workbench.style.setProperty("--request-beam-opacity", panelMotion.light.toFixed(3));
        workbench.style.setProperty("--request-beam-angle", `${Math.atan2(y - .5, x - .5) * (180 / Math.PI) - 90}deg`);
    }

    function clearMagnet() {
        if (!activeChoice) return;
        activeChoice.style.removeProperty("--request-magnet-x");
        activeChoice.style.removeProperty("--request-magnet-y");
        activeChoice = null;
    }

    /* Ejecuta cuadros solo mientras hay algo que pintar y pausa en pestañas ocultas. */
    function schedule(layoutChange = false) {
        needsLayout ||= layoutChange;
        if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
    }

    function paint(now) {
        frame = 0;
        const delta = lastFrame ? Math.min(.055, (now - lastFrame) / 1000) : .016;
        lastFrame = now;
        if (needsLayout) {
            layout();
            needsLayout = false;
        }
        if (motion.matches) {
            finishTyping();
            draw();
            lastFrame = 0;
            return;
        }
        if (typed < message.length) typeMessage(delta);
        moveLight(delta);
        flash = Math.max(0, flash - delta * 1.65);
        pulses.forEach((pulse) => {
            pulse.time += delta;
            if (pulse.index === 3 && pulse.time >= .74) flash = 1;
        });
        pulses = pulses.filter((pulse) => pulse.time < .74);
        draw();
        const pointerMoving = Math.abs(pointer.targetX - pointer.x) + Math.abs(pointer.targetY - pointer.y) > .4
            || Math.abs(Number(pointer.active) - pointer.strength) > .006;
        if (pointerMoving || typed < message.length || pulses.length || flash > 0 || (!pointer.active && panelMotion.light > .006)) schedule();
        else lastFrame = 0;
    }

    function resetPointer() {
        pointer.active = false;
        clearMagnet();
        schedule();
    }

    function aim(x, y, mouse) {
        if (motion.matches) return;
        if (pointer.strength < .01) {
            pointer.x = x;
            pointer.y = y;
        }
        pointer.active = true;
        pointer.mouse = mouse;
        pointer.targetX = x;
        pointer.targetY = y;
        schedule();
    }

    window.addEventListener("pointermove", (event) => {
        if (!event.isPrimary || event.pointerType === "touch") return;
        aim(event.clientX, event.clientY, event.pointerType === "mouse");
        const choice = !motion.matches && tiltAllowed.matches && event.pointerType === "mouse"
            ? event.target.closest(".request-choice") : null;
        if (choice !== activeChoice) clearMagnet();
        if (choice) {
            activeChoice = choice;
            const bounds = choice.getBoundingClientRect();
            const x = clamp((event.clientX - bounds.left - bounds.width / 2) * .055, -4, 4);
            const y = clamp((event.clientY - bounds.top - bounds.height / 2) * .055, -3, 3);
            choice.style.setProperty("--request-magnet-x", `${x}px`);
            choice.style.setProperty("--request-magnet-y", `${y}px`);
        }
    }, { passive: true });
    window.addEventListener("pointerout", (event) => {
        if (!event.relatedTarget && event.pointerType !== "touch") resetPointer();
    }, { passive: true });

    function touch(event) {
        if (event.touches.length !== 1) {
            resetPointer();
            return;
        }
        const finger = event.touches[0];
        aim(finger.clientX, finger.clientY, false);
    }

    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    window.addEventListener("touchend", resetPointer, { passive: true });
    window.addEventListener("touchcancel", resetPointer, { passive: true });
    window.addEventListener("blur", resetPointer);
    window.addEventListener("scroll", () => schedule(true), { passive: true });
    window.addEventListener("resize", () => schedule(true), { passive: true });
    window.visualViewport?.addEventListener("resize", () => schedule(true), { passive: true });
    window.visualViewport?.addEventListener("scroll", () => schedule(true), { passive: true });
    if ("ResizeObserver" in window) {
        const observer = new ResizeObserver(() => schedule(true));
        observer.observe(workbench);
        observer.observe(hero);
    }

    function syncMotion() {
        cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
        pointer.active = false;
        pointer.strength = 0;
        halo.style.opacity = "0";
        clearMagnet();
        page.toggleAttribute("data-effects-paused", document.hidden);
        if (motion.matches) {
            pulses = [];
            flash = 0;
            finishTyping();
            panelMotion.x = panelMotion.y = panelMotion.light = 0;
            ["--request-beam-opacity", "--request-tilt-x", "--request-tilt-y"].forEach((name) => workbench.style.removeProperty(name));
        }
        schedule(true);
    }
    document.addEventListener("visibilitychange", syncMotion);
    motion.addEventListener("change", syncMotion);

    /* El formulario indica cuándo un tramo queda validado. El cuarto termina al abrir el chat. */
    function energize(count) {
        if (count > completed && !motion.matches) pulses.push({ index: count - 1, time: 0 });
        if (count < completed) {
            pulses = pulses.filter(({ index }) => index < count);
            flash = 0;
        }
        completed = count;
        schedule(true);
    }

    function updateSuccess() {
        successTitle.textContent = whatsappOpened
            ? localized("Continúa en WhatsApp", "Continue in WhatsApp")
            : localized("Tu mensaje está listo", "Your message is ready");
        successCopy.textContent = whatsappOpened
            ? localized("Pulsa Enviar en el chat. Si elegiste fotos, adjúntalas allí.", "Tap Send in the chat. Attach any selected photos there.")
            : localized("Revísalo y cópialo, o abre WhatsApp para enviarlo desde el chat.", "Review and copy it, or open WhatsApp to send it from the chat.");
    }

    form.addEventListener("contacto:estado", ({ detail }) => {
        if (detail.step !== currentStep) page.dataset.requestDirection = detail.step > currentStep ? "next" : "back";
        currentStep = detail.step;
        draftReady = detail.ready;
        if (!draftReady) whatsappOpened = false;
        page.toggleAttribute("data-request-ready", draftReady);
        page.style.setProperty("--request-progress-scale", String((currentStep + 1) / 3));
        stepCount.textContent = localized(`Paso ${currentStep + 1} de 3`, `Step ${currentStep + 1} of 3`);
        updateSuccess();
        setMessage(detail.message);
        if (draftReady) finishTyping();
        energize(whatsappOpened ? 4 : draftReady ? 3 : currentStep);
    });

    document.getElementById("abrir-solicitud-whatsapp").addEventListener("click", () => {
        if (!draftReady) return;
        whatsappOpened = true;
        updateSuccess();
        energize(4);
    });

    new MutationObserver(() => wrapTitle(false)).observe(page, { attributes: true, attributeFilter: ["lang"] });
    syncMotion();
})();
