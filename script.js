/* =====================================================
   script.js: all interactive behavior of the portfolio.
   ===================================================== */
(() => {
  'use strict';

  /* ---------- 1. Grab the page elements we need ---------- */
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');   // hamburger button
  const menu   = document.getElementById('nav-menu');     // the menu list
  const links  = menu.querySelectorAll('a');              // all menu links

  /* ---------- 2. MOBILE MENU ---------- */
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  links.forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- 3. HEADER BORDER & ACTIVE NAV ON SCROLL ---------- */
  const trackedSections = ['home', 'about', 'projects', 'skills', 'certificates', 'contact']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const updateActiveNav = () => {
    const scrollPos = window.scrollY + header.offsetHeight + 120;
    let currentId = trackedSections[0]?.id || 'home';

    for (const sec of trackedSections) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }

    links.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + currentId);
    });
  };

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
    updateActiveNav();
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateActiveNav);

  /* ---------- 4. VISIBLE FADE IN / FADE OUT ON SCROLL ---------- */
  const fadeItems = [...document.querySelectorAll('.fade-item')];
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    fadeItems.forEach(el => el.classList.add('is-visible'));
  } else {
    const fadeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          entry.target.classList.toggle('is-visible', entry.isIntersecting);
        });
      },
      {
        threshold: 0.15,
        rootMargin: '-60px 0px -60px 0px'
      }
    );

    fadeItems.forEach(el => fadeObserver.observe(el));
  }

  /* ---------- 5. CERTIFICATES: CAROUSEL + CLICK TO VIEW ---------- */
  const track           = document.getElementById('cert-track');
  const prevBtn         = document.getElementById('cert-prev');
  const nextBtn         = document.getElementById('cert-next');
  const lightbox        = document.getElementById('lightbox');
  const lightboxImg     = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  const updateCertArrows = () => {
    if (!track || !prevBtn || !nextBtn) return;
    prevBtn.disabled = track.scrollLeft <= 2;
    nextBtn.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };

  if (track && prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -track.clientWidth * 0.75, behavior: 'smooth' });
    });
    nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: track.clientWidth * 0.75, behavior: 'smooth' });
    });
    track.addEventListener('scroll', updateCertArrows, { passive: true });
    window.addEventListener('resize', updateCertArrows);
    updateCertArrows();
  }

  // Show a placeholder if a certificate image fails to load
  document.querySelectorAll('.cert-open img').forEach(img => {
    const showPlaceholder = () => {
      const box = document.createElement('div');
      box.className = 'cert-missing';
      box.textContent = 'Certificate image';
      img.replaceWith(box);
    };
    img.addEventListener('error', showPlaceholder);
    if (img.complete && img.naturalWidth === 0) showPlaceholder();
  });

  // Click a certificate to view the image in a popup
  if (lightbox && lightboxImg && lightboxCaption) {
    document.querySelectorAll('.cert-open').forEach(button => {
      button.addEventListener('click', () => {
        const thumb = button.querySelector('img');
        if (!thumb) return;
        // Uses data-full (higher-res image) if you add one, otherwise the thumbnail
        lightboxImg.src = button.dataset.full || thumb.src;
        lightboxImg.alt = (button.dataset.title || '') + ' certificate';
        lightboxCaption.textContent = button.dataset.title || '';
        lightbox.showModal();
      });
    });

    lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());

    // Click on the dark area outside the popup closes it
    lightbox.addEventListener('click', e => {
      const r = lightbox.getBoundingClientRect();
      const outside = e.clientX < r.left || e.clientX > r.right ||
                      e.clientY < r.top  || e.clientY > r.bottom;
      if (outside) lightbox.close();
    });

    lightbox.addEventListener('close', () => { lightboxImg.src = ''; });
  }

  /* ---------- 6. DARK / LIGHT MODE ---------- */
  const root        = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');

  const updateThemeLabel = () => {
    const isDark = root.dataset.theme === 'dark';
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  };

  updateThemeLabel();
  themeToggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    updateThemeLabel();
  });

  /* ---------- 7. FOOTER YEAR ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
