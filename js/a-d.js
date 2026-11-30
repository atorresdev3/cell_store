(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cards = [...document.querySelectorAll("[data-ba]")];

    /* Revela cada comparador con un desplazamiento breve y escalonado. */
    const cardEntrance = new IntersectionObserver((entries, observer) => {
        entries.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting) return;
            target.dataset.entered = "true";
            observer.unobserve(target);
        });
    }, { threshold: 0.16 });

    /* Imágenes opcionales: si cargan, oculta el icono de respaldo. */
    cards.forEach((card) => {
        cardEntrance.observe(card);
        const stage = card.querySelector(".ba-stage");
        const fallback = card.querySelector("[data-image-fallback]");
        const imgs = [...card.querySelectorAll(".ba-img")];
        const ok = () => {
            if (imgs.every((i) => i.complete && i.naturalWidth > 0)) {
                if (fallback) fallback.hidden = true;
            }
        };
        imgs.forEach((img) => {
            img.addEventListener("load", () => {
                img.dataset.imageLoaded = "";
                ok();
            });
            img.addEventListener("error", () => {
                img.hidden = true;
            });
            if (img.complete && img.naturalWidth > 0) {
                img.dataset.imageLoaded = "";
                ok();
            }
        });

        /* El slider nativo mueve la variable --pos. */
        const range = card.querySelector(".ba-range");
        const set = (v) => stage.style.setProperty("--pos", `${v}%`);
        range.addEventListener("input", () => set(range.value));
        ["pointerdown", "focus"].forEach((e) => range.addEventListener(e, () => (stage.dataset.dragging = "")));
        ["pointerup", "pointercancel", "blur"].forEach((e) => range.addEventListener(e, () => delete stage.dataset.dragging));

        /* Una pasada de muestra al entrar en pantalla, solo si hay movimiento permitido. */
        if (reduce.matches) return;
        const io = new IntersectionObserver(
            ([entry], obs) => {
                if (!entry.isIntersecting) return;
                obs.disconnect();
                const keys = [50, 30, 70, 50];
                const seg = 520;
                let t0;
                const step = (now) => {
                    if (stage.dataset.touched) return;
                    t0 ??= now;
                    const t = (now - t0) / seg;
                    const i = Math.min(Math.floor(t), keys.length - 2);
                    const p = Math.min(t - i, 1);
                    const e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
                    const v = keys[i] + (keys[i + 1] - keys[i]) * e;
                    range.value = v;
                    set(v);
                    if (t < keys.length - 1) requestAnimationFrame(step);
                };
                requestAnimationFrame(step);
            },
            { threshold: 0.6 },
        );
        io.observe(stage);
        range.addEventListener("pointerdown", () => (stage.dataset.touched = "1"), { once: true });
    });

    /* Filtros por categoría. */
    const chips = [...document.querySelectorAll("[data-filter]")];
    const empty = document.getElementById("ba-vacio");
    chips.forEach((chip) =>
        chip.addEventListener("click", () => {
            const f = chip.dataset.filter;
            chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
            let visible = 0;
            cards.forEach((card) => {
                const show = f === "all" || card.dataset.category === f;
                card.hidden = !show;
                if (show) visible++;
            });
            if (empty) empty.hidden = visible > 0;
        }),
    );
})();
