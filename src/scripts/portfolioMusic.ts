import { COOKIE_NAMES, getCookie, hasFullConsent, setCookie } from '../utils/cookies';

const DEFAULT_VOLUME = 20;
const PAUSED_SESSION_KEY = 'kb_music_paused';
const SEO_BOT_RE = /bot|crawl|spider|slurp|lighthouse|pagespeed/i;
const UNLOCK_EVENTS: ReadonlyArray<keyof DocumentEventMap> = [
  'pointerdown',
  'keydown',
  'touchstart',
  'click',
];

function readSavedVolume(): number {
  const saved = hasFullConsent() ? getCookie(COOKIE_NAMES.musicVolume) : null;
  if (saved === null || !/^\d{1,3}$/.test(saved)) return DEFAULT_VOLUME;
  return Math.min(Number(saved), 100);
}

function readSessionPaused(): boolean {
  try {
    return window.sessionStorage.getItem(PAUSED_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function writeSessionPaused(paused: boolean): void {
  try {
    if (paused) {
      window.sessionStorage.setItem(PAUSED_SESSION_KEY, '1');
    } else {
      window.sessionStorage.removeItem(PAUSED_SESSION_KEY);
    }
  } catch {
    // Ignore storage restrictions (e.g., private browsing or blocked storage).
  }
}

function readInitialPaused(): boolean {
  if (hasFullConsent()) {
    const saved = getCookie(COOKIE_NAMES.musicEnabled);
    if (saved === '0') return true;
    if (saved === '1') return false;
  }
  return readSessionPaused();
}

export function initPortfolioMusic(): void {
  const disclosure = document.querySelector<HTMLElement>('[data-music-disclosure]');
  const trigger = disclosure?.querySelector<HTMLButtonElement>('[data-music-panel-toggle]');
  const panel = disclosure?.querySelector<HTMLElement>('[data-music-panel]');
  const audio = disclosure?.querySelector<HTMLAudioElement>('[data-portfolio-music]');
  if (!disclosure || !trigger || !panel || !audio) return;

  const audioUrl = audio.dataset.src;
  if (!audioUrl) return;

  const toggleButtons = document.querySelectorAll<HTMLButtonElement>('[data-music-toggle]');
  const volumeInputs = document.querySelectorAll<HTMLInputElement>('[data-music-volume]');
  const volumeValues = document.querySelectorAll<HTMLElement>('[data-music-volume-value]');
  const errors = document.querySelectorAll<HTMLElement>('[data-music-error]');
  const percent = new Intl.NumberFormat(document.documentElement.lang, { style: 'percent' });
  let volume = readSavedVolume();
  let volumeChanged = false;
  let userPaused = readInitialPaused();
  let unlockArmed = false;
  let lastAttemptWasAutomatic = false;

  function setPanel(open: boolean): void {
    if (!panel || !trigger) return;
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
  }

  function syncPlayback(): void {
    if (!audio || !disclosure) return;
    const playing = !audio.paused && !audio.ended;
    disclosure.dataset.playing = String(playing);
    toggleButtons.forEach((button) => {
      const label = (playing ? button.dataset.pauseLabel : button.dataset.playLabel) ?? '';
      button.dataset.playing = String(playing);
      button.setAttribute('aria-pressed', String(playing));
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    });
  }

  function syncVolume(): void {
    if (!audio) return;
    audio.volume = volume / 100;
    const formatted = percent.format(volume / 100);
    volumeInputs.forEach((input) => {
      input.value = String(volume);
      input.setAttribute('aria-valuetext', formatted);
    });
    volumeValues.forEach((value) => { value.textContent = formatted; });
  }

  function syncError(failed: boolean): void {
    errors.forEach((error) => {
      error.textContent = failed ? (error.dataset.errorLabel ?? '') : '';
    });
  }

  function saveVolume(): void {
    if (volumeChanged && hasFullConsent()) {
      setCookie(COOKIE_NAMES.musicVolume, String(volume));
    }
  }

  function savePreferences(): void {
    if (!hasFullConsent()) return;
    setCookie(COOKIE_NAMES.musicEnabled, userPaused ? '0' : '1');
    saveVolume();
  }

  function detectVolumeControl(): boolean {
    // Some mobile browsers always use the device's system volume.
    try {
      if (!audio) return false;
      audio.volume = 0.5;
      return audio.volume === 0.5;
    } catch {
      return false;
    }
  }

  const hasVolumeControl = detectVolumeControl();

  function onFirstGesture(event: Event): void {
    if (userPaused) {
      disarmGestureUnlock();
      return;
    }
    if (event.target instanceof Element && event.target.closest('[data-music-toggle]')) {
      disarmGestureUnlock();
      return;
    }
    disarmGestureUnlock();
    void startPlayback(true);
  }

  function disarmGestureUnlock(): void {
    if (!unlockArmed) return;
    unlockArmed = false;
    UNLOCK_EVENTS.forEach((eventName) => {
      document.removeEventListener(eventName, onFirstGesture, { capture: true });
    });
  }

  function armGestureUnlock(): void {
    if (unlockArmed || userPaused) return;
    unlockArmed = true;
    UNLOCK_EVENTS.forEach((eventName) => {
      document.addEventListener(eventName, onFirstGesture, { capture: true, passive: true });
    });
  }

  async function startPlayback(isAutomatic: boolean): Promise<void> {
    if (!audio || !audioUrl) return;
    lastAttemptWasAutomatic = isAutomatic;
    syncError(false);
    if (hasVolumeControl) audio.volume = volume / 100;
    if (!audio.hasAttribute('src') || audio.error) audio.src = audioUrl;
    try {
      await audio.play();
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        if (isAutomatic && !userPaused) {
          armGestureUnlock();
          return;
        }
        if (!isAutomatic) syncError(true);
        return;
      }
      if (!isAutomatic) syncError(true);
    }
  }

  if (hasVolumeControl) {
    syncVolume();
    volumeInputs.forEach((input) => {
      input.addEventListener('input', () => {
        const next = input.valueAsNumber;
        if (!Number.isFinite(next)) return;
        volume = Math.min(100, Math.max(0, Math.round(next)));
        volumeChanged = true;
        syncVolume();
      });
      input.addEventListener('change', saveVolume);
    });
  } else {
    document.querySelectorAll<HTMLElement>('[data-music-volume-control]').forEach((group) => { group.hidden = true; });
    document.querySelectorAll<HTMLElement>('[data-music-system-volume]').forEach((note) => { note.hidden = false; });
  }

  trigger.addEventListener('click', () => {
    const opening = panel.hidden;
    setPanel(opening);
    if (opening) trigger.focus();
  });
  disclosure.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || panel.hidden) return;
    event.preventDefault();
    setPanel(false);
    trigger.focus();
  });
  document.addEventListener('click', (event) => {
    if (event.target instanceof Node && !disclosure.contains(event.target)) setPanel(false);
  }, { capture: true });
  disclosure.addEventListener('focusout', (event) => {
    if (event.relatedTarget instanceof Node && !disclosure.contains(event.relatedTarget)) setPanel(false);
  });

  toggleButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      disarmGestureUnlock();
      if (!audio.paused) {
        userPaused = true;
        writeSessionPaused(true);
        if (hasFullConsent()) setCookie(COOKIE_NAMES.musicEnabled, '0');
        audio.pause();
        return;
      }

      userPaused = false;
      writeSessionPaused(false);
      if (hasFullConsent()) setCookie(COOKIE_NAMES.musicEnabled, '1');
      await startPlayback(false);
    });
  });
  audio.addEventListener('play', syncPlayback);
  audio.addEventListener('pause', syncPlayback);
  audio.addEventListener('ended', syncPlayback);
  audio.addEventListener('error', () => {
    audio.pause();
    syncPlayback();
    if (!lastAttemptWasAutomatic) syncError(true);
  });

  window.addEventListener('kb:consent-change', savePreferences);
  window.addEventListener('kb:open-cookie-banner', () => setPanel(false));
  syncPlayback();
  disclosure.hidden = false;

  if (!userPaused && !SEO_BOT_RE.test(navigator.userAgent || '')) {
    void startPlayback(true);
  }
}
