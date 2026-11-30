/* Interacción del visor compartido por Inicio y Blog. */
(() => {
    const viewer = document.querySelector("[data-iphone-viewer]");
    if (!viewer) return;
    const stage = viewer.querySelector("[data-iphone-stage]");
    const canvas = stage.querySelector("canvas");
    const still = stage.querySelector("picture");
    const turn = viewer.querySelector("[data-iphone-turn]");
    const hint = viewer.querySelector("[data-iphone-hint]");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const rearYaw = -.55;
    const views = {
        rear: [rearYaw, .045, -.062],
        front: [rearYaw + Math.PI, .065, .052],
    };
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const pose = [...views.rear];
    const goal = [...views.rear];
    const tilt = [0, 0];
    const light = [0, 0];
    const lightGoal = [0, 0];
    let studio = null;
    let frame = 0;
    let lastFrame = 0;
    let near = false;
    let started = false;
    let drag = null;

    function showControls(ready) {
        canvas.hidden = !ready;
        still.hidden = ready;
        turn.hidden = hint.hidden = !ready;
        viewer.toggleAttribute("data-rendered", ready);
        if (ready) {
            stage.tabIndex = 0;
            stage.setAttribute("aria-describedby", hint.id);
        } else {
            stage.removeAttribute("tabindex");
            stage.removeAttribute("aria-describedby");
        }
    }

    function selectView(active) {
        if (!studio) return;
        const [yaw, pitch, roll] = views[active];
        const offset = yaw - goal[0];
        goal[0] += Math.atan2(Math.sin(offset), Math.cos(offset));
        goal[1] = pitch;
        goal[2] = roll;
        tilt.fill(0);
        schedule();
    }

    function flip() {
        selectView(Math.cos(goal[0]) < 0 ? "rear" : "front");
    }

    /* Redibuja solo al cambiar la pose, el tamaño o la posición de la luz. */
    function schedule() {
        if (studio && near && !document.hidden && !frame) frame = requestAnimationFrame(draw);
    }

    function resize() {
        if (!studio || !stage.clientWidth || !stage.clientHeight) return;
        studio.resize(stage.clientWidth, stage.clientHeight);
        schedule();
    }

    function draw(now) {
        frame = 0;
        if (!studio || !near || document.hidden) {
            lastFrame = 0;
            return;
        }
        const reduced = motion.matches;
        const delta = lastFrame ? Math.min(.086, (now - lastFrame) / 1000) : .016;
        lastFrame = now;
        const blend = reduced || drag?.moved ? 1 : 1 - Math.exp(-delta * 6.7);
        let moving = false;
        for (let i = 0; i < pose.length; i += 1) {
            const target = goal[i] + (reduced ? 0 : tilt[i] ?? 0);
            const step = (target - pose[i]) * blend;
            pose[i] += step;
            if (Math.abs(target - pose[i]) > .0014) moving = true;
            else pose[i] = target;
        }
        for (let i = 0; i < light.length; i += 1) {
            const target = reduced ? 0 : lightGoal[i];
            light[i] += (target - light[i]) * (reduced ? 1 : 1 - Math.exp(-delta * 6));
            if (Math.abs(target - light[i]) > .002) moving = true;
            else light[i] = target;
        }
        studio.draw(pose, light[0], light[1]);
        if (moving) schedule();
        else lastFrame = 0;
    }

    /* El arrastre conserva el scroll vertical. El clic o toque alterna las dos caras. */
    stage.addEventListener("pointerdown", (event) => {
        if (!studio || !event.isPrimary || event.button !== 0) return;
        tilt.fill(0);
        drag = {
            id: event.pointerId, x: event.clientX, y: event.clientY,
            yaw: pose[0], pitch: pose[1], moved: false, velocity: 0,
            sampleX: event.clientX, sampleTime: event.timeStamp,
        };
        stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener("pointermove", (event) => {
        if (!studio || !event.isPrimary) return;
        if (drag?.id === event.pointerId) {
            const x = event.clientX - drag.x;
            const y = event.clientY - drag.y;
            if (!drag.moved && Math.hypot(x, y) < 5) return;
            drag.moved = true;
            viewer.setAttribute("data-dragging", "");
            const dt = Math.max(8, event.timeStamp - drag.sampleTime);
            drag.velocity = Math.abs(event.clientX - drag.sampleX) < 1 ? 0 : (event.clientX - drag.sampleX) / dt;
            drag.sampleX = event.clientX;
            drag.sampleTime = event.timeStamp;
            goal[0] = drag.yaw + x * .014;
            goal[1] = clamp(drag.pitch + y * .005, -1.61, 1.28);
            goal[2] = 0;
        } else if (event.pointerType === "mouse" && !motion.matches) {
            const rect = stage.getBoundingClientRect();
            const x = clamp((event.clientX - rect.left) / rect.width - .5, -.5, .5);
            const y = clamp(.5 - (event.clientY - rect.top) / rect.height, -.5, .5);
            tilt[0] = x * .49;
            tilt[1] = y * .29;
            lightGoal[0] = x;
            lightGoal[1] = y;
        } else {
            return;
        }
        schedule();
    }, { passive: true });

    function endDrag(event) {
        if (drag?.id !== event.pointerId) return;
        const previous = drag;
        drag = null;
        viewer.removeAttribute("data-dragging");
        if (event.type !== "pointerup") return;
        if (!previous.moved) {
            flip();
        } else if (!motion.matches && event.timeStamp - previous.sampleTime < 85) {
            goal[0] += clamp(previous.velocity * .19, -.31, .31);
            schedule();
        }
    }

    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);
    stage.addEventListener("lostpointercapture", endDrag);
    stage.addEventListener("pointerleave", () => {
        tilt.fill(0);
        lightGoal.fill(0);
        schedule();
    });

    /* El botón alterna las dos caras y el teclado permite ajustar el ángulo. */
    turn.addEventListener("click", flip);
    stage.addEventListener("keydown", (event) => {
        if (!studio) return;
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            flip();
            return;
        }
        if (event.key === "Home") {
            event.preventDefault();
            selectView("rear");
            return;
        }
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            goal[0] += event.key === "ArrowLeft" ? -.28 : .28;
        } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            goal[1] = clamp(goal[1] + (event.key === "ArrowUp" ? -.17 : .17), -1.61, 1.28);
        } else {
            return;
        }
        event.preventDefault();
        schedule();
    });

    function pause() {
        cancelAnimationFrame(frame);
        frame = lastFrame = 0;
    }

    function start() {
        studio = BLOG_IPHONE_STUDIO.create(canvas);
        if (!studio) return;
        showControls(true);
        resize();
    }

    /* Compila el estudio al acercarse al visor y pausa al alejarse o abrir un detalle. */
    function setVisible(visible) {
        near = visible;
        document.body.toggleAttribute("data-device-in-view", near);
        if (!near) {
            pause();
            return;
        }
        if (!started) {
            started = true;
            start();
        }
        schedule();
    }

    /* Un fallo de WebGL devuelve el visor a su ilustración local. */
    canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        pause();
        studio = null;
        drag = null;
        viewer.removeAttribute("data-dragging");
        showControls(false);
    });
    canvas.addEventListener("webglcontextrestored", start);
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) pause();
        else schedule();
    });
    motion.addEventListener("change", schedule);
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(stage);
    else window.addEventListener("resize", resize, { passive: true });
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "80px" }).observe(viewer);
    } else {
        setVisible(true);
    }
})();
