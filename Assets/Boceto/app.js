/* FIERA / Plain JavaScript. All form data and uploaded photos stay in this tab. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const header = $('#site-header');
  const mediaReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = mediaReduced.matches;
  let userPaused = false;
  let paused = reduced;
  let pointerX = innerWidth * .71, pointerY = innerHeight * .35;
  let currentX = pointerX, currentY = pointerY;
  let pageY = window.scrollY;
  let documentHeight = document.documentElement.scrollHeight;
  let rafId = 0, lastFrame = 0, animationTime = 0;
  const hero = $('.hero');
  const heroArt = $('.hero-art');
  const progress = $('#reading-progress');
  const canvas = $('#grid-canvas');
  const ctx = canvas.getContext('2d', { alpha: true });
  let width = innerWidth, height = innerHeight;
  let dpr = Math.min(devicePixelRatio || 1, 1.6);

  // Real content stays visible if IntersectionObserver is not available.
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -35px 0px', threshold: .06 });
    $$('.reveal').forEach(element => revealObserver.observe(element));
    document.documentElement.classList.add('js');
  }

  function notify(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => toast.classList.remove('visible'), 4600);
  }

  // Native scrolling: no scroll hijacking and no large pinned sections.
  const sections = $$('main > section[id]');
  const desktopLinks = $$('.desktop-nav a');
  let scrollQueued = false;
  function updateScroll() {
    scrollQueued = false;
    pageY = window.scrollY;
    const total = Math.max(1, documentHeight - innerHeight);
    const fraction = Math.min(1, Math.max(0, pageY / total));
    progress.style.transform = `scaleX(${fraction})`;
    $('.progress-label').textContent = `${String(Math.round(fraction * 100)).padStart(2, '0')}%`;
    header.classList.toggle('scrolled', pageY > 35);
    if (!paused) {
      heroArt.style.setProperty('--hero-shift', `${Math.min(pageY * .055, 45)}px`);
    }
    let current = 'inicio';
    sections.forEach(section => {
      if (section.getBoundingClientRect().top <= innerHeight * .38) current = section.id;
    });
    desktopLinks.forEach(link => {
      const active = link.hash === `#${current}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (paused) drawGrid(0);
  }
  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      documentHeight = document.documentElement.scrollHeight;
      updateScroll();
    }).observe(document.body);
  }

  const mobileNav = $('#mobile-nav');
  const menuButton = $('#menu-toggle');
  function closeMenu(returnFocus = false) {
    mobileNav.hidden = true;
    mobileNav.classList.remove('open');
    header.classList.remove('menu-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir men\u00fa');
    $('use', menuButton).setAttribute('href', '#i-menu');
    if (returnFocus) menuButton.focus();
  }
  menuButton.addEventListener('click', () => {
    const opening = menuButton.getAttribute('aria-expanded') !== 'true';
    if (!opening) return closeMenu();
    mobileNav.hidden = false;
    mobileNav.classList.add('open');
    header.classList.add('menu-open');
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Cerrar men\u00fa');
    $('use', menuButton).setAttribute('href', '#i-x');
  });
  $$('#mobile-nav a').forEach(a => a.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobileNav.hidden) closeMenu(true);
  });
  document.addEventListener('click', event => {
    if (!mobileNav.hidden && !header.contains(event.target)) closeMenu();
  });

  // Service links set the corresponding value in the contact form.
  $$('[data-service]').forEach(link => link.addEventListener('click', () => {
    $('#contact-service').value = link.dataset.service;
  }));

  // Modal portfolios use native dialog focus trapping and Escape handling.
  const dialogs = $$('.dialog');
  function openDialog(dialog) {
    document.body.classList.add('dialog-open');
    dialog.showModal();
  }
  dialogs.forEach(dialog => {
    $('[data-close-dialog]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
  });
  $$('[data-project]').forEach(button => button.addEventListener('click', () => {
    $('#portfolio-title').textContent = `Marca ${String(button.dataset.project).padStart(2, '0')} / Portfolio`;
    openDialog($('#portfolio-dialog'));
  }));

  // Try team photos locally. No upload, network request, persistence, or tracking.
  const objectUrls = new Map();
  $$('[data-upload]').forEach(button => {
    button.addEventListener('click', () => $(`#photo-${button.dataset.upload}`).click());
  });
  $$('input[type="file"]').forEach(input => input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      notify('Eleg\u00ed una imagen JPG, PNG o WebP.');
      input.value = '';
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      notify('La foto es muy grande. Prob\u00e1 con una imagen de menos de 12 MB.');
      input.value = '';
      return;
    }
    const slot = input.id.replace('photo-', '');
    const preview = $(`[data-photo-preview="${slot}"]`);
    const oldUrl = objectUrls.get(slot);
    const nextUrl = URL.createObjectURL(file);
    preview.onload = () => {
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      preview.hidden = false;
      const container = preview.closest('.team-photo, .portrait');
      const note = $('.portrait-note', container);
      if (note) note.textContent = 'FOTO LOCAL';
      const caption = $('.photo-caption > span', container);
      if (caption) caption.textContent = 'FOTO LOCAL / VISTA PREVIA';
      notify('Foto lista. Solo se ve en esta pesta\u00f1a; no se subi\u00f3 a ning\u00fan sitio.');
    };
    preview.onerror = () => {
      URL.revokeObjectURL(nextUrl);
      preview.hidden = true;
      notify('No pudimos abrir esa imagen. Prob\u00e1 con otra foto.');
    };
    preview.src = nextUrl;
    objectUrls.set(slot, nextUrl);
  }));
  window.addEventListener('pagehide', () => {
    objectUrls.forEach(url => URL.revokeObjectURL(url));
  });

  // Demo contact form: prepare a message. Never claim a real send occurred.
  $('#contact-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const get = key => String(data.get(key) || '').trim();
    $('#brief-output').value = [
      '\u00a1Hola, Fiera!',
      '',
      `Soy ${get('nombre')}${get('marca') ? `, de ${get('marca')}` : ''}.`,
      `Me interesa: ${get('servicio')}.`,
      '',
      get('mensaje'),
      '',
      `Mi email: ${get('email')}`,
      '',
      '--- Vista previa. Este mensaje no fue enviado. ---'
    ].join('\n');
    $('#copy-status').textContent = '';
    openDialog($('#brief-dialog'));
  });
  $('#copy-brief').addEventListener('click', async () => {
    const output = $('#brief-output');
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(output.value);
      } else {
        output.focus(); output.select();
        if (!document.execCommand('copy')) throw new Error('Clipboard unavailable');
      }
      $('#copy-status').textContent = 'Copiado. No se envi\u00f3 ning\u00fan mensaje.';
    } catch (_) {
      output.focus(); output.select();
      $('#copy-status').textContent = 'Texto seleccionado. Us\u00e1 Ctrl+C o Cmd+C para copiar.';
    }
  });

  // Ambient, gently warped grid inspired by the user's reference.
  // A capped pixel ratio and 30fps keep the prototype light on mobile.
  function resizeCanvas() {
    width = innerWidth; height = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    currentX = Math.min(currentX, width); currentY = Math.min(currentY, height);
    if (innerWidth > 640) closeMenu();
    drawGrid(animationTime);
    documentHeight = document.documentElement.scrollHeight;
    updateScroll();
  }
  function drawGrid(time) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const gap = width < 640 ? 68 : 86;
    const phase = paused ? 0 : time * .00016;
    const scrollOffset = paused ? 0 : (pageY * .10) % gap;
    const amp = width < 640 ? 6 : 10;
    const gradient = ctx.createRadialGradient(currentX, currentY, 20, currentX, currentY, Math.max(width * .75, 600));
    gradient.addColorStop(0, 'rgba(255,194,14,0.20)');
    gradient.addColorStop(.42, 'rgba(255,194,14,0.085)');
    gradient.addColorStop(1, 'rgba(230,230,218,0.035)');
    ctx.strokeStyle = gradient; ctx.lineWidth = .75;
    ctx.beginPath();
    for (let x = -gap; x <= width + gap; x += gap) {
      for (let y = -gap; y <= height + gap; y += 24) {
        const waveX = Math.sin(y * .004 + phase + x * .0015) * amp;
        const px = x + waveX;
        if (y === -gap) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
    }
    for (let y = -gap - scrollOffset; y <= height + gap; y += gap) {
      let started = false;
      for (let x = -gap; x <= width + gap; x += 24) {
        const waveY = Math.sin(x * .004 + phase * .75 + y * .002) * amp;
        if (!started) { ctx.moveTo(x, y + waveY); started = true; }
        else ctx.lineTo(x, y + waveY);
      }
    }
    ctx.stroke();
  }
  function frame(now) {
    rafId = 0;
    if (document.hidden || paused) return;
    if (now - lastFrame > 32) {
      animationTime += Math.min(now - lastFrame, 50);
      lastFrame = now;
      currentX += (pointerX - currentX) * .045;
      currentY += (pointerY - currentY) * .045;
      drawGrid(animationTime);
    }
    rafId = requestAnimationFrame(frame);
  }
  function startAnimation() {
    if (!paused && !document.hidden && !rafId) {
      lastFrame = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }
  function applyMotionState() {
    paused = reduced || userPaused;
    document.body.classList.toggle('motion-paused', paused);
    $$('[data-motion-toggle]').forEach(button => {
      button.setAttribute('aria-pressed', String(paused));
      button.setAttribute('aria-label', paused ? 'Activar animaciones' : 'Pausar animaciones');
      const use = $('use', button);
      if (use) use.setAttribute('href', paused ? '#i-play' : '#i-pause');
      const long = $('.motion-status', button), short = $('.motion-short', button);
      if (long) long.textContent = paused ? 'Movimiento pausado' : 'Pausar movimiento';
      if (short) short.textContent = paused ? 'Pausado' : 'Movimiento';
      if (reduced) {
        button.setAttribute('aria-label', 'Movimiento reducido por tu preferencia del sistema');
        button.setAttribute('title', 'Para activar movimiento, cambi\u00e1 la preferencia de movimiento reducido de tu sistema.');
      } else button.removeAttribute('title');
    });
    if (paused) {
      cancelAnimationFrame(rafId); rafId = 0;
      heroArt.style.setProperty('--hero-shift', '0px');
      heroArt.style.setProperty('--art-x', '0px');
      heroArt.style.setProperty('--art-y', '0px');
      drawGrid(0);
    } else startAnimation();
  }
  $$('[data-motion-toggle]').forEach(button => button.addEventListener('click', () => {
    if (reduced) return notify('El movimiento est\u00e1 reducido por la preferencia de accesibilidad de tu sistema.');
    userPaused = !userPaused;
    applyMotionState();
  }));
  mediaReduced.addEventListener('change', event => {
    reduced = event.matches;
    applyMotionState();
  });
  window.addEventListener('pointermove', event => {
    if (paused || event.pointerType === 'touch') return;
    pointerX = event.clientX; pointerY = event.clientY;
    if (pageY < hero.offsetHeight) {
      const box = heroArt.getBoundingClientRect();
      const dx = Math.max(-7, Math.min(7, (event.clientX - box.left - box.width / 2) * .018));
      const dy = Math.max(-6, Math.min(6, (event.clientY - box.top - box.height / 2) * .018));
      heroArt.style.setProperty('--art-x', `${dx}px`);
      heroArt.style.setProperty('--art-y', `${dy}px`);
    }
  }, { passive: true });
  window.addEventListener('resize', resizeCanvas, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(rafId); rafId = 0; }
    else startAnimation();
  });
  resizeCanvas();
  applyMotionState();
  updateScroll();
})();
