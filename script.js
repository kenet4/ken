(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('nav-menu');
  const links = menu.querySelectorAll('a');

  // Mobile menu
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  links.forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') setMenu(false);
  });

  // Active nav highlighting & header border on scroll
  const sections = ['home', 'about', 'projects', 'skills', 'certificates', 'contact']
    .map(id => document.getElementById(id));

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
    const scrollPos = window.scrollY + header.offsetHeight + 120;
    let activeId = 'home';

    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) activeId = sec.id;
    }

    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`));
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  // Scroll fade animations
  const fadeItems = document.querySelectorAll('.fade-item');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    fadeItems.forEach(el => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting));
    }, { threshold: 0.15, rootMargin: '-60px 0px -60px 0px' });

    fadeItems.forEach(el => observer.observe(el));
  }

  // Certificates carousel & lightbox
  const track = document.getElementById('cert-track');
  const prevBtn = document.getElementById('cert-prev');
  const nextBtn = document.getElementById('cert-next');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  const updateArrows = () => {
    prevBtn.disabled = track.scrollLeft <= 2;
    nextBtn.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };

  prevBtn.addEventListener('click', () => track.scrollBy({ left: -track.clientWidth * 0.75, behavior: 'smooth' }));
  nextBtn.addEventListener('click', () => track.scrollBy({ left: track.clientWidth * 0.75, behavior: 'smooth' }));
  track.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);
  updateArrows();

  document.querySelectorAll('.cert-open').forEach(btn => {
    const img = btn.querySelector('img');

    const handleBrokenImg = () => {
      const box = document.createElement('div');
      box.className = 'cert-missing';
      box.textContent = 'Certificate image';
      img.replaceWith(box);
    };

    img.addEventListener('error', handleBrokenImg);
    if (img.complete && img.naturalWidth === 0) handleBrokenImg();

    btn.addEventListener('click', () => {
      const currentImg = btn.querySelector('img');
      if (!currentImg) return;
      lightboxImg.src = btn.dataset.full || currentImg.src;
      lightboxImg.alt = `${btn.dataset.title} certificate`;
      lightboxCaption.textContent = btn.dataset.title;
      lightbox.showModal();
    });
  });

  lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('close', () => { lightboxImg.src = ''; });

  // Theme toggle
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');

  const syncThemeLabel = () => {
    const isDark = root.dataset.theme === 'dark';
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  };

  syncThemeLabel();
  themeToggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncThemeLabel();
  });

  // Footer year
  document.getElementById('year').textContent = new Date().getFullYear();
})(); 
