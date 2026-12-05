import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BadgeCheck,
  LogOut,
  Mic,
  Navigation,
  Radio,
  Send,
  ShieldAlert,
  Square,
  Trash2,
} from 'lucide-react';
import {
  PUNE_STOPS,
  type LanguageCode,
  type VanState,
} from '../data/puneSeed';
import type { TranslationPack } from '../translations';

export interface DriverSession {
  driverId: string;
  driverName: string;
  vanId: string;
  token: string;
}

export function DriverConsoleView({
  t,
  language,
  driverName,
  driverSession,
  driverAuthLoading,
  driverAuthError,
  onDriverIdSignIn,
  onClearDriverSession,
  van,
  onVanUpdated,
  onSwitchRole,
  onSignOut,
}: {
  t: TranslationPack;
  language: LanguageCode;
  driverName: string;
  driverSession: DriverSession | null;
  driverAuthLoading: boolean;
  driverAuthError: string | null;
  onDriverIdSignIn: (driverId: string, driverName?: string) => Promise<void>;
  onClearDriverSession: () => void;
  van: VanState;
  onVanUpdated: (nextVan: VanState) => void;
  onSwitchRole: () => void;
  onSignOut: () => void;
}) {
  const [broadcastMode, setBroadcastMode] = useState<'none' | 'gps' | 'sim'>(
    'none'
  );
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [sendingNote, setSendingNote] = useState(false);
  const [recording, setRecording] = useState(false);
  const [showIdForm, setShowIdForm] = useState(false);
  const [inlineDriverId, setInlineDriverId] = useState('');
  const [inlineError, setInlineError] = useState<string | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const latestPosRef = useRef<{ lat: number; lng: number } | null>(null);
  const postTimerRef = useRef<number | null>(null);
  const simProgressRef = useRef(0);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const authHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (driverSession?.token) {
      headers.Authorization = `Bearer ${driverSession.token}`;
    }
    return headers;
  };

  const effectiveAuthor = driverSession
    ? driverSession.driverName
    : driverName || t.guestDriverLabel;

  const releaseWakeLock = async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
      } catch {
        // ignore
      }
      wakeLockRef.current = null;
    }
    setWakeLockActive(false);
  };

  const requestWakeLock = async () => {
    try {
      const nav = navigator as Navigator & {
        wakeLock?: {
          request: (type: 'screen') => Promise<{ release: () => Promise<void> }>;
        };
      };
      if (nav.wakeLock) {
        wakeLockRef.current = await nav.wakeLock.request('screen');
        setWakeLockActive(true);
      }
    } catch {
      setWakeLockActive(false);
    }
  };

  const postLocation = async (lat: number, lng: number) => {
    try {
      const resp = await fetch('/api/van/location', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          vanId: driverSession?.vanId || van.vanId || 'rath-pune-04',
          lat,
          lng,
          timestamp: Date.now(),
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { van: VanState };
        onVanUpdated(data.van);
      }
    } catch {
      setStatusMsg('Network error posting GPS update.');
    }
  };

  const stopAllBroadcast = async () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (postTimerRef.current !== null) {
      window.clearInterval(postTimerRef.current);
      postTimerRef.current = null;
    }
    await releaseWakeLock();
    setBroadcastMode('none');
    try {
      const resp = await fetch('/api/van/stop', { method: 'POST' });
      if (resp.ok) {
        const data = (await resp.json()) as { van: VanState };
        onVanUpdated(data.van);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (postTimerRef.current !== null) {
        window.clearInterval(postTimerRef.current);
      }
      void releaseWakeLock();
    };
  }, []);

  const handleGoLiveGps = async () => {
    await stopAllBroadcast();
    if (!navigator.geolocation) {
      setStatusMsg('Geolocation unavailable in this browser. Try Simulate GPS.');
      return;
    }
    setStatusMsg(null);
    setBroadcastMode('gps');
    await requestWakeLock();

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        latestPosRef.current = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
      },
      (err) => {
        setStatusMsg(err.message || 'GPS unavailable. Switch to Simulate GPS.');
      },
      { enableHighAccuracy: true, maximumAge: 3000 }
    );

    navigator.geolocation.getCurrentPosition((pos) => {
      latestPosRef.current = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      };
      void postLocation(pos.coords.latitude, pos.coords.longitude);
    });

    postTimerRef.current = window.setInterval(() => {
      if (latestPosRef.current) {
        void postLocation(latestPosRef.current.lat, latestPosRef.current.lng);
      }
    }, 3000);
  };

  const handleSimulateGps = async () => {
    await stopAllBroadcast();
    setStatusMsg(null);
    setBroadcastMode('sim');
    await requestWakeLock();

    const tick = () => {
      simProgressRef.current =
        (simProgressRef.current + 0.14) % PUNE_STOPS.length;
      const idx = Math.floor(simProgressRef.current);
      const nextIdx = (idx + 1) % PUNE_STOPS.length;
      const frac = simProgressRef.current - idx;
      const from = PUNE_STOPS[idx];
      const to = PUNE_STOPS[nextIdx];
      const lat = from.lat + (to.lat - from.lat) * frac;
      const lng = from.lng + (to.lng - from.lng) * frac;
      void postLocation(lat, lng);
    };
    tick();
    postTimerRef.current = window.setInterval(tick, 3000);
  };

  const handleSendNote = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean) return;
    setSendingNote(true);
    setStatusMsg(null);
    try {
      const resp = await fetch('/api/van/note', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ text: clean, author: effectiveAuthor }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { van: VanState };
        onVanUpdated(data.van);
        setNoteInput('');
      } else {
        setStatusMsg('Could not publish note.');
      }
    } finally {
      setSendingNote(false);
    }
  };

  const handleClearNote = async () => {
    const resp = await fetch('/api/van/note', { method: 'DELETE' });
    if (resp.ok) {
      const data = (await resp.json()) as { van: VanState };
      onVanUpdated(data.van);
    }
  };

  const toggleVoiceRecording = async () => {
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }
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
        setSendingNote(true);
        try {
          const reader = new FileReader();
          const base64 = await new Promise<string>((resolve, reject) => {
            reader.onload = () => {
              const res = String(reader.result || '');
              resolve(res.split(',')[1] || '');
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          const resp = await fetch('/api/van/voice-note', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: blob.type || 'audio/webm',
              author: effectiveAuthor,
            }),
          });
          if (resp.ok) {
            const data = (await resp.json()) as { van: VanState };
            onVanUpdated(data.van);
          } else {
            setStatusMsg('Could not transcribe voice note.');
          }
        } finally {
          setSendingNote(false);
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setStatusMsg('Microphone permission denied.');
    }
  };

  const handleInlineLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inlineDriverId.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,24}$/.test(cleaned)) {
      setInlineError(t.driverIdError);
      return;
    }
    setInlineError(null);
    await onDriverIdSignIn(cleaned);
    setShowIdForm(false);
    setInlineDriverId('');
  };

  return (
    <div className="space-y-4">
      {/* Driver Identity & Broadcast Controls */}
      <section className="glass-panel rounded-3xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <h1 className="font-editorial text-2xl font-bold">
              {t.driverConsoleTitle}
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {t.driverConsoleSub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSwitchRole}
              className="min-h-[38px] px-3 rounded-xl border border-[var(--border-hairline)] text-xs font-semibold flex items-center gap-1.5 hover:border-[#1f7a4f]/50 transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#1f7a4f] dark:text-[#34b378]" />
              <span>{t.switchRole}</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[38px] px-3 rounded-xl text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-500/10 flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.signOut}</span>
            </button>
          </div>
        </div>

        {/* Driver Identity Bar (Govt ID or Guest Driver) */}
        <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 border-y border-[var(--border-hairline)] text-xs">
          {driverSession ? (
            <>
              <div className="flex items-center gap-2 font-semibold text-[#1f7a4f] dark:text-[#34b378]">
                <BadgeCheck className="w-4 h-4 shrink-0" />
                <span>{driverSession.driverName}</span>
                <span className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                  · {driverSession.driverId}
                </span>
              </div>
              <button
                type="button"
                onClick={onClearDriverSession}
                className="text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline"
              >
                {t.guestDriverLabel}
              </button>
            </>
          ) : (
            <>
              <span className="font-medium text-[var(--text-secondary)]">
                {t.guestDriverLabel}
              </span>
              <button
                type="button"
                onClick={() => setShowIdForm((v) => !v)}
                className="font-semibold text-[#1f7a4f] dark:text-[#34b378] hover:underline flex items-center gap-1"
              >
                <BadgeCheck className="w-3.5 h-3.5" />
                <span>{t.driverIdSignIn}</span>
              </button>
            </>
          )}
        </div>

        {showIdForm && !driverSession && (
          <form onSubmit={handleInlineLogin} className="space-y-2">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                maxLength={24}
                value={inlineDriverId}
                onChange={(e) => {
                  setInlineDriverId(e.target.value.toUpperCase());
                  if (inlineError) setInlineError(null);
                }}
                placeholder={t.driverIdPlaceholder}
                className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] font-mono-tabular text-xs sm:text-sm uppercase outline-none focus:border-[#1f7a4f]"
              />
              <button
                type="submit"
                disabled={driverAuthLoading}
                className="min-h-[42px] px-4 rounded-xl bg-[#1f7a4f] hover:bg-[#23895a] text-white text-xs font-semibold shrink-0"
              >
                {driverAuthLoading ? '...' : t.driverIdSignIn}
              </button>
            </div>
            {(inlineError || driverAuthError) && (
              <p className="text-xs text-red-600 dark:text-red-300">
                {inlineError || driverAuthError}
              </p>
            )}
          </form>
        )}

        {/* Broadcast Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={handleGoLiveGps}
            className={`min-h-[46px] px-4 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
              broadcastMode === 'gps'
                ? 'bg-[#23895a] text-white shadow-sm'
                : 'bg-[#1f7a4f] text-white hover:bg-[#23895a]'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>{t.goLiveGps}</span>
          </button>

          <button
            type="button"
            onClick={handleSimulateGps}
            className={`min-h-[46px] px-4 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 border transition-colors ${
              broadcastMode === 'sim'
                ? 'bg-[#1f7a4f] text-white border-[#1f7a4f]'
                : 'bg-white/70 dark:bg-emerald-950/45 border-[var(--border-hairline)] hover:border-[#1f7a4f]'
            }`}
          >
            <Navigation className="w-4 h-4" />
            <span>{t.simulateGps}</span>
          </button>

          <button
            type="button"
            disabled={broadcastMode === 'none' && !van.isLive}
            onClick={stopAllBroadcast}
            className="min-h-[46px] px-4 rounded-2xl bg-red-600/90 hover:bg-red-700 disabled:opacity-40 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Square className="w-4 h-4" />
            <span>{t.stopBroadcast}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <span className="font-mono-tabular">
            {van.vanId} · {van.lat.toFixed(4)}, {van.lng.toFixed(4)}
          </span>
          <span>{wakeLockActive ? t.wakeLockActive : t.wakeLockTip}</span>
        </div>

        {statusMsg && (
          <div className="rounded-xl bg-amber-500/15 border border-amber-500/30 px-3 py-2 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
      </section>

      {/* Delay & Voice Notes */}
      <section className="glass-panel rounded-3xl p-5 space-y-4">
        <h2 className="font-editorial text-lg font-bold">{t.delayNoteTitle}</h2>

        <div className="flex flex-wrap gap-2">
          {t.delayPresets.map((preset, i) => (
            <button
              key={i}
              type="button"
              disabled={sendingNote}
              onClick={() => handleSendNote(preset)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/70 dark:bg-emerald-950/45 border border-[var(--border-hairline)] hover:border-[#1f7a4f] text-xs font-medium text-left transition-colors"
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder={t.customNotePlaceholder}
            className="flex-1 min-h-[46px] px-4 rounded-xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] text-sm outline-none focus:border-[#1f7a4f]"
          />
          <button
            type="button"
            disabled={sendingNote || !noteInput.trim()}
            onClick={() => handleSendNote(noteInput)}
            className="min-h-[46px] px-4 rounded-xl bg-[#1f7a4f] hover:bg-[#23895a] disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>{t.sendNoteBtn}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={sendingNote}
            onClick={toggleVoiceRecording}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors ${
              recording
                ? 'bg-red-600 text-white'
                : 'bg-emerald-900/10 dark:bg-emerald-100/10 hover:bg-emerald-900/15'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>{recording ? t.stopRecording : t.recordVoiceNote}</span>
          </button>

          {van.delayNote && (
            <button
              type="button"
              onClick={handleClearNote}
              className="min-h-[44px] px-4 rounded-xl text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-500/10 flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t.clearNoteBtn}</span>
            </button>
          )}
        </div>

        {van.delayNote && (
          <div className="rounded-2xl bg-emerald-900/8 dark:bg-emerald-300/10 p-4 space-y-1.5 text-xs">
            <div className="font-bold">
              Active Notice ({language.toUpperCase()}): {van.delayNote[language]}
            </div>
            <div className="text-[var(--text-secondary)]">
              MR: {van.delayNote.mr}
            </div>
            <div className="text-[var(--text-secondary)]">
              HI: {van.delayNote.hi}
            </div>
            <div className="text-[var(--text-secondary)]">
              EN: {van.delayNote.en}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
