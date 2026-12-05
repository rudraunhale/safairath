import type { LanguageCode } from '../data/puneSeed';

let audioUnlocked = false;
let audioCtx: AudioContext | null = null;
let currentAudio: HTMLAudioElement | null = null;

export function isAudioUnlocked(): boolean {
  return audioUnlocked;
}

export function unlockAudio(): boolean {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx && !audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    audioUnlocked = true;
    return true;
  } catch {
    audioUnlocked = true;
    return false;
  }
}

export function playArrivalChime(): void {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    const now = audioCtx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 pleasant civic chime
    notes.forEach((freq, idx) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.48);
    });
  } catch {
    // Ignore audio context block
  }
}

export function stopSpeaking(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakText(
  text: string,
  lang: LanguageCode,
  speed: 'slow' | 'normal' = 'normal'
): Promise<void> {
  stopSpeaking();
  if (!text.trim()) return;

  // Prefer server Gemini TTS for natural Marathi/Hindi/English voices
  try {
    const resp = await fetch('/api/assistant/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, speed }),
    });
    if (resp.ok) {
      const data = (await resp.json()) as {
        audioBase64?: string;
        mimeType?: string;
      };
      if (data.audioBase64) {
        const audio = new Audio(
          `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`
        );
        currentAudio = audio;
        await audio.play();
        return;
      }
    }
  } catch {
    // Fall back to browser SpeechSynthesis
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    utter.rate = speed === 'slow' ? 0.84 : 1.0;
    window.speechSynthesis.speak(utter);
  }
}
