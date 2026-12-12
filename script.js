(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const intro = $('#introScreen');
  const envelope = $('#envelope');
  const openButton = $('#openInvite');
  const header = $('#siteHeader');
  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenu');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Envelope opening: a short pause lets the letter rise before the invitation appears.
  openButton.addEventListener('click', () => {
    openButton.disabled = true;
    envelope.classList.add('open');
    if (!reduceMotion) {
      setTimeout(() => intro.classList.add('is-opening'), 1050);
    } else {
      intro.classList.add('is-opening');
    }
    document.body.classList.remove('locked');
    setTimeout(() => intro.remove(), 2000);
    startPetals();
  });

  // Mobile navigation.
  menuToggle.addEventListener('click', () => {
    const opened = mobileMenu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(opened));
  });
  $$('#mobileMenu a').forEach(link => link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  // Reading progress and compact header.
  const progress = $('#progressBar');
  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
    header.classList.toggle('scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // Scroll reveal fallback works even if GSAP CDN is unavailable.
  document.documentElement.classList.add('js-ready');
  const revealElements = $$('.reveal, .reveal-scale');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -35px 0px' });
    revealElements.forEach((element, index) => {
      element.style.transitionDelay = `${(index % 4) * 90}ms`;
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(element => element.classList.add('is-visible'));
  }

  // GSAP adds more expressive entrance and parallax motion when its CDN is available.
  const initGSAP = () => {
    if (!window.gsap || !window.ScrollTrigger || reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-copy > *', { y: 28, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out', delay: .15 });
    gsap.from('.hero-photo-frame', { y: 55, opacity: 0, scale: .96, duration: 1.25, ease: 'power3.out', delay: .35 });
    gsap.utils.toArray('.story-collage figure, .gallery-item').forEach((item, i) => {
      gsap.fromTo(item, { y: 35 }, { y: -12, ease: 'none', scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: .7 } });
    });
    gsap.utils.toArray('.section-heading').forEach(heading => {
      gsap.from(heading, { y: 35, opacity: 0, duration: .9, ease: 'power2.out', scrollTrigger: { trigger: heading, start: 'top 86%' } });
    });
    gsap.from('.event-card', { y: 45, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.event-card', start: 'top 85%' } });
  };
  window.addEventListener('load', initGSAP, { once: true });
  if (document.readyState === 'complete') initGSAP();

  // Countdown uses India Standard Time (UTC+05:30).
  const eventDate = new Date('2026-12-27T12:00:00+05:30').getTime();
  const setCount = (id, value) => { const node = document.getElementById(id); if (node) node.textContent = String(value).padStart(2, '0'); };
  function updateCountdown() {
    let remaining = Math.max(0, eventDate - Date.now());
    const days = Math.floor(remaining / 86400000); remaining %= 86400000;
    const hours = Math.floor(remaining / 3600000); remaining %= 3600000;
    const minutes = Math.floor(remaining / 60000); remaining %= 60000;
    const seconds = Math.floor(remaining / 1000);
    setCount('days', days); setCount('hours', hours); setCount('minutes', minutes); setCount('seconds', seconds);
    if (eventDate <= Date.now()) $('.countdown').setAttribute('aria-label', 'The celebration day is here');
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Create a downloadable calendar invitation (.ics).
  const startUTC = '20261227T063000Z'; // 12:00 PM IST
  const endUTC = '20261227T083000Z';   // 2:00 PM IST (approximate event duration)
  const ics = [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tejasvi and Sarvesh//Engagement//EN','CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',`DTSTART:${startUTC}`,`DTEND:${endUTC}`,
    'SUMMARY:Engagement of Tejasvi Mankar and Sarvesh Tambe',
    'LOCATION:Nature Agro Resort, Kolhewadi Phata, Vadgaon Pan, Sangamner',
    'DESCRIPTION:Two hearts are getting ready to unite. We would love your presence.','END:VEVENT','END:VCALENDAR'
  ].join('\r\n');
  const calendarUrl = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  $('#calendarLink').href = calendarUrl;
  $('#calendarLink').download = 'Tejasvi-and-Sarvesh-Engagement.ics';

  // Gallery lightbox with keyboard and previous/next support.
  const galleryButtons = $$('.gallery-item');
  const lightbox = $('#lightbox');
  const lightboxImage = $('#lightboxImage');
  const lightboxCount = $('#lightboxCount');
  let activeImage = 0;
  const showImage = index => {
    activeImage = (index + galleryButtons.length) % galleryButtons.length;
    const button = galleryButtons[activeImage];
    lightboxImage.src = button.dataset.full;
    lightboxImage.alt = $('img', button).alt;
    lightboxCount.textContent = `${String(activeImage + 1).padStart(2, '0')} / ${String(galleryButtons.length).padStart(2, '0')}`;
  };
  const openLightbox = index => {
    showImage(index); lightbox.classList.add('active'); lightbox.setAttribute('aria-hidden', 'false'); document.body.classList.add('locked');
  };
  const closeLightbox = () => {
    lightbox.classList.remove('active'); lightbox.setAttribute('aria-hidden', 'true'); document.body.classList.remove('locked');
  };
  galleryButtons.forEach((button, index) => button.addEventListener('click', () => openLightbox(index)));
  $('#lightboxClose').addEventListener('click', closeLightbox);
  $('#lightboxPrev').addEventListener('click', () => showImage(activeImage - 1));
  $('#lightboxNext').addEventListener('click', () => showImage(activeImage + 1));
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('active')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') showImage(activeImage - 1);
    if (event.key === 'ArrowRight') showImage(activeImage + 1);
  });

  // A restrained petal drift, only after the invitation is opened.
  let petalTimer;
  function startPetals() {
    if (reduceMotion) return;
    const layer = $('#petalLayer');
    const spawn = () => {
      if (document.hidden) return;
      const petal = document.createElement('i');
      petal.className = 'petal';
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.setProperty('--drift', `${Math.random() * 180 - 90}px`);
      petal.style.animationDuration = `${7 + Math.random() * 7}s`;
      petal.style.opacity = `${.35 + Math.random() * .45}`;
      layer.appendChild(petal);
      setTimeout(() => petal.remove(), 15000);
    };
    for (let i = 0; i < 10; i++) setTimeout(spawn, i * 250);
    petalTimer = window.setInterval(spawn, 900);
  }
})();
