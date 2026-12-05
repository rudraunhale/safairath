import React from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Flag,
  Landmark,
  LogOut,
  MapPin,
  MessageCircleQuestion,
  Settings,
  Trash2,
  User as UserIcon,
  Volume2,
} from 'lucide-react';
import {
  PUNE_STOPS,
  SEEDED_BINS,
  type LanguageCode,
  type UserRole,
  type VanState,
} from '../data/puneSeed';
import type { TranslationPack } from '../translations';
import type { AppScreen } from './AppShell';

export function HomeView({
  t,
  language,
  displayName,
  role,
  van,
  selectedStopId,
  selectedStopEtaMin,
  soundUnlocked,
  onUnlockSound,
  onReadDriverNote,
  onNavigate,
  onSwitchRole,
  onSignOut,
}: {
  t: TranslationPack;
  language: LanguageCode;
  displayName: string;
  role: UserRole;
  van: VanState;
  selectedStopId: string;
  selectedStopEtaMin: number | null;
  soundUnlocked: boolean;
  onUnlockSound: () => void;
  onReadDriverNote: (text: string) => void;
  onNavigate: (screen: AppScreen) => void;
  onSwitchRole: () => void;
  onSignOut: () => void;
}) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? t.greetingMorning
      : hour < 17
      ? t.greetingAfternoon
      : t.greetingEvening;

  const stop = PUNE_STOPS.find((s) => s.id === selectedStopId) ?? PUNE_STOPS[0];
  const vanStatusText =
    van.mode === 'driver'
      ? t.vanLive
      : van.mode === 'demo'
      ? t.vanDemo
      : t.vanIdle;

  const delayBannerText = van.delayNote ? van.delayNote[language] : null;

  const tiles: Array<{
    id: AppScreen;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'map',
      title: t.tileTrackVan,
      desc: t.tileTrackVanDesc,
      icon: MapPin,
    },
    {
      id: 'bins',
      title: t.tileNearbyBins,
      desc: t.tileNearbyBinsDesc,
      icon: Trash2,
    },
    {
      id: 'reports',
      title: t.tileReportDumping,
      desc: t.tileReportDumpingDesc,
      icon: Flag,
    },
    {
      id: 'ask',
      title: t.tileAskAssistant,
      desc: t.tileAskAssistantDesc,
      icon: MessageCircleQuestion,
    },
    {
      id: 'initiatives',
      title: t.tileInitiatives,
      desc: t.tileInitiativesDesc,
      icon: Landmark,
    },
    {
      id: 'profile',
      title: t.tileProfile,
      desc: t.tileProfileDesc,
      icon: UserIcon,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Greeting & Live Summary */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              {stop.name} · {stop.scheduleLabel}
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold mt-1 text-balance">
              {greeting}, {displayName}
            </h1>
          </div>

          <button
            type="button"
            onClick={onUnlockSound}
            className={`min-h-[42px] px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-colors self-start sm:self-auto ${
              soundUnlocked
                ? 'bg-[#1f7a4f]/12 text-[#1f7a4f] dark:text-[#34b378]'
                : 'bg-[#1f7a4f] text-white hover:bg-[#23895a]'
            }`}
          >
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>{soundUnlocked ? t.soundUnlocked : t.unlockSound}</span>
          </button>
        </div>

        {/* Clean 3-stat Strip */}
        <div className="grid grid-cols-3 divide-x divide-[var(--border-hairline)] pt-4 border-t border-[var(--border-hairline)]">
          <div className="pr-3">
            <div className="text-[11px] text-[var(--text-secondary)]">
              {t.liveEtaLabel}
            </div>
            <div className="font-mono-tabular text-lg sm:text-xl font-bold text-[#1f7a4f] dark:text-[#34b378] mt-0.5">
              {selectedStopEtaMin !== null ? `${selectedStopEtaMin}m` : '--'}
            </div>
          </div>
          <div className="px-3">
            <div className="text-[11px] text-[var(--text-secondary)]">
              {t.vanStatusLabel}
            </div>
            <div className="text-sm sm:text-base font-bold truncate mt-1">
              {vanStatusText}
            </div>
          </div>
          <div className="pl-3">
            <div className="text-[11px] text-[var(--text-secondary)]">
              {t.nearbyBinsCountLabel}
            </div>
            <div className="font-mono-tabular text-lg sm:text-xl font-bold mt-0.5">
              {SEEDED_BINS.length}
            </div>
          </div>
        </div>
      </section>

      {/* Active Driver Message Banner with Read Aloud */}
      {delayBannerText && (
        <section className="glass-panel rounded-2xl p-4 bg-amber-50/85 dark:bg-amber-950/40 border-amber-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-amber-900 dark:text-amber-200">
                {t.driverNoticeBanner} · {van.delayNote?.author}
              </div>
              <p className="text-sm font-medium text-amber-950 dark:text-amber-100">
                {delayBannerText}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onReadDriverNote(delayBannerText)}
            className="min-h-[38px] px-3.5 rounded-xl bg-amber-900/10 dark:bg-amber-200/15 hover:bg-amber-900/20 text-amber-950 dark:text-amber-100 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-center shrink-0 transition-colors"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{t.readAloudBtn}</span>
          </button>
        </section>
      )}

      {/* 6 Citizen Action Tiles */}
      <section className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onNavigate(tile.id)}
              className="glass-panel rounded-3xl p-4 sm:p-5 text-left min-h-[112px] flex flex-col justify-between hover:border-[#1f7a4f]/50 active:scale-[0.98] transition-all"
            >
              <span className="w-9 h-9 rounded-xl bg-[#1f7a4f]/12 text-[#1f7a4f] dark:text-[#34b378] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </span>
              <div className="mt-3">
                <div className="font-bold text-sm sm:text-base leading-snug">
                  {tile.title}
                </div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {tile.desc}
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Quiet Footer Links */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/45 dark:hover:bg-emerald-950/45 flex items-center gap-1.5 transition-colors"
          >
            <Settings className="w-3.5 h-3.5 text-[#1f7a4f] dark:text-[#34b378]" />
            <span>{t.navSettings}</span>
          </button>
          <button
            type="button"
            onClick={onSwitchRole}
            className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/45 dark:hover:bg-emerald-950/45 flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#1f7a4f] dark:text-[#34b378]" />
            <span>
              {t.switchRole} ({role === 'driver' ? t.iAmDriver : t.iAmCitizen})
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-500/10 flex items-center gap-1.5 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{t.signOut}</span>
        </button>
      </div>
    </div>
  );
}
