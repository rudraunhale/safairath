import React, { useState } from 'react';
import { Bell, SlidersHorizontal, User as UserIcon } from 'lucide-react';
import type { TranslationPack } from '../translations';
import type { AccessibilityState, AppScreen } from './AppShell';

export function SettingsView({
  t,
  voiceAlerts,
  onChangeVoiceAlerts,
  alertSpeed,
  onChangeAlertSpeed,
  alertThresholdMin,
  onChangeAlertThreshold,
  onTestAlert,
  accessibility,
  onUpdateAccessibility,
  onSavePreferences,
  onNavigate,
}: {
  t: TranslationPack;
  voiceAlerts: boolean;
  onChangeVoiceAlerts: (v: boolean) => void;
  alertSpeed: 'slow' | 'normal';
  onChangeAlertSpeed: (s: 'slow' | 'normal') => void;
  alertThresholdMin: 5 | 10 | 15;
  onChangeAlertThreshold: (m: 5 | 10 | 15) => void;
  onTestAlert: () => void;
  accessibility: AccessibilityState;
  onUpdateAccessibility: (patch: Partial<AccessibilityState>) => void;
  onSavePreferences: () => Promise<void>;
  onNavigate: (screen: AppScreen) => void;
}) {
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSave = async () => {
    setBusy(true);
    setSavedNotice(null);
    try {
      await onSavePreferences();
      setSavedNotice('Saved');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 px-1">
        <div>
          <h1 className="font-editorial text-2xl font-bold">
            {t.settingsTitle}
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {t.autoReadNotesLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="min-h-[40px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-white/60 dark:bg-emerald-950/45 text-xs font-semibold flex items-center gap-1.5 hover:border-[#1f7a4f]/50 shrink-0"
        >
          <UserIcon className="w-3.5 h-3.5 text-[#1f7a4f] dark:text-[#34b378]" />
          <span>{t.navProfile}</span>
        </button>
      </div>

      {/* Arrival & Driver Message Alerts */}
      <section className="glass-panel rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#1f7a4f] dark:text-[#34b378]" />
          <h2 className="font-editorial text-lg font-bold">{t.alertsSection}</h2>
        </div>

        <div className="flex items-center justify-between gap-3 py-1">
          <span className="text-sm font-medium">{t.voiceAlertsToggle}</span>
          <button
            type="button"
            onClick={() => onChangeVoiceAlerts(!voiceAlerts)}
            className={`min-h-[38px] px-4 rounded-xl text-xs font-bold transition-colors ${
              voiceAlerts
                ? 'bg-[#1f7a4f] text-white'
                : 'bg-emerald-900/10 dark:bg-emerald-100/10'
            }`}
          >
            {voiceAlerts ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--border-hairline)]">
          <div>
            <div className="text-xs font-semibold mb-1.5">
              {t.alertSpeedLabel}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeAlertSpeed('slow')}
                className={`min-h-[42px] rounded-xl text-xs font-semibold ${
                  alertSpeed === 'slow'
                    ? 'bg-[#1f7a4f] text-white'
                    : 'bg-emerald-900/8 dark:bg-emerald-100/10'
                }`}
              >
                {t.speedSlow}
              </button>
              <button
                type="button"
                onClick={() => onChangeAlertSpeed('normal')}
                className={`min-h-[42px] rounded-xl text-xs font-semibold ${
                  alertSpeed === 'normal'
                    ? 'bg-[#1f7a4f] text-white'
                    : 'bg-emerald-900/8 dark:bg-emerald-100/10'
                }`}
              >
                {t.speedNormal}
              </button>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold mb-1.5">
              {t.alertThresholdLabel}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {([5, 10, 15] as const).map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => onChangeAlertThreshold(min)}
                  className={`min-h-[42px] rounded-xl font-mono-tabular text-xs font-bold ${
                    alertThresholdMin === min
                      ? 'bg-[#1f7a4f] text-white'
                      : 'bg-emerald-900/8 dark:bg-emerald-100/10'
                  }`}
                >
                  {min}m
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onTestAlert}
          className="min-h-[42px] px-4 rounded-xl bg-emerald-900/10 dark:bg-emerald-100/10 hover:bg-emerald-900/15 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors"
        >
          <Bell className="w-4 h-4 text-[#1f7a4f] dark:text-[#34b378]" />
          <span>{t.testAlertBtn}</span>
        </button>
      </section>

      {/* Display & Accessibility Toggles */}
      <section className="glass-panel rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#1f7a4f] dark:text-[#34b378]" />
          <h2 className="font-editorial text-lg font-bold">
            {t.accessibilitySection}
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateAccessibility({ darkMode: !accessibility.darkMode })
            }
            className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold ${
              accessibility.darkMode
                ? 'bg-[#1f7a4f] text-white'
                : 'bg-emerald-900/8 dark:bg-emerald-100/10'
            }`}
          >
            {t.darkModeLabel}
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateAccessibility({
                highContrast: !accessibility.highContrast,
              })
            }
            className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold ${
              accessibility.highContrast
                ? 'bg-[#1f7a4f] text-white'
                : 'bg-emerald-900/8 dark:bg-emerald-100/10'
            }`}
          >
            {t.highContrastLabel}
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateAccessibility({
                readableFont: !accessibility.readableFont,
              })
            }
            className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold ${
              accessibility.readableFont
                ? 'bg-[#1f7a4f] text-white'
                : 'bg-emerald-900/8 dark:bg-emerald-100/10'
            }`}
          >
            {t.readableFontLabel}
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateAccessibility({
                reduceMotion: !accessibility.reduceMotion,
              })
            }
            className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold ${
              accessibility.reduceMotion
                ? 'bg-[#1f7a4f] text-white'
                : 'bg-emerald-900/8 dark:bg-emerald-100/10'
            }`}
          >
            {t.reduceMotionLabel}
          </button>
        </div>

        <div>
          <div className="text-xs font-semibold mb-1.5">{t.textSizeLabel}</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'normal', label: 'A' },
                { id: 'large', label: 'A+' },
                { id: 'xlarge', label: 'A++' },
              ] as const
            ).map((sz) => (
              <button
                key={sz.id}
                type="button"
                onClick={() => onUpdateAccessibility({ textSize: sz.id })}
                className={`min-h-[42px] rounded-xl text-xs font-bold ${
                  accessibility.textSize === sz.id
                    ? 'bg-[#1f7a4f] text-white'
                    : 'bg-emerald-900/8 dark:bg-emerald-100/10'
                }`}
              >
                {sz.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            disabled={busy}
            onClick={handleSave}
            className="min-h-[44px] px-5 rounded-xl bg-[#1f7a4f] hover:bg-[#23895a] text-white text-xs sm:text-sm font-semibold"
          >
            {t.saveProfileBtn}
          </button>

          {savedNotice && (
            <span className="text-xs font-semibold text-[#1f7a4f] dark:text-[#34b378]">
              {savedNotice}
            </span>
          )}
        </div>
      </section>

      <footer className="text-center text-xs text-[var(--text-secondary)] py-2">
        {t.hackathonDisclaimer}
      </footer>
    </div>
  );
}
