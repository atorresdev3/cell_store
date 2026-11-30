/* Edita los textos de cada bloque como [español, inglés]. Un texto vacío se oculta en su idioma. */
const BLOG = {
    hero: {
        eyebrow: ["BLOG", "BLOG"],
        title: ["Título principal del blog.", "Main blog title."],
        text: ["Texto descriptivo. Aquí va la información real de la tienda.", "Descriptive text. Add the store’s actual information here."],
        scroll: ["Explorar el blog", "Explore the blog"],
    },
    /* Para cada imagen, escribe una ruta /assets/img/blog/... y su alt. Deja src vacío para mostrar el cristal. */
    timeline: {
        title: ["Título del bloque 1", "Block 1 title"],
        text: ["Texto descriptivo. Aquí va la información real de la tienda.", "Descriptive text. Add the store’s actual information here."],
        cards: [
            {
                title: ["Título del paso 1", "Step 1 title"], text: ["Texto descriptivo del paso 1.", "Descriptive text for step 1."],
                image: {
                    src: "/assets/img/blog/blog-linea-01.webp",
                    alt: ["Manos con guantes sostienen un celular con la pantalla apagada.", "Gloved hands holding a phone with its screen off."],
                },
            },
            {
                title: ["Título del paso 2", "Step 2 title"], text: ["Texto descriptivo del paso 2.", "Descriptive text for step 2."],
                image: {
                    src: "/assets/img/blog/blog-linea-02.webp",
                    alt: ["Manos examinan una placa electrónica bajo un microscopio.", "Hands examining a circuit board under a microscope."],
                },
            },
            {
                title: ["Título del paso 3", "Step 3 title"], text: ["Texto descriptivo del paso 3.", "Descriptive text for step 3."],
                image: {
                    src: "/assets/img/blog/blog-linea-03.webp",
                    alt: ["Punta de soldador y malla de cobre sobre una placa electrónica.", "Soldering iron tip and copper braid on a circuit board."],
                },
            },
            {
                title: ["Título del paso 4", "Step 4 title"], text: ["Texto descriptivo del paso 4.", "Descriptive text for step 4."],
                image: {
                    src: "/assets/img/blog/blog-linea-04.webp",
                    alt: ["Celular visto de perfil con su caja desenfocada al fondo.", "Side view of a phone with its box blurred in the background."],
                },
            },
        ],
    },
    /* Edita la etiqueta, el título y el texto de cada tarjeta. Configura las fotos igual que en la línea de tiempo. */
    carousel: {
        title: ["Título del bloque 2", "Block 2 title"],
        text: ["Texto descriptivo. Aquí va la información real de la tienda.", "Descriptive text. Add the store’s actual information here."],
        ask: ["Preguntar", "Ask"],
        cards: [
            {
                label: ["Etiqueta 1", "Label 1"], title: ["Título de la tarjeta 1", "Card 1 title"], text: ["Texto descriptivo de la tarjeta.", "Descriptive text for the card."],
                image: {
                    src: "/assets/img/blog/blog-carrusel-01.webp",
                    alt: ["Pantalla iluminada de un celular en un ambiente oscuro.", "A lit phone screen in a dark room."],
                },
            },
            {
                label: ["Etiqueta 2", "Label 2"], title: ["Título de la tarjeta 2", "Card 2 title"], text: ["Texto descriptivo de la tarjeta.", "Descriptive text for the card."],
                image: {
                    src: "/assets/img/blog/blog-carrusel-02.webp",
                    alt: ["Adaptador de corriente negro junto a un cable enrollado.", "Black power adapter beside a coiled cable."],
                },
            },
            {
                label: ["Etiqueta 3", "Label 3"], title: ["Título de la tarjeta 3", "Card 3 title"], text: ["Texto descriptivo de la tarjeta.", "Descriptive text for the card."],
                image: {
                    src: "/assets/img/blog/blog-carrusel-03.webp",
                    alt: ["Detalle de la almohadilla y el puerto de unos audífonos negros.", "Close-up of the ear cushion and port on black headphones."],
                },
            },
            {
                label: ["Etiqueta 4", "Label 4"], title: ["Título de la tarjeta 4", "Card 4 title"], text: ["Texto descriptivo de la tarjeta.", "Descriptive text for the card."],
                image: {
                    src: "/assets/img/blog/blog-carrusel-04.webp",
                    alt: ["Vista lateral de un portátil abierto sobre una superficie oscura.", "Side view of an open laptop on a dark surface."],
                },
            },
            {
                label: ["Etiqueta 5", "Label 5"], title: ["Título de la tarjeta 5", "Card 5 title"], text: ["Texto descriptivo de la tarjeta.", "Descriptive text for the card."],
                image: {
                    src: "/assets/img/blog/blog-carrusel-05.webp",
                    alt: ["Reloj inteligente negro sobre una tela de tejido grueso.", "Black smartwatch resting on a textured fabric."],
                },
            },
            {
                label: ["Etiqueta 6", "Label 6"], title: ["Título de la tarjeta 6", "Card 6 title"], text: ["Texto descriptivo de la tarjeta.", "Descriptive text for the card."],
                image: {
                    src: "/assets/img/blog/blog-carrusel-06.webp",
                    alt: ["Estantería desenfocada con cámaras bajo luces cálidas.", "Out-of-focus shelves of cameras under warm lights."],
                },
            },
        ],
    },
    /* Cambia value solo al contar con un dato confirmado. Una cadena vacía elimina el contador. */
    bento: {
        title: ["Título del bloque 3", "Block 3 title"],
        text: ["Texto descriptivo. Aquí va la información real de la tienda.", "Descriptive text. Add the store’s actual information here."],
        cards: [
            {
                title: ["Título de la tarjeta 1", "Card 1 title"], text: ["Texto descriptivo de la tarjeta.", "Descriptive text for the card."], value: "00",
                image: {
                    src: "/assets/img/blog/blog-bento-01.webp",
                    alt: ["Mostrador y estantes iluminados con cámaras en exhibición.", "Counter and lit shelves displaying cameras."],
                },
            },
            {
                title: ["Título de la tarjeta 2", "Card 2 title"], text: ["Texto descriptivo de la tarjeta.", "Descriptive text for the card."], value: "00",
                image: {
                    src: "/assets/img/blog/blog-bento-02.webp",
                    alt: ["Puntas de destornillador de precisión alineadas en un estuche.", "Precision screwdriver bits lined up in a case."],
                },
            },
            {
                title: ["Título de la tarjeta 3", "Card 3 title"], text: ["Texto descriptivo de la tarjeta.", "Descriptive text for the card."], value: "00",
                image: {
                    src: "/assets/img/blog/blog-bento-03.webp",
                    alt: ["Pistas de cobre y puntos de soldadura de una placa electrónica.", "Copper traces and solder joints on a circuit board."],
                },
            },
            {
                title: ["Título de la tarjeta 4", "Card 4 title"], text: ["Texto descriptivo de la tarjeta.", "Descriptive text for the card."], value: "00",
                image: {
                    src: "/assets/img/blog/blog-bento-04.webp",
                    alt: ["Manos sosteniendo un celular sobre un fondo oscuro.", "Hands holding a phone against a dark background."],
                },
            },
            {
                title: ["Título de la tarjeta 5", "Card 5 title"], text: ["Texto descriptivo de la tarjeta.", "Descriptive text for the card."], value: "00",
                image: {
                    src: "/assets/img/blog/blog-bento-05.webp",
                    alt: ["Cajas de cartón apiladas en estanterías metálicas.", "Cardboard boxes stacked on metal shelves."],
                },
            },
        ],
    },
};

(() => {
    const page = document.querySelector(".blog-page");
    if (!page) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const hero = document.getElementById("arriba-blog");
    const heroTitle = document.getElementById("titulo-blog");
    const chapters = document.getElementById("blog-chapters");

    const make = (tag, className = "") => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        return node;
    };
    const localized = (node, [spanish = "", english = ""] = []) => {
        node.textContent = spanish.trim();
        node.dataset.en = english.trim();
        return node;
    };
    const copy = (tag, values, className) => localized(make(tag, className), values);
    const icon = (name) => {
        const node = make("i", `bi bi-${name}`);
        node.setAttribute("aria-hidden", "true");
        return node;
    };
    const label = (node, spanish, english) => {
        node.setAttribute("aria-label", spanish);
        node.dataset.enLabel = english;
    };

    /* Resuelve las rutas dentro del sitio y anticipa únicamente la primera foto de la cronología. */
    function media(image, title, eager = false) {
        const frame = make("div", "blog-media");
        if (!image?.src?.trim()) {
            frame.setAttribute("aria-hidden", "true");
            frame.append(icon("image"));
            return frame;
        }
        const picture = make("img");
        const [alt = "", altEn = alt] = image.alt ?? [];
        picture.alt = alt || title?.[0] || "";
        picture.dataset.enAlt = altEn || title?.[1] || picture.alt;
        if (!eager) {
            picture.loading = "lazy";
            picture.decoding = "async";
        }
        picture.addEventListener("error", () => {
            frame.setAttribute("aria-hidden", "true");
            frame.replaceChildren(icon("image"));
        }, { once: true });
        picture.src = image.src.startsWith("/assets/") ? `.${image.src}` : image.src;
        frame.append(picture);
        return frame;
    }

    /* Las capas de máscara conservan el texto del título para el traductor y el lector de pantalla. */
    function wrapHero(animate) {
        const title = heroTitle.textContent.trim();
        const pieces = [];
        if (title) title.split(/\s+/).forEach((word, index) => {
            const wrapper = make("span", "blog-word");
            const text = make("span");
            text.textContent = word;
            wrapper.style.setProperty("--blog-word-index", index);
            wrapper.append(text);
            if (index) pieces.push(" ");
            pieces.push(wrapper);
        });
        heroTitle.replaceChildren(...pieces);
        heroTitle.toggleAttribute("data-word-enter", animate);
    }

    localized(document.getElementById("blog-eyebrow"), BLOG.hero.eyebrow);
    localized(heroTitle, BLOG.hero.title);
    localized(document.getElementById("blog-lead"), BLOG.hero.text);
    const down = make("a", "blog-down glass");
    down.href = "#blog-cronologia";
    down.append(copy("span", BLOG.hero.scroll), icon("chevron-down"));
    document.getElementById("blog-scroll").append(down);
    wrapHero(true);

    function section(id, content, className, tone) {
        const block = make("section", `blog-section blog-shell ${className}`);
        block.id = id;
        block.dataset.blogTone = tone;
        block.setAttribute("aria-labelledby", `${id}-titulo`);
        const header = make("header", "blog-section__heading");
        header.dataset.blogReveal = "";
        const title = copy("h2", content.title);
        title.id = `${id}-titulo`;
        header.append(title, copy("p", content.text));
        block.append(header);
        chapters.append(block);
        return block;
    }

    /* Línea de tiempo de cuatro pasos con imágenes alternas en escritorio. */
    const timeline = section("blog-cronologia", BLOG.timeline, "blog-timeline", ".92");
    const sequence = make("ol", "blog-sequence");
    const timelineRows = BLOG.timeline.cards.map((entry, index) => {
        const row = make("li", "blog-sequence__row");
        const marker = make("span", "blog-sequence__node");
        marker.setAttribute("aria-hidden", "true");
        const card = make("article", "blog-glass blog-sequence__copy");
        card.append(copy("h3", entry.title), copy("p", entry.text));
        row.append(marker, media(entry.image, entry.title, index === 0), card);
        row.dataset.blogReveal = "";
        return row;
    });
    sequence.append(...timelineRows);
    timeline.append(sequence);

    /* Carrusel con scroll nativo, arrastre de mouse y controles de teclado. */
    const carousel = section("blog-tarjetas", BLOG.carousel, "blog-carousel", ".5");
    const track = make("ul", "blog-carousel__track");
    track.id = "blog-carrusel";
    track.tabIndex = 0;
    track.dataset.blogReveal = "";
    label(track, "Tarjetas del blog. Usa las flechas izquierda y derecha para navegar.", "Blog cards. Use the left and right arrow keys to browse.");
    const slides = BLOG.carousel.cards.map((entry) => {
        const slide = make("li", "blog-carousel__slide");
        const card = make("article", "blog-glass blog-card blog-carousel__card");
        const body = make("div", "blog-card__body");
        const ask = make("button", "blog-ask glass");
        ask.type = "button";
        ask.disabled = true;
        ask.append(copy("span", BLOG.carousel.ask));
        // WhatsApp: habilita este botón y enlaza aquí la consulta cuando esté definida.
        body.append(copy("span", entry.label, "blog-card__label"), copy("h3", entry.title), copy("p", entry.text), ask);
        card.append(media(entry.image, entry.title), body);
        slide.append(card);
        return slide;
    });
    track.append(...slides);
    const controls = make("div", "blog-carousel__controls");
    const previous = make("button", "blog-carousel__button glass");
    const next = make("button", "blog-carousel__button glass");
    for (const button of [previous, next]) {
        button.type = "button";
        button.setAttribute("aria-controls", track.id);
    }
    label(previous, "Tarjeta anterior", "Previous card");
    label(next, "Tarjeta siguiente", "Next card");
    previous.append(icon("chevron-left"));
    next.append(icon("chevron-right"));
    const carouselStatus = make("p", "blog-carousel__status");
    carouselStatus.setAttribute("aria-live", "polite");
    controls.append(previous, carouselStatus, next);
    carousel.append(track, controls);

    /* Bento asimétrico con borde reactivo, contadores y un encuadre por tarjeta. */
    const bento = section("blog-bento", BLOG.bento, "blog-bento", ".19");
    const grid = make("div", "blog-bento__grid");
    BLOG.bento.cards.forEach((entry, index) => {
        const card = make("article", "blog-glass blog-card blog-bento__card");
        card.dataset.blogReveal = "";
        card.style.setProperty("--blog-reveal-delay", `${index * 70}ms`);
        const body = make("div", "blog-card__body");
        if (String(entry.value ?? "").trim()) {
            const count = make("p", "blog-bento__count");
            count.dataset.blogCount = entry.value;
            count.textContent = entry.value;
            body.append(count);
        }
        body.append(copy("h3", entry.title), copy("p", entry.text));
        card.append(media(entry.image, entry.title), body);
        grid.append(card);
    });
    bento.append(grid);

    const reduced = () => motion.matches;
    const wrap = (value, max) => Math.min(max, Math.max(0, value));
    let centered = -1;
    let requestedSlide = null;
    let scrollerFrame = 0;
    let drag = null;
    let scrollIdle = 0;

    function updateCarousel() {
        const center = track.getBoundingClientRect().left + track.clientWidth / 2;
        let nearest = 0;
        let distance = Infinity;
        slides.forEach((slide, index) => {
            const rect = slide.getBoundingClientRect();
            const difference = rect.left + rect.width / 2 - center;
            if (Math.abs(difference) < distance) {
                distance = Math.abs(difference);
                nearest = index;
            }
            const offset = Math.max(-1, Math.min(1, difference / rect.width));
            slide.style.setProperty("--blog-slide-angle", `${(-offset * 11).toFixed(2)}deg`);
        });
        if (centered !== nearest) {
            slides[centered]?.removeAttribute("data-centered");
            slides[nearest].setAttribute("data-centered", "");
            centered = nearest;
        }
        previous.disabled = (requestedSlide ?? centered) === 0;
        next.disabled = (requestedSlide ?? centered) === slides.length - 1;
        const status = page.lang === "en" ? `Card ${centered + 1} of ${slides.length}` : `Tarjeta ${centered + 1} de ${slides.length}`;
        if (carouselStatus.textContent !== status) carouselStatus.textContent = status;
    }

    function goToCard(index, immediate = false) {
        requestedSlide = wrap(index, slides.length - 1);
        const slide = slides[requestedSlide];
        track.scrollTo({
            left: slide.offsetLeft + (slide.offsetWidth - track.clientWidth) / 2,
            behavior: immediate || reduced() ? "instant" : "smooth",
        });
        updateCarousel();
        clearTimeout(scrollIdle);
        scrollIdle = setTimeout(settleCarousel, 180);
    }

    function settleCarousel() {
        requestedSlide = null;
        updateCarousel();
    }

    track.addEventListener("scroll", () => {
        clearTimeout(scrollIdle);
        scrollIdle = setTimeout(settleCarousel, 140);
        if (scrollerFrame) return;
        scrollerFrame = requestAnimationFrame(() => {
            scrollerFrame = 0;
            updateCarousel();
        });
    }, { passive: true });
    previous.addEventListener("click", () => goToCard((requestedSlide ?? centered) - 1));
    next.addEventListener("click", () => goToCard((requestedSlide ?? centered) + 1));
    track.addEventListener("keydown", (event) => {
        const destinations = { ArrowLeft: (requestedSlide ?? centered) - 1, ArrowRight: (requestedSlide ?? centered) + 1, Home: 0, End: slides.length - 1 };
        if (!(event.key in destinations)) return;
        event.preventDefault();
        goToCard(destinations[event.key]);
    });
    track.addEventListener("pointerdown", (event) => {
        if (event.pointerType !== "mouse" || event.button !== 0 || event.target.closest("a, button:not(:disabled)")) return;
        event.preventDefault();
        track.focus({ preventScroll: true });
        track.setPointerCapture(event.pointerId);
        track.setAttribute("data-dragging", "");
        requestedSlide = null;
        drag = { id: event.pointerId, x: event.clientX, left: track.scrollLeft, moving: false };
    });
    track.addEventListener("pointermove", (event) => {
        if (drag?.id !== event.pointerId) return;
        const distance = event.clientX - drag.x;
        if (!drag.moving && Math.abs(distance) < 5) return;
        drag.moving = true;
        track.scrollLeft = drag.left - distance;
    });
    function endDrag(event) {
        if (drag?.id !== event.pointerId) return;
        const moved = drag.moving;
        drag = null;
        updateCarousel();
        track.removeAttribute("data-dragging");
        if (moved) goToCard(centered);
    }
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("lostpointercapture", endDrag);
    goToCard(0, true);

    /* Reflejos y perspectiva suaves que solo actúan cuando hay un puntero fino. */
    for (const card of page.querySelectorAll(".blog-card")) {
        let shineFrame = 0;
        card.addEventListener("pointermove", (event) => {
            if (event.pointerType !== "mouse" || reduced() || shineFrame) return;
            shineFrame = requestAnimationFrame(() => {
                shineFrame = 0;
                const rect = card.getBoundingClientRect();
                const x = wrap((event.clientX - rect.left) / rect.width, 1);
                const y = wrap((event.clientY - rect.top) / rect.height, 1);
                card.style.setProperty("--blog-glow-x", `${x * 100}%`);
                card.style.setProperty("--blog-glow-y", `${y * 100}%`);
                card.style.setProperty("--blog-tilt-x", `${(.5 - y) * 7}deg`);
                card.style.setProperty("--blog-tilt-y", `${(x - .5) * 7}deg`);
                card.setAttribute("data-shine", "");
            });
        }, { passive: true });
        card.addEventListener("pointerleave", () => {
            cancelAnimationFrame(shineFrame);
            shineFrame = 0;
            card.removeAttribute("data-shine");
            card.style.removeProperty("--blog-tilt-x");
            card.style.removeProperty("--blog-tilt-y");
        });
    }

    /* Activa los pasos al recorrerlos y actualiza la línea con una transformación. */
    function updateTimeline() {
        const start = timelineRows[0].querySelector(".blog-sequence__node").getBoundingClientRect().top;
        const end = timelineRows.at(-1).querySelector(".blog-sequence__node").getBoundingClientRect().top;
        sequence.style.setProperty("--blog-last-row", `${timelineRows.at(-1).offsetHeight}px`);
        const readingLine = innerHeight * .64;
        const progress = wrap((readingLine - start) / Math.max(1, end - start), 1);
        sequence.style.setProperty("--blog-timeline-progress", progress);
        let active = -1;
        timelineRows.forEach((row, index) => {
            const reached = row.querySelector(".blog-sequence__node").getBoundingClientRect().top <= readingLine;
            row.toggleAttribute("data-reached", reached);
            if (reached) active = index;
        });
        timelineRows.forEach((row, index) => {
            if (index === active) row.setAttribute("aria-current", "step");
            else row.removeAttribute("aria-current");
        });
    }
    let scrollFrame = 0;
    function layout() {
        if (scrollFrame) return;
        scrollFrame = requestAnimationFrame(() => {
            scrollFrame = 0;
            updateTimeline();
            updateCarousel();
        });
    }
    window.addEventListener("scroll", layout, { passive: true });
    window.addEventListener("resize", layout, { passive: true });
    layout();

    /* Las cifras reales pueden contar desde cero. El marcador 00 conserva su valor y se revela como detalle. */
    function revealCounter(node) {
        const raw = node.dataset.blogCount;
        if (!/^\d{1,6}$/.test(raw) || Number(raw) === 0 || reduced()) return;
        const start = performance.now();
        const step = (now) => {
            if (document.hidden || reduced()) {
                node.textContent = raw;
                return;
            }
            const progress = Math.min(1, (now - start) / 720);
            node.textContent = progress === 1 ? raw : String(Math.round(Number(raw) * (1 - (1 - progress) ** 3)));
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
            if (!isIntersecting) return;
            target.setAttribute("data-blog-visible", "");
            target.querySelectorAll("[data-blog-count]").forEach(revealCounter);
            observer.unobserve(target);
        }), { threshold: .15 });
        page.querySelectorAll("[data-blog-reveal]").forEach((node) => observer.observe(node));
    }
    new MutationObserver(() => {
        wrapHero(false);
        updateCarousel();
    }).observe(page, { attributes: true, attributeFilter: ["lang"] });
})();
