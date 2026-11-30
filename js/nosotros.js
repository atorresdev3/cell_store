(() => {
    /* Solo prepara contadores con una cifra válida y deja los demás por confirmar. */
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const counters = new Map();

    document.querySelectorAll("[data-count]").forEach((element) => {
        const raw = element.dataset.count.trim();
        const target = Number(raw);
        if (!raw || !Number.isFinite(target) || target < 0) return;

        const precision = Math.min(2, (raw.split(".")[1] ?? "").length);
        const pending = element.parentElement.querySelector("[data-count-pending]");
        if (pending) pending.hidden = true;
        counters.set(element, { target, precision, suffix: element.dataset.suffix ?? "" });
    });

    function showValue(element, number, counter) {
        const locale = document.body.lang === "en" ? "en" : "es-CO";
        const formatted = new Intl.NumberFormat(locale, {
            minimumFractionDigits: counter.precision,
            maximumFractionDigits: counter.precision,
        }).format(number);
        element.textContent = formatted + counter.suffix;
    }

    /* Anima una sola vez al entrar en pantalla y elimina el movimiento si se solicita. */
    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(({ isIntersecting, target: element }) => {
            if (!isIntersecting) return;
            observer.unobserve(element);
            const counter = counters.get(element);
            if (motion.matches) {
                showValue(element, counter.target, counter);
                return;
            }

            let start;
            function frame(now) {
                start ??= now;
                const progress = motion.matches ? 1 : Math.min((now - start) / 1050, 1);
                const eased = 1 - (1 - progress) ** 3;
                showValue(element, counter.target * eased, counter);
                if (progress < 1) requestAnimationFrame(frame);
            }
            requestAnimationFrame(frame);
        });
    }, { threshold: 0.45 });

    counters.forEach((counter, element) => {
        showValue(element, counter.target, counter);
        counterObserver.observe(element);
    });

    /* Actualiza el formato de los números al usar el selector de idioma. */
    new MutationObserver(() => {
        counters.forEach((counter, element) => showValue(element, counter.target, counter));
    }).observe(document.body, { attributes: true, attributeFilter: ["lang"] });
})();
