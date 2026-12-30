import type Lenis from 'lenis';
import { getCookie, type MotionMode } from '../utils/cookies';

type CleanupFn = () => void;

const SCRAMBLE_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789.-_/';

const SPOTLIGHT_SELECTOR = [
  '#about dl > div',
  '#skills article',
  '#experience article',
  '#projects [data-project-card]',
  '#education article',
  '#articles article',
  '#certificates article',
  '#recommendations [data-recommendation-card]',
  '#contact [data-contact-card]',
].join(', ');

let initialized = false;
let generation = 0;
let activeCleanups: CleanupFn[] = [];

function resolveMotionMode(): MotionMode {
  const attr = document.documentElement.dataset.motion;
  if (attr === 'off' || attr === 'reduced' || attr === 'full') {
    return attr;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'full';
}

const DESKTOP_FINE_MEDIA = '(min-width: 1024px) and (hover: hover) and (pointer: fine)';

function isFineDesktopPointer(): boolean {
  return window.matchMedia(DESKTOP_FINE_MEDIA).matches;
}

function isBelowViewport(el: Element, threshold = 0.94): boolean {
  return el.getBoundingClientRect().top > window.innerHeight * threshold;
}

function runCleanups(): void {
  const fns = activeCleanups;
  activeCleanups = [];
  for (let i = fns.length - 1; i >= 0; i -= 1) {
    try {
      fns[i]();
    } catch {
      // Isolate individual teardown errors
    }
  }
}

/**
 * Accessible word-mask splitter: keeps original text in `aria-label` so screen readers
 * never pause between word spans, and restores exact original DOM on revert.
 */
function splitHeadingWords(el: HTMLElement): { words: HTMLElement[]; revert: CleanupFn } {
  const originalText = el.textContent ?? '';
  const trimmed = originalText.trim();
  if (!trimmed) {
    return { words: [], revert: () => {} };
  }

  const hadAriaLabel = el.hasAttribute('aria-label');
  const prevAriaLabel = el.getAttribute('aria-label');

  el.setAttribute('aria-label', trimmed);
  const tokens = trimmed.split(/(\s+)/);
  const fragment = document.createDocumentFragment();
  const words: HTMLElement[] = [];

  for (const token of tokens) {
    if (/^\s+$/.test(token)) {
      fragment.appendChild(document.createTextNode(token));
    } else if (token.length > 0) {
      const mask = document.createElement('span');
      mask.className = 'kb-split-mask';
      mask.setAttribute('aria-hidden', 'true');

      const inner = document.createElement('span');
      inner.className = 'kb-split-word';
      inner.textContent = token;

      mask.appendChild(inner);
      fragment.appendChild(mask);
      words.push(inner);
    }
  }

  el.replaceChildren(fragment);

  const revert = () => {
    el.textContent = originalText;
    if (hadAriaLabel && prevAriaLabel !== null) {
      el.setAttribute('aria-label', prevAriaLabel);
    } else {
      el.removeAttribute('aria-label');
    }
  };

  return { words, revert };
}

/**
 * Updates Desktop Pipeline Rail (`01 checkout` .. `08 deploy`), SVG stroke-dashoffset,
 * and Mobile/Tablet Navbar suite progress (`X/8 suites · XX%`).
 */
function createPipelineUpdater(): () => void {
  const stageSections = Array.from(
    document.querySelectorAll<HTMLElement>('section[data-pipeline-stage]')
  );
  const railLine = document.querySelector<SVGPathElement>('[data-rail-line]');
  const railSummary = document.querySelector<HTMLElement>('[data-rail-summary]');
  const railLinks = new Map<string, HTMLAnchorElement>();

  document.querySelectorAll<HTMLAnchorElement>('[data-rail-stage]').forEach((link) => {
    const slug = link.dataset.railStage;
    if (slug) railLinks.set(slug, link);
  });

  const progressBar = document.getElementById('pipeline-progress-bar');
  const mobileSuiteEl = document.querySelector<HTMLElement>('[data-mobile-suite-status]');
  const mobileSuiteText = document.querySelector<HTMLElement>('[data-mobile-suite-text]');
  const suiteWord = mobileSuiteEl?.dataset.suiteWord ?? 'suites';
  const total = stageSections.length || 8;

  return () => {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollHeight)) : 0;
    const atBottom = scrollHeight > 0 && window.scrollY >= scrollHeight - 24;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (railLine) {
      railLine.style.strokeDashoffset = (100 - ratio * 100).toFixed(2);
    }

    const triggerY = window.innerHeight * 0.42;
    let activeIdx = 0;

    for (let i = 0; i < stageSections.length; i += 1) {
      const rect = stageSections[i].getBoundingClientRect();
      if (rect.top <= triggerY) {
        activeIdx = i;
      }
    }

    let passedCount = 0;

    stageSections.forEach((sec, idx) => {
      const slug = sec.dataset.pipelineStage ?? '';
      const link = railLinks.get(slug);
      let state: 'idle' | 'running' | 'passed' = 'idle';

      if (atBottom) {
        state = 'passed';
        passedCount += 1;
      } else if (idx < activeIdx) {
        state = 'passed';
        passedCount += 1;
      } else if (idx === activeIdx) {
        const rect = sec.getBoundingClientRect();
        if (rect.bottom <= triggerY) {
          state = 'passed';
          passedCount += 1;
        } else {
          state = 'running';
        }
      }

      if (link) {
        if (link.dataset.stageState !== state) {
          link.dataset.stageState = state;
        }
        if (state === 'running') {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    });

    if (railSummary) {
      railSummary.textContent = `${passedCount}/${total}`;
    }

    if (mobileSuiteText) {
      mobileSuiteText.textContent = `${passedCount}/${total} ${suiteWord} · ${Math.round(ratio * 100)}%`;
    }
  };
}

/**
 * Passive scroll listener for Pipeline Rail + Mobile progress (used in reduced & off modes).
 */
function setupPassivePipelineProgress(cleanups: CleanupFn[]): void {
  const update = createPipelineUpdater();
  let rafId = 0;

  const schedule = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    }
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  update();

  cleanups.push(() => {
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
  });
}

/**
 * Gentle opacity-only scroll reveals for `reduced` motion mode (no transform, pin, tilt, or Lenis).
 */
function setupReducedMode(cleanups: CleanupFn[]): void {
  setupPassivePipelineProgress(cleanups);

  if (!('IntersectionObserver' in window)) return;

  const targets = Array.from(
    document.querySelectorAll<HTMLElement>(
      'section[data-pipeline-stage]:not(#hero), #articles, #certificates'
    )
  ).filter((el) => isBelowViewport(el, 0.96));

  if (targets.length === 0) return;

  targets.forEach((el) => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 420ms ease-out';
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && entry.boundingClientRect.top >= window.innerHeight) {
          return;
        }
        const target = entry.target as HTMLElement;
        target.style.opacity = '1';
        observer.unobserve(target);
        window.setTimeout(() => {
          if (target.style.opacity === '1') {
            target.style.opacity = '';
            target.style.transition = '';
          }
        }, 460);
      });
    },
    { threshold: 0, rootMargin: '0px' }
  );

  targets.forEach((el) => observer.observe(el));

  cleanups.push(() => {
    observer.disconnect();
    targets.forEach((el) => {
      el.style.opacity = '';
      el.style.transition = '';
    });
  });
}

/**
 * M6: Spotlight cursor radial glow on dark-mode cards (desktop fine pointer + full motion only).
 * Caches bounding rect on pointerenter & updates CSS vars via rAF to avoid layout thrashing.
 */
function setupSpotlightCursor(cleanups: CleanupFn[]): void {
  if (!isFineDesktopPointer()) return;

  const cards = Array.from(document.querySelectorAll<HTMLElement>(SPOTLIGHT_SELECTOR));
  if (cards.length === 0) return;

  const cachedRects = new WeakMap<HTMLElement, DOMRect>();
  const pendingRafs = new Map<HTMLElement, number>();
  const cardListeners: CleanupFn[] = [];

  const invalidateRects = () => {
    cards.forEach((card) => cachedRects.delete(card));
  };

  window.addEventListener('scroll', invalidateRects, { passive: true });
  window.addEventListener('resize', invalidateRects, { passive: true });

  cards.forEach((card) => {
    card.classList.add('kb-spotlight-card');

    const onEnter = () => {
      if (
        document.documentElement.dataset.theme !== 'dark' ||
        document.documentElement.dataset.contrast === 'high'
      ) {
        return;
      }
      cachedRects.set(card, card.getBoundingClientRect());
      card.dataset.spotlightActive = 'true';
    };

    const onMove = (event: PointerEvent) => {
      if (card.dataset.spotlightActive !== 'true') return;
      if (pendingRafs.has(card)) return;

      const clientX = event.clientX;
      const clientY = event.clientY;

      const id = window.requestAnimationFrame(() => {
        pendingRafs.delete(card);
        let rect = cachedRects.get(card);
        if (!rect) {
          rect = card.getBoundingClientRect();
          cachedRects.set(card, rect);
        }
        card.style.setProperty('--mouse-x', `${(clientX - rect.left).toFixed(1)}px`);
        card.style.setProperty('--mouse-y', `${(clientY - rect.top).toFixed(1)}px`);
      });
      pendingRafs.set(card, id);
    };

    const onLeave = () => {
      const id = pendingRafs.get(card);
      if (id !== undefined) {
        window.cancelAnimationFrame(id);
        pendingRafs.delete(card);
      }
      delete card.dataset.spotlightActive;
    };

    card.addEventListener('pointerenter', onEnter);
    card.addEventListener('pointermove', onMove, { passive: true });
    card.addEventListener('pointerleave', onLeave);

    cardListeners.push(() => {
      onLeave();
      card.removeEventListener('pointerenter', onEnter);
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
      card.classList.remove('kb-spotlight-card');
      card.style.removeProperty('--mouse-x');
      card.style.removeProperty('--mouse-y');
    });
  });

  cleanups.push(() => {
    window.removeEventListener('scroll', invalidateRects);
    window.removeEventListener('resize', invalidateRects);
    pendingRafs.forEach((id) => window.cancelAnimationFrame(id));
    pendingRafs.clear();
    cardListeners.forEach((fn) => fn());
  });
}

/**
 * M5: 3D tilt + subtle glare on project cards (desktop >= 1024px + fine pointer + full motion).
 */
function setupProjectCardTilt(cleanups: CleanupFn[]): void {
  if (!isFineDesktopPointer()) return;

  const cards = Array.from(
    document.querySelectorAll<HTMLElement>('#projects [data-project-card]')
  );
  if (cards.length === 0) return;

  const desktopQuery = window.matchMedia('(min-width: 1024px)');
  const cachedRects = new WeakMap<HTMLElement, DOMRect>();
  const pendingRafs = new Map<HTMLElement, number>();
  const perCardCleanups: CleanupFn[] = [];

  const clearRects = () => {
    cards.forEach((card) => cachedRects.delete(card));
  };

  window.addEventListener('scroll', clearRects, { passive: true });
  window.addEventListener('resize', clearRects, { passive: true });

  cards.forEach((card) => {
    const resetCard = () => {
      const raf = pendingRafs.get(card);
      if (raf !== undefined) {
        window.cancelAnimationFrame(raf);
        pendingRafs.delete(card);
      }
      card.style.transform = '';
      card.style.willChange = '';
      card.style.removeProperty('--tilt-glare-opacity');
      card.style.removeProperty('--tilt-glare-x');
      card.style.removeProperty('--tilt-glare-y');
    };

    const onEnter = () => {
      if (!desktopQuery.matches || document.documentElement.dataset.contrast === 'high') return;
      cachedRects.set(card, card.getBoundingClientRect());
      card.style.willChange = 'transform';
    };

    const onMove = (event: PointerEvent) => {
      if (!desktopQuery.matches || document.documentElement.dataset.contrast === 'high') return;
      if (pendingRafs.has(card)) return;

      const clientX = event.clientX;
      const clientY = event.clientY;

      const raf = window.requestAnimationFrame(() => {
        pendingRafs.delete(card);
        let rect = cachedRects.get(card);
        if (!rect) {
          rect = card.getBoundingClientRect();
          cachedRects.set(card, rect);
        }
        if (rect.width === 0 || rect.height === 0) return;

        const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
        const rotateY = (px - 0.5) * 3.6;
        const rotateX = (0.5 - py) * 3.0;

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`;
        card.style.setProperty('--tilt-glare-x', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--tilt-glare-y', `${(py * 100).toFixed(1)}%`);
        card.style.setProperty('--tilt-glare-opacity', '1');
      });

      pendingRafs.set(card, raf);
    };

    card.addEventListener('pointerenter', onEnter);
    card.addEventListener('pointermove', onMove, { passive: true });
    card.addEventListener('pointerleave', resetCard);

    perCardCleanups.push(() => {
      resetCard();
      card.removeEventListener('pointerenter', onEnter);
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', resetCard);
    });
  });

  cleanups.push(() => {
    window.removeEventListener('scroll', clearRects);
    window.removeEventListener('resize', clearRects);
    perCardCleanups.forEach((fn) => fn());
  });
}

/**
 * Full Pipeline Run experience powered by dynamically imported GSAP, ScrollTrigger & desktop Lenis.
 */
async function setupFullMode(myGen: number, cleanups: CleanupFn[]): Promise<void> {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);

  if (myGen !== generation) return;

  gsap.registerPlugin(ScrollTrigger);

  // 1. Desktop-only Lenis Smooth Scroll synced to GSAP ScrollTrigger
  let lenisInstance: Lenis | null = null;

  if (isFineDesktopPointer()) {
    const { default: Lenis } = await import('lenis');
    if (myGen !== generation) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      prevent: (node: Element) =>
        Boolean(
          node.closest('#a11y-panel, #mobile-nav-drawer, #certificate-preview-dialog, [data-lenis-prevent]')
        ),
    });

    lenisInstance = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Smooth anchor navigation via Lenis (Navbar, PipelineRail, Hero CTAs)
    const onAnchorClick = (event: MouseEvent) => {
      const target = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href*="#"]');
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href || href === '#') return;

      try {
        const url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) {
          return;
        }
        const hashId = decodeURIComponent(url.hash.slice(1));
        if (!hashId || hashId === 'main-content') return;
        const dest = document.getElementById(hashId);
        if (!dest) return;

        event.preventDefault();
        lenis.scrollTo(dest, { offset: -72 });
        if (window.location.hash !== url.hash) {
          window.history.pushState(null, '', url.hash);
        }
      } catch {
        // Fallback to native browser anchor jump
      }
    };

    document.addEventListener('click', onAnchorClick);

    cleanups.push(() => {
      document.removeEventListener('click', onAnchorClick);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisInstance = null;
    });
  }

  // Create GSAP context for deterministic revert of all tweens & ScrollTriggers
  const ctx = gsap.context(() => {
    // 2. Pipeline Rail & Navbar Progress scrubbed by ScrollTrigger
    const updatePipeline = createPipelineUpdater();
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: updatePipeline,
      onRefresh: updatePipeline,
    });
    updatePipeline();

    // Helper: reveal below-the-fold elements without ever leaving visible elements stuck at opacity 0
    const revealStagger = (
      elements: HTMLElement[],
      triggerEl: Element | null,
      options: { y?: number; stagger?: number; duration?: number; start?: string } = {}
    ) => {
      if (!triggerEl || elements.length === 0) return;
      if (!isBelowViewport(triggerEl, 0.94)) return;

      const { y = 16, stagger = 0.06, duration = 0.45, start = 'top 88%' } = options;
      gsap.set(elements, { opacity: 0, y });

      gsap.to(elements, {
        opacity: 1,
        y: 0,
        duration,
        stagger,
        ease: 'power2.out',
        clearProps: 'transform,opacity,willChange',
        scrollTrigger: {
          trigger: triggerEl,
          start,
          once: true,
          fastScrollEnd: true,
        },
      });
    };

    // 3. Hero (01 / checkout): Terminal typewriter + Role scramble + Split-word H1 reveal
    const terminalEl = document.querySelector<HTMLElement>('[data-terminal-cmd]');
    if (terminalEl && terminalEl.dataset.terminalCmd) {
      const fullCmd = terminalEl.dataset.terminalCmd;
      terminalEl.setAttribute('aria-label', fullCmd);

      const textSpan = document.createElement('span');
      textSpan.setAttribute('aria-hidden', 'true');
      const caret = document.createElement('span');
      caret.className = 'kb-terminal-caret';
      caret.setAttribute('aria-hidden', 'true');

      terminalEl.replaceChildren(textSpan, caret);

      const proxy = { count: 0 };
      let caretFadeTimer: number | undefined;

      gsap.to(proxy, {
        count: fullCmd.length,
        duration: 0.55,
        ease: 'none',
        onUpdate: () => {
          textSpan.textContent = fullCmd.slice(0, Math.round(proxy.count));
        },
        onComplete: () => {
          textSpan.textContent = fullCmd;
          caretFadeTimer = window.setTimeout(() => {
            caret.remove();
          }, 900);
        },
      });

      cleanups.push(() => {
        if (caretFadeTimer !== undefined) window.clearTimeout(caretFadeTimer);
        terminalEl.textContent = fullCmd;
        terminalEl.removeAttribute('aria-label');
      });
    }

    const scrambleEl = document.querySelector<HTMLElement>('[data-scramble-role]');
    if (scrambleEl && scrambleEl.dataset.scrambleRole) {
      const finalRole = scrambleEl.dataset.scrambleRole;
      scrambleEl.setAttribute('aria-label', finalRole);

      const visualSpan = document.createElement('span');
      visualSpan.setAttribute('aria-hidden', 'true');
      visualSpan.textContent = finalRole;
      scrambleEl.replaceChildren(visualSpan);

      const proxy = { progress: 0 };
      gsap.to(proxy, {
        progress: 1,
        duration: 0.5,
        delay: 0.08,
        ease: 'power2.out',
        onUpdate: () => {
          const resolved = Math.floor(proxy.progress * finalRole.length);
          let out = '';
          for (let i = 0; i < finalRole.length; i += 1) {
            const ch = finalRole[i];
            if (i < resolved || ch === ' ') {
              out += ch;
            } else {
              out += SCRAMBLE_CHARS[(i * 7 + Math.floor(proxy.progress * 37)) % SCRAMBLE_CHARS.length];
            }
          }
          visualSpan.textContent = out;
        },
        onComplete: () => {
          visualSpan.textContent = finalRole;
        },
      });

      cleanups.push(() => {
        scrambleEl.textContent = finalRole;
        scrambleEl.removeAttribute('aria-label');
      });
    }

    const heroHeading = document.getElementById('hero-heading');
    if (heroHeading && window.scrollY < 160) {
      const { words, revert } = splitHeadingWords(heroHeading);
      cleanups.push(revert);

      if (words.length > 0) {
        gsap.fromTo(
          words,
          { yPercent: 60, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.045,
            ease: 'power3.out',
            clearProps: 'transform,opacity,willChange',
          }
        );
      }
    }

    // Section H2 split-word reveals (below the fold only)
    const sectionHeadings = Array.from(
      document.querySelectorAll<HTMLElement>(
        '#about h2, #skills h2, #experience h2, #projects h2, #education h2, #articles h2, #certificates h2, #recommendations h2, #contact h2'
      )
    );

    sectionHeadings.forEach((heading) => {
      if (!isBelowViewport(heading, 0.92)) return;
      const { words, revert } = splitHeadingWords(heading);
      cleanups.push(revert);
      if (words.length === 0) return;

      gsap.set(words, { yPercent: 65, opacity: 0 });
      gsap.to(words, {
        yPercent: 0,
        opacity: 1,
        duration: 0.46,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform,opacity,willChange',
        scrollTrigger: {
          trigger: heading,
          start: 'top 89%',
          once: true,
          fastScrollEnd: true,
        },
      });
    });

    // 4. About (02 / install): Metric count-up animations
    const counters = Array.from(document.querySelectorAll<HTMLElement>('[data-counter-target]'));
    counters.forEach((counterEl) => {
      const rawTarget = counterEl.dataset.counterTarget ?? '';
      const suffix = counterEl.dataset.counterSuffix ?? '';
      const numericTarget = Number(rawTarget);
      if (!Number.isFinite(numericTarget)) return;

      const finalDisplay = `${rawTarget}${suffix}`;
      const decimals = rawTarget.includes('.') ? rawTarget.split('.')[1].length : 0;

      counterEl.setAttribute('aria-label', finalDisplay);

      cleanups.push(() => {
        counterEl.textContent = finalDisplay;
        counterEl.removeAttribute('aria-label');
      });

      if (!isBelowViewport(counterEl, 0.95)) return;

      const state = { val: 0 };
      gsap.to(state, {
        val: numericTarget,
        duration: 1.15,
        ease: 'power2.out',
        onUpdate: () => {
          const formatted =
            decimals > 0 ? state.val.toFixed(decimals) : String(Math.round(state.val));
          counterEl.textContent = `${formatted}${suffix}`;
        },
        onComplete: () => {
          counterEl.textContent = finalDisplay;
        },
        scrollTrigger: {
          trigger: counterEl,
          start: 'top 88%',
          once: true,
          fastScrollEnd: true,
        },
      });
    });

    // 5. Skills (03 / lint): Staggered category card entrances
    const skillCards = Array.from(document.querySelectorAll<HTMLElement>('#skills article'));
    revealStagger(skillCards, skillCards[0]?.parentElement ?? null, {
      y: 16,
      stagger: 0.06,
      duration: 0.45,
    });

    // 6. Experience (04 / unit): Scroll-drawn vertical timeline + logo pop-in stagger
    const timelineTrack = document.querySelector<HTMLElement>('[data-timeline-track]');
    const timelineLine = document.querySelector<HTMLElement>('[data-timeline-line]');
    if (timelineTrack && timelineLine) {
      gsap.fromTo(
        timelineLine,
        { scaleY: 0, transformOrigin: 'top center' },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timelineTrack,
            start: 'top 76%',
            end: 'bottom 68%',
            scrub: 0.35,
          },
        }
      );
    }

    const experienceItems = Array.from(document.querySelectorAll<HTMLElement>('#experience ol > li'));
    experienceItems.forEach((item) => {
      const card = item.querySelector<HTMLElement>('article');
      const logo = item.querySelector<HTMLElement>('article img');

      if (card && isBelowViewport(card, 0.94)) {
        gsap.set(card, { opacity: 0, y: 16 });
        gsap.to(card, {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: 'power2.out',
          clearProps: 'transform,opacity,willChange',
          scrollTrigger: {
            trigger: item,
            start: 'top 87%',
            once: true,
            fastScrollEnd: true,
          },
        });
      }

      if (logo && isBelowViewport(logo, 0.94)) {
        gsap.set(logo, { opacity: 0, scale: 0.92 });
        gsap.to(logo, {
          opacity: 1,
          scale: 1,
          duration: 0.38,
          delay: 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity,willChange',
          scrollTrigger: {
            trigger: item,
            start: 'top 87%',
            once: true,
            fastScrollEnd: true,
          },
        });
      }
    });

    // 8. Education (06 / build), Articles, Certificates & Recommendations (07 / review)
    const educationCards = Array.from(document.querySelectorAll<HTMLElement>('#education article'));
    revealStagger(educationCards, document.querySelector('#education ol'), {
      y: 16,
      stagger: 0.06,
    });

    const articleCards = Array.from(document.querySelectorAll<HTMLElement>('#articles article'));
    revealStagger(articleCards, articleCards[0]?.parentElement ?? null, {
      y: 16,
      stagger: 0.06,
    });

    const certCards = Array.from(document.querySelectorAll<HTMLElement>('#certificates article'));
    revealStagger(certCards, certCards[0]?.parentElement ?? null, {
      y: 16,
      stagger: 0.06,
    });

    const recCards = Array.from(
      document.querySelectorAll<HTMLElement>('#recommendations [data-recommendation-card]')
    );
    revealStagger(recCards, document.getElementById('recommendations-track'), {
      y: 14,
      stagger: 0.05,
      duration: 0.42,
    });

    // 9. Contact (08 / deploy): Deploy finale pulse + staggered cards
    const deployFinale = document.querySelector<HTMLElement>('[data-deploy-finale]');
    if (deployFinale) {
      ScrollTrigger.create({
        trigger: deployFinale,
        start: 'top 82%',
        once: true,
        onEnter: () => {
          deployFinale.classList.add('is-deployed');
        },
      });

      cleanups.push(() => {
        deployFinale.classList.remove('is-deployed');
      });

      const contactCards = Array.from(
        deployFinale.querySelectorAll<HTMLElement>('[data-contact-card]')
      );
      revealStagger(contactCards, deployFinale, {
        y: 12,
        stagger: 0.045,
        duration: 0.4,
        start: 'top 84%',
      });
    }
  });

  cleanups.push(() => {
    ctx.revert();
  });

  // 7. Projects (05 / e2e): Desktop >= 1024px Pinned Horizontal Scroll (when visible > 2)
  const projectsWrapper = document.querySelector<HTMLElement>('[data-projects-wrapper]');
  const projectsTrack = document.querySelector<HTMLElement>('[data-projects-track]');
  const hProgressBar = document.querySelector<HTMLElement>('[data-projects-hscroll-bar]');

  if (projectsWrapper && projectsTrack) {
    const desktopMedia = window.matchMedia(DESKTOP_FINE_MEDIA);
    let hTween: gsap.core.Tween | null = null;
    let hTrigger: ScrollTrigger | null = null;

    const teardownHorizontal = () => {
      if (hTrigger) {
        hTrigger.kill(true);
        hTrigger = null;
      }
      if (hTween) {
        hTween.kill();
        hTween = null;
      }
      projectsWrapper.classList.remove('projects-hscroll-active');
      projectsTrack.classList.remove('projects-hscroll-track');
      gsap.set(projectsTrack, { clearProps: 'transform,willChange' });
      if (hProgressBar) {
        hProgressBar.style.transform = 'scaleX(0)';
      }
    };

    const buildHorizontal = () => {
      teardownHorizontal();

      if (!desktopMedia.matches) {
        ScrollTrigger.refresh();
        return;
      }

      const visibleCards = Array.from(
        projectsTrack.querySelectorAll<HTMLElement>('[data-project-card]')
      ).filter((card) => !card.hidden);

      if (visibleCards.length <= 2) {
        ScrollTrigger.refresh();
        return;
      }

      projectsWrapper.classList.add('projects-hscroll-active');
      projectsTrack.classList.add('projects-hscroll-track');

      const getDistance = () =>
        Math.max(0, projectsTrack.scrollWidth - projectsWrapper.clientWidth);

      if (getDistance() <= 40) {
        teardownHorizontal();
        ScrollTrigger.refresh();
        return;
      }

      projectsTrack.style.willChange = 'transform';

      hTween = gsap.to(projectsTrack, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: projectsWrapper,
          pin: true,
          start: 'top 104px',
          end: () => `+=${Math.max(1, getDistance())}`,
          scrub: 0.55,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (hProgressBar) {
              hProgressBar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
            }
          },
        },
      });

      hTrigger = hTween.scrollTrigger ?? null;
      ScrollTrigger.refresh();
    };

    // Keep keyboard Tab navigation smoothly bringing off-screen horizontal cards into view
    const onProjectFocus = (event: FocusEvent) => {
      if (!hTrigger) return;
      const card = (event.target as Element | null)?.closest<HTMLElement>('[data-project-card]');
      if (!card || card.hidden) return;
      const distance = Math.max(0, projectsTrack.scrollWidth - projectsWrapper.clientWidth);
      if (distance <= 0) return;

      // Prevent browser native overflow-hidden focus scroll from desyncing GSAP transform
      if (projectsWrapper.scrollLeft !== 0) {
        projectsWrapper.scrollLeft = 0;
      }

      const cardLeftInTrack =
        card.getBoundingClientRect().left - projectsTrack.getBoundingClientRect().left;
      const desiredOffset = Math.min(
        distance,
        Math.max(0, cardLeftInTrack - projectsWrapper.clientWidth * 0.2)
      );
      const ratio = desiredOffset / distance;
      const targetScrollY = hTrigger.start + ratio * (hTrigger.end - hTrigger.start);

      if (lenisInstance) {
        lenisInstance.scrollTo(targetScrollY, { duration: 0.45 });
      } else {
        window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
      }
    };

    const onFilterChange = () => {
      buildHorizontal();
    };

    const onBreakpointChange = () => {
      buildHorizontal();
    };

    projectsTrack.addEventListener('focusin', onProjectFocus);
    window.addEventListener('kb:projects-filter-change', onFilterChange);
    desktopMedia.addEventListener('change', onBreakpointChange);

    buildHorizontal();

    cleanups.push(() => {
      projectsTrack.removeEventListener('focusin', onProjectFocus);
      window.removeEventListener('kb:projects-filter-change', onFilterChange);
      desktopMedia.removeEventListener('change', onBreakpointChange);
      teardownHorizontal();
    });
  }

  // M5 (3D project card tilt) & M6 (Dark SDET spotlight cursor)
  setupProjectCardTilt(cleanups);
  setupSpotlightCursor(cleanups);

  // Recalculate ScrollTriggers when font scale / dyslexia / recommendations grid changes layout
  let a11yRefreshTimer: number | undefined;
  const onLayoutShift = () => {
    if (a11yRefreshTimer !== undefined) window.clearTimeout(a11yRefreshTimer);
    a11yRefreshTimer = window.setTimeout(() => {
      a11yRefreshTimer = undefined;
      ScrollTrigger.refresh();
    }, 120);
  };

  window.addEventListener('kb:a11y-change', onLayoutShift);
  const recToggle = document.querySelector<HTMLButtonElement>('[data-rec-toggle]');
  recToggle?.addEventListener('click', onLayoutShift);

  cleanups.push(() => {
    if (a11yRefreshTimer !== undefined) window.clearTimeout(a11yRefreshTimer);
    window.removeEventListener('kb:a11y-change', onLayoutShift);
    recToggle?.removeEventListener('click', onLayoutShift);
  });
}

function applyCurrentMotionMode(): void {
  generation += 1;
  const myGen = generation;
  runCleanups();

  const mode = resolveMotionMode();
  (window as unknown as { __KB_PIPELINE_ACTIVE__?: boolean }).__KB_PIPELINE_ACTIVE__ = true;

  if (mode === 'off') {
    setupPassivePipelineProgress(activeCleanups);
    return;
  }

  if (mode === 'reduced') {
    setupReducedMode(activeCleanups);
    return;
  }

  void setupFullMode(myGen, activeCleanups).catch(() => {
    if (myGen === generation) {
      setupPassivePipelineProgress(activeCleanups);
    }
  });
}

export function initPipelineAnimations(): void {
  if (initialized) return;
  initialized = true;

  window.addEventListener('kb:motion-change', () => {
    applyCurrentMotionMode();
  });

  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (typeof reduceMotionQuery.addEventListener === 'function') {
    reduceMotionQuery.addEventListener('change', (event) => {
      if (!getCookie('kb_motion')) {
        const motion: MotionMode = event.matches ? 'reduced' : 'full';
        document.documentElement.dataset.motion = motion;
        window.dispatchEvent(new CustomEvent('kb:motion-change', { detail: { motion } }));
      }
    });
  }

  const desktopFineQuery = window.matchMedia(DESKTOP_FINE_MEDIA);
  if (typeof desktopFineQuery.addEventListener === 'function') {
    desktopFineQuery.addEventListener('change', () => {
      if (resolveMotionMode() === 'full') {
        applyCurrentMotionMode();
      }
    });
  }

  applyCurrentMotionMode();
}
