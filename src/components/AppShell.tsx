import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Compass,
  Eye,
  Flag,
  Home,
  Landmark,
  LogOut,
  MapPin,
  Menu,
  MessageCircleQuestion,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Trash2,
  Truck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { PUNE_STOPS, type UserRole } from '../data/puneSeed';
import type { TranslationPack } from '../translations';
import { SafaiRathEmblem } from './OnboardingScreens';

export type AppScreen =
  | 'home'
  | 'map'
  | 'bins'
  | 'ask'
  | 'initiatives'
  | 'reports'
  | 'profile'
  | 'driver'
  | 'admin'
  | 'demo-admin'
  | 'settings';

export interface AccessibilityState {
  darkMode: boolean;
  textSize: 'normal' | 'large' | 'xlarge';
  highContrast: boolean;
  readableFont: boolean;
  reduceMotion: boolean;
}

export function AppShell({
  t,
  screen,
  onNavigate,
  role,
  onSwitchRole,
  onSignOut,
  isAdminAllowlisted,
  selectedStopId,
  onSelectStop,
  accessibility,
  onUpdateAccessibility,
  quotaBannerVisible,
  children,
}: {
  t: TranslationPack;
  screen: AppScreen;
  onNavigate: (s: AppScreen) => void;
  role: UserRole;
  onSwitchRole: () => void;
  onSignOut: () => void;
  isAdminAllowlisted: boolean;
  selectedStopId: string;
  onSelectStop: (stopId: string) => void;
  accessibility: AccessibilityState;
  onUpdateAccessibility: (patch: Partial<AccessibilityState>) => void;
  quotaBannerVisible: boolean;
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Strictly scope navigation items to the active role
  const citizenDrawerLinks: Array<{
    id: AppScreen;
    icon: React.ComponentType<{ className?: string }>;
    label: string;
  }> = [
    { id: 'home', icon: Home, label: t.navHome },
    { id: 'map', icon: MapPin, label: t.tileTrackVan },
    { id: 'bins', icon: Trash2, label: t.tileNearbyBins },
    { id: 'reports', icon: Flag, label: t.tileReportDumping },
    { id: 'ask', icon: MessageCircleQuestion, label: t.tileAskAssistant },
    { id: 'initiatives', icon: Landmark, label: t.tileInitiatives },
    { id: 'profile', icon: UserIcon, label: t.tileProfile },
    { id: 'settings', icon: Settings, label: t.navSettings },
  ];

  const driverDrawerLinks: Array<{
    id: AppScreen;
    icon: React.ComponentType<{ className?: string }>;
    label: string;
  }> = [
    { id: 'driver', icon: Truck, label: t.driverConsoleTitle },
    { id: 'profile', icon: UserIcon, label: t.tileProfile },
    { id: 'settings', icon: Settings, label: t.navSettings },
  ];

  const drawerLinks =
    role === 'driver' ? driverDrawerLinks : citizenDrawerLinks;

  const q = searchQuery.trim().toLowerCase();
  const matchedScreens = drawerLinks.filter((s) =>
    s.label.toLowerCase().includes(q)
  );
  const matchedStops =
    role === 'citizen'
      ? PUNE_STOPS.filter(
          (st) =>
            st.name.toLowerCase().includes(q) ||
            st.area.toLowerCase().includes(q)
        )
      : [];

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Subtle drifting background particles */}
      {!accessibility.reduceMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        >
          <span className="animate-particle absolute top-20 left-8 w-24 h-24 rounded-full bg-emerald-400/12 blur-2xl" />
          <span
            className="animate-particle absolute bottom-32 right-6 w-32 h-32 rounded-full bg-emerald-500/10 blur-2xl"
            style={{ animationDelay: '3s' }}
          />
        </div>
      )}

      {/* Tier 1/2 Google Maps Quota Notification Banner (Case A) */}
      {quotaBannerVisible && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            {t.quotaWarningPrefix}{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              {t.quotaWarningLink}
            </a>
          </span>
        </div>
      )}

      {/* Clean Minimal Top Header */}
      <header className="sticky top-0 z-30 glass-panel border-x-0 border-t-0">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-emerald-900/8 dark:hover:bg-emerald-100/10 transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onNavigate(role === 'driver' ? 'driver' : 'home')
              }
              className="flex items-center gap-2 min-w-0 text-left"
            >
              <SafaiRathEmblem size={28} />
              <span className="font-editorial font-bold text-base sm:text-lg truncate whitespace-nowrap">
                {t.appName}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {role === 'citizen' && (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={t.searchTitle}
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-emerald-900/8 dark:hover:bg-emerald-100/10 transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              aria-label={t.navProfile}
              className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center transition-colors ${
                screen === 'profile'
                  ? 'bg-[#1f7a4f]/12 text-[#1f7a4f] dark:text-[#34b378]'
                  : 'hover:bg-emerald-900/8 dark:hover:bg-emerald-100/10'
              }`}
            >
              <UserIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Scrollable Viewport */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 pt-5 pb-28">
        {children}
      </main>

      {/* Role-Scoped Bottom Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none px-3 pb-safe"
      >
        {role === 'driver' ? (
          <div className="pointer-events-auto max-w-sm mx-auto glass-panel rounded-3xl shadow-xl px-2 py-1.5 grid grid-cols-3 items-center">
            <button
              type="button"
              onClick={() => onNavigate('driver')}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
                screen === 'driver'
                  ? 'text-[#1f7a4f] dark:text-[#34b378] font-bold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Truck className="w-5 h-5" />
              <span className="text-[11px] leading-none">{t.navConsole}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
                screen === 'profile'
                  ? 'text-[#1f7a4f] dark:text-[#34b378] font-bold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <UserIcon className="w-5 h-5" />
              <span className="text-[11px] leading-none">{t.navProfile}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
                screen === 'settings'
                  ? 'text-[#1f7a4f] dark:text-[#34b378] font-bold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span className="text-[11px] leading-none">{t.navSettings}</span>
            </button>
          </div>
        ) : (
          <div className="pointer-events-auto max-w-md mx-auto glass-panel rounded-3xl shadow-xl px-2 py-1.5 grid grid-cols-5 items-center relative">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
                screen === 'home'
                  ? 'text-[#1f7a4f] dark:text-[#34b378] font-bold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[11px] leading-none">{t.navHome}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('bins')}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
                screen === 'bins'
                  ? 'text-[#1f7a4f] dark:text-[#34b378] font-bold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Trash2 className="w-5 h-5" />
              <span className="text-[11px] leading-none">{t.navBins}</span>
            </button>

            {/* Raised circular center Map button */}
            <div className="flex justify-center -mt-6">
              <button
                type="button"
                onClick={() => onNavigate('map')}
                aria-label={t.navMap}
                className={`w-14 h-14 rounded-full flex flex-col items-center justify-center shadow-lg transition-transform active:scale-95 border-4 border-[var(--bg-top)] ${
                  screen === 'map'
                    ? 'bg-[#23895a] text-white'
                    : 'bg-[#1f7a4f] text-white hover:bg-[#23895a]'
                }`}
              >
                <MapPin className="w-5 h-5" />
                <span className="text-[10px] font-bold leading-none mt-0.5">
                  {t.navMap}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('ask')}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
                screen === 'ask'
                  ? 'text-[#1f7a4f] dark:text-[#34b378] font-bold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <MessageCircleQuestion className="w-5 h-5" />
              <span className="text-[11px] leading-none">{t.navAsk}</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
                [
                  'reports',
                  'initiatives',
                  'profile',
                  'admin',
                  'demo-admin',
                  'settings',
                ].includes(screen)
                  ? 'text-[#1f7a4f] dark:text-[#34b378] font-bold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Compass className="w-5 h-5" />
              <span className="text-[11px] leading-none">{t.navMore}</span>
            </button>
          </div>
        )}
      </nav>

      {/* Slide-out Navigation & Accessibility Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[84vw] max-w-[320px] h-full glass-panel rounded-r-3xl p-4 overflow-y-auto flex flex-col justify-between gap-4 shadow-2xl">
            <div className="space-y-4">
              {/* Top drawer bar */}
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
                <div className="flex items-center gap-2.5">
                  <SafaiRathEmblem size={32} />
                  <div>
                    <div className="font-editorial font-bold text-base">
                      {t.appName}
                    </div>
                    <div className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                      {clockText} · {role === 'driver' ? 'Driver' : 'Citizen'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close drawer"
                  className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-emerald-900/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="space-y-1">
                {drawerLinks.map((item) => {
                  const Icon = item.icon;
                  const active = screen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigate(item.id);
                        setDrawerOpen(false);
                      }}
                      className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-[#1f7a4f] text-white'
                          : 'hover:bg-emerald-900/8 dark:hover:bg-emerald-100/10'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}

                {role === 'citizen' && isAdminAllowlisted && (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('admin');
                      setDrawerOpen(false);
                    }}
                    className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors ${
                      screen === 'admin'
                        ? 'bg-[#1f7a4f] text-white'
                        : 'hover:bg-emerald-900/8'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{t.openWardAdmin}</span>
                  </button>
                )}

                {role === 'citizen' && (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('demo-admin');
                      setDrawerOpen(false);
                    }}
                    className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors ${
                      screen === 'demo-admin'
                        ? 'bg-[#1f7a4f] text-white'
                        : 'hover:bg-emerald-900/8'
                    }`}
                  >
                    <Eye className="w-4 h-4 shrink-0" />
                    <span>{t.demoAdminBtn}</span>
                  </button>
                )}
              </div>

              {/* Accessibility Quick Controls */}
              <div className="border-t border-[var(--border-hairline)] pt-3 space-y-2.5">
                <div className="text-xs font-bold text-[var(--text-secondary)]">
                  {t.accessibilitySection}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium">{t.darkModeLabel}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAccessibility({ darkMode: !accessibility.darkMode })
                    }
                    className="min-h-[38px] px-3 rounded-xl bg-emerald-900/10 dark:bg-emerald-100/10 flex items-center gap-1.5 text-xs font-semibold"
                  >
                    {accessibility.darkMode ? (
                      <Sun className="w-3.5 h-3.5" />
                    ) : (
                      <Moon className="w-3.5 h-3.5" />
                    )}
                    <span>{accessibility.darkMode ? 'Light' : 'Dark'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium">{t.textSizeLabel}</span>
                  <div className="flex gap-1">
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
                        className={`min-w-[36px] min-h-[36px] rounded-lg text-xs font-bold ${
                          accessibility.textSize === sz.id
                            ? 'bg-[#1f7a4f] text-white'
                            : 'bg-emerald-900/10 dark:bg-emerald-100/10'
                        }`}
                      >
                        {sz.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAccessibility({
                        highContrast: !accessibility.highContrast,
                      })
                    }
                    className={`min-h-[36px] px-2 rounded-lg text-[11px] font-semibold ${
                      accessibility.highContrast
                        ? 'bg-[#1f7a4f] text-white'
                        : 'bg-emerald-900/10 dark:bg-emerald-100/10'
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
                    className={`min-h-[36px] px-2 rounded-lg text-[11px] font-semibold ${
                      accessibility.readableFont
                        ? 'bg-[#1f7a4f] text-white'
                        : 'bg-emerald-900/10 dark:bg-emerald-100/10'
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
                    className={`min-h-[36px] px-2 rounded-lg text-[11px] font-semibold ${
                      accessibility.reduceMotion
                        ? 'bg-[#1f7a4f] text-white'
                        : 'bg-emerald-900/10 dark:bg-emerald-100/10'
                    }`}
                  >
                    {t.reduceMotionLabel}
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Switch & Sign Out Controls */}
            <div className="border-t border-[var(--border-hairline)] pt-3 space-y-2">
              <button
                type="button"
                onClick={() => {
                  onSwitchRole();
                  setDrawerOpen(false);
                }}
                className="w-full min-h-[42px] rounded-xl bg-emerald-900/10 dark:bg-emerald-100/10 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>{t.switchRole}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onSignOut();
                }}
                className="w-full min-h-[42px] rounded-xl text-red-700 dark:text-red-300 hover:bg-red-500/10 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.signOut}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Quick Search Modal for Citizen Screens and Pune Stops */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 bg-black/50 backdrop-blur-xs">
          <div className="glass-panel max-w-md w-full rounded-3xl p-4 shadow-2xl space-y-3">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.quickSearchPlaceholder}
                className="flex-1 bg-transparent outline-none text-sm py-2"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-1.5 border-t border-[var(--border-hairline)] pt-2">
              {matchedScreens.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    onNavigate(sc.id);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="w-full min-h-[42px] px-3 rounded-xl text-left text-sm font-semibold hover:bg-emerald-900/8 flex items-center justify-between"
                >
                  <span>{sc.label}</span>
                </button>
              ))}

              {matchedStops.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    onSelectStop(st.id);
                    onNavigate('map');
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className={`w-full min-h-[44px] px-3 rounded-xl text-left text-sm flex items-center justify-between ${
                    st.id === selectedStopId
                      ? 'bg-[#1f7a4f]/12 font-bold'
                      : 'hover:bg-emerald-900/8'
                  }`}
                >
                  <div>
                    <div>{st.name}</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {st.area} · {st.scheduleLabel}
                    </div>
                  </div>
                  <MapPin className="w-4 h-4 text-[#1f7a4f]" />
                </button>
              ))}

              {matchedScreens.length === 0 && matchedStops.length === 0 && (
                <p className="text-xs text-center text-[var(--text-secondary)] py-4">
                  {t.searchNoResults}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
