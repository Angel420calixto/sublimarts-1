
/* ============================================================
   SUBLIMARTS
   JAVASCRIPT — SERVICIO DE LICENCIATURA
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {

    /* ========================================================
       MENÚ MÓVIL
       ======================================================== */

    const menuButton = document.getElementById("menu-button");
    const mainNav = document.getElementById("main-nav");

    function closeMenu() {
        if (!menuButton || !mainNav) return;

        menuButton.classList.remove("active");
        mainNav.classList.remove("open");

        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Abrir menú");

        document.body.classList.remove("menu-open");
    }

    if (menuButton && mainNav) {

        menuButton.addEventListener("click", () => {

            const isOpen = mainNav.classList.toggle("open");

            menuButton.classList.toggle("active", isOpen);

            menuButton.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuButton.setAttribute(
                "aria-label",
                isOpen ? "Cerrar menú" : "Abrir menú"
            );

            document.body.classList.toggle("menu-open", isOpen);

        });

        /* Cerrar al seleccionar un enlace */

        mainNav.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", () => {
                closeMenu();
            });

        });

        /* Cerrar al pulsar Escape */

        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {
                closeMenu();
                closeDropdowns();
            }

        });

        /* Cerrar si se vuelve a escritorio */

        window.addEventListener("resize", () => {

            if (window.innerWidth > 760) {
                closeMenu();
            }

        });

    }


    /* ========================================================
       SUBMENÚ DESPLEGABLE
       ======================================================== */

    const dropdowns = document.querySelectorAll(".nav-dropdown");

    function closeDropdowns(except = null) {

        dropdowns.forEach(dropdown => {

            if (dropdown === except) return;

            dropdown.classList.remove("open");

            const button = dropdown.querySelector("button");

            if (button) {
                button.setAttribute("aria-expanded", "false");
            }

        });

    }

    dropdowns.forEach(dropdown => {

        const button = dropdown.querySelector("button");

        if (!button) return;

        button.addEventListener("click", event => {

            event.preventDefault();

            const willOpen = !dropdown.classList.contains("open");

            closeDropdowns(dropdown);

            dropdown.classList.toggle("open", willOpen);

            button.setAttribute(
                "aria-expanded",
                String(willOpen)
            );

        });

    });

    document.addEventListener("click", event => {

        const clickedInsideDropdown = event.target.closest(".nav-dropdown");

        if (!clickedInsideDropdown) {
            closeDropdowns();
        }

    });


    /* ========================================================
       WHATSAPP
       ======================================================== */

    /*
       IMPORTANTE:
       Reemplaza este valor por tu número real de WhatsApp.

       Formato internacional:
       569XXXXXXXX

       No agregues +, espacios ni guiones.
    */

    const WHATSAPP_NUMBER = "569XXXXXXXX";

    const whatsappLinks = document.querySelectorAll(".wa-link");

    whatsappLinks.forEach(link => {

        const message = link.dataset.message ||
            "Hola SublimArts, quisiera consultar por sus servicios.";

        const encodedMessage = encodeURIComponent(message);

        link.href =
            `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

        link.target = "_blank";
        link.rel = "noopener noreferrer";

    });


    /* ========================================================
       FAQ: PERMITIR UNA PREGUNTA ABIERTA A LA VEZ
       ======================================================== */

    const faqItems = document.querySelectorAll(".faq-item");

    faqItems.forEach(item => {

        item.addEventListener("toggle", () => {

            if (!item.open) return;

            faqItems.forEach(otherItem => {

                if (otherItem !== item) {
                    otherItem.open = false;
                }

            });

        });

    });


    /* ========================================================
       AÑO AUTOMÁTICO EN EL FOOTER
       ======================================================== */

    const footerYear = document.querySelector(".footer-bottom");

    if (footerYear) {

        const currentYear = new Date().getFullYear();

        footerYear.innerHTML = footerYear.innerHTML.replace(
            /©\s*\d{4}/,
            `© ${currentYear}`
        );

    }

});
