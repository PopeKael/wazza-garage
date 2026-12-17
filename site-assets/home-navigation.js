(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // 1. Brand click scrolls cleanly to top on home
  const brand = document.querySelector('.brand');
  let brandClicks = 0;
  let brandTimer = 0;
  brand?.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (location.pathname !== '/' && location.pathname !== '/index.html') return;
    event.preventDefault();
    history.replaceState(history.state, '', '/');
    window.scrollTo({ top: 0, left: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    brandClicks += 1;
    clearTimeout(brandTimer);
    brandTimer = setTimeout(() => { brandClicks = 0; }, 900);
    if (brandClicks >= 3) {
      brandClicks = 0;
      toggleXray();
    }
  });

  // 2. Progressive mobile navigation drawer
  const header = document.querySelector('.site-header');
  const toggle = header?.querySelector('.nav-toggle');
  const nav = header?.querySelector('nav');
  if (header && toggle && nav) {
    header.dataset.navEnhanced = 'true';
    const setOpen = (open) => {
      header.dataset.navOpen = String(open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setOpen(header.dataset.navOpen !== 'true'));
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header.dataset.navOpen === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  // 3. Desktop hero "Inspection Lamp" cursor spotlight
  const hero = document.querySelector('.cinematic-home .hero');
  if (hero && finePointer && !prefersReducedMotion) {
    let raf = 0;
    let px = 50;
    let py = 36;
    const paint = () => {
      raf = 0;
      hero.style.setProperty('--mx', px.toFixed(1) + '%');
      hero.style.setProperty('--my', py.toFixed(1) + '%');
    };
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      px = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
      py = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      px = 50;
      py = 36;
      if (!raf) raf = requestAnimationFrame(paint);
    });
  }

  // 4. Blueprint X-Ray Easter egg mode
  const xrayBtn = document.querySelector('[data-xray-toggle]');
  function toggleXray() {
    const active = document.body.classList.toggle('xray-mode');
    if (xrayBtn) xrayBtn.setAttribute('aria-pressed', String(active));
  }
  xrayBtn?.addEventListener('click', toggleXray);

  // 5. Closing section "Leave the lights on" lamp toggle
  const lampBtn = document.querySelector('[data-lamp-toggle]');
  const closing = document.getElementById('closing');
  lampBtn?.addEventListener('click', () => {
    if (!closing) return;
    const isOff = closing.classList.toggle('lamp-off');
    lampBtn.setAttribute('aria-pressed', String(!isOff));
    const label = lampBtn.querySelector('[data-lamp-label]');
    if (label) label.textContent = isOff ? 'OFF' : 'ON';
  });

  // 6. Sticky section rail active spy
  const railLinks = Array.from(document.querySelectorAll('.section-rail a[href^="#"]'));
  if (railLinks.length && 'IntersectionObserver' in window) {
    const map = new Map();
    railLinks.forEach((a) => {
      const target = document.getElementById(a.getAttribute('href').slice(1));
      if (target) map.set(target, a);
    });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        railLinks.forEach((a) => a.removeAttribute('data-active'));
        const activeLink = map.get(entry.target);
        if (activeLink) activeLink.dataset.active = 'true';
      });
    }, { rootMargin: '-18% 0px -62% 0px', threshold: 0 });
    map.forEach((_, el) => observer.observe(el));
  }

  // 7. Workshop Screening Room — tabs, thumbnail fallback, featured projector & click-to-play
  const screening = document.getElementById('field-notes');
  if (screening) {
    const stageVisual = screening.querySelector('.screening-visual');
    const stageImg = stageVisual?.querySelector('img');
    const stagePlay = stageVisual?.querySelector('.screening-play');
    const stageCat = screening.querySelector('.screening-category');
    const stageTitle = screening.querySelector('.screening-title');
    const stageDesc = screening.querySelector('.screening-desc');
    const tabs = Array.from(screening.querySelectorAll('.film-tab'));
    const reels = Array.from(screening.querySelectorAll('.video-entry'));
    let activeVideoId = reels[0]?.dataset.videoId || '';

    const bindThumbFallback = (img, id) => {
      if (!img || !id) return;
      const fallback = () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = 'true';
        img.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
      };
      img.addEventListener('error', fallback);
      if (img.complete && img.naturalWidth <= 120) fallback();
      img.addEventListener('load', () => {
        if (img.naturalWidth <= 120) fallback();
      });
    };

    const mountPlayer = (container, id, title) => {
      const frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      frame.title = title;
      frame.loading = 'lazy';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      frame.allowFullscreen = true;
      container.replaceChildren(frame);
      container.classList.add('is-playing');
    };

    const loadReel = (reel, autoplay = false) => {
      if (!stageVisual || !reel) return;
      const id = reel.dataset.videoId;
      const title = reel.querySelector('h3')?.textContent?.trim() || 'Workshop film';
      const cat = reel.querySelector('.video-category')?.textContent?.trim() || '';
      const desc = reel.querySelector('p')?.textContent?.trim() || '';
      const thumb = reel.querySelector('.video-visual img')?.currentSrc || ('https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg');
      activeVideoId = id;
      reels.forEach((r) => r.classList.toggle('is-selected', r === reel));
      if (stageCat) stageCat.textContent = cat;
      if (stageTitle) stageTitle.textContent = title;
      if (stageDesc) stageDesc.textContent = desc;
      if (autoplay) {
        mountPlayer(stageVisual, id, title);
      } else {
        stageVisual.classList.remove('is-playing');
        const img = document.createElement('img');
        img.src = thumb;
        img.alt = 'Thumbnail for ' + title;
        img.decoding = 'async';
        bindThumbFallback(img, id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'screening-play';
        btn.setAttribute('aria-label', 'Play ' + title);
        btn.innerHTML = '<span aria-hidden="true">▶</span>';
        btn.addEventListener('click', () => mountPlayer(stageVisual, id, title));
        stageVisual.replaceChildren(img, btn);
      }
    };

    if (stageImg && activeVideoId) bindThumbFallback(stageImg, activeVideoId);
    stagePlay?.addEventListener('click', () => {
      if (activeVideoId && stageVisual) mountPlayer(stageVisual, activeVideoId, stageTitle?.textContent || 'Workshop film');
    });

    reels.forEach((reel) => {
      const id = reel.dataset.videoId;
      const img = reel.querySelector('.video-visual img');
      bindThumbFallback(img, id);
      const btn = reel.querySelector('.video-play');
      btn?.addEventListener('click', () => {
        if (stageVisual) {
          loadReel(reel, true);
          stageVisual.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
        } else {
          const visual = reel.querySelector('.video-visual');
          if (visual) mountPlayer(visual, id, reel.querySelector('h3')?.textContent || 'Workshop film');
        }
      });
    });

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const group = tab.dataset.filter;
        tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
        reels.forEach((reel) => {
          const show = group === 'all' || reel.dataset.group === group;
          reel.hidden = !show;
        });
        const firstVisible = reels.find((r) => !r.hidden);
        if (firstVisible && (!activeVideoId || reels.find((r) => r.dataset.videoId === activeVideoId)?.hidden)) {
          loadReel(firstVisible, false);
        }
      });
    });
  }
})();
