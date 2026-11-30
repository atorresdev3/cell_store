/* Buscador, entrada de fichas y detalle compartido por las ocho categorías. */
(() => {
    const catalog = document.querySelector("#categoria-producto");
    if (!catalog) return;

    const search = catalog.querySelector("#catalog-search");
    const results = catalog.querySelector("#catalog-results");
    const empty = catalog.querySelector(".catalog-empty");
    const cards = [...catalog.querySelectorAll("[data-catalog-card]")];
    const chips = catalog.querySelector(".catalog-chips");
    const currentChip = chips.querySelector('[aria-current="page"]');
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const number = (document.body.dataset.whatsappNumber || "573136647878").replace(/\D/g, "");
    const isEnglish = () => document.body.lang === "en";
    const local = (spanish, english) => isEnglish() ? english : spanish;
    const normalize = (value) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

    /* Hace visible el chip activo en pantallas estrechas sin mover la página. */
    const hiddenChipWidth = currentChip.getBoundingClientRect().right - chips.getBoundingClientRect().right;
    if (hiddenChipWidth > 0) chips.scrollLeft = hiddenChipWidth + 12;

    /* Lee cada ficha del HTML para que el buscador y el detalle tengan los mismos datos. */
    const products = cards.map((card) => {
        const open = card.querySelector(".catalog-card__open");
        const photo = card.querySelector("img");
        const model = card.querySelector(".catalog-card__model-value");
        const condition = card.querySelector(".catalog-card__condition");
        return {
            card,
            open,
            photo,
            model,
            condition,
            ask: card.querySelector(".catalog-card__ask"),
            searchable: normalize([
                open.textContent, open.dataset.en, model.textContent, model.dataset.en,
                condition.textContent, condition.dataset.en, card.dataset.color, card.dataset.colorEn,
                card.dataset.capacity, card.dataset.capacityEn, card.dataset.feature, card.dataset.featureEn,
            ].join(" ")),
        };
    });

    /* Calcula los resultados al escribir o al cambiar de idioma. */
    function filterCards() {
        const words = normalize(search.value.trim()).split(/\s+/);
        let count = 0;
        products.forEach(({ card, searchable }) => {
            const matches = words.every((word) => searchable.includes(word));
            card.hidden = !matches;
            if (matches) count += 1;
        });
        results.textContent = count === 1 ? local("1 producto", "1 product") : local(`${count} productos`, `${count} products`);
        empty.hidden = count !== 0;
    }
    search.addEventListener("input", filterCards);

    /* Escalona la primera aparición de las tarjetas según entran en pantalla. */
    if ("IntersectionObserver" in window && !motion.matches) {
        const observer = new IntersectionObserver((entries) => {
            entries.filter((entry) => entry.isIntersecting).forEach(({ target }, index) => {
                target.style.setProperty("--catalog-entry-delay", `${(index % 4) * 48}ms`);
                target.dataset.entry = "visible";
                observer.unobserve(target);
            });
        }, { threshold: .12 });
        cards.forEach((card) => {
            card.dataset.entry = "waiting";
            observer.observe(card);
        });
    }

    /* Un único diálogo nativo mantiene el foco y se cierra con Escape. */
    const dialog = document.createElement("dialog");
    dialog.id = "catalog-detail";
    dialog.className = "catalog-detail";
    dialog.setAttribute("aria-labelledby", "catalog-detail-title");
    dialog.innerHTML = `
        <div class="catalog-detail__inner">
            <button class="catalog-icon catalog-detail__close" type="button" data-close autofocus>
                <i class="bi bi-x-lg" aria-hidden="true"></i>
            </button>
            <div class="catalog-gallery">
                <div class="catalog-gallery__track" tabindex="0" role="group">
                    <div class="catalog-gallery__slide"><img width="640" height="640" alt="" /></div>
                    <div class="catalog-gallery__slide catalog-gallery__slide--zoom"><img width="640" height="640" alt="" /></div>
                </div>
                <div class="catalog-gallery__controls">
                    <button class="catalog-icon" type="button" data-prev><i class="bi bi-chevron-left" aria-hidden="true"></i></button>
                    <p class="catalog-gallery__status" aria-live="polite"></p>
                    <button class="catalog-icon" type="button" data-next><i class="bi bi-chevron-right" aria-hidden="true"></i></button>
                </div>
            </div>
            <div class="catalog-detail__info">
                <h2 id="catalog-detail-title"></h2>
                <p class="catalog-detail__model"></p>
                <p class="catalog-detail__price"></p>
                <div class="catalog-detail__specs">
                    <h3></h3>
                    <dl></dl>
                </div>
                <p class="catalog-detail__note"></p>
                <a class="catalog-ask catalog-detail__ask inline-flex items-center justify-center rounded-full" target="_blank" rel="noopener noreferrer">
                    <i class="bi bi-whatsapp" aria-hidden="true"></i><span></span>
                </a>
            </div>
        </div>`;
    catalog.append(dialog);

    const track = dialog.querySelector(".catalog-gallery__track");
    const galleryImages = [...track.querySelectorAll("img")];
    const galleryStatus = dialog.querySelector(".catalog-gallery__status");
    const previous = dialog.querySelector("[data-prev]");
    const next = dialog.querySelector("[data-next]");
    const close = dialog.querySelector("[data-close]");
    const specs = dialog.querySelector("dl");
    const detailAsk = dialog.querySelector(".catalog-detail__ask");
    let selectedProduct;
    let galleryFrame = 0;

    /* El chat identifica el modelo y su variante en el idioma activo. */
    function whatsappUrl({ open, model, card, condition }) {
        const capacity = local(card.dataset.capacity, card.dataset.capacityEn);
        const color = local(card.dataset.color, card.dataset.colorEn);
        const variant = `${model.textContent}, ${capacity}, ${color}, ${condition.textContent.toLowerCase()}`;
        const message = local(
            `Hola, vi ${open.textContent} (${variant}) en el catálogo de NexoTech. ¿Me confirmas si está disponible?`,
            `Hi, I saw ${open.textContent} (${variant}) in the NexoTech catalog. Could you confirm whether it’s available?`,
        );
        return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    }

    /* Rellena los datos específicos de la categoría y las dos vistas de la foto. */
    function renderDetail(product) {
        const { open, card, photo, model, condition } = product;
        dialog.querySelector("#catalog-detail-title").textContent = open.textContent;
        dialog.querySelector(".catalog-detail__model").textContent = `${local("Modelo", "Model")} · ${model.textContent}`;
        const price = Number(card.dataset.amount).toLocaleString(local("es-CO", "en-US"));
        dialog.querySelector(".catalog-detail__price").textContent = `$${price} COP`;
        dialog.querySelector(".catalog-detail__specs h3").textContent = local("Ficha del producto", "Product details");
        dialog.querySelector(".catalog-detail__note").textContent = local(
            "Imagen de referencia y precio de demostración.",
            "Reference image and demo price.",
        );
        detailAsk.querySelector("span").textContent = local("Preguntar por WhatsApp", "Ask on WhatsApp");
        detailAsk.href = whatsappUrl(product);
        close.setAttribute("aria-label", local("Cerrar ficha", "Close details"));
        previous.setAttribute("aria-label", local("Vista anterior", "Previous view"));
        next.setAttribute("aria-label", local("Vista siguiente", "Next view"));
        track.setAttribute("aria-label", local("Galería del producto", "Product gallery"));
        galleryImages.forEach((image, index) => {
            image.src = photo.src;
            image.alt = index === 0 ? photo.alt : local(`Acercamiento · ${photo.alt}`, `Close-up · ${photo.alt}`);
        });

        const fields = [
            [local("Estado", "Condition"), condition.textContent],
            [local(catalog.dataset.capacityLabel, catalog.dataset.capacityLabelEn), local(card.dataset.capacity, card.dataset.capacityEn)],
            [local("Color", "Color"), local(card.dataset.color, card.dataset.colorEn)],
            [local(catalog.dataset.featureLabel, catalog.dataset.featureLabelEn), local(card.dataset.feature, card.dataset.featureEn)],
        ];
        specs.replaceChildren(...fields.map(([label, value]) => {
            const row = document.createElement("div");
            const term = document.createElement("dt");
            const description = document.createElement("dd");
            term.textContent = label;
            description.textContent = value;
            row.append(term, description);
            return row;
        }));
    }

    /* La galería usa desplazamiento nativo, ajuste por diapositiva y botones accesibles. */
    function activeSlide() {
        return track.scrollLeft >= track.clientWidth / 2 ? 1 : 0;
    }

    function updateGallery() {
        const index = activeSlide();
        previous.disabled = index === 0;
        next.disabled = index === galleryImages.length - 1;
        galleryStatus.textContent = index === 0 ? local("Vista general", "Overview") : local("Acercamiento", "Close-up");
    }

    function showSlide(index) {
        track.scrollTo({
            left: index * track.clientWidth,
            behavior: motion.matches ? "instant" : "smooth",
        });
    }

    track.addEventListener("scroll", () => {
        if (galleryFrame) return;
        galleryFrame = window.requestAnimationFrame(() => {
            galleryFrame = 0;
            updateGallery();
        });
    }, { passive: true });
    previous.addEventListener("click", () => showSlide(0));
    next.addEventListener("click", () => showSlide(1));
    track.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        showSlide(event.key === "ArrowRight" ? 1 : 0);
    });

    /* Toda la superficie de la ficha abre el detalle. El enlace de chat conserva su acción. */
    products.forEach((product) => {
        product.ask.href = whatsappUrl(product);
        product.open.addEventListener("click", () => {
            selectedProduct = product;
            renderDetail(product);
            dialog.showModal();
            dialog.scrollTop = 0;
            track.scrollTo({ left: 0, behavior: "instant" });
            updateGallery();
        });
    });
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => selectedProduct?.open.focus({ preventScroll: true }));

    /* El traductor general actualiza primero el HTML y después los elementos dinámicos. */
    document.querySelector("#cambiar-idioma")?.addEventListener("click", () => {
        filterCards();
        products.forEach((product) => { product.ask.href = whatsappUrl(product); });
        if (dialog.open && selectedProduct) {
            renderDetail(selectedProduct);
            updateGallery();
        }
    });
})();

