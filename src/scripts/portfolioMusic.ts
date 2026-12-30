import { COOKIE_NAMES, getCookie, hasFullConsent, setCookie } from '../utils/cookies';

const DEFAULT_VOLUME = 20;

function readSavedVolume(): number {
  const saved = hasFullConsent() ? getCookie(COOKIE_NAMES.musicVolume) : null;
  if (saved === null || !/^\d{1,3}$/.test(saved)) return DEFAULT_VOLUME;
  return Math.min(Number(saved), 100);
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
      button.textContent = (playing ? button.dataset.pauseLabel : button.dataset.playLabel) ?? '';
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

  if (detectVolumeControl()) {
    syncVolume();
    volumeInputs.forEach((input) => {
      input.addEventListener('input', () => {
        volume = input.valueAsNumber;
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
      if (!audio.paused) {
        audio.pause();
        return;
      }

      syncError(false);
      if (!audio.hasAttribute('src') || audio.error) audio.src = audioUrl;
      try {
        await audio.play();
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) syncError(true);
      }
    });
  });
  audio.addEventListener('play', syncPlayback);
  audio.addEventListener('pause', syncPlayback);
  audio.addEventListener('ended', syncPlayback);
  audio.addEventListener('error', () => {
    audio.pause();
    syncPlayback();
    syncError(true);
  });

  window.addEventListener('kb:consent-change', saveVolume);
  window.addEventListener('kb:open-cookie-banner', () => setPanel(false));
  disclosure.hidden = false;
}
