import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Mic,
  Navigation,
  Send,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  PUNE_STOPS,
  type LanguageCode,
  type WasteBin,
} from '../data/puneSeed';
import { speakText, stopSpeaking } from '../lib/audio';
import type { TranslationPack } from '../translations';

interface AssistantTurn {
  id: string;
  question: string;
  answer: string;
  nearestBin?: {
    bin: WasteBin;
    distanceMeters: number;
    distanceKm: number;
  } | null;
}

export function AskAssistantView({
  t,
  language,
  selectedStopId,
  alertSpeed,
}: {
  t: TranslationPack;
  language: LanguageCode;
  selectedStopId: string;
  alertSpeed: 'slow' | 'normal';
}) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [turns, setTurns] = useState<AssistantTurn[]>([]);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const getRefCoords = async (): Promise<{ lat: number; lng: number }> => {
    const stop = PUNE_STOPS.find((s) => s.id === selectedStopId) ?? PUNE_STOPS[0];
    if (!navigator.geolocation) return { lat: stop.lat, lng: stop.lng };
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => resolve({ lat: stop.lat, lng: stop.lng }),
        { timeout: 3500 }
      );
    });
  };

  const handleAsk = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean || loading) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const coords = await getRefCoords();
      const resp = await fetch('/api/assistant/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: clean,
          lang: language,
          userLat: coords.lat,
          userLng: coords.lng,
          selectedStopId,
        }),
      });
      const data = (await resp.json()) as {
        answer?: string;
        nearestBin?: AssistantTurn['nearestBin'];
        error?: string;
      };
      if (!resp.ok || !data.answer) {
        setErrorMsg(data.error || 'Could not reach Safai Rath AI.');
        return;
      }
      setTurns((prev) => [
        {
          id: `${Date.now()}`,
          question: clean,
          answer: data.answer!,
          nearestBin: data.nearestBin ?? null,
        },
        ...prev,
      ]);
      setInput('');
    } catch {
      setErrorMsg('Network error reaching Safai Rath AI.');
    } finally {
      setLoading(false);
    }
  };

  const toggleVoiceQuestion = async () => {
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        setLoading(true);
        try {
          const coords = await getRefCoords();
          const reader = new FileReader();
          const base64 = await new Promise<string>((resolve, reject) => {
            reader.onload = () =>
              resolve(String(reader.result || '').split(',')[1] || '');
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });

          const resp = await fetch('/api/assistant/voice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: blob.type || 'audio/webm',
              lang: language,
              userLat: coords.lat,
              userLng: coords.lng,
              selectedStopId,
            }),
          });
          const data = (await resp.json()) as {
            transcript?: string;
            answer?: string;
            nearestBin?: AssistantTurn['nearestBin'];
            error?: string;
          };
          if (!resp.ok || !data.answer) {
            setErrorMsg(data.error || 'Voice query failed.');
            return;
          }
          setTurns((prev) => [
            {
              id: `${Date.now()}`,
              question: data.transcript || 'Voice question',
              answer: data.answer!,
              nearestBin: data.nearestBin ?? null,
            },
            ...prev,
          ]);
        } finally {
          setLoading(false);
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setErrorMsg('Microphone permission denied.');
    }
  };

  const handleListenText = async (id: string, text: string) => {
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    await speakText(text, language, alertSpeed);
    setSpeakingId(null);
  };

  return (
    <div className="space-y-5">
      {/* Ask Assistant */}
      <section className="glass-panel rounded-3xl p-5 space-y-4">
        <div>
          <h1 className="font-editorial text-2xl font-bold">{t.askTitle}</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {t.askSub}
          </p>
        </div>

        {/* Quick Starter Prompts */}
        <div className="flex flex-wrap gap-2">
          {t.askPrompts.map((p, idx) => (
            <button
              key={idx}
              type="button"
              disabled={loading}
              onClick={() => handleAsk(p)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/65 dark:bg-emerald-950/40 border border-[var(--border-hairline)] hover:border-[#1f7a4f]/60 text-xs font-medium text-left transition-colors"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input + Voice */}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void handleAsk(input);
            }}
            placeholder={t.askPlaceholder}
            className="flex-1 min-h-[48px] px-4 rounded-2xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] text-sm outline-none focus:border-[#1f7a4f]"
          />
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              disabled={loading || !input.trim()}
              onClick={() => handleAsk(input)}
              className="min-h-[48px] px-4 rounded-2xl bg-[#1f7a4f] hover:bg-[#23895a] disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? '...' : t.askSend}</span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={toggleVoiceQuestion}
              className={`min-h-[48px] px-4 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                recording
                  ? 'bg-red-600 text-white'
                  : 'bg-emerald-900/10 dark:bg-emerald-100/10 hover:bg-emerald-900/15'
              }`}
            >
              {recording ? (
                <>
                  <Square className="w-4 h-4" />
                  <span>{t.stopRecording}</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span className="hidden sm:inline">{t.askMicHold}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/25 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}
      </section>

      {/* AI Conversation Responses */}
      {turns.length > 0 && (
        <section className="space-y-3">
          {turns.map((turn) => (
            <article
              key={turn.id}
              className="glass-panel rounded-3xl p-5 space-y-3"
            >
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                {turn.question}
              </div>
              <p className="text-sm sm:text-base leading-relaxed font-medium">
                {turn.answer}
              </p>

              {turn.nearestBin && (
                <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[#1f7a4f] dark:text-[#34b378]">
                      {turn.nearestBin.bin.type.toUpperCase()} ·{' '}
                      {turn.nearestBin.distanceMeters} m
                    </div>
                    <div className="text-sm font-bold">
                      {turn.nearestBin.bin.name}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {turn.nearestBin.bin.landmark}
                    </div>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${turn.nearestBin.bin.lat},${turn.nearestBin.bin.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#1f7a4f] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{t.openDirections}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => void handleListenText(turn.id, turn.answer)}
                  className="min-h-[40px] px-3.5 rounded-xl bg-emerald-900/10 dark:bg-emerald-100/10 hover:bg-emerald-900/15 text-xs font-semibold flex items-center gap-1.5"
                >
                  {speakingId === turn.id ? (
                    <>
                      <VolumeX className="w-4 h-4" />
                      <span>{t.stopListenBtn}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4" />
                      <span>{t.listenBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Most Asked Questions & Answers */}
      <section className="glass-panel rounded-3xl p-5 space-y-3">
        <div>
          <h2 className="font-editorial text-xl font-bold">{t.faqTitle}</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {t.faqSub}
          </p>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {t.faqItems.map((item, idx) => {
            const expanded = openFaqIndex === idx;
            const faqAudioId = `faq-${idx}`;
            return (
              <div key={idx} className="py-1">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaqIndex(expanded ? null : idx)}
                  className="w-full min-h-[48px] py-2.5 text-left flex items-center justify-between gap-3 font-semibold text-sm hover:text-[#1f7a4f] dark:hover:text-[#34b378] transition-colors"
                >
                  <span>{item.q}</span>
                  {expanded ? (
                    <ChevronUp className="w-4 h-4 shrink-0 text-[#1f7a4f] dark:text-[#34b378]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0 text-[var(--text-secondary)]" />
                  )}
                </button>

                {expanded && (
                  <div className="pb-3.5 space-y-2.5">
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.a}
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleListenText(faqAudioId, item.a)}
                      className="min-h-[36px] px-3 rounded-xl bg-emerald-900/8 dark:bg-emerald-100/10 hover:bg-emerald-900/15 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      {speakingId === faqAudioId ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          <span>{t.stopListenBtn}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-[#1f7a4f] dark:text-[#34b378]" />
                          <span>{t.listenBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
