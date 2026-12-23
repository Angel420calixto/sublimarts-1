/* =========================================================
   SUBLIMARTS · MOUSE PADS
   Menú móvil accesible, carrusel y visor de imágenes.
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".mp-header");
    const menuButton = document.getElementById("botonMenuMobile");
    const nav = document.getElementById("menuPrincipal");
    const overlay = document.getElementById("menuOverlay");
    const dropdown = nav?.querySelector(".menu-con-desplegable");
    const dropdownButton = dropdown?.querySelector(".enlace-menu-desplegable");
    const mobileQuery = window.matchMedia("(max-width: 760px)");

    const setMenuState = (open) => {
        if (!header || !menuButton || !nav) return;

        header.classList.toggle("menu-open", open);
        overlay?.classList.toggle("active", open);
        document.body.classList.toggle("mp-menu-visible", open && mobileQuery.matches);

        menuButton.setAttribute("aria-expanded", String(open));
        menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
        nav.setAttribute("aria-hidden", String(mobileQuery.matches && !open));

        if (overlay) {
            overlay.setAttribute("aria-hidden", String(!open));
        }
    };

    const closeMenu = () => setMenuState(false);

    // Estado inicial coherente en móvil y escritorio.
    if (nav) {
        nav.setAttribute("aria-hidden", String(mobileQuery.matches));
    }

    if (menuButton) {
        menuButton.setAttribute("aria-expanded", "false");
    }

    // Abrir y cerrar menú hamburguesa.
    menuButton?.addEventListener("click", (event) => {
        event.preventDefault();

        const isOpen = menuButton.getAttribute("aria-expanded") === "true";
        setMenuState(!isOpen);
    });

    // Cerrar al pulsar el fondo oscuro.
    overlay?.addEventListener("click", closeMenu);

    // Cerrar al seleccionar cualquier enlace del menú.
    nav?.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            if (mobileQuery.matches) {
                closeMenu();
            }
        });
    });

    // Desplegable Productos.
    dropdownButton?.addEventListener("click", () => {
        const expanded = dropdownButton.getAttribute("aria-expanded") === "true";

        dropdownButton.setAttribute("aria-expanded", String(!expanded));
        dropdown?.classList.toggle("submenu-open", !expanded);
    });

    // Cerrar con Escape.
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
            dropdown?.classList.remove("submenu-open");
            dropdownButton?.setAttribute("aria-expanded", "false");
        }
    });

    // Restablecer el menú al cambiar entre móvil y escritorio.
    const handleBreakpoint = (event) => {
        closeMenu();

        if (nav) {
            nav.setAttribute("aria-hidden", String(event.matches));
        }
    };

    if (mobileQuery.addEventListener) {
        mobileQuery.addEventListener("change", handleBreakpoint);
    } else {
        mobileQuery.addListener(handleBreakpoint);
    }

    // CARRUSEL HORIZONTAL.
    document.querySelectorAll("[data-carousel]").forEach((carousel) => {
        const track = carousel.querySelector(".mp-gallery-track");
        const prev = carousel.querySelector(".mp-gallery-prev");
        const next = carousel.querySelector(".mp-gallery-next");

        if (!track) return;

        const getStep = () => {
            const item = track.querySelector(".mp-gallery-item");

            if (!item) return 240;

            const gap = parseFloat(getComputedStyle(track).gap) || 0;

            return item.getBoundingClientRect().width + gap;
        };

        prev?.addEventListener("click", () => {
            track.scrollBy({
                left: -getStep() * 2,
                behavior: "smooth"
            });
        });

        next?.addEventListener("click", () => {
            track.scrollBy({
                left: getStep() * 2,
                behavior: "smooth"
            });
        });
    });

    // VISOR DE IMÁGENES.
    const lightbox = document.getElementById("mpLightbox");
    const lightboxImage = document.getElementById("mpLightboxImage");
    const lightboxCaption = document.getElementById("mpLightboxCaption");
    const lightboxCount = document.getElementById("mpLightboxCount");

    const closeButton = lightbox?.querySelector(".mp-lightbox-close");
    const prevButton = lightbox?.querySelector(".mp-lightbox-prev");
    const nextButton = lightbox?.querySelector(".mp-lightbox-next");

    const imageSelector = [
        ".mp-hero-media img",
        ".mp-category-card img",
        ".mp-size-feature-image img",
        ".mp-size-card img",
        ".mp-gallery-item img",
        ".mp-cta-image img"
    ].join(",");

    let currentIndex = 0;
    let zoomImages = [];

    const refreshZoomImages = () => {
        zoomImages = [...document.querySelectorAll(imageSelector)]
            .filter((img) => {
                const src = img.getAttribute("src");

                return src && !src.startsWith("data:");
            });
    };

    const showImage = (index) => {
        refreshZoomImages();

        if (!zoomImages.length || !lightbox || !lightboxImage) return;

        currentIndex = (index + zoomImages.length) % zoomImages.length;

        const image = zoomImages[currentIndex];

        lightboxImage.src = image.currentSrc || image.src;
        lightboxImage.alt = image.alt || "Imagen ampliada de SublimArts";

        if (lightboxCaption) {
            lightboxCaption.textContent = image.alt || "";
        }

        if (lightboxCount) {
            lightboxCount.textContent = `${currentIndex + 1} / ${zoomImages.length}`;
        }

        if (!lightbox.open) {
            lightbox.showModal();
        }
    };

    // Activar ampliación en imágenes.
    document.querySelectorAll(imageSelector).forEach((image) => {
        image.classList.add("mp-zoomable");
        image.setAttribute("tabindex", "0");
        image.setAttribute("role", "button");
        image.setAttribute(
            "aria-label",
            `Ampliar imagen: ${image.alt || "Mouse Pad"}`
        );

        const openFromImage = () => {
            refreshZoomImages();
            showImage(zoomImages.indexOf(image));
        };

        image.addEventListener("click", (event) => {
            // Las imágenes dentro de botones de galería se abren desde el botón padre.
            if (image.closest(".mp-gallery-item")) return;

            event.stopPropagation();
            openFromImage();
        });

        image.addEventListener("keydown", (event) => {
            if (image.closest(".mp-gallery-item")) return;

            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openFromImage();
            }
        });
    });

    // Abrir imágenes desde los botones de galería.
    document.querySelectorAll(".mp-gallery-item").forEach((button) => {
        button.addEventListener("click", () => {
            refreshZoomImages();

            const image = button.querySelector("img");

            showImage(zoomImages.indexOf(image));
        });
    });

    // Cerrar visor.
    const closeLightbox = () => {
        if (lightbox?.open) {
            lightbox.close();
        }

        lightboxImage?.removeAttribute("src");
    };

    closeButton?.addEventListener("click", closeLightbox);

    // Navegación del visor.
    prevButton?.addEventListener("click", () => {
        showImage(currentIndex - 1);
    });

    nextButton?.addEventListener("click", () => {
        showImage(currentIndex + 1);
    });

    // Cerrar al pulsar fuera de la imagen.
    lightbox?.addEventListener("click", (event) => {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    lightbox?.addEventListener("close", () => {
        lightboxImage?.removeAttribute("src");
    });

    // Navegación con flechas del teclado.
    document.addEventListener("keydown", (event) => {
        if (!lightbox?.open) return;

        if (event.key === "ArrowLeft") {
            showImage(currentIndex - 1);
        }

        if (event.key === "ArrowRight") {
            showImage(currentIndex + 1);
        }
    });
});