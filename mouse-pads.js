/* =========================================================
   SUBLIMARTS · MOUSE PADS
   Menú móvil, carruseles y visor de imágenes.
   Versión corregida.
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    /* ======================================================
       1. MENÚ MÓVIL
    ====================================================== */

    const header = document.querySelector(".mp-header");
    const menuButton = document.getElementById("botonMenuMobile");
    const nav = document.getElementById("menuPrincipal");
    const overlay = document.getElementById("menuOverlay");

    const mobileQuery = window.matchMedia("(max-width: 760px)");

    const dropdown = nav?.querySelector(".menu-con-desplegable");
    const dropdownButton = dropdown?.querySelector(
        ".enlace-menu-desplegable"
    );

    let menuOpen = false;

    /* Bloquear desplazamiento del fondo */

    function lockPageScroll() {
        document.documentElement.classList.add("mp-menu-lock");
        document.body.classList.add("mp-menu-visible");
    }

    /* Restaurar desplazamiento */

    function unlockPageScroll() {
        document.documentElement.classList.remove("mp-menu-lock");
        document.body.classList.remove("mp-menu-visible");
    }

    /* Abrir o cerrar menú */

    function setMenuState(open) {
        if (!header || !menuButton || !nav) return;

        const shouldOpen = Boolean(open && mobileQuery.matches);

        menuOpen = shouldOpen;

        header.classList.toggle("menu-open", shouldOpen);

        overlay?.classList.toggle("active", shouldOpen);

        menuButton.setAttribute(
            "aria-expanded",
            String(shouldOpen)
        );

        menuButton.setAttribute(
            "aria-label",
            shouldOpen ? "Cerrar menú" : "Abrir menú"
        );

        nav.setAttribute(
            "aria-hidden",
            String(!shouldOpen && mobileQuery.matches)
        );

        nav.inert = !shouldOpen && mobileQuery.matches;

        if (overlay) {
            overlay.setAttribute(
                "aria-hidden",
                String(!shouldOpen)
            );
        }

        if (shouldOpen) {
            lockPageScroll();
        } else {
            unlockPageScroll();
        }
    }

    function closeMenu() {
        setMenuState(false);
        closeDropdown(true);
    }

    /* Estado inicial */

    if (nav) {
        nav.setAttribute(
            "aria-hidden",
            String(mobileQuery.matches)
        );

        nav.inert = mobileQuery.matches;
    }

    if (menuButton) {
        menuButton.setAttribute("aria-expanded", "false");
    }

    if (overlay) {
        overlay.setAttribute("aria-hidden", "true");
    }

    /* Botón hamburguesa */

    menuButton?.addEventListener("click", event => {
        event.preventDefault();

        setMenuState(!menuOpen);
    });

    /* Cerrar al pulsar el fondo */

    overlay?.addEventListener("click", closeMenu);

    /* Cerrar al seleccionar enlaces */

    nav?.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            if (mobileQuery.matches) {
                closeMenu();
            }
        });
    });

    /* ======================================================
       DESPLEGABLE PRODUCTOS
       - Se abre/cierra al pulsar el botón.
       - Se cierra al pulsar fuera del desplegable.
       - En escritorio se cierra al sacar el puntero.
       - Escape también cierra el submenú.
    ====================================================== */

    function closeDropdown(removeFocus = false) {
        if (!dropdown || !dropdownButton) return;

        dropdown.classList.remove("submenu-open");
        dropdownButton.setAttribute("aria-expanded", "false");

        /*
         * :focus-within en el CSS también puede mantener visible
         * el submenú. Quitamos el foco al cerrar por salida del
         * puntero o por clic externo para evitar que se reactive.
         */
        if (
            removeFocus &&
            dropdown.contains(document.activeElement) &&
            typeof dropdownButton.blur === "function"
        ) {
            dropdownButton.blur();
        }
    }

    function openDropdown() {
        if (!dropdown || !dropdownButton) return;

        dropdown.classList.add("submenu-open");
        dropdownButton.setAttribute("aria-expanded", "true");
    }

    dropdownButton?.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();

        const isOpen =
            dropdownButton.getAttribute("aria-expanded") === "true";

        if (isOpen) {
            closeDropdown();
        } else {
            openDropdown();
        }
    });

    /*
     * Clic/tap fuera del submenú:
     * lo cierra sin cerrar el panel principal de navegación.
     */
    document.addEventListener("pointerdown", event => {
        if (!dropdown?.classList.contains("submenu-open")) return;

        if (!dropdown.contains(event.target)) {
            closeDropdown(true);
        }
    });

    /*
     * Escritorio: cerrar al abandonar con el puntero el área
     * completa del elemento, incluyendo su submenú.
     */
    dropdown?.addEventListener("pointerleave", () => {
        if (!mobileQuery.matches) {
            closeDropdown(true);
        }
    });

    /*
     * Cerrar si el foco de teclado sale del desplegable.
     */
    dropdown?.addEventListener("focusout", event => {
        if (!dropdown.contains(event.relatedTarget)) {
            closeDropdown();
        }
    });

    /* Cerrar con Escape */

    document.addEventListener("keydown", event => {
        if (event.key !== "Escape") return;

        if (dropdown?.classList.contains("submenu-open")) {
            closeDropdown(true);
        }

        if (menuOpen) {
            closeMenu();
        }
    });

    /* Cambiar entre móvil y escritorio */

    function handleBreakpointChange() {
        closeMenu();

        dropdown?.classList.remove("submenu-open");

        dropdownButton?.setAttribute(
            "aria-expanded",
            "false"
        );

        if (nav) {
            nav.setAttribute(
                "aria-hidden",
                String(mobileQuery.matches)
            );

            nav.inert = mobileQuery.matches;
        }
    }

    if (mobileQuery.addEventListener) {
        mobileQuery.addEventListener(
            "change",
            handleBreakpointChange
        );
    } else {
        mobileQuery.addListener(handleBreakpointChange);
    }


    /* ======================================================
       2. CARRUSELES HORIZONTALES
    ====================================================== */

    document.querySelectorAll("[data-carousel]").forEach(carousel => {

        const track = carousel.querySelector(".mp-gallery-track");

        const prevButton = carousel.querySelector(
            ".mp-gallery-prev"
        );

        const nextButton = carousel.querySelector(
            ".mp-gallery-next"
        );

        if (!track) return;

        function getStep() {
            const item = track.querySelector(".mp-gallery-item");

            if (!item) return 240;

            const styles = window.getComputedStyle(track);

            const gap =
                parseFloat(styles.columnGap || styles.gap) || 0;

            return item.getBoundingClientRect().width + gap;
        }

        prevButton?.addEventListener("click", () => {
            track.scrollBy({
                left: -getStep() * 2,
                behavior: "smooth"
            });
        });

        nextButton?.addEventListener("click", () => {
            track.scrollBy({
                left: getStep() * 2,
                behavior: "smooth"
            });
        });

    });


    /* ======================================================
       3. VISOR DE IMÁGENES / LIGHTBOX
    ====================================================== */

    const lightbox = document.getElementById("mpLightbox");

    const lightboxImage = document.getElementById(
        "mpLightboxImage"
    );

    const lightboxCaption = document.getElementById(
        "mpLightboxCaption"
    );

    const lightboxCount = document.getElementById(
        "mpLightboxCount"
    );

    const consultLink = document.getElementById(
        "mpLightboxConsult"
    );

    const moreLink = document.getElementById(
        "mpLightboxMore"
    );

    const closeButton = lightbox?.querySelector(
        ".mp-lightbox-close"
    );

    const prevButton = lightbox?.querySelector(
        ".mp-lightbox-prev"
    );

    const nextButton = lightbox?.querySelector(
        ".mp-lightbox-next"
    );

    const imageSelector = [
        ".mp-hero-media img",
        ".mp-category-card img",
        ".mp-size-feature-image img",
        ".mp-size-card img",
        ".mp-gallery-item img",
        ".mp-cta-image img"
    ].join(",");

    const whatsappNumber = "56982045756";

    let zoomImages = [];
    let currentIndex = 0;
    let lastFocusedElement = null;


    /* Obtener imágenes disponibles */

    function refreshZoomImages() {

        zoomImages = Array.from(
            document.querySelectorAll(imageSelector)
        ).filter(img => {

            const src = img.getAttribute("src");

            return Boolean(
                src && !src.startsWith("data:")
            );

        });

    }


    /* Identificar galería */

    function getGalleryTarget(image) {

        const group = image?.closest(".mp-gallery-group");

        return group?.id || "galeria";

    }


    /* Actualizar enlaces del visor */

    function updateLightboxActions(image) {

        if (!image) return;

        const designName =
            image.alt?.trim() || "este diseño de Mouse Pad";

        const message =
            `Hola SublimArts, quiero consultar por este diseño: ${designName}. ¿Está disponible?`;

        if (consultLink) {

            consultLink.href =
                `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

            consultLink.target = "_blank";

            consultLink.rel = "noopener noreferrer";

        }

        if (moreLink) {

            moreLink.href =
                `#${getGalleryTarget(image)}`;

        }

    }


    /* Mostrar imagen seleccionada */

    function showImage(index) {

        if (!lightbox || !lightboxImage) return;

        refreshZoomImages();

        if (!zoomImages.length) return;

        currentIndex =
            (index + zoomImages.length) % zoomImages.length;

        const image = zoomImages[currentIndex];

        lightboxImage.src =
            image.currentSrc || image.src;

        lightboxImage.alt =
            image.alt || "Imagen ampliada de SublimArts";

        if (lightboxCaption) {
            lightboxCaption.textContent = image.alt || "";
        }

        if (lightboxCount) {

            lightboxCount.textContent =
                `${currentIndex + 1} / ${zoomImages.length}`;

        }

        updateLightboxActions(image);

        if (!lightbox.open) {

            lastFocusedElement = document.activeElement;

            lightbox.showModal();

        }

    }


    /* Abrir visor desde imagen */

    function openFromImage(image) {

        refreshZoomImages();

        const index = zoomImages.indexOf(image);

        if (index >= 0) {
            showImage(index);
        }

    }


    /* Activar imágenes fuera de las galerías */

    document.querySelectorAll(imageSelector).forEach(image => {

        image.classList.add("mp-zoomable");

        image.style.cursor = "zoom-in";

        if (!image.closest(".mp-gallery-item")) {

            image.setAttribute("tabindex", "0");

            image.setAttribute("role", "button");

            image.setAttribute(
                "aria-label",
                `Ampliar imagen: ${image.alt || "Mouse Pad"}`
            );

            image.addEventListener("click", event => {

                event.preventDefault();

                event.stopPropagation();

                openFromImage(image);

            });

            image.addEventListener("keydown", event => {

                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {

                    event.preventDefault();

                    openFromImage(image);

                }

            });

        }

    });


    /* Activar imágenes de galerías */

    document.querySelectorAll(".mp-gallery-item").forEach(button => {

        button.addEventListener("click", () => {

            const image = button.querySelector("img");

            if (image) {
                openFromImage(image);
            }

        });

    });


    /* ======================================================
       4. CONTROLES DEL VISOR
    ====================================================== */


    /* Cerrar visor */

    function closeLightbox() {

        if (lightbox?.open) {
            lightbox.close();
        }

    }


    /* Botón X */

    closeButton?.addEventListener("click", event => {

        event.preventDefault();

        event.stopPropagation();

        closeLightbox();

    });


    /* Cerrar pulsando fuera del contenido */

    lightbox?.addEventListener("click", event => {

        if (
            event.target.closest(".mp-lightbox-close")
        ) {

            event.preventDefault();

            closeLightbox();

        } else if (event.target === lightbox) {

            closeLightbox();

        }

    });


    /* Imagen anterior */

    prevButton?.addEventListener("click", event => {

        event.preventDefault();

        showImage(currentIndex - 1);

    });


    /* Imagen siguiente */

    nextButton?.addEventListener("click", event => {

        event.preventDefault();

        showImage(currentIndex + 1);

    });


    /* Cerrar al seleccionar más modelos */

    moreLink?.addEventListener("click", () => {

        closeLightbox();

    });


    /* Restaurar foco al cerrar */

    lightbox?.addEventListener("close", () => {

        lightboxImage?.removeAttribute("src");

        if (lastFocusedElement instanceof HTMLElement) {

            lastFocusedElement.focus({
                preventScroll: true
            });

        }

        lastFocusedElement = null;

    });


    /* Navegación con teclado */

    document.addEventListener("keydown", event => {

        if (!lightbox?.open) return;

        if (event.key === "ArrowLeft") {

            event.preventDefault();

            showImage(currentIndex - 1);

        } else if (event.key === "ArrowRight") {

            event.preventDefault();

            showImage(currentIndex + 1);

        }

    });

});