(() => {
    /* Referencias del formulario por pasos y sus controles. */
    const form = document.querySelector("#formulario-contacto");
    const panels = [...form.querySelectorAll("[data-request-panel]")];
    const steps = [...document.querySelectorAll("[data-request-step]")];
    const progress = document.querySelector("#progreso-solicitud");
    const back = document.querySelector("#solicitud-atras");
    const next = document.querySelector("#solicitud-continuar");
    const review = document.querySelector("#solicitud-enviar");
    const error = document.querySelector("#error-solicitud");
    const tradeFields = document.querySelector("#datos-canje");
    const filePicker = document.querySelector("#fotos-canje");
    const fileError = document.querySelector("#error-fotos");
    const fileList = document.querySelector("#vista-fotos");
    const draft = document.querySelector("#borrador-solicitud");
    const draftText = document.querySelector("#texto-solicitud");
    const whatsappLink = document.querySelector("#abrir-solicitud-whatsapp");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const allowedPhotos = new Set(["image/jpeg", "image/png", "image/webp"]);
    const detailPrompts = {
        repair: ["¿Qué falla presenta tu equipo?", "Incluye el modelo y lo que sucede al usarlo.", "What is wrong with your device?", "Include the model and what happens when you use it."],
        buy: ["¿Qué equipo estás buscando?", "Indica el modelo que tienes en mente o para qué lo usarías.", "What device are you looking for?", "Tell us the model or what you would use it for."],
        advice: ["¿Sobre qué necesitas asesoría?", "Cuéntanos qué estás comparando o qué dudas tienes.", "What would you like advice on?", "Tell us what you are comparing or what you want to ask."],
        trade: ["¿Qué equipo te gustaría recibir?", "Cuéntanos qué equipo buscas y cualquier detalle importante del que entregas.", "What device would you like?", "Tell us what you are looking for and anything important about your trade-in."],
    };
    const photos = [];
    let currentStep = 0;

    function textForLanguage(spanish, english) {
        return document.body.lang === "en" ? english : spanish;
    }

    function value(name) {
        return form.elements.namedItem(name).value.trim();
    }

    function selectedReason() {
        return form.querySelector("[name='motivo']:checked")?.closest("label")
            .querySelector("[data-choice-title]").textContent ?? "";
    }

    function deviceName() {
        return [value("marca"), value("modelo")].filter(Boolean).join(" ");
    }

    /* Refleja lo elegido y habilita los campos que solo necesita un canje. */
    function updateSummary() {
        const reason = value("motivo");
        const isTrade = reason === "trade";
        tradeFields.hidden = !isTrade;
        tradeFields.querySelectorAll("[data-trade-field]").forEach((field) => {
            field.disabled = !isTrade;
        });
        document.querySelector("#resumen-motivo").textContent = selectedReason() || textForLanguage("Por elegir", "Not selected");
        document.querySelector("#resumen-equipo").textContent = (isTrade && deviceName()) || "—";
        document.querySelector("#resumen-fotos").textContent = isTrade ? String(photos.length) : "—";

        if (reason) {
            const [label, placeholder, labelEn, placeholderEn] = detailPrompts[reason];
            document.querySelector("#etiqueta-detalles").textContent = textForLanguage(label, labelEn);
            form.elements.namedItem("detalles").placeholder = textForLanguage(placeholder, placeholderEn);
        }
        notifyExperience();
    }

    /* Cambia el panel y mueve el foco a su título, sin perder lo escrito. */
    function goToStep(step) {
        currentStep = step;
        panels.forEach((panel, index) => {
            panel.hidden = index !== currentStep;
            steps[index].toggleAttribute("data-completed", index < currentStep);
            if (index === currentStep) {
                steps[index].setAttribute("aria-current", "step");
            } else {
                steps[index].removeAttribute("aria-current");
            }
        });
        progress.value = currentStep + 1;
        back.hidden = currentStep === 0;
        next.hidden = currentStep === panels.length - 1;
        review.hidden = !next.hidden;
        error.hidden = true;
        draft.hidden = true;
        notifyExperience();

        const heading = panels[currentStep].querySelector("legend");
        heading.focus({ preventScroll: true });
        const bounds = heading.getBoundingClientRect();
        const docked = document.body.hasAttribute("data-request-dock");
        const top = document.body.hasAttribute("data-request-progress-dock")
            ? document.querySelector(".request-progress-wrap").getBoundingClientRect().bottom + 12
            : 88;
        const bottom = docked ? document.querySelector(".request-form-actions").getBoundingClientRect().top - 12 : window.innerHeight;
        if (bounds.top < top || bounds.bottom > bottom) {
            heading.scrollIntoView({ block: "start", behavior: motion.matches ? "instant" : "smooth" });
        }
    }

    /* Valida solo los campos visibles y muestra el error donde puede corregirse. */
    function validateStep() {
        const phone = form.elements.namedItem("telefono");
        if (currentStep === panels.length - 1) {
            const digits = phone.value.replace(/\D/g, "").length;
            const validPhone = !phone.value || (/^[+\d().\s-]+$/.test(phone.value) && digits >= 7 && digits <= 15);
            phone.setCustomValidity(validPhone ? "" : textForLanguage("Escribe un teléfono válido.", "Enter a valid phone number."));
        }

        const fields = [...panels[currentStep].querySelectorAll("input, select, textarea")];
        const invalid = fields.find((field) => field.willValidate && (!field.validity.valid || (field.required && ["text", "textarea"].includes(field.type) && !field.value.trim())));
        if (!invalid) {
            error.hidden = true;
            return true;
        }

        error.textContent = textForLanguage("Revisa los campos obligatorios de este paso.", "Check the required fields in this step.");
        error.hidden = false;
        if (invalid.validity.valid) {
            invalid.focus();
        } else {
            invalid.reportValidity();
        }
        return false;
    }

    /* Presenta los archivos locales y libera la vista previa al quitar una foto. */
    function renderPhotos() {
        fileList.replaceChildren(...photos.map(({ file, url }, index) => {
            const item = document.createElement("li");
            const image = document.createElement("img");
            image.src = url;
            image.alt = "";

            const name = document.createElement("span");
            name.textContent = file.name;
            name.title = file.name;

            const remove = document.createElement("button");
            remove.type = "button";
            remove.dataset.removePhoto = String(index);
            remove.setAttribute("aria-label", textForLanguage("Quitar " + file.name, "Remove " + file.name));
            const icon = document.createElement("i");
            icon.className = "bi bi-x-lg";
            icon.setAttribute("aria-hidden", "true");
            remove.append(icon);
            item.append(image, name, remove);
            return item;
        }));
        updateSummary();
    }

    function showFileError(spanish, english) {
        fileError.textContent = textForLanguage(spanish, english);
        fileError.hidden = false;
    }

    filePicker.addEventListener("change", () => {
        const selected = [...filePicker.files];
        filePicker.value = "";
        fileError.hidden = true;

        if (photos.length + selected.length > 4) {
            showFileError("Puedes añadir hasta cuatro fotos.", "You can add up to four photos.");
            return;
        }
        if (selected.some((file) => !allowedPhotos.has(file.type) || file.size === 0 || file.size > 8 * 1024 * 1024)) {
            showFileError("Selecciona fotos JPG, PNG o WebP de hasta 8 MB.", "Choose JPG, PNG or WebP photos up to 8 MB.");
            return;
        }

        photos.push(...selected.map((file) => ({ file, url: URL.createObjectURL(file) })));
        renderPhotos();
    });

    fileList.addEventListener("click", (event) => {
        const button = event.target.closest("[data-remove-photo]");
        if (!button) return;
        const index = Number(button.dataset.removePhoto);
        URL.revokeObjectURL(photos[index].url);
        photos.splice(index, 1);
        fileError.hidden = true;
        renderPhotos();
        (fileList.querySelectorAll("button")[index] ?? filePicker).focus({ preventScroll: true });
    });

    /* Comparte el armado del mensaje entre la vista previa y el borrador de envío. */
    function buildMessage() {
        const reason = selectedReason();
        if (!reason) return "";
        const lines = [
            textForLanguage("Hola, vengo de la página de NexoTech y quiero hacer una consulta.", "Hi, I’m visiting from the NexoTech website and I have a request."),
            textForLanguage("Motivo: ", "Reason: ") + reason,
        ];

        if (value("motivo") === "trade") {
            const select = form.elements.namedItem("estado");
            const device = deviceName();
            if (device) lines.push(textForLanguage("Equipo para canje: ", "Trade-in device: ") + device);
            if (select.value) lines.push(textForLanguage("Estado: ", "Condition: ") + select.selectedOptions[0].textContent);
            if (photos.length) lines.push(textForLanguage("Adjuntaré las fotos en este chat.", "I will attach the photos in this chat."));
        }

        if (value("detalles")) lines.push(textForLanguage("Detalles: ", "Details: ") + value("detalles"));
        if (value("nombre")) lines.push(textForLanguage("Nombre: ", "Name: ") + value("nombre"));
        if (value("telefono")) lines.push(textForLanguage("Teléfono: ", "Phone: ") + value("telefono"));
        if (value("correo")) lines.push(textForLanguage("Correo: ", "Email: ") + value("correo"));
        return lines.join("\n");
    }

    /* Notifica al efecto solo con el estado que ya ha validado el formulario. */
    function notifyExperience() {
        form.dispatchEvent(new CustomEvent("contacto:estado", {
            detail: { step: currentStep, ready: !draft.hidden, message: buildMessage() },
        }));
    }

    /* Prepara el borrador para copiar o abrir en WhatsApp. Las fotos se adjuntan en el chat. */
    function prepareDraft() {
        draftText.value = buildMessage();
        whatsappLink.hidden = !whatsappNumber;
        if (whatsappNumber) whatsappLink.href = "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(draftText.value);
        document.querySelector("#solicitud-sin-numero").hidden = Boolean(whatsappNumber);
        document.querySelector("#solicitud-adjuntar").hidden = value("motivo") !== "trade" || photos.length === 0;
        draft.hidden = false;
        notifyExperience();
    }

    form.addEventListener("input", (event) => {
        if (event.target.name === "telefono") event.target.setCustomValidity("");
        error.hidden = true;
        draft.hidden = true;
        updateSummary();
    });

    back.addEventListener("click", () => goToStep(currentStep - 1));
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!validateStep()) return;
        if (currentStep < panels.length - 1) {
            goToStep(currentStep + 1);
            return;
        }
        prepareDraft();
        draftText.focus({ preventScroll: true });
        draft.scrollIntoView({ behavior: motion.matches ? "instant" : "smooth", block: "nearest" });
    });

    /* Copia la consulta o selecciona el texto cuando el navegador impide copiar. */
    document.querySelector("#copiar-solicitud").addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(draftText.value);
            showNotice("Mensaje copiado.", "Message copied.");
        } catch {
            draftText.focus();
            draftText.select();
            showNotice("El mensaje está seleccionado para copiar.", "The message is selected for copying.");
        }
    });

    /* Mantiene el resumen y las etiquetas dinámicas al cambiar de idioma. */
    new MutationObserver(() => {
        renderPhotos();
        error.hidden = true;
        fileError.hidden = true;
        if (!draft.hidden) prepareDraft();
    }).observe(document.body, { attributes: true, attributeFilter: ["lang"] });
    updateSummary();

    /* Simula una sola vez el saludo del chat al entrar en pantalla. */
    const chat = document.querySelector("#vista-chat");
    const typing = document.querySelector("#chat-escribiendo");
    const greeting = document.querySelector("#chat-saludo");
    if (!motion.matches) {
        greeting.hidden = true;
        const chatObserver = new IntersectionObserver(([entry], observer) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            typing.hidden = false;
            window.setTimeout(() => {
                typing.hidden = true;
                greeting.hidden = false;
            }, 1050);
        }, { threshold: 0.32 });
        chatObserver.observe(chat);
    }
})();
