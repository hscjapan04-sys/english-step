// Conversational Neural Native TTS client + Web Audio tactile sound effects

const AUDIO_MUTED_STORAGE_KEY = 'englishstep_audio_muted';

function readSavedMuteState(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(AUDIO_MUTED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

class SoundManager {
  private ctx: AudioContext | null = null;
  public muted: boolean = readSavedMuteState();

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTileClick() {
    unlockAudioPlayback();
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(680, ctx.currentTime + 0.055);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.065);
    } catch {
      // Ignore audio errors
    }
  }

  playCorrect() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const startTime = now + idx * 0.065;
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0.14, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.25);
      });
    } catch {
      // Ignore audio errors
    }
  }

  playIncorrect() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [311.13, 277.18];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        const startTime = now + idx * 0.11;
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0.09, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.23);
      });
    } catch {
      // Ignore audio errors
    }
  }

  playFanfare() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const seq = [
        { freq: 523.25, delay: 0, dur: 0.12 },
        { freq: 659.25, delay: 0.1, dur: 0.12 },
        { freq: 783.99, delay: 0.2, dur: 0.12 },
        { freq: 1046.5, delay: 0.32, dur: 0.42 },
      ];
      seq.forEach((note) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const start = now + note.delay;
        osc.frequency.setValueAtTime(note.freq, start);
        gain.gain.setValueAtTime(0.16, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + note.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + note.dur + 0.02);
      });
    } catch {
      // Ignore audio errors
    }
  }
}

export const soundFX = new SoundManager();

interface CachedAudioEntry {
  bytes: Uint8Array;
  objectUrl: string;
  decodedBuffer?: AudioBuffer;
}

// Separate client-side cache for normal vs slow audio so slow playback uses dedicated slow neural prosody
const audioEntryCache = new Map<string, CachedAudioEntry>();
const inFlightRequests = new Map<string, Promise<CachedAudioEntry | null>>();

let playbackAudioCtx: AudioContext | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let sharedAudioElement: HTMLAudioElement | null = null;
let htmlAudioUnlocked = false;
let silentWavUrl: string | null = null;
let currentPlayRequestId = 0;

function getSilentWavUrl(): string {
  if (silentWavUrl) return silentWavUrl;
  const buf = new ArrayBuffer(46);
  const view = new DataView(buf);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 38, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, 8000, true);
  view.setUint32(28, 16000, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, 2, true);
  view.setInt16(44, 0, true);
  silentWavUrl = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  return silentWavUrl;
}

function getOrCreatePlaybackContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!playbackAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtx) {
      playbackAudioCtx = new AudioCtx();
    }
  }
  return playbackAudioCtx;
}

function getOrCreateSharedAudioElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioElement) {
    sharedAudioElement = new Audio();
    sharedAudioElement.preload = 'auto';
    sharedAudioElement.setAttribute('playsinline', 'true');
  }
  return sharedAudioElement;
}

/**
 * Call synchronously inside user click/tap/submit handlers so Web Audio + HTMLAudio
 * remain permanently unlocked even after async timers, microphone recording, and API fetches.
 */
export function unlockAudioPlayback() {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getOrCreatePlaybackContext();
    if (ctx) {
      if (ctx.state !== 'running') {
        ctx.resume().catch(() => {});
      }
      // Play a 1-frame silent buffer to permanently unlock Safari/iOS/mobile Web Audio output
      const silentBuf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silentBuf;
      src.connect(ctx.destination);
      src.start(0);
    }
  } catch {
    // ignore
  }

  if (!htmlAudioUnlocked) {
    const el = getOrCreateSharedAudioElement();
    if (el) {
      htmlAudioUnlocked = true;
      try {
        el.src = getSilentWavUrl();
        el.volume = 0.01;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            el.pause();
            el.currentTime = 0;
            el.volume = 1.0;
          }).catch(() => {
            htmlAudioUnlocked = false;
            el.volume = 1.0;
          });
        }
      } catch {
        htmlAudioUnlocked = false;
      }
    }
  }
}

export function stopAllAudio() {
  currentPlayRequestId += 1;
  if (activeBufferSource) {
    try {
      activeBufferSource.onended = null;
      activeBufferSource.stop(0);
      activeBufferSource.disconnect();
    } catch {
      // ignore
    }
    activeBufferSource = null;
  }
  if (sharedAudioElement) {
    try {
      sharedAudioElement.onended = null;
      sharedAudioElement.onerror = null;
      sharedAudioElement.pause();
      sharedAudioElement.currentTime = 0;
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function setAppAudioMuted(muted: boolean) {
  soundFX.muted = muted;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        AUDIO_MUTED_STORAGE_KEY,
        muted ? 'true' : 'false'
      );
    } catch {
      // ignore storage errors
    }
  }
  if (muted) {
    stopAllAudio();
  } else {
    unlockAudioPlayback();
    soundFX.playTileClick();
  }
}

function sanitizeTextForSpeech(rawText: string): string {
  // Strip Japanese translations or parenthetical notes if present in option strings
  return rawText
    .replace(/（.*?）/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/➔.*$/g, '')
    .replace(/＝.*$/g, '')
    .replace(/[「」]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function storeBase64AudioInCache(
  cacheKey: string,
  audioBase64: string,
  mimeType: string = 'audio/mpeg'
): CachedAudioEntry | null {
  if (typeof window === 'undefined' || !audioBase64) return null;
  try {
    const binaryString = window.atob(audioBase64);
    const len = binaryString.length;
    if (len < 64) return null;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType || 'audio/mpeg' });
    const objectUrl = URL.createObjectURL(blob);
    const entry: CachedAudioEntry = { bytes, objectUrl };
    audioEntryCache.set(cacheKey, entry);
    return entry;
  } catch {
    return null;
  }
}

/**
 * Prime TTS audio returned inline from `/api/ai-conversation` so playback starts in 0ms without a second HTTP request.
 */
export function primeAudioFromBase64(
  text: string,
  audioBase64?: string,
  mimeType: string = 'audio/mpeg',
  slow: boolean = false
) {
  if (!audioBase64) return;
  const cleanText = sanitizeTextForSpeech(text);
  if (!cleanText) return;
  const cacheKey = `${slow ? 'slow' : 'normal'}:${cleanText}`;
  if (audioEntryCache.has(cacheKey)) return;
  storeBase64AudioInCache(cacheKey, audioBase64, mimeType);
}

async function fetchNaturalAudioEntry(
  text: string,
  slow: boolean
): Promise<CachedAudioEntry | null> {
  const cleanText = sanitizeTextForSpeech(text);
  if (!cleanText) return null;

  const cacheKey = `${slow ? 'slow' : 'normal'}:${cleanText}`;
  const cached = audioEntryCache.get(cacheKey);
  if (cached) return cached;

  const existingPromise = inFlightRequests.get(cacheKey);
  if (existingPromise) return existingPromise;

  const requestPromise = (async () => {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanText,
          slow,
          voice: 'ava',
        }),
      });

      if (!res.ok) return null;

      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
      };
      if (!data.audioBase64) return null;

      return storeBase64AudioInCache(
        cacheKey,
        data.audioBase64,
        data.mimeType || 'audio/mpeg'
      );
    } catch {
      return null;
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, requestPromise);
  return requestPromise;
}

/**
 * Preload both normal and slow neural audio in the background for instant playback
 */
export function preloadEnglishAudio(text: string) {
  if (typeof window === 'undefined') return;
  fetchNaturalAudioEntry(text, false).catch(() => {});
  fetchNaturalAudioEntry(text, true).catch(() => {});
}

function fallbackBrowserSpeech(
  text: string,
  slow: boolean,
  onEnd?: () => void
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) setTimeout(onEnd, 400);
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const cleanText = sanitizeTextForSpeech(text);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'en-US';
    // Distinctly slow (0.55) vs normal (0.95) if browser fallback is ever needed
    utterance.rate = slow ? 0.55 : 0.95;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const rankedVoice =
      voices.find(
        (v) =>
          v.lang === 'en-US' &&
          (v.name.includes('Online (Natural)') ||
            v.name.includes('Ava') ||
            v.name.includes('Aria') ||
            v.name.includes('Jenny'))
      ) ||
      voices.find(
        (v) =>
          v.lang === 'en-US' &&
          (v.name.includes('Google US English') || v.name.includes('Samantha'))
      ) ||
      voices.find((v) => v.lang.startsWith('en'));

    if (rankedVoice) {
      utterance.voice = rankedVoice;
    }

    if (onEnd) {
      utterance.onend = () => onEnd();
      utterance.onerror = () => onEnd();
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    if (onEnd) setTimeout(onEnd, 400);
  }
}

export async function speakEnglish(
  text: string,
  rate: number = 1.0,
  onEnd?: () => void
) {
  if (typeof window === 'undefined') return;

  // Stop any currently playing audio immediately
  stopAllAudio();

  // Respect EnglishStep volume ON/OFF setting for all TTS voice playback
  if (soundFX.muted) {
    if (onEnd) setTimeout(onEnd, 120);
    return;
  }

  const isSlow = rate < 0.85;
  const requestId = ++currentPlayRequestId;

  const entry = await fetchNaturalAudioEntry(text, isSlow);

  if (requestId !== currentPlayRequestId || soundFX.muted) return;

  // 1. Primary Engine: Web Audio API decoded buffer playback
  // Never blocked by async NotAllowedError once AudioContext was unlocked on any click, and recovers cleanly after mic release!
  if (entry) {
    const ctx = getOrCreatePlaybackContext();
    if (ctx) {
      try {
        if (ctx.state !== 'running') {
          await ctx.resume();
        }
        if (!entry.decodedBuffer) {
          const copyBuf = entry.bytes.slice(0).buffer;
          entry.decodedBuffer = await ctx.decodeAudioData(copyBuf);
        }
        if (requestId !== currentPlayRequestId || soundFX.muted) return;

        const source = ctx.createBufferSource();
        source.buffer = entry.decodedBuffer;
        source.playbackRate.value = isSlow ? 0.88 : 1.0;

        const gainNode = ctx.createGain();
        gainNode.gain.value = 1.2;

        source.connect(gainNode);
        gainNode.connect(ctx.destination);

        activeBufferSource = source;
        source.onended = () => {
          if (activeBufferSource === source) {
            activeBufferSource = null;
          }
          if (onEnd) onEnd();
        };

        source.start(0);
        return;
      } catch {
        // Fall through to persistent HTMLAudioElement if decodeAudioData or AudioContext fails
      }
    }

    // 2. Secondary Engine: Persistent reusable HTMLAudioElement
    const audioEl = getOrCreateSharedAudioElement();
    if (audioEl) {
      try {
        audioEl.pause();
        audioEl.src = entry.objectUrl;
        audioEl.volume = 1.0;
        audioEl.preservesPitch = true;
        audioEl.playbackRate = isSlow ? 0.88 : 1.0;

        if (onEnd) {
          audioEl.onended = () => onEnd();
          audioEl.onerror = () => onEnd();
        } else {
          audioEl.onended = null;
          audioEl.onerror = null;
        }

        await audioEl.play();
        return;
      } catch {
        // Fall through to browser speechSynthesis
      }
    }
  }

  // 3. Tertiary Engine: Browser SpeechSynthesis
  fallbackBrowserSpeech(text, isSlow, onEnd);
}
