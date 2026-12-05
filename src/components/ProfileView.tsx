import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeftRight,
  BadgeCheck,
  Check,
  Flag,
  LogOut,
  SlidersHorizontal,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import {
  PUNE_STOPS,
  type LanguageCode,
  type UserRole,
} from '../data/puneSeed';
import type { TranslationPack } from '../translations';
import type { AppScreen } from './AppShell';
import type { DriverSession } from './DriverConsoleView';

export function ProfileView({
  t,
  firebaseUser,
  driverSession,
  isGuest,
  role,
  displayName,
  onChangeDisplayName,
  selectedStopId,
  onSelectStop,
  language,
  onChangeLanguage,
  onSavePreferences,
  onDriverIdSignIn,
  driverAuthLoading,
  driverAuthError,
  onNavigate,
  onSwitchRole,
  onSignOut,
  onDeleteFirestoreData,
}: {
  t: TranslationPack;
  firebaseUser: User | null;
  driverSession: DriverSession | null;
  isGuest: boolean;
  role: UserRole;
  displayName: string;
  onChangeDisplayName: (v: string) => void;
  selectedStopId: string;
  onSelectStop: (id: string) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onSavePreferences: () => Promise<void>;
  onDriverIdSignIn: (driverId: string, driverName?: string) => Promise<void>;
  driverAuthLoading: boolean;
  driverAuthError: string | null;
  onNavigate: (screen: AppScreen) => void;
  onSwitchRole: () => void;
  onSignOut: () => void;
  onDeleteFirestoreData: () => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [driverIdInput, setDriverIdInput] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const accountSubtitle =
    role === 'driver'
      ? driverSession
        ? `${t.govtDriverAccountLabel} · ${driverSession.driverId}`
        : t.guestDriverLabel
      : firebaseUser
      ? `${t.googleAccountLabel} · ${firebaseUser.email || ''}`
      : isGuest
      ? t.guestAccountLabel
      : t.iAmCitizen;

  const initials = (displayName || 'SR')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const handleSave = async () => {
    setSaving(true);
    setNotice(null);
    try {
      await onSavePreferences();
      setNotice('Saved');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await onDeleteFirestoreData();
      setNotice(t.deleteConfirmMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDriverLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = driverIdInput.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,24}$/.test(cleaned)) {
      setLocalError(t.driverIdError);
      return;
    }
    setLocalError(null);
    await onDriverIdSignIn(cleaned, displayName.trim() || undefined);
    setDriverIdInput('');
  };

  return (
    <div className="space-y-4">
      {/* Identity Header */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-4">
          {firebaseUser?.photoURL && role === 'citizen' ? (
            <img
              src={firebaseUser.photoURL}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover border border-[var(--border-hairline)] shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-[#1f7a4f]/15 text-[#1f7a4f] dark:text-[#34b378] font-editorial font-bold text-xl flex items-center justify-center shrink-0">
              {initials || <UserIcon className="w-6 h-6" />}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h1 className="font-editorial text-2xl font-bold truncate">
              {displayName}
            </h1>
            <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
              {accountSubtitle}
            </p>
          </div>
        </div>

        {/* Editable Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[var(--border-hairline)]">
          <div>
            <label
              htmlFor="profile-display-name"
              className="block text-xs font-semibold mb-1"
            >
              {t.displayNameLabel}
            </label>
            <input
              id="profile-display-name"
              type="text"
              maxLength={80}
              value={displayName}
              onChange={(e) => onChangeDisplayName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] text-sm outline-none focus:border-[#1f7a4f]"
            />
          </div>

          {role === 'citizen' ? (
            <div>
              <label
                htmlFor="profile-stop-select"
                className="block text-xs font-semibold mb-1"
              >
                {t.myStopLabel}
              </label>
              <select
                id="profile-stop-select"
                value={selectedStopId}
                onChange={(e) => onSelectStop(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] text-sm outline-none focus:border-[#1f7a4f]"
              >
                {PUNE_STOPS.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <div className="block text-xs font-semibold mb-1">
                {t.vehicleIdLabel}
              </div>
              <div className="min-h-[44px] px-3.5 rounded-xl bg-white/55 dark:bg-emerald-950/35 border border-[var(--border-hairline)] font-mono-tabular text-sm flex items-center justify-between">
                <span>{driverSession?.vanId || 'rath-pune-04'}</span>
                {driverSession && (
                  <span className="text-xs text-[#1f7a4f] dark:text-[#34b378] font-semibold">
                    {driverSession.driverId}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Language */}
        <div>
          <div className="text-xs font-semibold mb-1.5">{t.languageLabel}</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { code: 'mr', label: 'मराठी' },
                { code: 'hi', label: 'हिन्दी' },
                { code: 'en', label: 'English' },
              ] as const
            ).map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => onChangeLanguage(l.code)}
                className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  language === l.code
                    ? 'bg-[#1f7a4f] text-white'
                    : 'bg-white/65 dark:bg-emerald-950/45 border border-[var(--border-hairline)] hover:border-[#1f7a4f]/50'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Driver Govt ID bind when in Driver guest mode */}
        {role === 'driver' && !driverSession && (
          <form
            onSubmit={handleDriverLogin}
            className="pt-3 border-t border-[var(--border-hairline)] space-y-2"
          >
            <label className="block text-xs font-semibold">
              {t.driverIdLabel}
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                maxLength={24}
                value={driverIdInput}
                onChange={(e) => {
                  setDriverIdInput(e.target.value.toUpperCase());
                  if (localError) setLocalError(null);
                }}
                placeholder={t.driverIdPlaceholder}
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] font-mono-tabular text-sm uppercase outline-none focus:border-[#1f7a4f]"
              />
              <button
                type="submit"
                disabled={driverAuthLoading}
                className="min-h-[44px] px-4 rounded-xl bg-[#1f7a4f] hover:bg-[#23895a] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 shrink-0"
              >
                <BadgeCheck className="w-4 h-4" />
                <span>{driverAuthLoading ? '...' : t.driverIdSignIn}</span>
              </button>
            </div>
            {(localError || driverAuthError) && (
              <p className="text-xs text-red-600 dark:text-red-300">
                {localError || driverAuthError}
              </p>
            )}
          </form>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="min-h-[44px] px-5 rounded-xl bg-[#1f7a4f] hover:bg-[#23895a] text-white text-xs sm:text-sm font-semibold flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>{t.saveProfileBtn}</span>
          </button>

          {notice && (
            <span className="text-xs font-semibold text-[#1f7a4f] dark:text-[#34b378]">
              {notice}
            </span>
          )}
        </div>
      </section>

      {/* Clean Quick Links */}
      <section className="glass-panel rounded-3xl divide-y divide-[var(--border-hairline)] overflow-hidden">
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="w-full min-h-[54px] px-5 py-3.5 text-left flex items-center justify-between hover:bg-emerald-900/5 dark:hover:bg-emerald-100/5 transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-semibold">
            <SlidersHorizontal className="w-4 h-4 text-[#1f7a4f] dark:text-[#34b378]" />
            <span>{t.openSettingsBtn}</span>
          </span>
        </button>

        {role === 'citizen' && (
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="w-full min-h-[54px] px-5 py-3.5 text-left flex items-center justify-between hover:bg-emerald-900/5 dark:hover:bg-emerald-100/5 transition-colors"
          >
            <span className="flex items-center gap-3 text-sm font-semibold">
              <Flag className="w-4 h-4 text-[#1f7a4f] dark:text-[#34b378]" />
              <span>{t.openMyReportsBtn}</span>
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onSwitchRole}
          className="w-full min-h-[54px] px-5 py-3.5 text-left flex items-center justify-between hover:bg-emerald-900/5 dark:hover:bg-emerald-100/5 transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-semibold">
            <ArrowLeftRight className="w-4 h-4 text-[#1f7a4f] dark:text-[#34b378]" />
            <span>
              {t.switchRole} ({role === 'driver' ? t.iAmDriver : t.iAmCitizen})
            </span>
          </span>
        </button>

        {firebaseUser && role === 'citizen' && (
          <button
            type="button"
            disabled={saving}
            onClick={handleDelete}
            className="w-full min-h-[54px] px-5 py-3.5 text-left flex items-center gap-3 text-sm font-semibold text-red-700 dark:text-red-300 hover:bg-red-500/8 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.deleteDataBtn}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onSignOut}
          className="w-full min-h-[54px] px-5 py-3.5 text-left flex items-center gap-3 text-sm font-semibold text-red-700 dark:text-red-300 hover:bg-red-500/8 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.signOut}</span>
        </button>
      </section>
    </div>
  );
}
