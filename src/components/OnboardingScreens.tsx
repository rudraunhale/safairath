import React, { useState } from 'react';
import {
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  Eye,
  LogIn,
  ShieldCheck,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react';
import type { LanguageCode, UserRole } from '../data/puneSeed';
import type { TranslationPack } from '../translations';

export function SafaiRathEmblem({ size = 56 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient
          id="rathGrad"
          x1="8"
          y1="6"
          x2="56"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#23895a" />
          <stop offset="100%" stopColor="#145335" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="18" fill="url(#rathGrad)" />
      <path
        d="M15 36h25v-9c0-2-1.5-3.5-3.5-3.5H20c-2.5 0-5 2.5-5 5.5v7z"
        fill="#ecfdf5"
      />
      <path
        d="M40 28h7.5c1.8 0 3.2 1.1 3.8 2.8L53 36v3h-13V28z"
        fill="#a7f3d0"
      />
      <circle
        cx="22"
        cy="41"
        r="4.2"
        fill="#064e3b"
        stroke="#ecfdf5"
        strokeWidth="2"
      />
      <circle
        cx="44"
        cy="41"
        r="4.2"
        fill="#064e3b"
        stroke="#ecfdf5"
        strokeWidth="2"
      />
      <path
        d="M27 20c2.2-3.5 6.8-4.5 9.5-1.8-2.2 2.5-5.6 3.5-9.5 1.8z"
        fill="#6ee7b7"
      />
    </svg>
  );
}

export function SplashScreen({ t }: { t: TranslationPack }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="glass-panel rounded-3xl p-8 max-w-sm w-full shadow-lg flex flex-col items-center gap-5">
        <div className="animate-bounce">
          <SafaiRathEmblem size={68} />
        </div>
        <div className="space-y-1.5">
          <h1 className="font-editorial text-3xl font-bold tracking-tight">
            {t.appName}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {t.tagline}
          </p>
        </div>
        <div className="w-full h-1.5 rounded-full bg-emerald-950/10 dark:bg-emerald-100/10 overflow-hidden">
          <div className="h-full w-full bg-[#1f7a4f] dark:bg-[#34b378] rounded-full animate-splash-bar" />
        </div>
      </div>
    </div>
  );
}

export function LanguageScreen({
  language,
  onSelectLanguage,
  onContinue,
  t,
}: {
  language: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  onContinue: () => void;
  t: TranslationPack;
}) {
  const options: Array<{ code: LanguageCode; native: string; sub: string }> = [
    { code: 'mr', native: 'मराठी', sub: 'पुणेरी व महाराष्ट्र मानक' },
    { code: 'hi', native: 'हिन्दी', sub: 'सरल और स्पष्ट हिंदी' },
    { code: 'en', native: 'English', sub: 'Clear everyday English' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="glass-panel max-w-md w-full rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-center gap-3.5">
          <SafaiRathEmblem size={46} />
          <div>
            <h1 className="font-editorial text-2xl font-bold leading-tight">
              {t.chooseLanguage}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
              {t.chooseLanguageSub}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {options.map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => onSelectLanguage(opt.code)}
                className={`w-full min-h-[64px] rounded-2xl px-5 py-3.5 text-left flex items-center justify-between border transition-all ${
                  active
                    ? 'bg-[#1f7a4f] text-white border-[#1f7a4f] shadow-sm'
                    : 'bg-white/60 dark:bg-emerald-950/40 border-[var(--border-hairline)] hover:border-[#1f7a4f]/50'
                }`}
              >
                <div>
                  <div className="text-lg font-bold">{opt.native}</div>
                  <div
                    className={`text-xs ${
                      active ? 'text-emerald-100' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.sub}
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    active ? 'border-white bg-white/20' : 'border-emerald-700/35'
                  }`}
                >
                  {active && <span className="w-2.5 h-2.5 rounded-full bg-white" />}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="w-full min-h-[48px] rounded-2xl bg-[#1f7a4f] hover:bg-[#23895a] text-white font-semibold text-sm sm:text-base transition-colors shadow-sm"
        >
          {t.continueBtn}
        </button>
      </div>
    </div>
  );
}

export function SignInScreen({
  t,
  authLoading,
  authError,
  isAdminAllowlisted,
  onCitizenGoogleSignIn,
  onCitizenGuestContinue,
  onDriverIdSignIn,
  onDriverGuestContinue,
  onOpenDemoAdmin,
  onOpenWardAdmin,
}: {
  t: TranslationPack;
  authLoading: boolean;
  authError: string | null;
  isAdminAllowlisted: boolean;
  onCitizenGoogleSignIn: () => void;
  onCitizenGuestContinue: () => void;
  onDriverIdSignIn: (driverId: string, driverName?: string) => Promise<void>;
  onDriverGuestContinue: () => void;
  onOpenDemoAdmin: () => void;
  onOpenWardAdmin: () => void;
}) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('citizen');
  const [driverIdInput, setDriverIdInput] = useState('');
  const [driverNameInput, setDriverNameInput] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);

  const combinedError = localError || authError;

  const handleDriverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = driverIdInput.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,24}$/.test(cleaned)) {
      setLocalError(t.driverIdError);
      return;
    }
    setLocalError(null);
    await onDriverIdSignIn(cleaned, driverNameInput.trim() || undefined);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-8 overflow-hidden">
      {/* Subtle Sunlit Pune Neighborhood SVG Backdrop */}
      <svg
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full opacity-35 dark:opacity-15"
      >
        <circle cx="660" cy="95" r="54" fill="#fde68a" opacity="0.7" />
        <path
          d="M0 360 Q180 310 380 350 T800 340 L800 500 L0 500 Z"
          fill="#86efac"
          opacity="0.45"
        />
        <rect x="70" y="250" width="76" height="110" rx="8" fill="#bbf7d0" />
        <rect x="165" y="220" width="90" height="140" rx="10" fill="#a7f3d0" />
        <rect x="550" y="235" width="96" height="125" rx="10" fill="#bbf7d0" />
        <circle cx="320" cy="295" r="34" fill="#34d399" opacity="0.6" />
        <circle cx="485" cy="300" r="28" fill="#10b981" opacity="0.5" />
        <rect x="0" y="388" width="800" height="36" fill="#1f7a4f" opacity="0.18" />
      </svg>

      <div className="relative z-10 glass-panel max-w-md w-full rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
        <div className="flex items-center gap-3.5">
          <SafaiRathEmblem size={48} />
          <div>
            <h1 className="font-editorial text-2xl font-bold leading-tight">
              {t.appName}
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">{t.tagline}</p>
          </div>
        </div>

        <div className="space-y-1">
          <h2 className="font-editorial text-xl font-bold text-balance">
            {t.signInTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {t.signInSub}
          </p>
        </div>

        {/* Clean Citizen vs Driver Segmented Switch */}
        <div
          role="tablist"
          aria-label={t.roleTitle}
          className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-emerald-950/6 dark:bg-emerald-100/10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedRole === 'citizen'}
            onClick={() => {
              setSelectedRole('citizen');
              setLocalError(null);
            }}
            className={`min-h-[44px] rounded-xl px-3 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
              selectedRole === 'citizen'
                ? 'bg-[#1f7a4f] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>{t.iAmCitizen}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedRole === 'driver'}
            onClick={() => {
              setSelectedRole('driver');
              setLocalError(null);
            }}
            className={`min-h-[44px] rounded-xl px-3 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
              selectedRole === 'driver'
                ? 'bg-[#1f7a4f] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Truck className="w-4 h-4 shrink-0" />
            <span>{t.iAmDriver}</span>
          </button>
        </div>

        {combinedError && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/25 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
            {combinedError}
          </div>
        )}

        {selectedRole === 'citizen' ? (
          <div className="space-y-3">
            <p className="text-xs text-[var(--text-secondary)]">
              {t.citizenDesc}
            </p>
            <button
              type="button"
              disabled={authLoading}
              onClick={onCitizenGoogleSignIn}
              className="w-full min-h-[48px] rounded-2xl bg-[#1f7a4f] hover:bg-[#23895a] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2.5 shadow-sm transition-colors"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{authLoading ? '...' : t.signInGoogle}</span>
            </button>

            <button
              type="button"
              disabled={authLoading}
              onClick={onCitizenGuestContinue}
              className="w-full min-h-[46px] rounded-2xl bg-white/75 dark:bg-emerald-950/45 border border-[var(--border-hairline)] hover:border-[#1f7a4f] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <UserCheck className="w-4 h-4 shrink-0 text-[#1f7a4f] dark:text-[#34b378]" />
              <span>{t.continueGuest}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleDriverSubmit} className="space-y-3">
            <p className="text-xs text-[var(--text-secondary)]">
              {t.driverDesc}
            </p>

            <div>
              <label
                htmlFor="driver-id-input"
                className="block text-xs font-semibold mb-1"
              >
                {t.driverIdLabel}
              </label>
              <input
                id="driver-id-input"
                type="text"
                autoComplete="username"
                maxLength={24}
                value={driverIdInput}
                onChange={(e) => {
                  setDriverIdInput(e.target.value.toUpperCase());
                  if (localError) setLocalError(null);
                }}
                placeholder={t.driverIdPlaceholder}
                className="w-full min-h-[46px] px-3.5 rounded-2xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] font-mono-tabular text-sm uppercase outline-none focus:border-[#1f7a4f]"
              />
              <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                {t.driverIdHint}
              </p>
            </div>

            <div>
              <label
                htmlFor="driver-name-input"
                className="block text-xs font-semibold mb-1"
              >
                {t.driverNameLabel}
              </label>
              <input
                id="driver-name-input"
                type="text"
                maxLength={60}
                value={driverNameInput}
                onChange={(e) => setDriverNameInput(e.target.value)}
                placeholder="Rajesh Kulkarni"
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] text-sm outline-none focus:border-[#1f7a4f]"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full min-h-[48px] rounded-2xl bg-[#1f7a4f] hover:bg-[#23895a] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <BadgeCheck className="w-4 h-4 shrink-0" />
              <span>{authLoading ? '...' : t.driverIdSignIn}</span>
            </button>

            <button
              type="button"
              disabled={authLoading}
              onClick={onDriverGuestContinue}
              className="w-full min-h-[46px] rounded-2xl bg-white/75 dark:bg-emerald-950/45 border border-[var(--border-hairline)] hover:border-[#1f7a4f] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <UserCheck className="w-4 h-4 shrink-0 text-[#1f7a4f] dark:text-[#34b378]" />
              <span>{t.continueGuest}</span>
            </button>
          </form>
        )}

        {/* Quiet Footer Actions */}
        <div className="border-t border-[var(--border-hairline)] pt-3 space-y-2">
          <button
            type="button"
            onClick={() => setGuideOpen((v) => !v)}
            className="w-full min-h-[40px] flex items-center justify-between text-xs font-semibold text-[#1f7a4f] dark:text-[#34b378]"
          >
            <span>{t.howToTryTitle}</span>
            {guideOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {guideOpen && (
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed pb-1">
              {t.howToTrySteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {isAdminAllowlisted && (
              <button
                type="button"
                onClick={onOpenWardAdmin}
                className="min-h-[38px] px-3 rounded-xl bg-emerald-900/10 dark:bg-emerald-300/10 text-[#1f7a4f] dark:text-[#34b378] font-semibold text-xs flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t.openWardAdmin}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenDemoAdmin}
              className="min-h-[38px] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 ml-auto"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{t.demoAdminBtn}</span>
            </button>
          </div>
        </div>

        <p className="text-[11px] text-center text-[var(--text-secondary)]">
          {t.hackathonDisclaimer}
        </p>
      </div>
    </div>
  );
}
