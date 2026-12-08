/* ============================================================
   SUBLIMARTS — INDEX.JS
   Navegación, menú móvil, WhatsApp, formulario, imágenes y footer
   ============================================================ */

(() => {
    "use strict";

    /* ========================================================
       CONFIGURACIÓN
       ======================================================== */

    const WHATSAPP_NUMBER = "56982045756";

    const DEFAULT_WHATSAPP_MESSAGE =
        "Hola SublimArts, quiero más información sobre sus servicios.";

    /* ========================================================
       INICIALIZACIÓN
       ======================================================== */

    document.addEventListener("DOMContentLoaded", () => {
        setupNavigation();
        setupWhatsApp();
        setupQuoteForm();
        setupComparison();
        setupImages();
        setupPromoGallery();
        setupFooterYear();
        setupModal();
    });

    /* ========================================================
       NAVEGACIÓN Y MENÚ MÓVIL
       ======================================================== */

    function setupNavigation() {
        const header = document.querySelector(".site-header");
        const nav = document.querySelector("#main-nav");
        const menuButton = document.querySelector("#menu-button");

        if (header) {
            const updateHeader = () => {
                header.classList.toggle(
                    "sublimarts-scrolled",
                    window.scrollY > 25
                );
            };

            updateHeader();

            window.addEventListener("scroll", updateHeader, {
                passive: true
            });
        }

        if (nav && menuButton) {
            menuButton.addEventListener("click", (event) => {
                event.stopPropagation();

                const isOpen = nav.classList.toggle("open");

                menuButton.setAttribute(
                    "aria-expanded",
                    String(isOpen)
                );

                menuButton.setAttribute(
                    "aria-label",
                    isOpen ? "Cerrar menú" : "Abrir menú"
                );
            });

            nav.querySelectorAll("a").forEach((link) => {
                link.addEventListener("click", () => {
                    nav.classList.remove("open");

                    menuButton.setAttribute(
                        "aria-expanded",
                        "false"
                    );

                    menuButton.setAttribute(
                        "aria-label",
                        "Abrir menú"
                    );
                });
            });

            document.addEventListener("click", (event) => {
                if (
                    nav.classList.contains("open") &&
                    !nav.contains(event.target) &&
                    !menuButton.contains(event.target)
                ) {
                    nav.classList.remove("open");

                    menuButton.setAttribute(
                        "aria-expanded",
                        "false"
                    );

                    menuButton.setAttribute(
                        "aria-label",
                        "Abrir menú"
                    );
                }
            });

            window.addEventListener("resize", () => {
                if (window.innerWidth > 760) {
                    nav.classList.remove("open");

                    menuButton.setAttribute(
                        "aria-expanded",
                        "false"
                    );

                    menuButton.setAttribute(
                        "aria-label",
                        "Abrir menú"
                    );
                }
            });
        }

        setupDropdown();
    }

    /* ========================================================
       MENÚ DESPLEGABLE
       ======================================================== */

    function setupDropdown() {
        const dropdown = document.querySelector(".nav-dropdown");

        if (!dropdown) {
            return;
        }

        const button = dropdown.querySelector("button");

        if (!button) {
            return;
        }

        button.addEventListener("click", (event) => {
            event.stopPropagation();

            const isOpen = dropdown.classList.toggle("open");

            button.setAttribute(
                "aria-expanded",
                String(isOpen)
            );
        });

        document.addEventListener("click", (event) => {
            if (!dropdown.contains(event.target)) {
                dropdown.classList.remove("open");

                button.setAttribute(
                    "aria-expanded",
                    "false"
                );
            }
        });

        dropdown.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                dropdown.classList.remove("open");

                button.setAttribute(
                    "aria-expanded",
                    "false"
                );
            });
        });
    }

    /* ========================================================
       WHATSAPP
       ======================================================== */

    function buildWhatsAppUrl(message) {
        const encodedMessage = encodeURIComponent(message);

        return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
    }

    function setupWhatsApp() {
        document.querySelectorAll(".wa-link").forEach((link) => {
            if (link.classList.contains("modal-service-link")) {
                return;
            }

            const message =
                link.dataset.message || DEFAULT_WHATSAPP_MESSAGE;

            link.href = buildWhatsAppUrl(message);
            link.target = "_blank";
            link.rel = "noopener noreferrer";
        });
    }

    /* ========================================================
       FORMULARIO DE COTIZACIÓN
       ======================================================== */

    function setupQuoteForm() {
        const form = document.querySelector("#quote-form");

        if (!form) {
            return;
        }

        const notice = document.querySelector("#form-notice");

        form.addEventListener("submit", (event) => {
            event.preventDefault();

            const formData = new FormData(form);

            const name = String(
                formData.get("name") || ""
            ).trim();

            const email = String(
                formData.get("email") || ""
            ).trim();

            const service = String(
                formData.get("service") || "un servicio"
            ).trim();

            const date = String(
                formData.get("date") || "Por definir"
            ).trim();

            const message = String(
                formData.get("message") || ""
            ).trim();

            const attachment = formData.get("attachment");

            const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

            if (name.length < 2) {
                showFormMessage(
                    notice,
                    "Ingresa tu nombre para continuar."
                );

                return;
            }

            if (!validEmail) {
                showFormMessage(
                    notice,
                    "Ingresa un correo electrónico válido."
                );

                return;
            }

            let attachmentName = "No se adjuntó fotografía";

            if (
                attachment instanceof File &&
                attachment.name
            ) {
                attachmentName = attachment.name;
            }

            const whatsappMessage = [
                "Hola SublimArts, quiero solicitar una cotización.",
                "",
                `Nombre: ${name}`,
                `Correo: ${email}`,
                `Servicio: ${service}`,
                `Fecha aproximada: ${date}`,
                `Fotografía seleccionada: ${attachmentName}`,
                message ? `Mensaje: ${message}` : ""
            ]
                .filter(Boolean)
                .join("\n");

            if (notice) {
                notice.textContent =
                    "Abriendo WhatsApp con tu solicitud...";
            }

            /*
             * WhatsApp no permite adjuntar automáticamente archivos
             * seleccionados desde un formulario web.
             *
             * El nombre del archivo se incluye en el mensaje para que
             * el usuario pueda adjuntarlo manualmente en WhatsApp.
             */

            const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

            window.open(
                whatsappUrl,
                "_blank",
                "noopener,noreferrer"
            );
        });
    }

    function showFormMessage(element, message) {
        if (!element) {
            return;
        }

        element.textContent = message;
    }

    /* ========================================================
       COMPARACIÓN DE PRODUCTOS
       ======================================================== */

    function setupComparison() {
        const grid = document.querySelector(".comparison-grid");

        if (!grid) {
            return;
        }

        grid.querySelectorAll(".comparison-overlay").forEach((overlay) => {
            overlay.remove();
        });

        grid.querySelectorAll("article").forEach((article) => {
            article.classList.remove("comparison-enhanced");
        });
    }

    /* ========================================================
       CARGA Y OPTIMIZACIÓN DE IMÁGENES
       ======================================================== */

    function setupImages() {
        const images = document.querySelectorAll("img");

        images.forEach((image) => {
            image.decoding = "async";

            if (
                !image.hasAttribute("loading") &&
                !image.closest(".hero-image")
            ) {
                image.loading = "lazy";
            }

            image.addEventListener("error", () => {
                image.classList.add("image-load-error");
            });

            image.addEventListener("load", () => {
                image.classList.add("image-loaded");
            });
        });
    }

    /* ========================================================
       GALERÍA PROMOCIONAL SUBLIMARTS
       ======================================================== */

    function setupPromoGallery() {
        const gallery = document.querySelector(".promo-gallery");

        if (!gallery) {
            return;
        }

        const figures = gallery.querySelectorAll("figure");

        figures.forEach((figure) => {
            const image = figure.querySelector("img");

            if (!image) {
                return;
            }

            /*
             * IMPORTANTE:
             *
             * La visualización completa de las fotografías depende
             * principalmente del CSS y de object-fit.
             *
             * object-fit: cover recorta partes de la fotografía.
             * object-fit: contain permite ver la fotografía completa.
             *
             * Esta galería utiliza contain para no cortar los diseños.
             * El fondo adaptativo utiliza la misma imagen para evitar
             * que queden espacios visuales vacíos.
             */

            image.style.objectFit = "contain";
            image.style.objectPosition = "center";

            const applyBackground = () => {
                const imageSource =
                    image.currentSrc || image.src;

                if (!imageSource) {
                    return;
                }

                figure.style.setProperty(
                    "--promo-bg",
                    `url("${imageSource}")`
                );

                figure.classList.add("promo-image-ready");
            };

            if (image.complete && image.naturalWidth > 0) {
                applyBackground();
            } else {
                image.addEventListener(
                    "load",
                    applyBackground,
                    { once: true }
                );
            }

            image.addEventListener("error", () => {
                figure.classList.add("promo-image-error");
            });
        });
    }

    /* ========================================================
       MODAL DE IMÁGENES
       ======================================================== */

    function setupModal() {
        const modal = document.querySelector("#image-modal");

        if (!modal) {
            return;
        }

        const modalImage = modal.querySelector("#modal-image");
        const modalCategory = modal.querySelector("#modal-category");
        const modalTitle = modal.querySelector("#modal-title");
        const modalDescription = modal.querySelector("#modal-description");
        const closeButton = modal.querySelector(".close-modal");

        /*
         * El HTML actual conserva el modal preparado.
         * Si posteriormente agregas elementos con data-image,
         * data-title y data-description, este código los abrirá.
         */

        document.querySelectorAll("[data-image]").forEach((item) => {
            item.addEventListener("click", () => {
                const imageSource = item.dataset.image;
                const title = item.dataset.title || "SublimArts";
                const category = item.dataset.category || "";
                const description = item.dataset.description || "";

                if (modalImage && imageSource) {
                    modalImage.src = imageSource;
                    modalImage.alt = title;
                }

                if (modalTitle) {
                    modalTitle.textContent = title;
                }

                if (modalCategory) {
                    modalCategory.textContent = category;
                }

                if (modalDescription) {
                    modalDescription.textContent = description;
                }

                if (typeof modal.showModal === "function") {
                    modal.showModal();
                } else {
                    modal.setAttribute("open", "");
                }
            });
        });

        if (closeButton) {
            closeButton.addEventListener("click", () => {
                closeModal(modal);
            });
        }

        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                closeModal(modal);
            }
        });

        document.addEventListener("keydown", (event) => {
            if (
                event.key === "Escape" &&
                modal.hasAttribute("open")
            ) {
                closeModal(modal);
            }
        });
    }

    function closeModal(modal) {
        if (typeof modal.close === "function") {
            modal.close();
        } else {
            modal.removeAttribute("open");
        }
    }

    /* ========================================================
       AÑO AUTOMÁTICO DEL FOOTER
       ======================================================== */

    function setupFooterYear() {
        const year = document.querySelector("#year");

        if (year) {
            year.textContent = new Date().getFullYear();
        }
    }

})();