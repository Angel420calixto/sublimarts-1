
(() => {
  'use strict';

  const WHATSAPP_NUMBER = '56982045756';

  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  const lightbox = document.getElementById('lightbox');

  const cards = Array.from(
    document.querySelectorAll('.art-card')
  );

  if (!cards.length) return;

  const lightboxImage = lightbox?.querySelector(
    '.lightbox-figure img'
  );

  const lightboxCaption = lightbox?.querySelector(
    'figcaption'
  );

  const counter = lightbox?.querySelector(
    '.lightbox-counter'
  );

  const quoteLink = lightbox?.querySelector(
    '.lightbox-quote'
  );

  const closeButton = lightbox?.querySelector(
    '.lightbox-close'
  );

  const previousButton = lightbox?.querySelector(
    '.lightbox-prev'
  );

  const nextButton = lightbox?.querySelector(
    '.lightbox-next'
  );

  let activeIndex = 0;
  let lastFocusedElement = null;
  let touchStartX = 0;


  /* =====================================
     MENÚ MÓVIL
  ===================================== */

  function closeMenu() {

    if (!menuButton || !nav) return;

    nav.classList.remove('is-open');

    menuButton.setAttribute(
      'aria-expanded',
      'false'
    );

    menuButton.setAttribute(
      'aria-label',
      'Abrir menú'
    );

  }

  if (menuButton && nav) {

    menuButton.addEventListener('click', () => {

      const isOpen = nav.classList.toggle(
        'is-open'
      );

      menuButton.setAttribute(
        'aria-expanded',
        String(isOpen)
      );

      menuButton.setAttribute(
        'aria-label',
        isOpen ? 'Cerrar menú' : 'Abrir menú'
      );

    });

    nav.querySelectorAll('a').forEach(link => {

      link.addEventListener('click', closeMenu);

    });

    document.addEventListener('click', event => {

      if (
        !nav.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        closeMenu();
      }

    });

    document.addEventListener('keydown', event => {

      if (event.key === 'Escape') {
        closeMenu();
      }

    });

  }


  /* =====================================
     CONTROLES DE GALERÍAS
  ===================================== */

  document.querySelectorAll('[data-scroll]').forEach(button => {

    button.addEventListener('click', () => {

      const track = document.getElementById(
        button.dataset.scroll
      );

      if (!track) return;

      const direction = Number(
        button.dataset.direction || 1
      );

      const distance = Math.max(
        track.clientWidth * 0.78,
        280
      );

      track.scrollBy({
        left: direction * distance,
        behavior: 'smooth'
      });

    });

  });


  /* =====================================
     ELEMENTOS DEL VISOR
  ===================================== */

  // Las imágenes permanecen definidas en el HTML.
  // JavaScript solamente lee sus rutas y descripciones.

  const items = cards.map(card => {

    const image = card.querySelector('img');

    return {

      src:
        card.dataset.full ||
        image?.currentSrc ||
        image?.src ||
        '',

      title:
        card.dataset.title ||
        image?.alt ||
        'Cuadro SublimArts',

      alt:
        image?.alt ||
        card.dataset.title ||
        'Cuadro en aluminio seccionado'

    };

  });


  /* =====================================
     ACTUALIZAR VISOR
  ===================================== */

  function updateLightbox() {

    const item = items[activeIndex];

    if (
      !item ||
      !lightboxImage ||
      !lightboxCaption ||
      !counter ||
      !quoteLink
    ) {
      return;
    }

    lightboxImage.src = item.src;

    lightboxImage.alt = item.alt;

    lightboxCaption.textContent = item.title;

    counter.textContent =
      `${String(activeIndex + 1).padStart(2, '0')} / ` +
      `${String(items.length).padStart(2, '0')}`;

    const message =
      `Hola SublimArts, quiero cotizar este diseño: ${item.title}.`;

    quoteLink.href =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  }


  /* =====================================
     ABRIR VISOR
  ===================================== */

  function openLightbox(index) {

    if (!lightbox) return;

    activeIndex = index;

    lastFocusedElement = document.activeElement;

    updateLightbox();

    lightbox.classList.add('is-open');

    lightbox.setAttribute(
      'aria-hidden',
      'false'
    );

    document.body.classList.add('no-scroll');

    closeButton?.focus();

  }


  /* =====================================
     CERRAR VISOR
  ===================================== */

  function closeLightbox() {

    if (!lightbox) return;

    lightbox.classList.remove('is-open');

    lightbox.setAttribute(
      'aria-hidden',
      'true'
    );

    document.body.classList.remove('no-scroll');

    lightboxImage?.removeAttribute('src');

    lastFocusedElement?.focus?.();

  }


  /* =====================================
     NAVEGACIÓN ENTRE CUADROS
  ===================================== */

  function moveLightbox(step) {

    if (!items.length) return;

    activeIndex =
      (activeIndex + step + items.length) %
      items.length;

    updateLightbox();

  }


  /* =====================================
     EVENTOS DE LAS TARJETAS
  ===================================== */

  cards.forEach((card, index) => {

    card.addEventListener('click', () => {

      openLightbox(index);

    });

  });


  /* =====================================
     BOTONES DEL VISOR
  ===================================== */

  closeButton?.addEventListener(
    'click',
    closeLightbox
  );

  previousButton?.addEventListener(
    'click',
    () => moveLightbox(-1)
  );

  nextButton?.addEventListener(
    'click',
    () => moveLightbox(1)
  );


  /* =====================================
     CERRAR AL PULSAR FUERA DE LA IMAGEN
  ===================================== */

  lightbox?.addEventListener('click', event => {

    if (event.target === lightbox) {

      closeLightbox();

    }

  });


  /* =====================================
     GESTOS TÁCTILES
  ===================================== */

  lightbox?.addEventListener(
    'touchstart',
    event => {

      touchStartX =
        event.changedTouches[0].screenX;

    },
    { passive: true }
  );

  lightbox?.addEventListener(
    'touchend',
    event => {

      const delta =
        event.changedTouches[0].screenX -
        touchStartX;

      if (Math.abs(delta) > 55) {

        moveLightbox(
          delta < 0 ? 1 : -1
        );

      }

    },
    { passive: true }
  );


  /* =====================================
     TECLADO Y CONTROL DE FOCO
  ===================================== */

  document.addEventListener('keydown', event => {

    if (!lightbox?.classList.contains('is-open')) {
      return;
    }

    if (event.key === 'Escape') {
      closeLightbox();
    }

    if (event.key === 'ArrowRight') {
      moveLightbox(1);
    }

    if (event.key === 'ArrowLeft') {
      moveLightbox(-1);
    }

    if (event.key === 'Tab') {

      const focusable = Array.from(
        lightbox.querySelectorAll('button, a[href]')
      ).filter(element => !element.disabled);

      const first = focusable[0];

      const last = focusable[
        focusable.length - 1
      ];

      if (
        event.shiftKey &&
        document.activeElement === first
      ) {

        event.preventDefault();

        last?.focus();

      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {

        event.preventDefault();

        first?.focus();

      }

    }

  });


  /* =====================================
     ANIMACIONES DE ENTRADA
  ===================================== */

  const revealItems =
    document.querySelectorAll('.reveal');

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (
    'IntersectionObserver' in window &&
    !reduceMotion
  ) {

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add(
              'is-visible'
            );

            currentObserver.unobserve(
              entry.target
            );

          }

        });

      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -25px 0px'
      }
    );

    revealItems.forEach(item => {

      observer.observe(item);

    });

  } else {

    revealItems.forEach(item => {

      item.classList.add('is-visible');

    });

  }


  /* =====================================
     AÑO AUTOMÁTICO DEL FOOTER
  ===================================== */

  const year = document.getElementById('year');

  if (year) {

    year.textContent = new Date().getFullYear();

  }

})();
