
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const $ = (selector, scope = document) =>
        scope?.querySelector?.(selector) || null;

    const $$ = (selector, scope = document) =>
        scope?.querySelectorAll
            ? [...scope.querySelectorAll(selector)]
            : [];

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* =========================================================
       HELPERS
       ========================================================= */

    const lockBody = () => {
        document.body.classList.add("menu-abierto");
    };

    const unlockBody = () => {
        document.body.classList.remove("menu-abierto");
    };

    const smoothScrollTo = (target) => {
        if (!target) return;

        const header = $(".header-principal");

        const headerHeight = header
            ? header.getBoundingClientRect().height
            : 0;

        const top =
            target.getBoundingClientRect().top +
            window.scrollY -
            headerHeight -
            12;

        window.scrollTo({
            top: Math.max(0, top),
            behavior: reduceMotion ? "auto" : "smooth"
        });
    };

    /* =========================================================
       NAVEGACIÓN DESKTOP + MOBILE
       ========================================================= */

    const menuButton = $("#botonMenuMobile");
    const menu = $("#menuPrincipal");
    const overlay = $("#menuOverlay");
    const categoryButton = $(".enlace-menu-desplegable");
    const categoryMenu = $("#submenuCategorias");

    /* =========================================================
       SUBMENÚ CATEGORÍAS
       ========================================================= */

    const closeCategoryMenu = () => {
        if (!categoryButton || !categoryMenu) return;

        categoryButton.setAttribute("aria-expanded", "false");
        categoryMenu.classList.remove("abierto");
        categoryMenu.hidden = true;
    };

    const openCategoryMenu = () => {
        if (!categoryButton || !categoryMenu) return;

        categoryButton.setAttribute("aria-expanded", "true");
        categoryMenu.classList.add("abierto");
        categoryMenu.hidden = false;
    };

    closeCategoryMenu();

    const toggleCategoryMenu = (event) => {
        event?.preventDefault();
        event?.stopPropagation();

        const open =
            categoryButton?.getAttribute("aria-expanded") === "true";

        if (open) {
            closeCategoryMenu();
        } else {
            openCategoryMenu();
        }
    };

    /* =========================================================
       MENÚ MOBILE
       ========================================================= */

    const closeMobileMenu = () => {
        if (!menuButton || !menu) return;

        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Abrir menú");

        menu.classList.remove("activo");
        overlay?.classList.remove("activo");

        unlockBody();
    };

    const openMobileMenu = () => {
        if (!menuButton || !menu) return;

        menuButton.setAttribute("aria-expanded", "true");
        menuButton.setAttribute("aria-label", "Cerrar menú");

        menu.classList.add("activo");
        overlay?.classList.add("activo");

        lockBody();
    };

    menuButton?.addEventListener("click", () => {
        const open =
            menuButton.getAttribute("aria-expanded") === "true";

        if (open) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    });

    overlay?.addEventListener("click", closeMobileMenu);
    categoryButton?.addEventListener("click", toggleCategoryMenu);

    /* =========================================================
       ENLACES DEL SUBMENÚ
       ========================================================= */

    $$(".submenu a").forEach((link) => {
        link.addEventListener("click", () => {
            closeCategoryMenu();
            closeMobileMenu();
        });
    });

    /* =========================================================
       ENLACES INTERNOS
       ========================================================= */

    $$(".enlace-menu[href^='#']").forEach((link) => {
        link.addEventListener("click", (event) => {
            const id = link.getAttribute("href");

            if (!id || id === "#") return;

            const target = $(id);

            if (!target) return;

            event.preventDefault();

            closeCategoryMenu();
            closeMobileMenu();

            smoothScrollTo(target);

            history.replaceState(null, "", id);
        });
    });

    /* =========================================================
       CERRAR CATEGORÍAS AL HACER CLICK FUERA
       ========================================================= */

    document.addEventListener("click", (event) => {
        if (
            categoryMenu &&
            categoryButton &&
            !event.target.closest(".menu-con-desplegable")
        ) {
            closeCategoryMenu();
        }
    });

    /* =========================================================
       ESC
       ========================================================= */

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeCategoryMenu();
            closeMobileMenu();
        }
    });

    /* =========================================================
       CAMBIO DESKTOP / MOBILE
       ========================================================= */

    window.addEventListener(
        "resize",
        () => {
            if (window.innerWidth > 900) {
                closeMobileMenu();
            }
        },
        { passive: true }
    );

    /* =========================================================
       HERO / PORTADA
       ========================================================= */

    const heroSlides = $$(".hero-slide");
    const heroIndicators = $$(".hero-indicador");

    let heroIndex = heroSlides.findIndex((slide) =>
        slide.classList.contains("activo")
    );

    if (heroIndex < 0) {
        heroIndex = 0;
    }

    const showHeroSlide = (index) => {
        if (!heroSlides.length) return;

        heroIndex =
            (index + heroSlides.length) % heroSlides.length;

        heroSlides.forEach((slide, i) => {
            slide.classList.toggle("activo", i === heroIndex);
        });

        heroIndicators.forEach((indicator, i) => {
            indicator.classList.toggle("activo", i === heroIndex);

            indicator.setAttribute(
                "aria-current",
                i === heroIndex ? "true" : "false"
            );
        });
    };

    heroIndicators.forEach((indicator, index) => {
        indicator.addEventListener("click", () => {
            showHeroSlide(index);
        });
    });

    let heroTimer = null;

    const startHero = () => {
        if (reduceMotion || heroSlides.length < 2) return;

        clearInterval(heroTimer);

        heroTimer = setInterval(() => {
            if (!document.hidden) {
                showHeroSlide(heroIndex + 1);
            }
        }, 6000);
    };

    startHero();

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            clearInterval(heroTimer);
        } else {
            startHero();
        }
    });

    /* =========================================================
       VIDEOS DE IMPRESIÓN SOBRE ALUMINIO
       ========================================================= */

    const videosPista = $(".videos-aluminio-pista");
    const videosCards = $$(".video-aluminio-card", videosPista);

    if (videosPista && videosCards.length) {
        videosPista.setAttribute("tabindex", "0");

        videosPista.setAttribute(
            "aria-label",
            "Videos sobre impresión y sublimación en aluminio. Usa las flechas izquierda y derecha para desplazarte."
        );

        videosPista.addEventListener("keydown", (event) => {
            if (
                event.key !== "ArrowLeft" &&
                event.key !== "ArrowRight"
            ) {
                return;
            }

            if (event.target.closest("iframe")) {
                return;
            }

            event.preventDefault();

            const direction =
                event.key === "ArrowRight" ? 1 : -1;

            const currentLeft = videosPista.scrollLeft;

            const nearestCard = videosCards.reduce(
                (nearest, card) => {
                    const distance = Math.abs(
                        card.offsetLeft - currentLeft
                    );

                    const nearestDistance = Math.abs(
                        nearest.offsetLeft - currentLeft
                    );

                    return distance < nearestDistance
                        ? card
                        : nearest;
                },
                videosCards[0]
            );

            const currentIndex =
                videosCards.indexOf(nearestCard);

            const nextIndex = Math.max(
                0,
                Math.min(
                    videosCards.length - 1,
                    currentIndex + direction
                )
            );

            videosCards[nextIndex].scrollIntoView({
                behavior: reduceMotion ? "auto" : "smooth",
                block: "nearest",
                inline: "start"
            });
        });
    }

    /* =========================================================
       MODAL DE SERVICIOS
       ========================================================= */

    const serviceModal = $("#modalServicio");
    const serviceModalClose = $("#cerrarModalServicio");
    const serviceModalImage = $("#modalServicioImagen");
    const serviceModalTitle = $("#modalServicioTitulo");
    const serviceModalDescription = $("#modalServicioDescripcion");
    const serviceModalLink = $("#modalServicioVerMas");

    const serviceCards = $$(".servicio-fotografia-card");

    const serviceLinks = {
        "impresion-fotografica": "impresionYalbum.html",
        "fotografia-licenciaturas": "licenciatura.html",
        "cuadro-premium-aluminio": "animeGamer.html",
        "album-fotografico": "impresionYalbum.html",
        "aluminio-formatos": "sublimacion.html"
    };

    const openDialog = (dialog) => {
        if (!dialog) return;

        if (typeof dialog.showModal === "function") {
            if (!dialog.open) {
                dialog.showModal();
            }
        } else {
            dialog.setAttribute("open", "");
        }
    };

    const closeDialog = (dialog) => {
        if (!dialog) return;

        if (typeof dialog.close === "function") {
            if (dialog.open) {
                dialog.close();
            }
        } else {
            dialog.removeAttribute("open");
        }
    };

    const openServiceModal = (card) => {
        if (!card || !serviceModal) return;

        const title =
            card.dataset.title ||
            $("h3", card)?.textContent?.trim() ||
            "Servicio SublimArts";

        const description =
            card.dataset.description ||
            $("p", card)?.textContent?.trim() ||
            "";

        const image =
            card.dataset.image ||
            $("img", card)?.currentSrc ||
            $("img", card)?.src ||
            "";

        const serviceId = card.dataset.servicio || "";

        if (serviceModalTitle) {
            serviceModalTitle.textContent = title;
        }

        if (serviceModalDescription) {
            serviceModalDescription.textContent = description;
        }

        if (serviceModalImage) {
            serviceModalImage.src = image;
            serviceModalImage.alt = title;
        }

        if (serviceModalLink) {
            serviceModalLink.href =
                serviceLinks[serviceId] || "contacto.html";

            const separator =
                serviceModalLink.href.includes("?") ? "&" : "?";

            serviceModalLink.href +=
                `${separator}servicio=${encodeURIComponent(
                    serviceId || title
                )}`;
        }

        openDialog(serviceModal);
    };

    serviceCards.forEach((card) => {
        const button = $(".servicio-ver-mas", card);

        button?.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();

            openServiceModal(card);
        });
    });

    serviceModalClose?.addEventListener("click", () => {
        closeDialog(serviceModal);
    });

    serviceModal?.addEventListener("click", (event) => {
        if (event.target === serviceModal) {
            closeDialog(serviceModal);
        }
    });

    /* =========================================================
       CARRUSEL DE AMBIENTES
       ========================================================= */

    setupHorizontalCarousel(
        $("#muroCarrusel"),
        "#muroPista",
        ".muro-item"
    );

    /* =========================================================
       GALERÍA HORIZONTAL DE MOUSE PADS
       ========================================================= */

    setupHorizontalCarousel(
        $("#personaliza"),
        "#mousepadsPista",
        ".personaliza-card"
    );

    /* =========================================================
       CARRUSEL DESTACADOS
       ========================================================= */

    setupHorizontalCarousel(
        $("#destacadosCarrusel"),
        "#destacadosPista",
        ".destacado-card"
    );

    /* =========================================================
       FUNCIÓN GENERAL PARA CARRUSELES HORIZONTALES
       ========================================================= */

    function setupHorizontalCarousel(
        container,
        trackSelector,
        itemSelector
    ) {
        if (!container) return;

        const track = $(trackSelector, container);

        if (!track) return;

        const prev = $(
            ".carrusel-flecha-anterior",
            container
        );

        const next = $(
            ".carrusel-flecha-siguiente",
            container
        );

        const items = $$(itemSelector, track);

        if (!items.length) return;

        let current = 0;

        const getVisible = () => {
            const width = container.clientWidth;

            if (width <= 650) return 1;
            if (width <= 1000) return 2;

            return 3;
        };

        const getMaxIndex = () =>
            Math.max(0, items.length - getVisible());

        const update = (behavior = "smooth") => {
            current = Math.min(current, getMaxIndex());

            const item = items[current];

            if (!item) return;

            track.scrollTo({
                left: item.offsetLeft,
                behavior: reduceMotion ? "auto" : behavior
            });

            updateCarouselButtons();
        };

        const updateCarouselButtons = () => {
            const max = Math.max(
                0,
                track.scrollWidth - track.clientWidth
            );

            const left = track.scrollLeft;

            if (prev) {
                prev.disabled = left <= 3;

                prev.classList.toggle(
                    "disabled",
                    prev.disabled
                );
            }

            if (next) {
                next.disabled = left >= max - 3;

                next.classList.toggle(
                    "disabled",
                    next.disabled
                );
            }
        };

        prev?.addEventListener("click", () => {
            current = Math.max(0, current - 1);
            update();
        });

        next?.addEventListener("click", () => {
            current = Math.min(
                getMaxIndex(),
                current + 1
            );

            update();
        });

        track.addEventListener(
            "scroll",
            updateCarouselButtons,
            { passive: true }
        );

        window.addEventListener(
            "resize",
            () => update("auto"),
            { passive: true }
        );

        update("auto");
    }

    /* =========================================================
       REVEAL
       ========================================================= */

    const revealElements = $$(".reveal");

    if (
        revealElements.length &&
        "IntersectionObserver" in window
    ) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    entry.target.classList.add(
                        "visible",
                        "activo"
                    );

                    observer.unobserve(entry.target);
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -50px 0px"
            }
        );

        revealElements.forEach((element) => {
            revealObserver.observe(element);
        });

    } else {
        revealElements.forEach((element) => {
            element.classList.add("visible", "activo");
        });
    }

    /* =========================================================
       FAQ
       ========================================================= */

    const faqItems = $$(".faq-item");

    faqItems.forEach((item) => {
        item.addEventListener("toggle", () => {
            if (!item.open) return;

            faqItems.forEach((other) => {
                if (other !== item && other.open) {
                    other.open = false;
                }
            });
        });
    });

    /* =========================================================
       ENLACES DEL FOOTER
       ========================================================= */

    $$('.lista-enlaces a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (event) => {
            const href = link.getAttribute("href");

            if (!href || href === "#") return;

            const target = $(href);

            if (!target) return;

            event.preventDefault();

            smoothScrollTo(target);
        });
    });

    /* =========================================================
       ENLACES "#" VACÍOS
       ========================================================= */

    $('a[href="#"]') &&
        $$('a[href="#"]').forEach((link) => {
            link.addEventListener("click", (event) => {
                event.preventDefault();
            });
        });

    /* =========================================================
       IMÁGENES ROTAS
       ========================================================= */

    $$("img").forEach((image) => {
        image.addEventListener(
            "error",
            () => {
                image.classList.add("imagen-error");
            },
            { once: true }
        );
    });

    /* =========================================================
       FORMULARIO DE PEDIDO POR WHATSAPP
       ========================================================= */

    const orderDialog = $("#pedidoModal");
    const orderForm = $("#pedidoFormulario");
    const orderDesign = $("#pedidoDiseno");
    const orderType = $("#pedidoTipo");
    const orderTheme = $("#pedidoTematica");
    const orderSize = $("#pedidoMedida");
    const orderLocation = $("#pedidoLocalidad");
    const orderDetails = $("#pedidoDetalle");

    const showDialog = (dialog) => {
        if (!dialog) return;

        if (typeof dialog.showModal === "function") {
            if (!dialog.open) dialog.showModal();
        } else {
            dialog.setAttribute("open", "");
        }
    };

    const hideDialog = (dialog) => {
        if (!dialog) return;

        if (typeof dialog.close === "function" && dialog.open) {
            dialog.close();
        } else {
            dialog.removeAttribute("open");
        }
    };

    const openOrderForm = (design = "", theme = "") => {
        const isMessage = /^Hola SublimArts/i.test(design);

        if (orderDesign) {
            orderDesign.value = isMessage ? "" : (design || "");
        }

        if (isMessage && orderDetails) {
            orderDetails.value = design;
        }

        if (orderTheme && theme) {
            const matchingOption = [...orderTheme.options].find(
                (option) =>
                    option.textContent.trim().toLowerCase() ===
                    theme.toLowerCase()
            );

            if (matchingOption) {
                orderTheme.value = matchingOption.value;
            }
        }

        showDialog(orderDialog);
    };

    $("#abrirPedido")?.addEventListener("click", () => openOrderForm());

    $$("[data-open-order]").forEach((button) => {
        button.addEventListener("click", () => openOrderForm());
    });

    $$(".wa-link").forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            openOrderForm(link.dataset.message || "");
        });
    });

    $$("[data-close-dialog]").forEach((button) => {
        button.addEventListener("click", () => {
            hideDialog($("#" + button.dataset.closeDialog));
        });
    });

    orderForm?.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!orderForm.reportValidity()) return;

        const fields = [
            ["Tipo de cuadro", orderType?.value],
            ["Temática", orderTheme?.value],
            ["Medida", orderSize?.value],
            ["Localidad", orderLocation?.value],
            [
                "Diseño consultado",
                orderDesign?.value || "Aún no he elegido un diseño"
            ],
            [
                "Detalles",
                orderDetails?.value?.trim() || "Sin detalles adicionales"
            ]
        ];

        const localDelivery = [
            "Talca",
            "San Clemente"
        ].includes(orderLocation?.value);

        const message = [
            "Hola SublimArts, quiero realizar un pedido.",
            "",
            ...fields.map(
                ([label, value]) => `${label}: ${value}`
            ),
            "",
            localDelivery
                ? "Estoy en Talca/San Clemente. Quisiera coordinar la entrega local (durante el día o, como máximo, al día siguiente)."
                : "Quisiera consultar las opciones y plazos de entrega.",
            "",
            "Adjuntaré mi imagen, fotografía o diseño en este chat."
        ].join("\n");

        const whatsappUrl =
            `https://wa.me/56982045756?text=${encodeURIComponent(message)}`;

        window.open(
            whatsappUrl,
            "_blank",
            "noopener,noreferrer"
        );

        hideDialog(orderDialog);
    });

    /* =========================================================
       VISOR DE IMÁGENES DE TODA LA PÁGINA
       - No intercepta imágenes dentro de enlaces a otras páginas.
       ========================================================= */

    const imageDialog = $("#imagenModal");
    const imageModalPhoto = $("#imagenModalFoto");
    const imageModalTitle = $("#imagenModalTitulo");
    const imageModalDescription = $("#imagenModalDescripcion");
    const imageModalConsult = $("#imagenModalConsultar");
    const imageModalFormats = $("#imagenModalFormatos");

    let currentImageDesign = "";
    let currentImageTheme = "";

    const categoryPages = [
        {
            match: ["anime-gamer", "animegamer"],
            url: "animeGamer.html",
            theme: "Anime y Gamer"
        },
        {
            match: ["autos-motos", "autosmotos"],
            url: "autosMotos.html",
            theme: "Autos y motos"
        },
        {
            match: ["paisajes", "ciudades"],
            url: "paisajesCiudades.html",
            theme: "Paisajes y ciudades"
        },
        {
            match: ["religion"],
            url: "religionEspiritualidad.html",
            theme: "Religión y espiritualidad"
        },
        {
            match: ["peliculas", "series"],
            url: "peliculasSeries.html",
            theme: "Películas y series"
        },
        {
            match: ["deportes"],
            url: "deportes.html",
            theme: "Deportes"
        },
        {
            match: ["retratos"],
            url: "retratos-personalizados.html",
            theme: "Retratos"
        },
        {
            match: ["seccionados"],
            url: "seccionados.html",
            theme: "Seccionados"
        },
        {
            match: ["mauspad", "mouse-pads"],
            url: "mouse-pads.html",
            theme: "Mouse pads"
        }
    ];

    const getImageInfo = (image) => {
        const source = image.currentSrc || image.src || "";
        const normalized = source.toLowerCase();

        const category = categoryPages.find((item) =>
            item.match.some((part) => normalized.includes(part))
        );

        const parent = image.closest(
            ".portfolio-item, .muro-item, .destacado-card, .personaliza-card, " +
            ".comparacion-columna, .producto-principal-imagen, .servicio-fotografia-card, " +
            ".promo-gallery figure, .category-grid > *, .hero-slide"
        );

        const heading = parent?.querySelector("h2, h3, h4, span, p");

        const title =
            heading?.textContent?.trim() ||
            image.alt ||
            "Diseño SublimArts";

        return {
            source,
            title,
            category: category?.theme || "Diseño personalizado",
            moreUrl: category?.url || "seccionados.html"
        };
    };

    const openImageViewer = (image) => {
        if (!image || !imageDialog || !imageModalPhoto) return;

        const info = getImageInfo(image);

        currentImageDesign = info.title;
        currentImageTheme = info.category;

        imageModalPhoto.src = info.source;
        imageModalPhoto.alt = image.alt || info.title;

        if (imageModalTitle) {
            imageModalTitle.textContent = info.title;
        }

        if (imageModalDescription) {
            imageModalDescription.textContent =
                `${info.category}. Consulta por este diseño, sus medidas y formatos disponibles.`;
        }

        if (imageModalFormats) {
            imageModalFormats.href = info.moreUrl;
        }

        showDialog(imageDialog);
    };

    document.addEventListener("click", (event) => {
        const image = event.target.closest("img");

        if (!image || image.classList.contains("logo-imagen")) {
            return;
        }

        const anchor = image.closest("a[href]");

        if (anchor) {
            const href = anchor.getAttribute("href") || "";

            if (anchor.classList.contains("wa-link")) return;

            if (href && href !== "#" && !href.startsWith("#")) {
                return;
            }
        }

        if (
            image.closest(
                "button, .modal-servicio, .imagen-modal, .pedido-modal"
            )
        ) {
            return;
        }

        event.preventDefault();
        openImageViewer(image);
    });

    imageModalConsult?.addEventListener("click", () => {
        hideDialog(imageDialog);
        openOrderForm(currentImageDesign, currentImageTheme);
    });

    [imageDialog, orderDialog, serviceModal].forEach((dialog) => {
        dialog?.addEventListener("click", (event) => {
            if (event.target === dialog) {
                hideDialog(dialog);
            }
        });
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            hideDialog(imageDialog);
            hideDialog(orderDialog);
        }
    });

    /* =========================================================
       CARRUSEL DE IMÁGENES — FORMATO DESTACADO SUBLIMARTS
       ========================================================= */

    const featuredCarousel = $("#productoImagenCarrusel");

    if (featuredCarousel) {
        const featuredTrack = $("#productoImagenPista", featuredCarousel);
        const featuredSlides = $$(".producto-imagen-slide", featuredCarousel);
        const featuredDots = $$(".producto-imagen-indicadores button", featuredCarousel);
        const featuredPrev = $(".producto-imagen-anterior", featuredCarousel);
        const featuredNext = $(".producto-imagen-siguiente", featuredCarousel);

        let featuredIndex = 0;

        const showFeaturedImage = (index) => {
            if (!featuredTrack || !featuredSlides.length) return;

            featuredIndex =
                (index + featuredSlides.length) % featuredSlides.length;

            featuredTrack.style.transform =
                `translateX(-${featuredIndex * 100}%)`;

            featuredSlides.forEach((slide, i) => {
                slide.classList.toggle(
                    "activo",
                    i === featuredIndex
                );
            });

            featuredDots.forEach((dot, i) => {
                dot.classList.toggle(
                    "activo",
                    i === featuredIndex
                );

                if (i === featuredIndex) {
                    dot.setAttribute("aria-current", "true");
                } else {
                    dot.removeAttribute("aria-current");
                }
            });
        };

        featuredPrev?.addEventListener("click", () => {
            showFeaturedImage(featuredIndex - 1);
        });

        featuredNext?.addEventListener("click", () => {
            showFeaturedImage(featuredIndex + 1);
        });

        featuredDots.forEach((dot, index) => {
            dot.addEventListener("click", () => {
                showFeaturedImage(index);
            });
        });

        showFeaturedImage(0);
    }

    /* =========================================================
       GALERÍAS INDEPENDIENTES — COMPARACIÓN DE CUADROS VS
       SUBLIMARTS
       ========================================================= */

    const comparisonGalleries = $$("[data-comparacion-gallery]");

    comparisonGalleries.forEach((gallery) => {
        const images = $$(".comparacion-imagen", gallery);

        const prev = $(
            ".comparacion-flecha-prev",
            gallery
        );

        const next = $(
            ".comparacion-flecha-next",
            gallery
        );

        const indicator = $(
            ".comparacion-indicador",
            gallery
        );

        if (!images.length) return;

        // Cada galería conserva su propio índice.
        let currentIndex = images.findIndex(
            (image) => !image.hidden
        );

        if (currentIndex < 0) {
            currentIndex = 0;
        }

        const showComparisonImage = (index) => {
            currentIndex =
                (index + images.length) % images.length;

            images.forEach((image, i) => {
                const active = i === currentIndex;

                image.hidden = !active;

                image.classList.toggle(
                    "activo",
                    active
                );

                image.setAttribute(
                    "aria-hidden",
                    String(!active)
                );
            });

            // Actualizar indicador de posición.
            if (indicator) {
                indicator.textContent =
                    `${currentIndex + 1} / ${images.length}`;
            }

            // Ocultar flechas si solo existe una fotografía.
            const multipleImages = images.length > 1;

            [prev, next].forEach((button) => {
                if (!button) return;

                button.hidden = !multipleImages;
                button.disabled = !multipleImages;
            });
        };

        // Fotografía anterior.
        prev?.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();

            showComparisonImage(currentIndex - 1);
        });

        // Fotografía siguiente.
        next?.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();

            showComparisonImage(currentIndex + 1);
        });

        // Inicializar cada galería de manera independiente.
        showComparisonImage(currentIndex);
    });

    /* =========================================================
       ESTADO INICIAL
       ========================================================= */

    showHeroSlide(heroIndex);

    console.log(
        "SublimArts: JavaScript cargado correctamente."
    );
});


/* =========================================================
   SUBLIMARTS — INTERACCIÓN FINAL DE PERSONALIZA
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const pista = document.querySelector(".personaliza-pista");

    if (!pista) return;

    const cards = [
        ...pista.querySelectorAll(".personaliza-card")
    ];

    if (!cards.length) return;

    pista.setAttribute("tabindex", "0");

    pista.setAttribute(
        "aria-label",
        "Opciones para personalizar tu cuadro"
    );

    pista.addEventListener("keydown", (event) => {
        if (
            event.key !== "ArrowLeft" &&
            event.key !== "ArrowRight"
        ) {
            return;
        }

        event.preventDefault();

        const direction =
            event.key === "ArrowRight" ? 1 : -1;

        const currentLeft = pista.scrollLeft;

        const nearest = cards.reduce((best, card) => {
            const distance = Math.abs(
                card.offsetLeft - currentLeft
            );

            const bestDistance = Math.abs(
                best.offsetLeft - currentLeft
            );

            return distance < bestDistance ? card : best;
        }, cards[0]);

        const index = cards.indexOf(nearest);

        const nextIndex = Math.max(
            0,
            Math.min(
                cards.length - 1,
                index + direction
            )
        );

        pista.scrollTo({
            left: cards[nextIndex].offsetLeft,
            behavior: window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
                ? "auto"
                : "smooth"
        });
    });
});
