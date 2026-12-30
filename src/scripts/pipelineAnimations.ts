import type Lenis from 'lenis';
import type { MaterializerStyle, MorphStageController, PortalMode } from './morphStage3d';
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
  '#evolution [data-evolution-card]',
  '#recommendations [data-recommendation-card]',
  '#contact [data-contact-card]',
].join(', ');

const INTERACTIVE_CURSOR_SELECTOR =
  'a, button, summary, [role="button"], [role="menuitemradio"], [data-project-card], [data-recommendation-card]';

const PERF_DISMISSED_KEY = 'kb_perf_dismissed';
const BOT_UA_RE = /bot|crawl|spider|slurp|lighthouse|pagespeed|headless/i;

function isPerfDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(PERF_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

function isBotUserAgent(): boolean {
  return BOT_UA_RE.test(navigator.userAgent || '');
}

function isLowSpecDevice(): boolean {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData === true) return true;
  if ((navigator.hardwareConcurrency ?? 8) <= 2) return true;
  if ((nav.deviceMemory ?? 8) <= 2) return true;
  return false;
}

let initialized = false;
let generation = 0;
let activeCleanups: CleanupFn[] = [];

// Persistent per-stage dwell time (ms), survives motion-mode switches cleanly
const MAX_STAGE_DWELL_MS = 100_000;
const stageDwellMs = new Map<string, number>();

function formatStageDwell(ms: number): string {
  const secs = Math.floor(ms / 1000);
  return secs > 99 ? '99+' : `${secs}s`;
}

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

function isHighContrast(): boolean {
  return document.documentElement.dataset.contrast === 'high';
}

function isBelowViewport(el: Element, threshold = 0.94): boolean {
  return el.getBoundingClientRect().top > window.innerHeight * threshold;
}

/**
 * Untransformed document-space Y coordinate via offsetParent walk.
 * Immune to active GSAP y/scale/rotateX transforms during ScrollTrigger.refresh().
 */
function getLayoutDocTop(el: Element): number {
  if (!(el instanceof HTMLElement)) {
    return el.getBoundingClientRect().top + window.scrollY;
  }
  let top = 0;
  let curr: HTMLElement | null = el;
  while (curr) {
    top += curr.offsetTop;
    if (curr !== el) {
      top += curr.clientTop;
    }
    curr = curr.offsetParent as HTMLElement | null;
  }
  return top > 0 || el === document.body
    ? top
    : el.getBoundingClientRect().top + window.scrollY;
}

/**
 * Untransformed document-space X coordinate via offsetParent walk.
 * Immune to active GSAP x/scale/rotateY transforms during ScrollTrigger.refresh().
 */
function getLayoutDocLeft(el: Element): number {
  if (!(el instanceof HTMLElement)) {
    return el.getBoundingClientRect().left + window.scrollX;
  }
  let left = 0;
  let curr: HTMLElement | null = el;
  while (curr) {
    left += curr.offsetLeft;
    if (curr !== el) {
      left += curr.clientLeft;
    }
    curr = curr.offsetParent as HTMLElement | null;
  }
  return el.offsetParent !== null || el === document.body || left > 0
    ? left
    : el.getBoundingClientRect().left + window.scrollX;
}

function isBelowInitialFold(el: Element, threshold = 0.92): boolean {
  return getLayoutDocTop(el) > window.innerHeight * threshold;
}

function createStageReadyEmitter(cleanups: CleanupFn[]): () => void {
  let emitted = false;
  let disposed = false;

  cleanups.push(() => {
    disposed = true;
  });

  return () => {
    if (emitted || disposed) return;
    emitted = true;
    (window as unknown as { __KB_STAGE_READY__?: boolean }).__KB_STAGE_READY__ = true;
    window.dispatchEvent(new CustomEvent('kb:stage-ready'));
  };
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

interface PipelineState {
  ratio: number;
  passedCount: number;
  total: number;
  allPassed: boolean;
}

/**
 * Updates Desktop Pipeline Rail (`01 checkout` .. `08 deploy`) with mathematically synced
 * HTML/CSS passed (green) & running (gray) lines, live per-section dwell timers,
 * plus Mobile/Tablet Navbar progress.
 */
function createPipelineUpdater(cleanups: CleanupFn[]): {
  update: () => PipelineState;
  remeasure: () => void;
} {
  const stageSections = Array.from(
    document.querySelectorAll<HTMLElement>('section[data-pipeline-stage]')
  );
  const railList = document.querySelector<HTMLElement>('[data-rail-list]');
  const trackWrap = document.querySelector<HTMLElement>('[data-rail-track-wrap]');
  const passedLine = document.querySelector<HTMLElement>('[data-rail-passed-line]');
  const runningLine = document.querySelector<HTMLElement>('[data-rail-running-line]');
  const railSummary = document.querySelector<HTMLElement>('[data-rail-summary]');

  const orderedRailLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-rail-stage]')
  );
  const railLinks = new Map<string, HTMLAnchorElement>();
  const railDurations = new Map<string, HTMLElement>();
  const lastRenderedDuration = new Map<string, string>();

  orderedRailLinks.forEach((link) => {
    const slug = link.dataset.railStage;
    if (!slug) return;
    railLinks.set(slug, link);
    const durationEl = link.querySelector<HTMLElement>('[data-rail-duration]');
    if (durationEl) {
      railDurations.set(slug, durationEl);
      const initialFormatted = formatStageDwell(stageDwellMs.get(slug) ?? 0);
      if (durationEl.textContent !== initialFormatted) {
        durationEl.textContent = initialFormatted;
      }
      lastRenderedDuration.set(slug, initialFormatted);
    }
  });

  const progressBar = document.getElementById('pipeline-progress-bar');
  const mobileSuiteEl = document.querySelector<HTMLElement>('[data-mobile-suite-status]');
  const mobileSuiteText = document.querySelector<HTMLElement>('[data-mobile-suite-text]');
  const suiteWord = mobileSuiteEl?.dataset.suiteWord ?? 'suites';
  const total = stageSections.length || 8;

  // Live per-section dwell-time tracking (ticks only for currently running stage while tab visible)
  let activeRunningSlug: string | null = null;
  let lastTickTime = performance.now();

  const syncDurationEl = (slug: string) => {
    const el = railDurations.get(slug);
    if (!el) return;
    const formatted = formatStageDwell(stageDwellMs.get(slug) ?? 0);
    if (lastRenderedDuration.get(slug) !== formatted) {
      el.textContent = formatted;
      lastRenderedDuration.set(slug, formatted);
    }
  };

  const flushActiveDwell = (now = performance.now()) => {
    if (!document.hidden && activeRunningSlug) {
      const prev = stageDwellMs.get(activeRunningSlug) ?? 0;
      if (prev < MAX_STAGE_DWELL_MS) {
        const elapsed = Math.max(0, now - lastTickTime);
        const next = Math.min(MAX_STAGE_DWELL_MS, prev + elapsed);
        stageDwellMs.set(activeRunningSlug, next);
        syncDurationEl(activeRunningSlug);
      }
    }
    lastTickTime = now;
  };

  const dwellIntervalId = window.setInterval(() => {
    if (!document.hidden) {
      flushActiveDwell();
    }
  }, 500);

  const onDwellVisibilityChange = () => {
    if (document.hidden) {
      flushActiveDwell();
    } else {
      lastTickTime = performance.now();
    }
  };

  document.addEventListener('visibilitychange', onDwellVisibilityChange);

  cleanups.push(() => {
    flushActiveDwell();
    window.clearInterval(dwellIntervalId);
    document.removeEventListener('visibilitychange', onDwellVisibilityChange);
  });

  // Cached exact vertical centers of each node circle relative to `railList`
  let nodeCenters: number[] = [];
  let trackTop = 22;
  let trackSpan = 0;

  const measureGeometry = () => {
    if (!railList || !trackWrap || orderedRailLinks.length === 0) return;
    if (railList.offsetParent === null) return;

    const listRect = railList.getBoundingClientRect();
    const centers: number[] = [];
    let firstNodeCenterX: number | null = null;

    orderedRailLinks.forEach((link) => {
      const node = link.querySelector<HTMLElement>('[data-rail-node]');
      if (!node) return;
      const rect = node.getBoundingClientRect();
      centers.push(rect.top - listRect.top + rect.height * 0.5);
      if (firstNodeCenterX === null) {
        firstNodeCenterX = rect.left - listRect.left + rect.width * 0.5;
      }
    });

    if (centers.length < 2) return;

    nodeCenters = centers;
    trackTop = centers[0];
    trackSpan = Math.max(1, centers[centers.length - 1] - centers[0]);

    trackWrap.style.top = `${trackTop.toFixed(1)}px`;
    trackWrap.style.bottom = 'auto';
    trackWrap.style.height = `${trackSpan.toFixed(1)}px`;
    if (firstNodeCenterX !== null) {
      // Center the 2px track line directly on the horizontal midpoint of the node circles
      trackWrap.style.left = `${(firstNodeCenterX - 1).toFixed(1)}px`;
    }
  };

  measureGeometry();

  const update = (): PipelineState => {
    if (nodeCenters.length === 0) {
      measureGeometry();
    }

    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollHeight)) : 0;
    const atBottom = scrollHeight > 0 && window.scrollY >= scrollHeight - 24;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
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
    let lastPassedIdx = -1;
    let runningIdx = -1;
    let nextRunningSlug: string | null = null;

    stageSections.forEach((sec, idx) => {
      const slug = sec.dataset.pipelineStage ?? '';
      const link = railLinks.get(slug);
      let state: 'idle' | 'running' | 'passed' = 'idle';

      if (atBottom) {
        state = 'passed';
        passedCount += 1;
        lastPassedIdx = idx;
      } else if (idx < activeIdx) {
        state = 'passed';
        passedCount += 1;
        lastPassedIdx = idx;
      } else if (idx === activeIdx) {
        const rect = sec.getBoundingClientRect();
        if (rect.bottom <= triggerY) {
          state = 'passed';
          passedCount += 1;
          lastPassedIdx = idx;
        } else {
          state = 'running';
          runningIdx = idx;
          nextRunningSlug = slug || null;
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

    if (nextRunningSlug !== activeRunningSlug) {
      flushActiveDwell();
      activeRunningSlug = nextRunningSlug;
      lastTickTime = performance.now();
    }

    const allPassed = passedCount >= total;

    // Sync exact HTML/CSS passed (green) & running (gray) lines to measured node centers
    if (passedLine && runningLine && nodeCenters.length >= 2 && trackSpan > 0) {
      if (allPassed) {
        passedLine.style.transform = 'scaleY(1)';
        runningLine.style.height = '0px';
      } else {
        const safePassedIdx = Math.min(lastPassedIdx, nodeCenters.length - 1);
        const passedOffset =
          safePassedIdx > 0 ? Math.max(0, nodeCenters[safePassedIdx] - trackTop) : 0;
        const passedScale = Math.min(1, Math.max(0, passedOffset / trackSpan));
        passedLine.style.transform = `scaleY(${passedScale.toFixed(4)})`;

        if (runningIdx > 0 && runningIdx < nodeCenters.length) {
          const fromIdx = Math.max(0, safePassedIdx);
          const segStart = Math.max(0, nodeCenters[fromIdx] - trackTop);
          const segEnd = Math.max(segStart, nodeCenters[runningIdx] - trackTop);
          runningLine.style.transform = `translateY(${segStart.toFixed(1)}px)`;
          runningLine.style.height = `${(segEnd - segStart).toFixed(1)}px`;
        } else {
          runningLine.style.height = '0px';
        }
      }
    }

    if (railSummary) {
      railSummary.textContent = `${passedCount}/${total}`;
      railSummary.dataset.allPassed = allPassed ? 'true' : 'false';
    }

    if (mobileSuiteText && mobileSuiteEl) {
      mobileSuiteText.textContent = `${passedCount}/${total} ${suiteWord} · ${Math.round(ratio * 100)}%`;
      mobileSuiteEl.dataset.allPassed = allPassed ? 'true' : 'false';
    }

    return { ratio, passedCount, total, allPassed };
  };

  return { update, remeasure: measureGeometry };
}

/**
 * Passive scroll listener for Pipeline Rail + Mobile progress (used in reduced & off modes).
 */
function setupPassivePipelineProgress(cleanups: CleanupFn[]): void {
  const emitStageReady = createStageReadyEmitter(cleanups);
  const pipeline = createPipelineUpdater(cleanups);
  let rafId = 0;

  const schedule = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        pipeline.update();
      });
    }
  };

  let disposed = false;

  const onLayoutChange = () => {
    pipeline.remeasure();
    schedule();
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', onLayoutChange, { passive: true });
  window.addEventListener('kb:a11y-change', onLayoutChange);
  if (document.fonts && typeof document.fonts.ready?.then === 'function') {
    void document.fonts.ready.then(() => {
      if (!disposed) onLayoutChange();
    });
  }
  pipeline.update();
  emitStageReady();

  cleanups.push(() => {
    disposed = true;
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', onLayoutChange);
    window.removeEventListener('kb:a11y-change', onLayoutChange);
  });
}

/**
 * Gentle opacity-only scroll reveals for `reduced` motion mode (no transform, 3D canvas, tilt, or Lenis).
 */
function setupReducedMode(cleanups: CleanupFn[]): void {
  setupPassivePipelineProgress(cleanups);

  if (!('IntersectionObserver' in window)) return;

  const targets = Array.from(
    document.querySelectorAll<HTMLElement>(
      'section[data-pipeline-stage]:not(#hero), #articles, #certificates, #evolution'
    )
  ).filter((el) => isBelowViewport(el, 0.96));

  if (targets.length === 0) return;

  targets.forEach((el) => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 420ms ease-out';
  });

  const clearTimers = new Set<number>();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && entry.boundingClientRect.top >= window.innerHeight) {
          return;
        }
        const target = entry.target as HTMLElement;
        target.style.opacity = '1';
        observer.unobserve(target);
        const timerId = window.setTimeout(() => {
          clearTimers.delete(timerId);
          if (target.style.opacity === '1') {
            target.style.opacity = '';
            target.style.transition = '';
          }
        }, 460);
        clearTimers.add(timerId);
      });
    },
    { threshold: 0, rootMargin: '0px' }
  );

  targets.forEach((el) => observer.observe(el));

  cleanups.push(() => {
    observer.disconnect();
    clearTimers.forEach((id) => window.clearTimeout(id));
    clearTimers.clear();
    targets.forEach((el) => {
      el.style.opacity = '';
      el.style.transition = '';
    });
  });
}

/**
 * Minimalist desktop fine-pointer follower ring (never hides native OS cursor).
 */
function setupCursorRing(cleanups: CleanupFn[]): void {
  if (!isFineDesktopPointer() || isHighContrast()) return;

  const ring = document.querySelector<HTMLElement>('[data-cursor-ring]');
  if (!ring) return;

  ring.dataset.ready = 'true';

  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;
  let visible = false;
  let rafId = 0;

  const tick = () => {
    if (!visible) {
      rafId = 0;
      return;
    }
    currentX += (targetX - currentX) * 0.2;
    currentY += (targetY - currentY) * 0.2;
    ring.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;

    if (Math.hypot(targetX - currentX, targetY - currentY) > 0.25) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    targetX = event.clientX;
    targetY = event.clientY;

    if (!visible) {
      currentX = targetX;
      currentY = targetY;
      visible = true;
      ring.dataset.visible = 'true';
    }

    const overInteractive = Boolean(
      (event.target as Element | null)?.closest(INTERACTIVE_CURSOR_SELECTOR)
    );
    ring.dataset.interactive = overInteractive ? 'true' : 'false';

    if (!rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const onLeave = () => {
    visible = false;
    delete ring.dataset.visible;
    delete ring.dataset.interactive;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);

  cleanups.push(() => {
    onLeave();
    delete ring.dataset.ready;
    ring.style.transform = '';
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
  });
}

/**
 * Spotlight cursor radial glow on dark-mode cards (desktop fine pointer + full motion only).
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
      if (document.documentElement.dataset.theme !== 'dark' || isHighContrast()) {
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
 * Silky 3D tilt (up to ~5.5 deg; gentler on wide flagship card) + moving glare reflection
 * on project cards (desktop >= 1024px + fine pointer + full motion).
 */
function setupProjectCardTilt(
  cleanups: CleanupFn[],
  isTweeningFn: (target: Element) => boolean
): void {
  if (!isFineDesktopPointer()) return;

  const track = document.querySelector<HTMLElement>('[data-projects-track]');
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
  window.addEventListener('kb:projects-filter-change', clearRects);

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
      if (!desktopQuery.matches || isHighContrast()) return;
      if (card.dataset.kbEmerging === 'true' || isTweeningFn(card)) return;
      cachedRects.set(card, card.getBoundingClientRect());
      card.style.willChange = 'transform';
    };

    const onMove = (event: PointerEvent) => {
      if (!desktopQuery.matches || isHighContrast()) return;
      if (card.dataset.kbEmerging === 'true' || isTweeningFn(card)) return;
      if (pendingRafs.has(card)) return;

      const clientX = event.clientX;
      const clientY = event.clientY;

      const raf = window.requestAnimationFrame(() => {
        pendingRafs.delete(card);
        if (card.dataset.kbEmerging === 'true' || isTweeningFn(card)) return;
        let rect = cachedRects.get(card);
        if (!rect) {
          rect = card.getBoundingClientRect();
          cachedRects.set(card, rect);
        }
        if (rect.width === 0 || rect.height === 0) return;

        const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
        const isWideFlagship =
          card.dataset.flagship === 'true' && track?.dataset.activeFilter === 'all';

        const maxY = isWideFlagship ? 5.2 : 11.2; // ±2.6 deg on wide card, ±5.6 deg on standard cards
        const maxX = isWideFlagship ? 4.8 : 10.2; // ±2.4 deg on wide card, ±5.1 deg on standard cards
        const rotateY = (px - 0.5) * maxY;
        const rotateX = (0.5 - py) * maxX;

        card.style.transform = `perspective(1050px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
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
    window.removeEventListener('kb:projects-filter-change', clearRects);
    perCardCleanups.forEach((fn) => fn());
  });
}

/**
 * Lightweight cached-rect desktop 3D glass tilt (±4 deg) on showcase cards across
 * Hero console, Skills, Experience, Evolution, and Articles.
 * Strictly desktop >= 1024px + hover: hover + pointer: fine + full motion + normal contrast.
 * Zero getBoundingClientRect() in pointermove; never fights GSAP entrance/scrub transforms.
 */
function setupSection3DTilt(
  cleanups: CleanupFn[],
  isTweeningFn: (target: Element) => boolean
): void {
  if (!isFineDesktopPointer() || isHighContrast()) return;

  const desktopQuery = window.matchMedia('(min-width: 1024px)');
  const heroConsoleHost = document.querySelector<HTMLElement>('[data-hero-console]');
  const heroConsoleInner = heroConsoleHost?.querySelector<HTMLElement>('[data-wrap-target]') ?? null;

  const pairs: Array<{ host: HTMLElement; target: HTMLElement; isEvolution?: boolean }> = [];

  if (heroConsoleHost) {
    pairs.push({ host: heroConsoleHost, target: heroConsoleInner ?? heroConsoleHost });
  }

  document
    .querySelectorAll<HTMLElement>('#skills article, #experience article, #articles article')
    .forEach((el) => {
      pairs.push({ host: el, target: el });
    });

  const evolutionGrid = document.querySelector<HTMLElement>('[data-evolution-grid]');
  document.querySelectorAll<HTMLElement>('#evolution [data-evolution-card]').forEach((el) => {
    pairs.push({ host: el, target: el, isEvolution: true });
  });

  if (pairs.length === 0) return;

  const cachedRects = new WeakMap<HTMLElement, DOMRect>();
  const pendingRafs = new Map<HTMLElement, number>();
  const leaveTimers = new Map<HTMLElement, number>();
  const activeTilted = new Set<HTMLElement>();
  const perCardCleanups: CleanupFn[] = [];

  const resetTarget = (target: HTMLElement, immediate = false) => {
    const raf = pendingRafs.get(target);
    if (raf !== undefined) {
      window.cancelAnimationFrame(raf);
      pendingRafs.delete(target);
    }
    const existingTimer = leaveTimers.get(target);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
      leaveTimers.delete(target);
    }

    activeTilted.delete(target);
    target.style.transform = '';
    target.style.willChange = '';

    if (immediate) {
      delete target.dataset.kbTilting;
    } else if (target.dataset.kbTilting === 'true') {
      const tid = window.setTimeout(() => {
        leaveTimers.delete(target);
        if (!activeTilted.has(target)) {
          delete target.dataset.kbTilting;
        }
      }, 170);
      leaveTimers.set(target, tid);
    }
  };

  const onViewportChange = () => {
    pairs.forEach(({ host, target }) => {
      cachedRects.delete(host);
      if (activeTilted.has(target) || target.dataset.kbTilting === 'true') {
        resetTarget(target, true);
      }
    });
  };

  window.addEventListener('scroll', onViewportChange, { passive: true });
  window.addEventListener('resize', onViewportChange, { passive: true });

  pairs.forEach(({ host, target, isEvolution }) => {
    const canTilt = (): boolean => {
      if (!desktopQuery.matches || isHighContrast()) return false;
      if (isEvolution && evolutionGrid?.dataset.evoSettled === 'false') return false;
      if (target.dataset.kbEmerging === 'true' || host.dataset.kbEmerging === 'true') return false;
      if (isTweeningFn(target) || isTweeningFn(host)) return false;
      return true;
    };

    const onEnter = () => {
      if (!canTilt()) return;
      const existingTimer = leaveTimers.get(target);
      if (existingTimer !== undefined) {
        window.clearTimeout(existingTimer);
        leaveTimers.delete(target);
      }
      cachedRects.set(host, host.getBoundingClientRect());
      target.style.willChange = 'transform';
      target.dataset.kbTilting = 'true';
    };

    const onMove = (event: PointerEvent) => {
      if (!canTilt()) return;
      if (pendingRafs.has(target)) return;

      const clientX = event.clientX;
      const clientY = event.clientY;

      const raf = window.requestAnimationFrame(() => {
        pendingRafs.delete(target);
        if (!canTilt()) return;
        const rect = cachedRects.get(host);
        if (!rect || rect.width === 0 || rect.height === 0) return;

        const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
        const rotateY = (px - 0.5) * 8; // ±4 deg
        const rotateX = (0.5 - py) * 8; // ±4 deg

        activeTilted.add(target);
        target.dataset.kbTilting = 'true';
        target.style.transform = `perspective(1050px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
      });

      pendingRafs.set(target, raf);
    };

    const onLeave = () => {
      resetTarget(target, false);
    };

    host.addEventListener('pointerenter', onEnter);
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);

    perCardCleanups.push(() => {
      resetTarget(target, true);
      host.removeEventListener('pointerenter', onEnter);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    });
  });

  cleanups.push(() => {
    window.removeEventListener('scroll', onViewportChange);
    window.removeEventListener('resize', onViewportChange);
    perCardCleanups.forEach((fn) => fn());
  });
}

/**
 * Full choreographed Pipeline Run experience powered by dynamically imported
 * GSAP, ScrollTrigger, desktop Lenis, and the 60 fps 3D Morphing Canvas stage.
 */
async function setupFullMode(myGen: number, cleanups: CleanupFn[]): Promise<void> {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);

  if (myGen !== generation) return;

  gsap.registerPlugin(ScrollTrigger);

  // 0. Lazily boot the 60 fps 3D Morphing Canvas Stage + Foreground Weave Layer
  //    (0 KB in reduced/off/high-contrast!)
  let morphStage: MorphStageController | null = null;
  const morphCanvas = document.querySelector<HTMLCanvasElement>('[data-morph-canvas]');
  const morphFrontCanvas = document.querySelector<HTMLCanvasElement>('[data-morph-front-canvas]');
  if (morphCanvas && !isHighContrast()) {
    try {
      const { initMorphStage3D } = await import('./morphStage3d');
      if (myGen !== generation) return;
      morphStage = initMorphStage3D(morphCanvas, morphFrontCanvas, () => {
        if (!isPerfDismissed() && !isBotUserAgent() && resolveMotionMode() === 'full') {
          window.dispatchEvent(
            new CustomEvent('kb:perf-notice', { detail: { reason: 'low-fps' } })
          );
        }
      });
      cleanups.push(() => {
        morphStage?.clearMaterializers();
        morphStage?.destroy();
        morphStage = null;
      });
    } catch {
      // Non-critical visual enhancement
    }
  }

  // 1. Desktop-only Lenis Smooth Scroll synced cleanly with GSAP ScrollTrigger
  let lenisInstance: Lenis | null = null;

  if (isFineDesktopPointer()) {
    const { default: Lenis } = await import('lenis');
    if (myGen !== generation) return;

    const lenis = new Lenis({
      duration: 1.08,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      prevent: (node: Element) =>
        Boolean(
          node.closest(
            '#a11y-panel, #mobile-nav-drawer, #certificate-preview-dialog, [data-lenis-prevent]'
          )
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
        lenis.scrollTo(dest, { offset: -88 });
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

  // Deterministic GSAP context for full revert on motion switch
  const emitStageReady = createStageReadyEmitter(cleanups);

  const ctx = gsap.context(() => {
    // 2. Pipeline Rail, Mobile Suite Badge, 3D Morph Stage & Deploy Finale Sync
    const pipeline = createPipelineUpdater(cleanups);
    const deployFinale = document.querySelector<HTMLElement>('[data-deploy-finale]');
    let finaleTriggered = false;

    const syncGlobalScroll = (velocity = 0) => {
      const state = pipeline.update();
      morphStage?.setScrollState(state.ratio, velocity, state.allPassed);

      if (deployFinale && state.allPassed && !finaleTriggered) {
        finaleTriggered = true;
        deployFinale.classList.add('is-deployed');
      }
    };

    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        syncGlobalScroll(self.getVelocity());
      },
      onRefresh: () => {
        pipeline.remeasure();
        morphStage?.refreshTargets();
        syncGlobalScroll(0);
      },
    });
    syncGlobalScroll(0);

    // Helper: reveal below-the-fold elements without ever trapping visible elements at opacity 0
    const enable3DSpatial = !isHighContrast();

    // Helper: briefly toggle pure-GPU solidification diagonal sheen (~650ms) with deterministic per-element cleanup
    const flashTimersByEl = new Map<HTMLElement, { startId?: number; endId?: number }>();

    const clearElementFlash = (el: HTMLElement) => {
      const entry = flashTimersByEl.get(el);
      if (entry) {
        if (entry.startId !== undefined) window.clearTimeout(entry.startId);
        if (entry.endId !== undefined) window.clearTimeout(entry.endId);
        flashTimersByEl.delete(el);
      }
      el.classList.remove('kb-solidify-flash');
    };

    const clearSolidifyFlash = (els?: HTMLElement[]) => {
      if (!els) {
        flashTimersByEl.forEach((entry, el) => {
          if (entry.startId !== undefined) window.clearTimeout(entry.startId);
          if (entry.endId !== undefined) window.clearTimeout(entry.endId);
          el.classList.remove('kb-solidify-flash');
        });
        flashTimersByEl.clear();
        return;
      }
      els.forEach((el) => clearElementFlash(el));
    };

    const triggerSolidifyFlash = (els: HTMLElement[], staggerSec = 0) => {
      if (!enable3DSpatial) return;
      els.forEach((el, idx) => {
        clearElementFlash(el);
        const delayMs = Math.round(idx * staggerSec * 1000);
        const entry: { startId?: number; endId?: number } = {};
        flashTimersByEl.set(el, entry);
        entry.startId = window.setTimeout(() => {
          entry.startId = undefined;
          el.classList.add('kb-solidify-flash');
          entry.endId = window.setTimeout(() => {
            entry.endId = undefined;
            el.classList.remove('kb-solidify-flash');
            flashTimersByEl.delete(el);
          }, 700);
        }, delayMs);
      });
    };

    cleanups.push(() => {
      clearSolidifyFlash();
    });

    // Helper: reachability-safe bidirectional scrub start/end scroll bounds
    // Guarantees bottom-of-page elements (Contact, last Recommendations, bottom Projects rows)
    // ALWAYS reach progress === 1, opacity === 1 & settled transform at maxScroll.
    const getSafeScrubRange = (
      el: Element,
      startRatio = 0.96,
      endRatio = 0.64
    ): { start: () => number; end: () => number } => {
      const compute = () => {
        const maxScroll = Math.max(0, ScrollTrigger.maxScroll(window));
        const docTop = getLayoutDocTop(el);
        const vh = window.innerHeight;
        const rawStart = docTop - vh * startRatio;
        const rawEnd = docTop - vh * endRatio;
        const safeEnd = Math.min(rawEnd, Math.max(0, maxScroll - 24));
        const minSpan = Math.min(180, Math.max(60, vh * 0.18));
        const safeStart = Math.max(0, Math.min(rawStart, safeEnd - minSpan));
        return { safeStart, safeEnd: Math.max(safeStart + 1, safeEnd) };
      };
      return {
        start: () => compute().safeStart,
        end: () => compute().safeEnd,
      };
    };

    const setEmergingFlag = (els: HTMLElement[], active: boolean) => {
      for (let i = 0; i < els.length; i += 1) {
        if (active) {
          if (els[i].dataset.kbEmerging !== 'true') {
            els[i].dataset.kbEmerging = 'true';
          }
        } else if (els[i].dataset.kbEmerging !== undefined) {
          delete els[i].dataset.kbEmerging;
        }
      }
    };

    const revealStagger = (
      elements: HTMLElement[],
      triggerEl: Element | null,
      options: {
        x?: number;
        y?: number;
        scale?: number;
        rotateX?: number;
        rotateY?: number;
        perspective?: number;
        transformOrigin?: string;
        stagger?: number;
        duration?: number;
        ease?: string;
        start?: string;
        startRatio?: number;
        endRatio?: number;
      } = {}
    ) => {
      if (!triggerEl || elements.length === 0) return;

      const {
        x = 0,
        y = 20,
        scale = 1,
        rotateX = 0,
        rotateY = 0,
        perspective = 1100,
        transformOrigin = 'center bottom',
        stagger = 0.06,
        duration = 0.52,
        ease = 'power3.out',
        start = 'top 88%',
        startRatio = 0.96,
        endRatio = 0.64,
      } = options;

      const use3D = enable3DSpatial && (rotateX !== 0 || rotateY !== 0);
      const effectiveStagger = Math.min(stagger, 0.36 / Math.max(1, elements.length));

      // Bidirectional scroll-scrubbed reveal in full spatial 3D mode
      if (enable3DSpatial) {
        if (!isBelowInitialFold(triggerEl, 0.92)) return;

        const range = getSafeScrubRange(triggerEl, startRatio, endRatio);
        const tl = gsap.timeline({
          scrollTrigger: {
            start: range.start,
            end: range.end,
            scrub: 0.55,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const transitioning = self.progress > 0.005 && self.progress < 0.995;
              setEmergingFlag(elements, transitioning);
            },
            onScrubComplete: (self) => {
              if (self.progress >= 0.995) {
                setEmergingFlag(elements, false);
                gsap.set(elements, { clearProps: 'transform,clipPath,willChange' });
              } else if (self.progress <= 0.005) {
                setEmergingFlag(elements, false);
              }
            },
          },
        });

        tl.fromTo(
          elements,
          {
            opacity: 0.04,
            x,
            y,
            scale,
            ...(use3D
              ? {
                  transformPerspective: perspective,
                  rotateX,
                  rotateY,
                  transformOrigin,
                }
              : {}),
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            ...(use3D ? { transformPerspective: perspective, rotateX: 0, rotateY: 0 } : {}),
            duration: 0.72,
            stagger: effectiveStagger,
            ease: 'power2.out',
          },
          0
        );

        cleanups.push(() => {
          tl.scrollTrigger?.kill();
          tl.kill();
          setEmergingFlag(elements, false);
          gsap.set(elements, { clearProps: 'transform,opacity,clipPath,willChange' });
        });
        return;
      }

      // High-contrast fallback: crisp one-shot reveal
      if (!isBelowViewport(triggerEl, 0.94)) return;
      gsap.set(elements, { opacity: 0, x, y, scale });
      const fallbackTween = gsap.to(elements, {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        duration,
        stagger: effectiveStagger,
        ease,
        overwrite: 'auto',
        clearProps: 'transform,opacity,willChange',
        scrollTrigger: {
          trigger: triggerEl,
          start,
          once: true,
          fastScrollEnd: true,
        },
      });

      cleanups.push(() => {
        fallbackTween.scrollTrigger?.kill();
        fallbackTween.kill();
        gsap.set(elements, { clearProps: 'transform,opacity,willChange' });
      });
    };

    // Helper: tracked bidirectional bespoke 3D scrub entrance with dual-direction portal & live laser materializer hooks
    const createBespokeEntrance = (
      elements: HTMLElement[],
      triggerEl: Element | null,
      options: {
        secondaryElements?: HTMLElement[];
        portalTarget?: HTMLElement | null;
        portalMode?: PortalMode;
        materializer?: {
          slotId: number;
          targetEl: HTMLElement;
          style: MaterializerStyle;
        };
        solidifyStagger?: number | null;
        start?: string;
        startRatio?: number;
        endRatio?: number;
        buildScrubTimeline: (
          tl: gsap.core.Timeline,
          els: HTMLElement[],
          secondaryEls: HTMLElement[]
        ) => void;
      }
    ): { kill: () => void } => {
      if (!triggerEl || elements.length === 0) return { kill: () => {} };

      const {
        secondaryElements = [],
        portalTarget = null,
        portalMode = 'prism',
        materializer,
        solidifyStagger = 0,
        start = 'top 89%',
        startRatio = 0.96,
        endRatio = 0.64,
        buildScrubTimeline,
      } = options;

      const allElements =
        secondaryElements.length > 0 ? [...elements, ...secondaryElements] : elements;

      if (!enable3DSpatial) {
        if (!isBelowViewport(triggerEl, 0.96)) return { kill: () => {} };
        gsap.set(elements, { opacity: 0, y: 20, scale: 0.98 });
        const fallbackTween = gsap.to(elements, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          stagger: Math.min(0.08, 0.35 / Math.max(1, elements.length)),
          ease: 'power3.out',
          clearProps: 'transform,opacity,willChange',
          scrollTrigger: {
            trigger: triggerEl,
            start,
            once: true,
            fastScrollEnd: true,
          },
        });
        return {
          kill: () => {
            fallbackTween.scrollTrigger?.kill();
            fallbackTween.kill();
            gsap.set(allElements, { clearProps: 'transform,opacity,clipPath,willChange' });
          },
        };
      }

      if (!isBelowInitialFold(triggerEl, 0.92)) return { kill: () => {} };

      const range = getSafeScrubRange(triggerEl, startRatio, endRatio);
      let lastPortalMs = 0;

      const tl = gsap.timeline({
        scrollTrigger: {
          start: range.start,
          end: range.end,
          scrub: 0.55,
          invalidateOnRefresh: true,
          onEnter: () => {
            const now = performance.now();
            if (now - lastPortalMs < 280) return;
            const rect = triggerEl.getBoundingClientRect();
            if (rect.bottom >= 0 && rect.top <= window.innerHeight * 1.1) {
              lastPortalMs = now;
              if (portalTarget) {
                morphStage?.triggerSectionPortal(portalTarget, portalMode, false);
              }
              if (solidifyStagger !== null) {
                triggerSolidifyFlash(elements, solidifyStagger);
              }
            }
          },
          onLeaveBack: () => {
            clearSolidifyFlash(elements);
            const now = performance.now();
            if (portalTarget && now - lastPortalMs >= 220) {
              const rect = triggerEl.getBoundingClientRect();
              if (rect.top >= window.innerHeight * 0.4) {
                lastPortalMs = now;
                morphStage?.triggerSectionPortal(portalTarget, portalMode, true);
              }
            }
          },
          onUpdate: (self) => {
            const transitioning = self.progress > 0.005 && self.progress < 0.995;
            setEmergingFlag(elements, transitioning);
            if (materializer) {
              morphStage?.setMaterializer(
                materializer.slotId,
                materializer.targetEl,
                self.progress,
                materializer.style
              );
            }
            if (self.direction < 0) {
              clearSolidifyFlash(elements);
            }
          },
          onScrubComplete: (self) => {
            if (materializer && (self.progress <= 0.015 || self.progress >= 0.985)) {
              morphStage?.setMaterializer(
                materializer.slotId,
                materializer.targetEl,
                self.progress,
                materializer.style
              );
            }
            if (self.progress >= 0.995) {
              setEmergingFlag(elements, false);
              gsap.set(allElements, { clearProps: 'transform,clipPath,willChange' });
            } else if (self.progress <= 0.005) {
              setEmergingFlag(elements, false);
            }
          },
        },
      });

      buildScrubTimeline(tl, elements, secondaryElements);

      const kill = () => {
        tl.scrollTrigger?.kill();
        tl.kill();
        if (materializer) {
          morphStage?.setMaterializer(materializer.slotId, null, 0, materializer.style);
        }
        setEmergingFlag(elements, false);
        clearSolidifyFlash(elements);
        gsap.set(allElements, { clearProps: 'transform,opacity,clipPath,willChange' });
      };

      cleanups.push(kill);
      return { kill };
    };

    // Helper: directional 3D section launch sculpted from the traveling 3D artifact (bidirectional scrub)
    const emergeFromArtifact = (
      elements: HTMLElement[],
      triggerEl: Element | null,
      options: {
        portalTarget?: HTMLElement | null;
        portalMode?: PortalMode;
        materializer?: {
          slotId: number;
          targetEl: HTMLElement;
          style: MaterializerStyle;
        };
        stagger?: number;
        startRatio?: number;
        endRatio?: number;
      } = {}
    ): { kill: () => void } => {
      const {
        stagger = 0.08,
        startRatio = 0.96,
        endRatio = 0.62,
        portalTarget = null,
        portalMode = 'prism',
        materializer,
      } = options;
      const effectiveStagger = Math.min(stagger, 0.35 / Math.max(1, elements.length));
      const resolvedPortalTarget =
        portalTarget ?? (triggerEl instanceof HTMLElement ? triggerEl : elements[0] ?? null);

      return createBespokeEntrance(elements, triggerEl, {
        portalTarget: resolvedPortalTarget,
        portalMode,
        materializer,
        solidifyStagger: effectiveStagger,
        startRatio,
        endRatio,
        buildScrubTimeline: (tl, els) => {
          const isDesktop = window.innerWidth >= 1024;
          const maxX = isDesktop ? 260 : 76;
          const maxY = isDesktop ? 110 : 54;
          const corridorX = window.innerWidth * (isDesktop ? 0.91 : 0.88);

          const computeDelta = (idx: number) => {
            const el = els[idx];
            if (!el) return { dx: 0, dy: 44, ry: 0, rz: 0 };
            const layoutW = el.offsetWidth || el.getBoundingClientRect().width;
            const cx = getLayoutDocLeft(el) - window.scrollX + layoutW * 0.5;
            const dx = Math.max(-maxX, Math.min(maxX, corridorX - cx));
            const dy = Math.max(-maxY, Math.min(maxY, isDesktop ? 74 : 42));
            const ry = Math.max(-28, Math.min(28, -dx * 0.085));
            const rz = Math.max(-3.5, Math.min(3.5, dx * 0.012));
            return { dx, dy, ry, rz };
          };

          tl.fromTo(
            els,
            {
              x: (idx: number) => computeDelta(idx).dx,
              y: (idx: number) => computeDelta(idx).dy,
              scale: isDesktop ? 0.56 : 0.72,
              rotateY: (idx: number) => computeDelta(idx).ry,
              rotateX: isDesktop ? 24 : 16,
              rotateZ: (idx: number) => computeDelta(idx).rz,
              opacity: 0.06,
              clipPath: 'inset(20% 16% 20% 16% round 32px)',
              transformPerspective: 1200,
              transformOrigin: 'center center',
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              rotateY: 0,
              rotateX: 0,
              rotateZ: 0,
              opacity: 1,
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              duration: 0.85,
              stagger: effectiveStagger,
              ease: 'power2.out',
            },
            0
          );
        },
      });
    };

    // 3. Hero (01 / checkout): Sequential Console Boot + Role Scramble + Split-Word H1
    const terminalEl = document.querySelector<HTMLElement>('[data-terminal-cmd]');
    let terminalFullCmd = '';
    let terminalTextSpan: HTMLSpanElement | null = null;
    let terminalCaret: HTMLSpanElement | null = null;
    let caretFadeTimer: number | undefined;

    if (terminalEl && terminalEl.dataset.terminalCmd) {
      terminalFullCmd = terminalEl.dataset.terminalCmd;
      terminalEl.setAttribute('aria-label', terminalFullCmd);

      terminalTextSpan = document.createElement('span');
      terminalTextSpan.setAttribute('aria-hidden', 'true');
      terminalCaret = document.createElement('span');
      terminalCaret.className = 'kb-terminal-caret';
      terminalCaret.setAttribute('aria-hidden', 'true');

      terminalEl.replaceChildren(terminalTextSpan, terminalCaret);

      cleanups.push(() => {
        if (caretFadeTimer !== undefined) window.clearTimeout(caretFadeTimer);
        terminalEl.textContent = terminalFullCmd;
        terminalEl.removeAttribute('aria-label');
      });
    }

    const consoleLines = Array.from(document.querySelectorAll<HTMLElement>('[data-console-line]'));
    const animateConsoleLines = consoleLines.length > 0 && window.scrollY < 160;
    if (animateConsoleLines) {
      gsap.set(consoleLines, { y: 12, opacity: 0 });
    }

    const scrambleEl = document.querySelector<HTMLElement>('[data-scramble-role]');
    let scrambleFinalRole = '';
    let scrambleVisualSpan: HTMLSpanElement | null = null;

    if (scrambleEl && scrambleEl.dataset.scrambleRole) {
      scrambleFinalRole = scrambleEl.dataset.scrambleRole;
      scrambleEl.setAttribute('aria-label', scrambleFinalRole);

      scrambleVisualSpan = document.createElement('span');
      scrambleVisualSpan.setAttribute('aria-hidden', 'true');
      scrambleVisualSpan.textContent = scrambleFinalRole;
      scrambleEl.replaceChildren(scrambleVisualSpan);

      cleanups.push(() => {
        scrambleEl.textContent = scrambleFinalRole;
        scrambleEl.removeAttribute('aria-label');
      });
    }

    const heroHeading = document.getElementById('hero-heading');
    let heroWords: HTMLElement[] = [];
    if (heroHeading && window.scrollY < 160) {
      const { words, revert } = splitHeadingWords(heroHeading);
      cleanups.push(revert);
      heroWords = words;
      if (heroWords.length > 0) {
        gsap.set(heroWords, { yPercent: 68, opacity: 0 });
      }
    }

    let heroOpeningStarted = false;
    let heroOpeningDisposed = false;
    const heroOpeningTweens: gsap.core.Tween[] = [];

    const startHeroOpening = () => {
      if (heroOpeningStarted || heroOpeningDisposed) return;
      heroOpeningStarted = true;

      if (terminalEl && terminalTextSpan && terminalCaret && terminalFullCmd) {
        const proxy = { count: 0 };
        const textNode = terminalTextSpan;
        const caretNode = terminalCaret;
        const fullCmd = terminalFullCmd;

        heroOpeningTweens.push(
          gsap.to(proxy, {
            count: fullCmd.length,
            duration: 0.5,
            ease: 'none',
            onUpdate: () => {
              if (heroOpeningDisposed) return;
              textNode.textContent = fullCmd.slice(0, Math.round(proxy.count));
            },
            onComplete: () => {
              if (heroOpeningDisposed) return;
              textNode.textContent = fullCmd;
              caretFadeTimer = window.setTimeout(() => {
                caretNode.remove();
              }, 900);
            },
          })
        );
      }

      if (animateConsoleLines) {
        heroOpeningTweens.push(
          gsap.to(consoleLines, {
            y: 0,
            opacity: 1,
            duration: 0.38,
            delay: 0.24,
            stagger: 0.14,
            ease: 'power3.out',
            clearProps: 'transform,opacity,willChange',
          })
        );
      }

      if (scrambleEl && scrambleVisualSpan && scrambleFinalRole) {
        const proxy = { progress: 0 };
        const visualSpan = scrambleVisualSpan;
        const finalRole = scrambleFinalRole;

        heroOpeningTweens.push(
          gsap.to(proxy, {
            progress: 1,
            duration: 0.52,
            delay: 0.34,
            ease: 'power2.out',
            onUpdate: () => {
              if (heroOpeningDisposed) return;
              const resolved = Math.floor(proxy.progress * finalRole.length);
              let out = '';
              for (let i = 0; i < finalRole.length; i += 1) {
                const ch = finalRole[i];
                if (i < resolved || ch === ' ') {
                  out += ch;
                } else {
                  out +=
                    SCRAMBLE_CHARS[
                      (i * 7 + Math.floor(proxy.progress * 37)) % SCRAMBLE_CHARS.length
                    ];
                }
              }
              visualSpan.textContent = out;
            },
            onComplete: () => {
              if (heroOpeningDisposed) return;
              visualSpan.textContent = finalRole;
            },
          })
        );
      }

      if (heroWords.length > 0) {
        heroOpeningTweens.push(
          gsap.to(heroWords, {
            yPercent: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.05,
            ease: 'power3.out',
            clearProps: 'transform,opacity,willChange',
          })
        );
      }
    };

    let heroBootFallbackTimer: number | undefined;
    const onBootComplete = () => {
      if (heroBootFallbackTimer !== undefined) {
        window.clearTimeout(heroBootFallbackTimer);
        heroBootFallbackTimer = undefined;
      }
      startHeroOpening();
    };

    cleanups.push(() => {
      heroOpeningDisposed = true;
      if (heroBootFallbackTimer !== undefined) {
        window.clearTimeout(heroBootFallbackTimer);
        heroBootFallbackTimer = undefined;
      }
      window.removeEventListener('kb:boot-complete', onBootComplete);
      heroOpeningTweens.forEach((tw) => tw.kill());
      heroOpeningTweens.length = 0;
      if (animateConsoleLines) {
        gsap.set(consoleLines, { clearProps: 'transform,opacity,willChange' });
      }
      if (heroWords.length > 0) {
        gsap.set(heroWords, { clearProps: 'transform,opacity,willChange' });
      }
    });

    if (document.documentElement.dataset.boot === 'active') {
      window.addEventListener('kb:boot-complete', onBootComplete, { once: true });
      heroBootFallbackTimer = window.setTimeout(onBootComplete, 1650);
    } else {
      startHeroOpening();
    }

    // 3b. Hero Stage 1 -> Stage 2 Cinematic Portrait Unfold & Quote Slide-In
    const heroMedia = document.querySelector<HTMLElement>('[data-hero-media]');
    const heroOpening = document.querySelector<HTMLElement>('[data-hero-opening]');
    const heroContent = document.querySelector<HTMLElement>('[data-hero-content]');
    const heroConsole = document.querySelector<HTMLElement>('[data-hero-console]');
    const heroPortraitFrame = document.querySelector<HTMLElement>('[data-hero-portrait-frame]');
    const heroQuoteCard = document.querySelector<HTMLElement>('[data-hero-quote-card]');

    if (heroOpening) {
      const openingTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroOpening,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5,
        },
      });

      if (heroMedia) {
        openingTl.to(heroMedia, { yPercent: 10, ease: 'none' }, 0);
      }
      if (heroContent) {
        openingTl.to(heroContent, { y: -24, opacity: 0.7, ease: 'none' }, 0);
      }
      if (heroConsole) {
        openingTl.to(
          heroConsole,
          {
            y: -38,
            opacity: 0.72,
            ...(enable3DSpatial
              ? {
                  transformPerspective: 1200,
                  rotateX: 10,
                  rotateY: -6,
                  scale: 0.94,
                  transformOrigin: 'center center',
                }
              : {}),
            ease: 'none',
          },
          0
        );
      }
    }

    if (heroPortraitFrame) {
      const portraitRange = getSafeScrubRange(heroPortraitFrame, 0.98, 0.56);
      gsap.fromTo(
        heroPortraitFrame,
        {
          clipPath: 'inset(14% 10% 14% 10% round 32px)',
          scale: 0.82,
          ...(enable3DSpatial
            ? {
                transformPerspective: 1200,
                rotateX: 16,
                rotateY: -5,
                transformOrigin: 'center bottom',
              }
            : {}),
        },
        {
          clipPath: 'inset(0% 0% 0% 0% round 20px)',
          scale: 1,
          ...(enable3DSpatial
            ? { transformPerspective: 1200, rotateX: 0, rotateY: 0 }
            : {}),
          ease: 'none',
          scrollTrigger: {
            start: portraitRange.start,
            end: portraitRange.end,
            scrub: 0.42,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (enable3DSpatial) {
                morphStage?.setMaterializer(0, heroPortraitFrame, self.progress, 'project-iris');
              }
            },
            onScrubComplete: (self) => {
              if (enable3DSpatial && (self.progress <= 0.015 || self.progress >= 0.985)) {
                morphStage?.setMaterializer(0, heroPortraitFrame, self.progress, 'project-iris');
              }
              if (self.progress >= 0.995) {
                gsap.set(heroPortraitFrame, { clearProps: 'transform,clipPath,willChange' });
              }
            },
          },
        }
      );

      cleanups.push(() => {
        morphStage?.setMaterializer(0, null, 0, 'project-iris');
      });

      // Fire bidirectional 3D prism portal burst on enter (down) and reverse gather on leaveBack (up)
      if (enable3DSpatial && isBelowInitialFold(heroPortraitFrame, 0.92)) {
        ScrollTrigger.create({
          start: portraitRange.start,
          onEnter: () => {
            if (heroPortraitFrame.getBoundingClientRect().bottom >= 0) {
              morphStage?.triggerSectionPortal(heroPortraitFrame, 'prism', false);
              triggerSolidifyFlash([heroPortraitFrame], 0);
            }
          },
          onLeaveBack: () => {
            clearSolidifyFlash([heroPortraitFrame]);
            morphStage?.triggerSectionPortal(heroPortraitFrame, 'prism', true);
          },
        });
      }
    }

    if (heroQuoteCard) {
      const quoteRange = getSafeScrubRange(heroPortraitFrame ?? heroQuoteCard, 0.95, 0.58);
      gsap.fromTo(
        heroQuoteCard,
        { y: 18, scale: 0.96, opacity: 0.2 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            start: quoteRange.start,
            end: quoteRange.end,
            scrub: 0.42,
            invalidateOnRefresh: true,
            onScrubComplete: (self) => {
              if (self.progress >= 0.995) {
                gsap.set(heroQuoteCard, { clearProps: 'transform,willChange' });
              }
            },
          },
        }
      );
    }

    const aboutHandoff = document.querySelector<HTMLElement>('[data-about-handoff]');
    if (aboutHandoff) {
      gsap.fromTo(
        aboutHandoff,
        { y: 28 },
        {
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '#about',
            start: 'top 95%',
            end: 'top 38%',
            scrub: 0.5,
          },
        }
      );
    }

    // 4. Section H2 Split-Word Unmask + Animated Accent Underline Rules (bidirectional scrub)
    const sectionHeadings = Array.from(
      document.querySelectorAll<HTMLElement>(
        '#about h2, #skills h2, #experience h2, #projects h2, #education h2, #articles h2, #certificates h2, #evolution h2, #recommendations h2, #contact h2'
      )
    );

    sectionHeadings.forEach((heading) => {
      if (enable3DSpatial) {
        if (!isBelowInitialFold(heading, 0.92)) return;
        const { words, revert } = splitHeadingWords(heading);
        cleanups.push(revert);
        if (words.length === 0) return;

        const range = getSafeScrubRange(heading, 0.96, 0.72);
        gsap.fromTo(
          words,
          { yPercent: 72, opacity: 0.04 },
          {
            yPercent: 0,
            opacity: 1,
            stagger: 0.05,
            ease: 'power2.out',
            scrollTrigger: {
              start: range.start,
              end: range.end,
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          }
        );
        return;
      }

      if (!isBelowViewport(heading, 0.92)) return;
      const { words, revert } = splitHeadingWords(heading);
      cleanups.push(revert);
      if (words.length === 0) return;

      gsap.set(words, { yPercent: 72, opacity: 0 });
      gsap.to(words, {
        yPercent: 0,
        opacity: 1,
        duration: 0.52,
        stagger: 0.045,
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

    const sectionRules = Array.from(document.querySelectorAll<HTMLElement>('[data-section-rule]'));
    sectionRules.forEach((rule) => {
      if (enable3DSpatial) {
        if (!isBelowInitialFold(rule, 0.92)) return;
        const range = getSafeScrubRange(rule, 0.96, 0.72);
        gsap.fromTo(
          rule,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            ease: 'power2.out',
            scrollTrigger: {
              start: range.start,
              end: range.end,
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          }
        );
        return;
      }

      if (!isBelowViewport(rule, 0.92)) return;
      gsap.set(rule, { scaleX: 0, transformOrigin: 'left center' });
      gsap.to(rule, {
        scaleX: 1,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,willChange',
        scrollTrigger: {
          trigger: rule,
          start: 'top 90%',
          once: true,
          fastScrollEnd: true,
        },
      });
    });

    // 5. About (02 / install): Opaque Cinema Video Entrance + Corner Brackets + Perimeter Trace + About Console + Metrics
    const videoStage = document.querySelector<HTMLElement>('[data-video-stage]');
    const videoCard = document.querySelector<HTMLElement>('[data-video-materialize]');
    if (videoCard) {
      const videoBrackets = Array.from(
        document.querySelectorAll<HTMLElement>('[data-video-bracket]')
      );
      const perimeterSvg = document.querySelector<SVGSVGElement>('[data-video-perimeter]');
      const perimeterRect = document.querySelector<SVGRectElement>('[data-video-perimeter-rect]');
      const isWideViewport = window.matchMedia('(min-width: 640px)').matches;
      const bracketSpread = isWideViewport ? 20 : 10;
      // Keep the transformed video strictly inside its untransformed [data-video-exclude]
      // box throughout the full rotateX(11deg) + scale(0.87) scrub so the frontCtx evenodd
      // cutout guarantees 0px bleed over the iframe at every scroll position (desktop & mobile)
      const videoFromY = Math.min(20, Math.floor(videoCard.offsetHeight * 0.032));

      // Keep SVG perimeter viewBox & corner radius pixel-matched to the video frame on all viewports
      const syncPerimeterGeometry = (): number => {
        if (!perimeterSvg || !perimeterRect) return 0;
        const w = Math.max(100, videoCard.offsetWidth);
        const h = Math.max(56, videoCard.offsetHeight);
        perimeterSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        perimeterRect.setAttribute('x', '1.5');
        perimeterRect.setAttribute('y', '1.5');
        perimeterRect.setAttribute('width', String(Math.max(1, w - 3)));
        perimeterRect.setAttribute('height', String(Math.max(1, h - 3)));
        perimeterRect.setAttribute('rx', '19');
        perimeterRect.setAttribute('ry', '19');
        return typeof perimeterRect.getTotalLength === 'function'
          ? perimeterRect.getTotalLength()
          : 0;
      };

      const videoTl = gsap.timeline({
        scrollTrigger: {
          trigger: videoStage ?? videoCard,
          start: 'top 92%',
          end: 'top 36%',
          scrub: 0.55,
        },
      });

      // Fire bidirectional 3D prism portal framing the video bezel (0px bleed inside video cutout)
      if (enable3DSpatial && isBelowInitialFold(videoStage ?? videoCard, 0.92)) {
        ScrollTrigger.create({
          trigger: videoStage ?? videoCard,
          start: 'top 92%',
          onEnter: () => {
            if (videoCard.getBoundingClientRect().bottom >= 0) {
              morphStage?.triggerSectionPortal(videoCard, 'prism', false);
            }
          },
          onLeaveBack: () => {
            morphStage?.triggerSectionPortal(videoCard, 'prism', true);
          },
        });
      }

      // Strictly keep opacity: 1 throughout so the z-0 3D backdrop NEVER bleeds through the YouTube video
      videoTl.fromTo(
        videoCard,
        {
          rotateX: 11,
          scale: 0.87,
          y: videoFromY,
          clipPath: 'inset(7% 5% 7% 5% round 28px)',
          opacity: 1,
          transformPerspective: 1200,
          transformOrigin: 'center center',
        },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          clipPath: 'inset(0% 0% 0% 0% round 20px)',
          opacity: 1,
          ease: 'none',
          duration: 1,
        },
        0
      );

      videoBrackets.forEach((bracket) => {
        const pos = bracket.dataset.videoBracket;
        const fromX = pos === 'tl' || pos === 'bl' ? -bracketSpread : bracketSpread;
        const fromY = pos === 'tl' || pos === 'tr' ? -bracketSpread : bracketSpread;
        videoTl.fromTo(
          bracket,
          {
            x: fromX,
            y: fromY,
            scale: 0.82,
            opacity: 0.15,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            duration: 0.9,
          },
          0.08
        );
      });

      if (perimeterRect) {
        const length = syncPerimeterGeometry();
        if (length > 0) {
          gsap.set(perimeterRect, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
          videoTl.to(
            perimeterRect,
            {
              strokeDashoffset: 0,
              ease: 'none',
              duration: 0.95,
            },
            0.05
          );
        }

        const onPerimeterResize = () => {
          const nextLen = syncPerimeterGeometry();
          if (nextLen > 0) {
            const progress = videoTl.progress();
            const traceProgress = Math.min(1, Math.max(0, (progress - 0.05) / 0.95));
            gsap.set(perimeterRect, {
              strokeDasharray: nextLen,
              strokeDashoffset: nextLen * (1 - traceProgress),
            });
          }
        };
        window.addEventListener('resize', onPerimeterResize, { passive: true });
        cleanups.push(() => {
          window.removeEventListener('resize', onPerimeterResize);
        });
      }
    }

    // 5b. About Console Window: Bidirectional Top-to-Bottom 3D Laser Print ('laser-y') + Scrubbed Typewriter & Bio/Metrics
    const aboutConsole = document.querySelector<HTMLElement>('[data-about-console]');
    if (aboutConsole) {
      createBespokeEntrance([aboutConsole], aboutConsole, {
        portalTarget: aboutConsole,
        portalMode: 'scan',
        materializer: { slotId: 1, targetEl: aboutConsole, style: 'laser-y' },
        solidifyStagger: 0,
        startRatio: 0.96,
        endRatio: 0.62,
        buildScrubTimeline: (tl, els) => {
          const isDesktop = window.innerWidth >= 1024;
          tl.fromTo(
            els,
            {
              scaleY: isDesktop ? 0.92 : 0.95,
              clipPath: 'inset(0% 0% 100% 0% round 16px)',
              opacity: 0.16,
              transformOrigin: 'top center',
            },
            {
              scaleY: 1,
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              opacity: 1,
              duration: 1,
              ease: 'none',
            },
            0
          );
        },
      });
    }

    const aboutCmdEl = document.querySelector<HTMLElement>('[data-about-cmd]');
    if (aboutCmdEl && aboutCmdEl.dataset.aboutCmd) {
      const fullAboutCmd = aboutCmdEl.dataset.aboutCmd;
      let aboutCmdCleaned = false;

      if (enable3DSpatial && isBelowInitialFold(aboutConsole ?? aboutCmdEl, 0.92)) {
        aboutCmdEl.setAttribute('aria-label', fullAboutCmd);
        const textSpan = document.createElement('span');
        textSpan.setAttribute('aria-hidden', 'true');
        textSpan.textContent = fullAboutCmd;
        aboutCmdEl.replaceChildren(textSpan);

        const proxy = { count: 0 };
        const cmdRange = getSafeScrubRange(aboutConsole ?? aboutCmdEl, 0.95, 0.64);
        const cmdTween = gsap.fromTo(
          proxy,
          { count: 0 },
          {
            count: fullAboutCmd.length,
            ease: 'none',
            onUpdate: () => {
              if (aboutCmdCleaned) return;
              textSpan.textContent = fullAboutCmd.slice(0, Math.round(proxy.count));
            },
            scrollTrigger: {
              start: cmdRange.start,
              end: cmdRange.end,
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          }
        );

        cleanups.push(() => {
          aboutCmdCleaned = true;
          cmdTween.scrollTrigger?.kill();
          cmdTween.kill();
          aboutCmdEl.textContent = fullAboutCmd;
          aboutCmdEl.removeAttribute('aria-label');
        });
      }
    }

    const aboutParas = Array.from(document.querySelectorAll<HTMLElement>('[data-about-para]'));
    if (aboutParas.length > 0) {
      revealStagger(aboutParas, aboutConsole ?? aboutParas[0], {
        x: 0,
        y: 16,
        stagger: 0.08,
        startRatio: 0.95,
        endRatio: 0.6,
      });
    }

    const aboutPassions = Array.from(
      document.querySelectorAll<HTMLElement>('[data-about-passion]')
    );
    if (aboutPassions.length > 0) {
      revealStagger(aboutPassions, aboutPassions[0].parentElement ?? aboutPassions[0], {
        y: 16,
        scale: 0.9,
        stagger: 0.05,
        startRatio: 0.96,
        endRatio: 0.66,
      });
    }

    const aboutMetrics = Array.from(document.querySelectorAll<HTMLElement>('[data-about-metric]'));
    revealStagger(aboutMetrics, aboutMetrics[0]?.parentElement ?? null, {
      y: 30,
      scale: 0.92,
      rotateX: -30,
      perspective: 1100,
      transformOrigin: 'center bottom',
      stagger: 0.08,
      startRatio: 0.96,
      endRatio: 0.64,
    });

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

      if (enable3DSpatial) {
        if (!isBelowInitialFold(counterEl, 0.92)) return;
        const state = { val: 0 };
        const range = getSafeScrubRange(counterEl, 0.96, 0.66);
        gsap.fromTo(
          state,
          { val: 0 },
          {
            val: numericTarget,
            ease: 'power2.out',
            onUpdate: () => {
              const formatted =
                decimals > 0 ? state.val.toFixed(decimals) : String(Math.round(state.val));
              counterEl.textContent = `${formatted}${suffix}`;
            },
            scrollTrigger: {
              start: range.start,
              end: range.end,
              scrub: 0.55,
              invalidateOnRefresh: true,
              onScrubComplete: (self) => {
                if (self.progress >= 0.995) {
                  counterEl.textContent = finalDisplay;
                }
              },
            },
          }
        );
        return;
      }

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

    // 6. Skills (03 / lint): Marquee Velocity Reactivity + Staggered Category Cards
    const skillsSection = document.getElementById('skills');
    const marqueeInner = document.querySelector<HTMLElement>('[data-skills-marquee-inner]');
    if (skillsSection && marqueeInner && typeof marqueeInner.getAnimations === 'function') {
      const rateProxy = { rate: 1 };
      let decayTween: gsap.core.Tween | null = null;

      const applyRate = () => {
        const anim = marqueeInner.getAnimations()[0];
        if (anim) {
          anim.playbackRate = rateProxy.rate;
        }
      };

      ScrollTrigger.create({
        trigger: skillsSection,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const boost = Math.min(2.6, Math.abs(self.getVelocity()) / 650);
          if (boost > 0.08) {
            rateProxy.rate = Math.max(rateProxy.rate, 1 + boost);
            applyRate();
            decayTween?.kill();
            decayTween = gsap.to(rateProxy, {
              rate: 1,
              duration: 0.75,
              ease: 'power2.out',
              onUpdate: applyRate,
            });
          }
        },
      });

      cleanups.push(() => {
        decayTween?.kill();
        const anim = marqueeInner.getAnimations()[0];
        if (anim) anim.playbackRate = 1;
      });
    }

    const skillCards = Array.from(document.querySelectorAll<HTMLElement>('#skills article'));
    const skillsGrid = skillCards[0]?.parentElement ?? null;
    const skillPills = Array.from(document.querySelectorAll<HTMLElement>('#skills article li'));
    if (skillsGrid && skillCards.length > 0) {
      // Bidirectional Object-Core Fission Split from central 3D DNA Helix synced 1:1 with live 'fission' conduits
      createBespokeEntrance(skillCards, skillsGrid, {
        secondaryElements: skillPills,
        portalTarget: skillsGrid,
        portalMode: 'split',
        materializer: { slotId: 2, targetEl: skillsGrid, style: 'fission' },
        solidifyStagger: 0.055,
        startRatio: 0.96,
        endRatio: 0.62,
        buildScrubTimeline: (tl, els, pills) => {
          const isWideGrid = window.innerWidth >= 768;
          const isDesktop = window.innerWidth >= 1024;
          const fromX = isDesktop ? 68 : isWideGrid ? 36 : 16;
          const fromY = isDesktop ? 32 : isWideGrid ? 20 : 22;
          const fromRotY = isDesktop ? 26 : isWideGrid ? 18 : 10;

          tl.fromTo(
            els,
            {
              x: (idx: number) => (idx % 2 === 0 ? fromX : -fromX),
              y: (idx: number) => (isWideGrid ? (idx < 2 ? fromY : -fromY) : fromY),
              rotateY: (idx: number) => (idx % 2 === 0 ? fromRotY : -fromRotY),
              scale: isWideGrid ? 0.44 : 0.72,
              opacity: 0.08,
              transformPerspective: 1200,
              transformOrigin: 'center center',
            },
            {
              x: 0,
              y: 0,
              rotateY: 0,
              scale: 1,
              opacity: 1,
              duration: 0.78,
              stagger: 0.055,
              ease: 'power2.out',
            },
            0
          );

          if (pills.length > 0) {
            els.forEach((card, cardIdx) => {
              const cardPills = Array.from(card.querySelectorAll<HTMLElement>('li'));
              if (cardPills.length === 0) return;
              tl.fromTo(
                cardPills,
                { opacity: 0.05, y: 8, scale: 0.9 },
                {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  duration: 0.34,
                  stagger: 0.012,
                  ease: 'power2.out',
                },
                0.18 + cardIdx * 0.06
              );
            });
          }
        },
      });
    }

    // 7. Experience (04 / unit): Glowing Scroll-Drawn Timeline + Bidirectional 'ripple' Shockwave + 3D Hinged Glass Doors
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
      const node = item.querySelector<HTMLElement>('[data-timeline-node]');
      const card = item.querySelector<HTMLElement>('article');
      const logo = item.querySelector<HTMLElement>('article img');

      if (node) {
        ScrollTrigger.create({
          trigger: item,
          start: 'top 74%',
          onEnter: () => {
            node.classList.add('is-reached');
          },
          onLeaveBack: () => {
            node.classList.remove('is-reached');
          },
        });
        cleanups.push(() => {
          node.classList.remove('is-reached');
        });
      }

      if (card) {
        createBespokeEntrance([card], item, {
          portalTarget: card,
          portalMode: 'ripple',
          materializer: { slotId: 3, targetEl: card, style: 'laser-x' },
          solidifyStagger: 0,
          startRatio: 0.96,
          endRatio: 0.64,
          buildScrubTimeline: (tl, els) => {
            tl.fromTo(
              els,
              {
                clipPath: 'inset(0% 100% 0% 0% round 16px)',
                scale: 0.95,
                opacity: 0.14,
                transformOrigin: 'left center',
              },
              {
                clipPath: 'inset(0% 0% 0% 0% round 16px)',
                scale: 1,
                opacity: 1,
                duration: 1,
                ease: 'none',
              },
              0
            );
          },
        });
      }

      if (logo) {
        revealStagger([logo], item, {
          y: 10,
          scale: 0.86,
          startRatio: 0.95,
          endRatio: 0.68,
        });
      }
    });

    // 8. Projects (05 / e2e): Bidirectional Tesseract Unpack ('prism') + Column-Angled 3D Mosaic Scrub + Filter Sync
    const projectsTrack = document.querySelector<HTMLElement>('[data-projects-track]');
    if (projectsTrack) {
      const allProjectCards = Array.from(
        projectsTrack.querySelectorAll<HTMLElement>('[data-project-card]')
      );
      const flagshipCard = allProjectCards.find((c) => c.dataset.flagship === 'true');
      const regularCards = allProjectCards.filter((c) => c !== flagshipCard);

      let flagshipEmergence: { kill: () => void } | null = null;
      let regularCardScrubKills: CleanupFn[] = [];
      let filterRefreshRaf = 0;

      if (flagshipCard) {
        flagshipEmergence = emergeFromArtifact([flagshipCard], flagshipCard, {
          portalTarget: flagshipCard,
          portalMode: 'prism',
          materializer: { slotId: 0, targetEl: flagshipCard, style: 'project-iris' },
          startRatio: 0.96,
          endRatio: 0.62,
        });
      }

      if (regularCards.length > 0) {
        const isDesktopMosaic = window.innerWidth >= 1024;

        if (enable3DSpatial) {
          regularCards.forEach((card) => {
            if (!isBelowInitialFold(card, 0.92)) return;

            const range = getSafeScrubRange(card, 0.96, 0.66);
            const cardTl = gsap.timeline({
              scrollTrigger: {
                start: range.start,
                end: range.end,
                scrub: 0.55,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  const transitioning = self.progress > 0.005 && self.progress < 0.995;
                  setEmergingFlag([card], transitioning);
                },
                onScrubComplete: (self) => {
                  if (self.progress >= 0.995) {
                    setEmergingFlag([card], false);
                    gsap.set(card, { clearProps: 'transform,clipPath,willChange' });
                  } else if (self.progress <= 0.005) {
                    setEmergingFlag([card], false);
                  }
                },
              },
            });

            // Radial Z-depth crystallization (zero side-slide)
            cardTl.fromTo(
              card,
              {
                opacity: 0.08,
                scale: isDesktopMosaic ? 0.8 : 0.86,
                clipPath: 'inset(12% 10% 12% 10% round 28px)',
                transformPerspective: 1200,
                rotateX: isDesktopMosaic ? 16 : 10,
                transformOrigin: 'center center',
              },
              {
                opacity: 1,
                scale: 1,
                clipPath: 'inset(0% 0% 0% 0% round 16px)',
                transformPerspective: 1200,
                rotateX: 0,
                duration: 0.85,
                ease: 'power2.out',
              },
              0
            );

            const killCard = () => {
              cardTl.scrollTrigger?.kill();
              cardTl.kill();
              setEmergingFlag([card], false);
              gsap.set(card, { clearProps: 'transform,opacity,clipPath,willChange' });
            };
            regularCardScrubKills.push(killCard);
          });
        } else {
          const belowRegular = regularCards.filter((c) => isBelowViewport(c, 0.95));
          if (belowRegular.length > 0) {
            gsap.set(belowRegular, { opacity: 0, y: 26, scale: 0.94 });
            const batchTriggers = ScrollTrigger.batch(belowRegular, {
              start: 'top 90%',
              once: true,
              onEnter: (batch) => {
                gsap.to(batch, {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  duration: 0.55,
                  stagger: Math.min(0.06, 0.3 / Math.max(1, batch.length)),
                  ease: 'power3.out',
                  clearProps: 'transform,opacity,willChange',
                });
              },
            });
            regularCardScrubKills.push(() => {
              batchTriggers.forEach((st) => st.kill());
              gsap.killTweensOf(belowRegular);
              gsap.set(belowRegular, { clearProps: 'transform,opacity,willChange' });
            });
          }
        }

        cleanups.push(() => {
          regularCardScrubKills.forEach((fn) => fn());
          regularCardScrubKills = [];
        });
      }

      // Smooth category filter entrance + ScrollTrigger & 3D gutter layout refresh
      const onProjectsFilter = () => {
        flagshipEmergence?.kill();
        flagshipEmergence = null;
        if (regularCardScrubKills.length > 0) {
          regularCardScrubKills.forEach((fn) => fn());
          regularCardScrubKills = [];
        }

        const visibleCards = allProjectCards.filter((card) => !card.hidden);
        setEmergingFlag(allProjectCards, false);
        clearSolidifyFlash(allProjectCards);
        gsap.killTweensOf(allProjectCards);
        gsap.set(allProjectCards, { clearProps: 'clipPath,transform,opacity,willChange' });
        gsap.fromTo(
          visibleCards,
          { opacity: 0, y: 18, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.36,
            stagger: Math.min(0.04, 0.2 / Math.max(1, visibleCards.length)),
            ease: 'power3.out',
            clearProps: 'transform,opacity,willChange',
          }
        );
        if (filterRefreshRaf) window.cancelAnimationFrame(filterRefreshRaf);
        filterRefreshRaf = window.requestAnimationFrame(() => {
          filterRefreshRaf = 0;
          ScrollTrigger.refresh();
          morphStage?.refreshTargets();
        });
      };

      window.addEventListener('kb:projects-filter-change', onProjectsFilter);
      cleanups.push(() => {
        if (filterRefreshRaf) window.cancelAnimationFrame(filterRefreshRaf);
        window.removeEventListener('kb:projects-filter-change', onProjectsFilter);
      });
    }

    // 9. Education (06 / build): Bidirectional Bottom-to-Top Holographic Strata ('holo-rise')
    const educationCards = Array.from(document.querySelectorAll<HTMLElement>('#education article'));
    const educationList = document.querySelector<HTMLElement>('#education ol');
    if (educationList && educationCards.length > 0) {
      createBespokeEntrance(educationCards, educationList, {
        portalTarget: null,
        materializer: { slotId: 1, targetEl: educationList, style: 'holo-rise' },
        solidifyStagger: 0.08,
        startRatio: 0.96,
        endRatio: 0.64,
        buildScrubTimeline: (tl, els) => {
          const perCardStagger =
            els.length > 1 ? Math.min(0.24, 0.36 / (els.length - 1)) : 0;
          const cardDuration = Math.max(0.55, 1 - perCardStagger * Math.max(0, els.length - 1));
          tl.fromTo(
            els,
            {
              clipPath: 'inset(100% 0% 0% 0% round 16px)',
              y: 22,
              opacity: 0.14,
              transformOrigin: 'center bottom',
            },
            {
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              y: 0,
              opacity: 1,
              duration: cardDuration,
              stagger: { each: perCardStagger, from: 'end' },
              ease: 'none',
            },
            0
          );
        },
      });
    }

    // 9b. Articles: Bidirectional Symmetrical Center-Outward Camera Shutter ('iris-split', zero left-slide)
    const articleCards = Array.from(document.querySelectorAll<HTMLElement>('#articles article'));
    const articlesGrid = articleCards[0]?.parentElement ?? null;
    if (articlesGrid && articleCards.length > 0) {
      const artStagger = Math.min(0.06, 0.16 / Math.max(1, articleCards.length));
      createBespokeEntrance(articleCards, articlesGrid, {
        portalTarget: null,
        materializer: { slotId: 0, targetEl: articlesGrid, style: 'iris-split' },
        solidifyStagger: artStagger,
        startRatio: 0.96,
        endRatio: 0.64,
        buildScrubTimeline: (tl, els) => {
          tl.fromTo(
            els,
            {
              clipPath: 'inset(0% 50% 0% 50% round 16px)',
              scale: 0.94,
              opacity: 0.14,
              transformOrigin: 'center center',
            },
            {
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              scale: 1,
              opacity: 1,
              duration: 0.84,
              stagger: artStagger,
              ease: 'none',
            },
            0
          );
        },
      });
    }

    // 9c. Certificates: Bidirectional Center-Outward Radial Diamond Crystallization ('radial-bloom', zero left-slide)
    const certCards = Array.from(document.querySelectorAll<HTMLElement>('#certificates article'));
    const certsGrid = certCards[0]?.parentElement ?? null;
    if (certsGrid && certCards.length > 0) {
      const certStagger = Math.min(0.06, 0.18 / Math.max(1, certCards.length));
      createBespokeEntrance(certCards, certsGrid, {
        portalTarget: null,
        materializer: { slotId: 1, targetEl: certsGrid, style: 'radial-bloom' },
        solidifyStagger: certStagger,
        startRatio: 0.96,
        endRatio: 0.64,
        buildScrubTimeline: (tl, els) => {
          tl.fromTo(
            els,
            {
              clipPath: 'inset(38% 32% 38% 32% round 40px)',
              scale: 0.84,
              rotateZ: -2.5,
              opacity: 0.12,
              transformOrigin: 'center center',
            },
            {
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              scale: 1,
              rotateZ: 0,
              opacity: 1,
              duration: 0.82,
              stagger: certStagger,
              ease: 'power2.out',
            },
            0
          );
        },
      });
    }

    // 10. PortfolioEvolution (v1 -> v2 -> v3): Scrubbed 3D Time-Tunnel Fan-Out + Live 'laser-x' Sweep + Flow Arrows
    const evolutionGrid = document.querySelector<HTMLElement>('[data-evolution-grid]');
    const evolutionCards = Array.from(
      document.querySelectorAll<HTMLElement>('[data-evolution-card]')
    );
    const evolutionPaths = Array.from(
      document.querySelectorAll<SVGPathElement>('[data-evolution-path]')
    );

    if (evolutionGrid && evolutionCards.length > 0) {
      evolutionGrid.dataset.evoSettled = 'false';
      cleanups.push(() => {
        delete evolutionGrid.dataset.evoSettled;
        morphStage?.setMaterializer(2, null, 0, 'laser-x');
      });

      const evoRange = getSafeScrubRange(evolutionGrid, 0.92, 0.42);
      const evoTl = gsap.timeline({
        scrollTrigger: {
          start: evoRange.start,
          end: evoRange.end,
          scrub: 0.55,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            evolutionGrid.dataset.evoSettled = self.progress > 0.985 ? 'true' : 'false';
            if (enable3DSpatial) {
              morphStage?.setMaterializer(2, evolutionGrid, self.progress, 'laser-x');
            }
          },
          onScrubComplete: (self) => {
            if (enable3DSpatial && (self.progress <= 0.015 || self.progress >= 0.985)) {
              morphStage?.setMaterializer(2, evolutionGrid, self.progress, 'laser-x');
            }
            if (self.progress >= 0.995) {
              gsap.set(evolutionCards, { clearProps: 'transform,clipPath,willChange' });
            }
          },
        },
      });

      if (enable3DSpatial && isBelowInitialFold(evolutionGrid, 0.92)) {
        ScrollTrigger.create({
          trigger: evolutionGrid,
          start: 'top 90%',
          onEnter: () => {
            if (evolutionGrid.getBoundingClientRect().bottom >= 0) {
              morphStage?.triggerSectionPortal(evolutionGrid, 'scan', false);
            }
          },
          onLeaveBack: () => {
            morphStage?.triggerSectionPortal(evolutionGrid, 'scan', true);
          },
        });
      }

      const isDesktopEvo = window.innerWidth >= 1024;
      evolutionCards.forEach((card, idx) => {
        const fanRotateY = isDesktopEvo
          ? idx === 0
            ? 30
            : idx === 2
              ? -30
              : 0
          : idx === 0
            ? 12
            : idx === 2
              ? -12
              : 0;
        const fanRotateX = isDesktopEvo ? (idx === 1 ? 24 : 10) : 14;
        evoTl.fromTo(
          card,
          {
            y: isDesktopEvo ? 40 : 28,
            scale: isDesktopEvo ? 0.9 : 0.94,
            opacity: 0.22,
            ...(enable3DSpatial
              ? {
                  transformPerspective: 1200,
                  rotateY: fanRotateY,
                  rotateX: fanRotateX,
                  transformOrigin: 'center bottom',
                }
              : {}),
          },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ...(enable3DSpatial
              ? { transformPerspective: 1200, rotateY: 0, rotateX: 0 }
              : {}),
            duration: 0.45,
            ease: 'power2.out',
          },
          idx * 0.28
        );

        const connectorPath = evolutionPaths[idx];
        if (connectorPath) {
          const length = connectorPath.getTotalLength();
          if (length > 0) {
            gsap.set(connectorPath, {
              strokeDasharray: length,
              strokeDashoffset: length,
            });
            evoTl.to(
              connectorPath,
              { strokeDashoffset: 0, duration: 0.24, ease: 'none' },
              idx * 0.28 + 0.16
            );
          }
        }
      });
    }

    // 11. Recommendations (07 / review): Scroll-Pinned Horizontal Showcase (desktop full motion) + Responsive Carousel/Grid
    const recSection = document.getElementById('recommendations');
    const recPinStage = recSection?.querySelector<HTMLElement>('[data-rec-pin-stage]') ?? null;
    const recCarousel = recSection?.querySelector<HTMLElement>('[data-rec-carousel]') ?? null;
    const recTrack = document.getElementById('recommendations-track');
    const recTrackInner = recSection?.querySelector<HTMLElement>('[data-rec-track-inner]') ?? null;
    const recCards = Array.from(
      document.querySelectorAll<HTMLElement>('#recommendations [data-recommendation-card]')
    );
    const isDesktopRec = window.innerWidth >= 1024;

    if (enable3DSpatial && isDesktopRec) {
      // Gentle vertical arrival that settles cleanly before ScrollTrigger pins at top+=72 (never fights trackInner x transform)
      revealStagger(recCards, recTrack, {
        x: 0,
        y: 22,
        scale: 0.96,
        stagger: 0.04,
        startRatio: 0.96,
        endRatio: 0.78,
      });
    } else {
      revealStagger(recCards, recTrack, {
        x: isDesktopRec ? 48 : 22,
        y: 0,
        scale: 0.92,
        rotateY: isDesktopRec ? -12 : -6,
        perspective: 1200,
        transformOrigin: 'left center',
        stagger: 0.06,
        startRatio: 0.96,
        endRatio: 0.64,
      });
    }

    const setupPinnedRecommendations = () => {
      if (
        !enable3DSpatial ||
        !recSection ||
        !recPinStage ||
        !recCarousel ||
        !recTrack ||
        !recTrackInner ||
        recCards.length === 0
      ) {
        return;
      }

      const pinProgressEl = recSection.querySelector<HTMLElement>('[data-rec-pin-progress]');
      const pinCounterEl = recSection.querySelector<HTMLElement>('[data-rec-pin-counter]');
      const prevBtn = recSection.querySelector<HTMLButtonElement>('[data-rec-prev]');
      const nextBtn = recSection.querySelector<HTMLButtonElement>('[data-rec-next]');
      const dotsContainer = recSection.querySelector<HTMLElement>('[data-carousel-dots]');
      const dots = Array.from(recSection.querySelectorAll<HTMLButtonElement>('[data-rec-dot]'));
      const dotTemplate =
        dotsContainer?.dataset.dotTemplate ?? 'Go to page {page} of {total}';

      let pinTween: gsap.core.Tween | null = null;
      let pinTrigger: ScrollTrigger | null = null;
      let resizeDebounceId: number | undefined;

      const getMaxTranslateX = (): number =>
        Math.max(0, recTrackInner.scrollWidth - recTrack.clientWidth);

      const getDesktopPageCount = (): number => Math.max(1, Math.ceil(recCards.length / 3));

      const syncPinUi = (progress: number, isActive: boolean) => {
        const clamped = Math.min(1, Math.max(0, progress));
        if (pinProgressEl) {
          pinProgressEl.style.transform = `scaleX(${clamped.toFixed(4)})`;
        }

        const activeCardIdx = Math.min(
          recCards.length - 1,
          Math.max(0, Math.round(clamped * (recCards.length - 1)))
        );
        if (pinCounterEl) {
          pinCounterEl.textContent = `${activeCardIdx + 1} / ${recCards.length}`;
        }

        for (let i = 0; i < recCards.length; i += 1) {
          recCards[i].dataset.recActive = i === activeCardIdx ? 'true' : 'false';
        }

        const pageCount = getDesktopPageCount();
        const activePage = Math.min(
          pageCount - 1,
          Math.max(0, Math.round(clamped * (pageCount - 1)))
        );
        recCarousel.dataset.pinnedPage = String(activePage);

        if (prevBtn) {
          prevBtn.disabled = clamped <= 0.02;
        }
        if (nextBtn) {
          nextBtn.disabled = clamped >= 0.98;
        }

        dots.forEach((dot, idx) => {
          const visible = idx < pageCount;
          dot.hidden = !visible;
          if (!visible) {
            dot.removeAttribute('aria-current');
            return;
          }
          dot.setAttribute(
            'aria-label',
            dotTemplate
              .replace('{page}', String(idx + 1))
              .replace('{total}', String(pageCount))
          );
          if (idx === activePage) {
            dot.setAttribute('aria-current', 'true');
          } else {
            dot.removeAttribute('aria-current');
          }
        });

        morphStage?.setPinnedShowcaseProgress(clamped, isActive);
      };

      const clearPinVisualState = () => {
        const wasPinned = recCarousel.dataset.pinned === 'true';
        delete recCarousel.dataset.pinned;
        delete recCarousel.dataset.pinnedPage;
        delete recSection.dataset.recPinned;
        recTrackInner.style.transform = '';
        recTrackInner.style.willChange = '';
        for (let i = 0; i < recCards.length; i += 1) {
          delete recCards[i].dataset.recActive;
        }
        if (pinProgressEl) {
          pinProgressEl.style.transform = 'scaleX(0)';
        }
        if (pinCounterEl) {
          pinCounterEl.textContent = `1 / ${recCards.length}`;
        }
        morphStage?.setPinnedShowcaseProgress(0, false);
        if (wasPinned) {
          window.dispatchEvent(
            new CustomEvent('kb:rec-pin-change', { detail: { pinned: false } })
          );
        }
      };

      const destroyPin = (shouldRefresh: boolean) => {
        if (pinTween) {
          pinTween.scrollTrigger?.kill();
          pinTween.kill();
          pinTween = null;
        } else if (pinTrigger) {
          pinTrigger.kill();
        }
        pinTrigger = null;
        clearPinVisualState();
        if (shouldRefresh) {
          ScrollTrigger.refresh();
          morphStage?.refreshTargets();
        }
      };

      const mountPin = (): boolean => {
        if (pinTrigger) return true;
        if (window.innerWidth < 1024 || recCarousel.dataset.view !== 'carousel') {
          return false;
        }

        // Apply compact pinned layout before measuring stage height & horizontal overflow
        recCarousel.dataset.pinned = 'true';
        recSection.dataset.recPinned = 'true';
        recTrack.scrollLeft = 0;

        const maxX = getMaxTranslateX();
        const fitsViewport = recPinStage.offsetHeight <= window.innerHeight - 64;
        if (maxX <= 40 || !fitsViewport) {
          clearPinVisualState();
          return false;
        }

        pinTween = gsap.to(recTrackInner, {
          x: () => -getMaxTranslateX(),
          ease: 'none',
          scrollTrigger: {
            trigger: recSection,
            pin: true,
            pinSpacing: true,
            start: 'top top+=72',
            end: () => `+=${Math.round(Math.max(720, getMaxTranslateX() * 1.25))}`,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              syncPinUi(self.progress, self.isActive);
            },
            onRefresh: (self) => {
              syncPinUi(self.progress, self.isActive);
            },
          },
        });
        pinTrigger = pinTween.scrollTrigger ?? null;
        syncPinUi(pinTrigger?.progress ?? 0, pinTrigger?.isActive ?? false);
        return true;
      };

      const onPinSeek = (ev: Event) => {
        if (!pinTrigger) return;
        const detail = (ev as CustomEvent<{ pageIndex: number; pageCount: number }>).detail;
        if (!detail) return;
        const denom = Math.max(1, detail.pageCount - 1);
        const ratio = Math.min(1, Math.max(0, detail.pageIndex / denom));
        const targetY = pinTrigger.start + (pinTrigger.end - pinTrigger.start) * ratio;
        if (lenisInstance) {
          lenisInstance.scrollTo(targetY);
        } else {
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
      };

      const onRecViewChange = (ev: Event) => {
        const detail = (ev as CustomEvent<{ view: string }>).detail;
        if (detail?.view === 'grid') {
          destroyPin(true);
        } else if (detail?.view === 'carousel') {
          window.requestAnimationFrame(() => {
            if (myGen !== generation) return;
            mountPin();
            ScrollTrigger.refresh();
            morphStage?.refreshTargets();
          });
        }
      };

      const onPinResize = () => {
        if (resizeDebounceId !== undefined) window.clearTimeout(resizeDebounceId);
        resizeDebounceId = window.setTimeout(() => {
          resizeDebounceId = undefined;
          if (myGen !== generation) return;

          if (pinTrigger) {
            const stillEligible =
              window.innerWidth >= 1024 &&
              recCarousel.dataset.view === 'carousel' &&
              getMaxTranslateX() > 40 &&
              recPinStage.offsetHeight <= window.innerHeight - 64;
            if (!stillEligible) {
              destroyPin(true);
            }
          } else if (window.innerWidth >= 1024 && recCarousel.dataset.view === 'carousel') {
            if (mountPin()) {
              ScrollTrigger.refresh();
              morphStage?.refreshTargets();
            }
          }
        }, 140);
      };

      window.addEventListener('kb:rec-pin-seek', onPinSeek);
      window.addEventListener('kb:rec-view-change', onRecViewChange);
      window.addEventListener('resize', onPinResize, { passive: true });

      cleanups.push(() => {
        if (resizeDebounceId !== undefined) window.clearTimeout(resizeDebounceId);
        window.removeEventListener('kb:rec-pin-seek', onPinSeek);
        window.removeEventListener('kb:rec-view-change', onRecViewChange);
        window.removeEventListener('resize', onPinResize);
        destroyPin(false);
      });

      mountPin();
    };

    setupPinnedRecommendations();

    // 12. Contact (08 / deploy): Reachable Bidirectional Astrolabe Convergence Iris Finale + 'finale' Burst
    if (deployFinale) {
      const isDesktopDeploy = window.innerWidth >= 1024;
      const deployRange = getSafeScrubRange(deployFinale, 0.96, 0.58);
      gsap.fromTo(
        deployFinale,
        {
          clipPath: isDesktopDeploy
            ? 'inset(14% 10% 14% 10% round 44px)'
            : 'inset(9% 6% 9% 6% round 34px)',
          scale: isDesktopDeploy ? 0.76 : 0.86,
          opacity: 0.12,
          ...(enable3DSpatial
            ? {
                transformPerspective: 1200,
                rotateX: isDesktopDeploy ? 16 : 10,
                transformOrigin: 'center center',
              }
            : {}),
        },
        {
          clipPath: 'inset(0% 0% 0% 0% round 24px)',
          scale: 1,
          opacity: 1,
          ...(enable3DSpatial ? { transformPerspective: 1200, rotateX: 0 } : {}),
          ease: 'none',
          scrollTrigger: {
            start: deployRange.start,
            end: deployRange.end,
            scrub: 0.5,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (enable3DSpatial) {
                morphStage?.setMaterializer(0, deployFinale, self.progress, 'dock-iris');
              }
            },
            onScrubComplete: (self) => {
              if (enable3DSpatial && (self.progress <= 0.015 || self.progress >= 0.985)) {
                morphStage?.setMaterializer(0, deployFinale, self.progress, 'dock-iris');
              }
              if (self.progress >= 0.995) {
                gsap.set(deployFinale, { clearProps: 'transform,clipPath,willChange' });
              }
            },
          },
        }
      );

      cleanups.push(() => {
        morphStage?.setMaterializer(0, null, 0, 'dock-iris');
      });

      ScrollTrigger.create({
        trigger: deployFinale,
        start: 'top 90%',
        onEnter: () => {
          if (enable3DSpatial && deployFinale.getBoundingClientRect().bottom >= 0) {
            morphStage?.triggerSectionPortal(deployFinale, 'finale', false);
          }
        },
        onLeaveBack: () => {
          if (enable3DSpatial) {
            morphStage?.triggerSectionPortal(deployFinale, 'finale', true);
          }
        },
      });

      ScrollTrigger.create({
        trigger: deployFinale,
        start: 'top 80%',
        onEnter: () => {
          finaleTriggered = true;
          deployFinale.classList.add('is-deployed');
        },
        onLeaveBack: () => {
          finaleTriggered = false;
          deployFinale.classList.remove('is-deployed');
        },
      });

      cleanups.push(() => {
        deployFinale.classList.remove('is-deployed');
      });

      const contactCards = Array.from(
        deployFinale.querySelectorAll<HTMLElement>('[data-contact-card]')
      );
      revealStagger(contactCards, deployFinale, {
        y: 16,
        scale: 0.97,
        stagger: 0.04,
        startRatio: 0.95,
        endRatio: 0.62,
      });
    }
  });

  // Keep 3D stage targets & pipeline geometry synced on every ScrollTrigger refresh (including pinSpacing updates!)
  const onScrollTriggerRefresh = () => {
    morphStage?.refreshTargets();
  };
  ScrollTrigger.addEventListener('refresh', onScrollTriggerRefresh);
  ScrollTrigger.refresh();

  cleanups.push(() => {
    ScrollTrigger.removeEventListener('refresh', onScrollTriggerRefresh);
    ctx.revert();
  });

  // Desktop interactive polish: 3D project + section card tilt, spotlight cursor, minimalist cursor ring
  setupProjectCardTilt(cleanups, (el) => gsap.isTweening(el));
  setupSection3DTilt(cleanups, (el) => gsap.isTweening(el));
  setupSpotlightCursor(cleanups);
  setupCursorRing(cleanups);

  // Recalculate ScrollTriggers & handle high-contrast toggle cleanly
  let a11yRefreshTimer: number | undefined;
  let lastHighContrast = isHighContrast();

  const onA11yChange = () => {
    const nowHighContrast = isHighContrast();
    if (nowHighContrast !== lastHighContrast) {
      lastHighContrast = nowHighContrast;
      applyCurrentMotionMode();
      return;
    }

    if (a11yRefreshTimer !== undefined) window.clearTimeout(a11yRefreshTimer);
    a11yRefreshTimer = window.setTimeout(() => {
      a11yRefreshTimer = undefined;
      ScrollTrigger.refresh();
      morphStage?.refreshTargets();
    }, 120);
  };

  const onRecToggle = () => {
    if (a11yRefreshTimer !== undefined) window.clearTimeout(a11yRefreshTimer);
    a11yRefreshTimer = window.setTimeout(() => {
      a11yRefreshTimer = undefined;
      ScrollTrigger.refresh();
      morphStage?.refreshTargets();
    }, 120);
  };

  window.addEventListener('kb:a11y-change', onA11yChange);
  const recToggle = document.querySelector<HTMLButtonElement>('[data-rec-toggle]');
  if (isHighContrast()) {
    recToggle?.addEventListener('click', onRecToggle);
  }

  const onWindowLoad = () => {
    ScrollTrigger.refresh();
    morphStage?.refreshTargets();
  };
  if (document.readyState !== 'complete') {
    window.addEventListener('load', onWindowLoad, { once: true });
  }

  cleanups.push(() => {
    if (a11yRefreshTimer !== undefined) window.clearTimeout(a11yRefreshTimer);
    window.removeEventListener('kb:a11y-change', onA11yChange);
    window.removeEventListener('load', onWindowLoad);
    recToggle?.removeEventListener('click', onRecToggle);
  });

  // Keep lenis reference utilized cleanly if needed for future extensions
  void lenisInstance;

  // Signal boot loader once 3D stage, Hero initial states, fonts (max 600ms), and 1 paint frame are ready
  let readyDisposed = false;
  let readyRafId = 0;
  let readyTimeoutId: number | undefined;

  cleanups.push(() => {
    readyDisposed = true;
    if (readyRafId) window.cancelAnimationFrame(readyRafId);
    if (readyTimeoutId !== undefined) window.clearTimeout(readyTimeoutId);
  });

  const emitAfterFrame = () => {
    if (readyDisposed || myGen !== generation) return;
    readyRafId = window.requestAnimationFrame(() => {
      readyRafId = 0;
      if (readyDisposed || myGen !== generation) return;
      emitStageReady();
    });
  };

  const fontsReady =
    document.fonts && typeof document.fonts.ready?.then === 'function'
      ? document.fonts.ready.then(
          () => undefined,
          () => undefined
        )
      : Promise.resolve();

  const fontRaceTimeout = new Promise<void>((resolve) => {
    readyTimeoutId = window.setTimeout(() => {
      readyTimeoutId = undefined;
      resolve();
    }, 600);
  });

  void Promise.race([fontsReady, fontRaceTimeout]).then(() => {
    if (readyTimeoutId !== undefined) {
      window.clearTimeout(readyTimeoutId);
      readyTimeoutId = undefined;
    }
    emitAfterFrame();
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

  // Tier 1: Instant hardware pre-check (0 ms) before booting full 3D engine
  if (
    !getCookie('kb_motion') &&
    resolveMotionMode() === 'full' &&
    !isPerfDismissed() &&
    !isBotUserAgent() &&
    isLowSpecDevice()
  ) {
    document.documentElement.dataset.motion = 'reduced';
    window.dispatchEvent(
      new CustomEvent('kb:motion-change', { detail: { motion: 'reduced' } })
    );
    window.dispatchEvent(
      new CustomEvent('kb:perf-notice', { detail: { reason: 'low-spec' } })
    );
  }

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
