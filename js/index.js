/* Activa la píldora fija al hacer scroll y vuelve al menú transparente arriba. */
const header = document.querySelector("#barra-superior");
const scrollProgress = document.querySelector(".scroll-progress");

/* Pinta el avance real de lectura sin escuchar más eventos de los necesarios. */
let progressFrame = 0;
function updateScrollProgress() {
    if (progressFrame) return;
    progressFrame = window.requestAnimationFrame(() => {
        progressFrame = 0;
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const percentage = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
        if (scrollProgress) {
            scrollProgress.style.setProperty("--scroll-progress", `${percentage}%`);
            scrollProgress.setAttribute("aria-valuenow", String(Math.round(percentage)));
        }
    });
}

function updateHeader() {
    const scrolled = String(header.hasAttribute("data-always-glass") || window.scrollY > 28);
    if (header.dataset.scrolled !== scrolled) {
        header.dataset.scrolled = scrolled;
    }
}

updateHeader();
updateScrollProgress();
window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress, { passive: true });
window.addEventListener("pageshow", updateHeader);

/* Abre el panel móvil y alterna el icono entre hamburguesa y cierre. */
const navigation = document.querySelector("#menu-principal");
const menuToggle = document.querySelector("#alternar-menu");
const menuIcon = menuToggle.querySelector("i");
const desktop = window.matchMedia("(min-width: 64rem)");

/* Construye el submenú compartido de categorías dentro de Productos. */
const productsLink = navigation.querySelector('a[href$="#productos"]');
let productsTrigger;
let productsMenu;

function setProductsOpen(open) {
    if (!productsTrigger) return;
    productsTrigger.setAttribute("aria-expanded", String(open));
    productsMenu.hidden = !open;
}

if (productsLink) {
    const productsGroup = document.createElement("div");
    productsGroup.className = "products-menu-group";
    productsGroup.setAttribute("data-products-menu", "");
    productsLink.replaceWith(productsGroup);

    productsTrigger = document.createElement("button");
    productsTrigger.className = `${productsLink.className} products-menu-trigger`;
    productsTrigger.type = "button";
    productsTrigger.setAttribute("aria-controls", "categorias-productos");
    productsTrigger.innerHTML = `<span data-en="Products">Productos</span><i class="bi bi-chevron-down products-menu-chevron" aria-hidden="true"></i>`;

    productsMenu = document.createElement("div");
    productsMenu.className = "products-submenu";
    productsMenu.id = "categorias-productos";
    productsMenu.setAttribute("role", "group");
    productsMenu.setAttribute("aria-label", "Categorías de productos");
    productsMenu.dataset.enLabel = "Product categories";
    productsMenu.innerHTML = `
        <a href="productos/iphone.html" data-en="iPhone">iPhone</a>
        <a href="productos/ipad-tablets.html" data-en="iPad and tablets">iPad y tablets</a>
        <a href="productos/otros-celulares.html" data-en="Other phones">Otros celulares</a>
        <a href="productos/macbook-portatiles.html" data-en="MacBook and laptops">MacBook y portátiles</a>
        <a href="productos/apple-watch-wearables.html" data-en="Apple Watch and wearables">Apple Watch y wearables</a>
        <a href="productos/audio.html" data-en="Audio">Audio</a>
        <a href="productos/accesorios.html" data-en="Accessories">Accesorios</a>
        <a href="productos/consolas.html" data-en="Consoles">Consolas</a>`;
    productsGroup.append(productsTrigger, productsMenu);
    const productPathPrefix = window.location.pathname.includes("/productos/") ? "" : "productos/";
    productsMenu.querySelectorAll("a").forEach((link) => {
        link.setAttribute("href", `${productPathPrefix}${link.getAttribute("href").replace("productos/", "")}`);
        if (new URL(link.href).pathname === window.location.pathname) link.setAttribute("aria-current", "page");
    });
    setProductsOpen(false);

    /* El puntero abre el menú en escritorio. El botón permite abrirlo por toque o teclado. */
    productsGroup.addEventListener("pointerenter", (event) => {
        if (desktop.matches && event.pointerType === "mouse") setProductsOpen(true);
    });
    productsGroup.addEventListener("pointerleave", (event) => {
        if (desktop.matches && event.pointerType === "mouse" && !productsMenu.contains(document.activeElement)) setProductsOpen(false);
    });
    productsTrigger.addEventListener("click", (event) => {
        setProductsOpen((desktop.matches && event.pointerType === "mouse") || productsMenu.hidden);
    });
    productsGroup.addEventListener("focusout", (event) => {
        if (desktop.matches && event.relatedTarget && !productsGroup.contains(event.relatedTarget)) setProductsOpen(false);
    });
}

function setMenuOpen(open) {
    navigation.dataset.open = String(open);
    navigation.inert = !desktop.matches && !open;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuIcon.classList.toggle("bi-list", !open);
    menuIcon.classList.toggle("bi-x-lg", open);
    if (!open) setProductsOpen(false);
}

setMenuOpen(false);

menuToggle.addEventListener("click", () => {
    const open = navigation.dataset.open !== "true";
    setMenuOpen(open);
    if (open) navigation.querySelector("a").focus();
});

/* Cierra el panel al salir, pulsar Escape o cambiar entre móvil y escritorio. */
desktop.addEventListener("change", () => {
    const focusWasInMenu = navigation.contains(document.activeElement);
    setMenuOpen(false);
    if (!desktop.matches && focusWasInMenu) menuToggle.focus();
});

document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest("[data-products-menu]")) setProductsOpen(false);
    if (navigation.dataset.open === "true" && !header.contains(event.target)) {
        setMenuOpen(false);
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (productsMenu && !productsMenu.hidden) {
        event.preventDefault();
        setProductsOpen(false);
        productsTrigger.focus({ preventScroll: true });
    } else if (navigation.dataset.open === "true") {
        setMenuOpen(false);
        menuToggle.focus();
    }
});

/* Muestra las fotos al cargar y usa la de escritorio si falta una variante de portada. */
document.querySelectorAll("[data-optional-image]").forEach((image) => {
    const container = image.parentElement;
    const isCover = container.matches("picture");
    const fallback = container.querySelector("[data-image-fallback]");

    function updateImage() {
        const loaded = image.naturalWidth > 0;
        image.hidden = !loaded;
        image.toggleAttribute("data-image-loaded", loaded);
        if (fallback) fallback.hidden = loaded;

        /* Identifica la foto horizontal para encuadrarla abajo en móvil y tablet. */
        if (isCover) image.toggleAttribute("data-desktop-photo", loaded && image.currentSrc === image.src);

        if (!loaded && isCover) {
            const failedSource = [...container.querySelectorAll("source")].find((source) =>
                new URL(source.srcset, document.baseURI).href === image.currentSrc,
            );
            if (failedSource) failedSource.media = "not all";
        }
    }

    image.addEventListener("load", updateImage);
    image.addEventListener("error", updateImage);
    if (image.complete) updateImage();

    /* Reevalúa la foto al cruzar un ancho para que también se detecten variantes faltantes. */
    container.querySelectorAll("source[media]").forEach((source) => {
        window.matchMedia(source.media).addEventListener("change", () => {
            image.setAttribute("src", image.getAttribute("src"));
        });
    });
});

/* Anima la aparición del aviso y lo retira después de unos segundos. */
const notice = document.querySelector("#aviso");
let noticeTimer;

function showNotice(spanish, english) {
    window.clearTimeout(noticeTimer);
    notice.textContent = document.body.lang === "en" ? english : spanish;
    notice.dataset.visible = "true";
    noticeTimer = window.setTimeout(() => {
        notice.dataset.visible = "false";
    }, 4200);
}

/* Cierra el menú al elegir un enlace y avisa si su sección o página sigue pendiente. */
navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", (event) => {
        const wasOpen = navigation.dataset.open === "true";
        setMenuOpen(false);
        const pendingPage = link.hasAttribute("data-pending-page");
        const samePage = link.getAttribute("href").startsWith("#");
        if (!pendingPage && (!samePage || document.getElementById(link.hash.slice(1)))) return;

        event.preventDefault();
        if (wasOpen) menuToggle.focus();
        if (pendingPage) {
            showNotice("La página de contacto está en preparación.", "The contact page is coming soon.");
        } else {
            showNotice("Esta sección estará disponible pronto.", "This section is coming soon.");
        }
    });
});

/* Lee los datos de contacto y muestra los valores configurados en sus tarjetas. */
const whatsappNumber = (document.body.dataset.whatsappNumber || "573136647878").replace(/\D/g, "");
const contactEmail = document.body.dataset.contactEmail.trim();
const contactPhone = document.body.dataset.contactPhone?.trim() ?? "";
const telephoneNumber = contactPhone.replace(/[^+\d]/g, "");
const contactValues = { phone: contactPhone, whatsapp: whatsappNumber ? `+${whatsappNumber}` : "", email: contactEmail };

document.querySelectorAll("[data-contact-value]").forEach((element) => {
    const value = contactValues[element.dataset.contactValue];
    if (!value) return;
    element.textContent = value;
    element.removeAttribute("data-en");
});

/* Abre el teléfono, el correo o WhatsApp desde el botón seleccionado. */
document.querySelectorAll("[data-contact]").forEach((button) => {
    button.addEventListener("click", () => {
        if (button.dataset.contact === "phone") {
            if (telephoneNumber) {
                window.location.href = `tel:${telephoneNumber}`;
            } else {
                showNotice("El teléfono fijo de la tienda está por confirmar.", "The store landline is coming soon.");
            }
            return;
        }

        if (button.dataset.contact === "email") {
            if (contactEmail) {
                window.location.href = `mailto:${contactEmail}`;
            } else {
                showNotice("El correo de la tienda está por confirmar.", "The store email is coming soon.");
            }
            return;
        }

        if (!whatsappNumber) {
            showNotice("El WhatsApp de la tienda está por confirmar.", "The store WhatsApp number is coming soon.");
            return;
        }

        /* Usa el mensaje específico del botón si existe y conserva el saludo general por defecto. */
        const message = document.body.lang === "en"
            ? (button.dataset.contactMessageEn ?? "Hi, I’m visiting from the NexoTech website and would like more information about your phones and repair services.")
            : (button.dataset.contactMessage ?? "Hola, vengo de la página de NexoTech y quisiera información sobre sus celulares y servicio técnico.");
        window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    });
});

/* Guarda el español original y traduce el texto y las etiquetas del cuerpo. */
const languageToggle = document.querySelector("#cambiar-idioma");
const translatableFields = [
    ["data-en", ""],
    ["data-en-label", "aria-label"],
    ["data-en-alt", "alt"],
    ["data-en-title", "title"],
    ["data-en-placeholder", "placeholder"],
].flatMap(([source, attribute]) => [...document.querySelectorAll(`[${source}]`)].map((element) => ({
    element,
    attribute,
    spanish: attribute ? element.getAttribute(attribute) : element.textContent.trim(),
    english: element.getAttribute(source),
})));

languageToggle.addEventListener("click", () => {
    const useEnglish = document.body.lang !== "en";
    document.body.lang = useEnglish ? "en" : "es";

    translatableFields.forEach(({ element, attribute, spanish, english }) => {
        const value = useEnglish ? english : spanish;
        if (attribute) {
            element.setAttribute(attribute, value);
        } else {
            element.textContent = value;
        }
    });

    notice.dataset.visible = "false";
    notice.textContent = "";
});

/* Explorador de iPhone: alterna entre el visor 3D y las fotos indicadas en el HTML. */
const iphoneExplorer = document.querySelector("#explorar-iphone");
if (iphoneExplorer) {
    const figure = iphoneExplorer.querySelector(".ix-figure");
    const stage = figure.querySelector(".ix-stage");
    const caption = figure.querySelector(".ix-caption");
    const overview = stage.querySelector("[data-iphone-viewer]");
    const fallback = figure.dataset.ixFallback;
    const toggles = [...iphoneExplorer.querySelectorAll(".ix-toggle")];
    const swatches = [...iphoneExplorer.querySelectorAll(".ix-swatch")];
    const mobileDetail = iphoneExplorer.querySelector(".ix-mobile-detail");
    const controlRow = iphoneExplorer.querySelector(".ix-controls");
    const mobileLayout = matchMedia("(width < 48rem)");

    /* Mueve los mismos paneles al pie de la fila móvil o junto a su botón en escritorio. */
    function placeDetailPanels() {
        toggles.forEach(button => {
            const panel = document.getElementById(button.getAttribute("aria-controls"));
            (mobileLayout.matches ? mobileDetail : button.parentElement).append(panel);
        });
    }
    placeDetailPanels();
    mobileLayout.addEventListener("change", placeDetailPanels);
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let selectedFinish = swatches[0];
    let activeToggle = null;
    let shownView = overview;
    let finishTransition = null;
    let requestId = 0;
    let position = 0;

    /* El pie describe la vista activa también después de cambiar de idioma. */
    function updateCaption() {
        if (!activeToggle) {
            caption.textContent = document.body.lang === "en" ? "Overview" : "Vista general";
        } else if (activeToggle === toggles[0]) {
            caption.textContent = selectedFinish.getAttribute("aria-label");
        } else {
            caption.textContent = activeToggle.querySelector("span").textContent;
        }
    }
    languageToggle.addEventListener("click", updateCaption);

    /* Desliza las vistas y conserva el lienzo para reutilizar su pose al volver. */
    function presentView(view, direction) {
        if (view === shownView) return;
        finishTransition?.();
        const previous = shownView;
        shownView = view;
        if (view !== overview) stage.append(view);
        view.hidden = false;
        view.inert = false;
        previous.inert = true;

        function retirePrevious() {
            if (previous === overview) previous.hidden = true;
            else previous.remove();
        }

        if (reducedMotion.matches || !view.animate) {
            retirePrevious();
            return;
        }
        const timing = { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" };
        const exit = previous.animate([{ transform: "translateX(0)", opacity: 1 }, { transform: `translateX(${-direction * 24}%)`, opacity: 0 }], timing);
        const arrival = view.animate([{ transform: `translateX(${direction * 30}%)`, opacity: 0 }, { transform: "translateX(0)", opacity: 1 }], timing);

        function finish() {
            exit.cancel();
            arrival.cancel();
            retirePrevious();
            finishTransition = null;
        }

        finishTransition = finish;
        arrival.onfinish = () => {
            if (finishTransition === finish) finish();
        };
    }

    /* Carga solo la vista elegida. Si falta su PNG, usa una variante de la foto disponible. */
    async function showView() {
        const id = ++requestId;
        const control = activeToggle === toggles[0] ? selectedFinish : activeToggle;
        const nextPosition = control ? (control.dataset.finish ? 1 + swatches.indexOf(control) : swatches.length + toggles.indexOf(control)) : 0;
        const direction = nextPosition >= position ? 1 : -1;
        position = nextPosition;
        updateCaption();
        if (!control) {
            presentView(overview, direction);
            return;
        }

        const photo = new Image();
        photo.className = "ix-photo";
        photo.toggleAttribute("data-color-view", Boolean(control.dataset.finish));
        photo.alt = "iPhone";
        photo.src = control.dataset.ixPhoto;
        try {
            await photo.decode();
        } catch {
            if (id !== requestId) return;
            photo.src = fallback;
            if (control.dataset.finish) photo.dataset.preview = control.dataset.finish;
            else photo.dataset.detail = control.getAttribute("aria-controls");
            try { await photo.decode(); } catch { return; }
        }
        if (id !== requestId) return;
        presentView(photo, direction);
    }

    /* Abre un apartado, recuerda el acabado y recupera la vista general al cerrar. */
    toggles.forEach(toggle => toggle.addEventListener("click", () => {
        activeToggle = activeToggle === toggle ? null : toggle;
        toggles.forEach(button => {
            const open = button === activeToggle;
            button.setAttribute("aria-expanded", String(open));
            document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
        });
        /* Centra la cápsula elegida desplazando únicamente la fila horizontal. */
        if (mobileLayout.matches && activeToggle) {
            controlRow.style.setProperty("--ix-first-half", toggles[0].offsetWidth / 2 + "px");
            controlRow.style.setProperty("--ix-last-half", toggles.at(-1).offsetWidth / 2 + "px");
            controlRow.toggleAttribute("data-centered", true);
            const bounds = toggle.getBoundingClientRect();
            const row = controlRow.getBoundingClientRect();
            controlRow.scrollBy({ left: bounds.left + bounds.width / 2 - row.left - row.width / 2,
                behavior: reducedMotion.matches ? "instant" : "smooth" });
        }
        showView();
    }));
    swatches.forEach(swatch => swatch.addEventListener("click", () => {
        if (swatch === selectedFinish) return;
        selectedFinish = swatch;
        swatches.forEach(button => button.setAttribute("aria-pressed", String(button === swatch)));
        showView();
    }));
}

/* Lleva el carrusel a la siguiente tarjeta alineada y respeta el movimiento reducido. */
const productShowcase = document.querySelector("#productos");
if (productShowcase) {
    const productRail = document.querySelector("#carrusel-productos");
    const productSlides = [...productRail.children];
    const productControls = productShowcase.querySelector("[data-product-controls]");
    const productPrevious = productControls.querySelector("[data-product-prev]");
    const productNext = productControls.querySelector("[data-product-next]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function scrollProductsTo(left) {
        productRail.scrollTo({ left, behavior: reducedMotion.matches ? "instant" : "smooth" });
    }

    function moveProductRail(direction) {
        const firstOffset = productSlides[0].offsetLeft;
        const stops = productSlides.map((slide) => slide.offsetLeft - firstOffset);
        const current = productRail.scrollLeft;
        const target = direction > 0
            ? stops.find((stop) => stop > current + 2)
            : stops.findLast((stop) => stop < current - 2);
        const limit = direction > 0 ? productRail.scrollWidth - productRail.clientWidth : 0;
        scrollProductsTo(target ?? limit);
    }

    /* Actualiza las flechas al arrastrar, usar los controles o cambiar el tamaño de pantalla. */
    function updateProductControls() {
        const current = productRail.scrollLeft;
        const end = productRail.scrollWidth - productRail.clientWidth;
        productPrevious.setAttribute("aria-disabled", String(current <= 2));
        productNext.setAttribute("aria-disabled", String(current >= end - 2));
    }

    productPrevious.addEventListener("click", () => {
        if (productPrevious.getAttribute("aria-disabled") !== "true") moveProductRail(-1);
    });

    productNext.addEventListener("click", () => {
        if (productNext.getAttribute("aria-disabled") !== "true") moveProductRail(1);
    });

    productRail.addEventListener("scroll", updateProductControls, { passive: true });
    new ResizeObserver(updateProductControls).observe(productRail);
    updateProductControls();
    productControls.hidden = false;

    /* Permite avanzar, retroceder e ir a los extremos desde el carrusel con teclado. */
    productRail.addEventListener("keydown", (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;

        switch (event.key) {
            case "ArrowLeft":
                moveProductRail(-1);
                break;
            case "ArrowRight":
                moveProductRail(1);
                break;
            case "Home":
                scrollProductsTo(0);
                break;
            case "End":
                scrollProductsTo(productRail.scrollWidth - productRail.clientWidth);
                break;
            default:
                return;
        }

        event.preventDefault();
    });

    /* Activa una sola entrada suave cuando el encabezado de Productos aparece en pantalla. */
    const productEntrance = new IntersectionObserver(([entry], observer) => {
        if (!entry.isIntersecting) return;
        productShowcase.dataset.entered = "true";
        observer.disconnect();
    }, { threshold: 0.25 });

    productEntrance.observe(productShowcase.querySelector(".product-showcase-header"));
}

/* Anima cada bloque marcado al entrar por primera vez en pantalla. */
const sectionEntrance = new IntersectionObserver((entries, observer) => {
    entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.dataset.entered = "true";
        observer.unobserve(target);
    });
}, { threshold: 0.16 });

document.querySelectorAll("[data-service-reveal], [data-review-reveal], [data-faq-reveal], [data-contact-reveal], [data-about-reveal]").forEach((element, index) => {
    element.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 55}ms`);
    sectionEntrance.observe(element);
});

/* Abre el enlace de reseñas configurado o muestra un aviso mientras está pendiente. */
const googleReviewButton = document.querySelector("[data-google-review-url]");

googleReviewButton?.addEventListener("click", () => {
    const reviewUrl = googleReviewButton.dataset.googleReviewUrl.trim();
    if (!reviewUrl.startsWith("https://")) {
        showNotice("El enlace para dejar una reseña en Google está por confirmar.", "The Google review link is coming soon.");
        return;
    }

    window.open(reviewUrl, "_blank", "noopener,noreferrer");
});

/* Abre una sola respuesta y excluye del foco los enlaces de los paneles cerrados. */
const faqEntries = [...document.querySelectorAll(".faq-item")].map((item) => {
    const button = item.querySelector(".faq-summary");
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    return { item, button, panel };
});

faqEntries.forEach((entry) => {
    entry.button.addEventListener("click", () => {
        const shouldOpen = !entry.item.hasAttribute("data-open");

        faqEntries.forEach(({ item, button, panel }) => {
            const open = item === entry.item && shouldOpen;
            item.toggleAttribute("data-open", open);
            button.setAttribute("aria-expanded", String(open));
            panel.inert = !open;
        });
    });
});

/* Abre los perfiles configurados debajo del pie o avisa si aún falta su URL. */
document.querySelectorAll("[data-social-url]").forEach((button) => {
    button.addEventListener("click", () => {
        const url = button.dataset.socialUrl.trim();
        if (!url.startsWith("https://")) {
            showNotice("El enlace de esta red social está por confirmar.", "This social profile link is coming soon.");
            return;
        }

        window.open(url, "_blank", "noopener,noreferrer");
    });
});

/* Mantiene sincronizados el saludo, el botón y el indicador de saludo pendiente. */
const whatsappWidget = document.querySelector("#whatsapp-widget");
const whatsappGreeting = document.querySelector("#whatsapp-greeting");
const whatsappLauncher = document.querySelector("#abrir-saludo-whatsapp");
const whatsappClose = document.querySelector("#cerrar-saludo-whatsapp");
const whatsappBadge = document.querySelector("#whatsapp-badge");
const whatsappPendingLabel = document.querySelector("#whatsapp-pendiente");
const heroLocationCard = document.querySelector(".location-card");
let whatsappGreetingShown = false;
let whatsappPageScrolled = window.scrollY > 6;

/* Eleva el botón flotante cuando coincide con el acceso a Maps de la portada. */
function keepWhatsappClearOfLocation() {
    if (!heroLocationCard || whatsappWidget.hidden) return;

    const card = heroLocationCard.getBoundingClientRect();
    const widget = whatsappWidget.getBoundingClientRect();
    const baseline = window.innerHeight - parseFloat(getComputedStyle(whatsappWidget).bottom);
    const overlaps = card.right + 8 > widget.left && card.left - 8 < widget.right
        && card.top - 8 < baseline && card.bottom + 8 > baseline - widget.height;
    const lift = overlaps ? Math.ceil(baseline - card.top + 8) : 0;
    whatsappWidget.style.setProperty("--whatsapp-lift", `${lift}px`);
}

window.addEventListener("scroll", keepWhatsappClearOfLocation, { passive: true });
window.addEventListener("resize", keepWhatsappClearOfLocation);

function setWhatsappGreeting(open, pending = false) {
    whatsappGreeting.toggleAttribute("data-open", open);
    whatsappGreeting.inert = !open;
    whatsappLauncher.setAttribute("aria-expanded", String(open));
    whatsappBadge.hidden = !pending;
    whatsappPendingLabel.hidden = !pending;

    if (pending) {
        whatsappLauncher.setAttribute("aria-describedby", whatsappPendingLabel.id);
    } else {
        whatsappLauncher.removeAttribute("aria-describedby");
    }
}

/* Muestra el saludo automático una vez, cuando ya hubo scroll y el botón está visible. */
function showWhatsappGreetingWhenReady() {
    if (whatsappWidget.hidden || !whatsappPageScrolled || whatsappGreetingShown) return;
    whatsappGreetingShown = true;
    setWhatsappGreeting(true);
}

function rememberWhatsappScroll() {
    if (window.scrollY <= 6) return;
    whatsappPageScrolled = true;
    window.removeEventListener("scroll", rememberWhatsappScroll);
    showWhatsappGreetingWhenReady();
}

if (!whatsappPageScrolled) window.addEventListener("scroll", rememberWhatsappScroll, { passive: true });

window.setTimeout(() => {
    whatsappWidget.hidden = false;
    keepWhatsappClearOfLocation();
    showWhatsappGreetingWhenReady();
}, 3000);

/* Abre el saludo desde el botón y deja el 1 al cerrarlo con el botón o con Escape. */
whatsappLauncher.addEventListener("click", () => {
    const open = !whatsappGreeting.hasAttribute("data-open");
    whatsappGreetingShown = true;
    setWhatsappGreeting(open, !open);
    if (open) whatsappClose.focus({ preventScroll: true });
});

function closeWhatsappGreeting() {
    setWhatsappGreeting(false, true);
    whatsappLauncher.focus({ preventScroll: true });
}

whatsappClose.addEventListener("click", closeWhatsappGreeting);
whatsappWidget.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && whatsappGreeting.hasAttribute("data-open")) closeWhatsappGreeting();
});
