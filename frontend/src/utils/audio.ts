/**
 * audio.ts – TTS hébreu via proxy backend FastAPI + Web Audio API
 *
 * Le navigateur bloque new Audio(googleUrl) à cause du CORS.
 * Le backend FastAPI proxifie la requête Google Translate TTS et renvoie le MP3.
 */

const TTS_BASE = 'http://localhost:8000/tts';

let _currentAudio: HTMLAudioElement | null = null;

/** Arrête immédiatement l'audio hébreu en cours. Appeler dans le cleanup useEffect. */
export function stopSpeaking(): void {
  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio.src = '';
    _currentAudio = null;
  }
}

/**
 * Prononce un texte hébreu via le backend proxy → Google Translate TTS.
 * @param text   Texte hébreu à lire
 * @param _rate  Non utilisé (ignoré, Google TTS a sa propre vitesse)
 * @param _pitch Non utilisé
 * @param onEvent Callback optionnel pour les événements de lecture
 */
export function speakHebrew(
  text: string,
  _rate = 0.8,
  _pitch = 1.1,
  onEvent?: (type: 'start' | 'end' | 'error', detail?: string) => void
): void {
  stopSpeaking();

  const url = `${TTS_BASE}?text=${encodeURIComponent(text)}&lang=he`;
  const audio = new Audio(url);
  _currentAudio = audio;

  audio.onplay  = () => onEvent?.('start');
  audio.onended = () => { _currentAudio = null; onEvent?.('end'); };
  audio.onerror = () => { _currentAudio = null; onEvent?.('error', 'Erreur réseau TTS'); };

  audio.play().catch((err: unknown) => {
    _currentAudio = null;
    onEvent?.('error', String(err));
  });
}

export function speakEnglish(text: string): void {
  const url = `${TTS_BASE}?text=${encodeURIComponent(text)}&lang=en`;
  new Audio(url).play().catch(() => { /* ignore */ });
}

/** Play a success chime using Web Audio API */
export function playSuccess(): void {
  try {
    const ctx = new AudioContext();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = 'sine';
      const start = ctx.currentTime + i * 0.15;
      gain.gain.setValueAtTime(0.3, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  } catch {
    // Audio not available
  }
}

/** Play an error buzz */
export function playError(): void {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 200;
    osc.type = 'sawtooth';
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  } catch {
    // Audio not available
  }
}

/** Play a coin / point-earned sound */
export function playCoin(): void {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.1);
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  } catch {
    // Audio not available
  }
}
