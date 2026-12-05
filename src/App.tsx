import React, { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  PUNE_STOPS,
  SEEDED_BINS,
  estimateHaversineEtaMinutes,
  type LanguageCode,
  type UserRole,
  type VanState,
  type WasteBin,
} from './data/puneSeed';
import {
  auth,
  deleteUserProfileDoc,
  fetchBinsFromFirestore,
  loadUserProfile,
  saveUserProfile,
  seedBinsIfAdmin,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
  type UserPreferences,
} from './lib/firebase';
import { playArrivalChime, speakText, unlockAudio } from './lib/audio';
import { TRANSLATIONS } from './translations';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  LanguageScreen,
  SignInScreen,
  SplashScreen,
} from './components/OnboardingScreens';
import {
  AppShell,
  type AccessibilityState,
  type AppScreen,
} from './components/AppShell';
import { HomeView } from './components/HomeView';
import { CitizenMapView } from './components/CitizenMapView';
import { NearbyBinsView } from './components/NearbyBinsView';
import {
  DriverConsoleView,
  type DriverSession,
} from './components/DriverConsoleView';
import { AskAssistantView } from './components/AskAssistantView';
import { InitiativesView } from './components/InitiativesView';
import { ReportsView, WardAdminView } from './components/ReportsAndAdminView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';

type OnboardingStage = 'splash' | 'language' | 'signin' | 'app';

const DEFAULT_VAN: VanState = {
  vanId: 'rath-pune-04',
  lat: PUNE_STOPS[0].lat,
  lng: PUNE_STOPS[0].lng,
  heading: 62,
  speedKmh: 18,
  isLive: false,
  mode: 'idle',
  currentStopIndex: 0,
  nextStopId: PUNE_STOPS[1].id,
  updatedAt: Date.now(),
  delayNote: null,
};

function SafaiRathApp() {
  const [stage, setStage] = useState<OnboardingStage>('splash');
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('sr_lang');
    return saved === 'mr' || saved === 'hi' || saved === 'en' ? saved : 'en';
  });
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [driverSession, setDriverSession] = useState<DriverSession | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAdminAllowlisted, setIsAdminAllowlisted] = useState(false);
  const [hasProfileInDb, setHasProfileInDb] = useState(false);

  const [role, setRole] = useState<UserRole>('citizen');
  const [displayName, setDisplayName] = useState('Pune Neighbor');
  const [selectedStopId, setSelectedStopId] = useState(PUNE_STOPS[0].id);
  const [voiceAlerts, setVoiceAlerts] = useState(true);
  const [alertSpeed, setAlertSpeed] = useState<'slow' | 'normal'>('normal');
  const [alertThresholdMin, setAlertThresholdMin] = useState<5 | 10 | 15>(10);
  const [accessibility, setAccessibility] = useState<AccessibilityState>({
    darkMode: false,
    textSize: 'normal',
    highContrast: false,
    readableFont: false,
    reduceMotion: false,
  });

  const [screen, setScreen] = useState<AppScreen>('home');
  const [van, setVan] = useState<VanState>(DEFAULT_VAN);
  const [bins, setBins] = useState<WasteBin[]>(SEEDED_BINS);
  const [soundUnlocked, setSoundUnlocked] = useState(false);
  const [quotaBannerVisible, setQuotaBannerVisible] = useState(false);
  const arrivalAlertFiredRef = useRef(false);
  const lastSpokenDelayKeyRef = useRef<string | null>(null);

  const t = TRANSLATIONS[language];

  // 1.5s splash screen timer
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStage((cur) => (cur === 'splash' ? 'language' : cur));
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  // Test Firestore connection once on boot
  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  // Listen for Maps API quota events (Tier 1 & Tier 2)
  useEffect(() => {
    const onQuota = () => setQuotaBannerVisible(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Sync HTML classes for Tailwind v4 dark mode & accessibility modes
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', accessibility.darkMode);
    root.classList.toggle('text-scale-large', accessibility.textSize === 'large');
    root.classList.toggle('text-scale-xlarge', accessibility.textSize === 'xlarge');
    root.classList.toggle('high-contrast', accessibility.highContrast);
    root.classList.toggle('readable-font', accessibility.readableFont);
    root.classList.toggle('reduce-motion', accessibility.reduceMotion);
  }, [accessibility]);

  // Persist language choice locally
  useEffect(() => {
    localStorage.setItem('sr_lang', language);
  }, [language]);

  // Firebase auth observer & profile loader
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) {
        setIsAdminAllowlisted(false);
        setHasProfileInDb(false);
        return;
      }

      setIsGuest(false);
      setDisplayName(user.displayName || 'Pune Citizen');

      try {
        const token = await user.getIdToken();
        const adminResp = await fetch('/api/admin/check', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (adminResp.ok) {
          const data = (await adminResp.json()) as { isAdmin?: boolean };
          setIsAdminAllowlisted(Boolean(data.isAdmin));
          if (data.isAdmin) {
            void seedBinsIfAdmin();
          }
        }
      } catch {
        setIsAdminAllowlisted(false);
      }

      try {
        const profile = await loadUserProfile(user.uid);
        if (profile) {
          setHasProfileInDb(true);
          setDisplayName(profile.displayName);
          setRole(profile.role);
          setLanguage(profile.language);
          setSelectedStopId(profile.selectedStopId);
          setVoiceAlerts(profile.voiceAlerts);
          setAlertSpeed(profile.alertSpeed);
          setAlertThresholdMin(profile.alertThresholdMin);
          setAccessibility({
            darkMode: profile.darkMode,
            textSize: profile.textSize,
            highContrast: profile.highContrast,
            readableFont: profile.readableFont,
            reduceMotion: profile.reduceMotion,
          });
        } else {
          setHasProfileInDb(false);
        }
      } catch {
        // Profile read fallback
      }

      // Load Firestore bins if available
      const fbBins = await fetchBinsFromFirestore();
      setBins(fbBins);
    });
    return unsub;
  }, []);

  // Keep screen aligned with current role so neither role sees another role's screen
  useEffect(() => {
    if (role === 'driver') {
      if (!['driver', 'profile', 'settings'].includes(screen)) {
        setScreen('driver');
      }
    } else if (screen === 'driver') {
      setScreen('home');
    }
  }, [role, screen]);

  // Poll GET /api/van every 3 seconds while inside app
  useEffect(() => {
    if (stage !== 'app') return;
    let cancelled = false;
    const poll = async () => {
      try {
        const resp = await fetch('/api/van');
        if (resp.ok && !cancelled) {
          const data = (await resp.json()) as { van: VanState };
          setVan(data.van);
        }
      } catch {
        // ignore transient poll error
      }
    };
    void poll();
    const id = window.setInterval(poll, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [stage]);

  const selectedStop =
    PUNE_STOPS.find((s) => s.id === selectedStopId) ?? PUNE_STOPS[0];
  const selectedStopEtaMin = estimateHaversineEtaMinutes(
    van.lat,
    van.lng,
    selectedStop.lat,
    selectedStop.lng,
    van.speedKmh || 18
  );

  const buildArrivalAnnouncement = useCallback(
    (etaMin: number) => {
      if (language === 'mr') {
        return `सफ़ाई रथ सुमारे ${etaMin} मिनिटांत ${selectedStop.name} येथे पोहोचत आहे. कृपया ओला व सुका कचरा तयार ठेवा.`;
      }
      if (language === 'hi') {
        return `सफ़ाई रथ लगभग ${etaMin} मिनट में ${selectedStop.name} पहुँच रहा है। कृपया गीला और सूखा कचरा तैयार रखें।`;
      }
      return `Safai Rath is arriving at ${selectedStop.name} in about ${etaMin} minutes. Please keep wet and dry waste ready.`;
    },
    [language, selectedStop.name]
  );

  // Automatic arrival chime + voice alert when van crosses threshold
  useEffect(() => {
    if (!van.isLive || !soundUnlocked || !voiceAlerts) {
      if (!van.isLive) arrivalAlertFiredRef.current = false;
      return;
    }
    if (
      selectedStopEtaMin <= alertThresholdMin &&
      !arrivalAlertFiredRef.current
    ) {
      arrivalAlertFiredRef.current = true;
      playArrivalChime();
      void speakText(
        buildArrivalAnnouncement(selectedStopEtaMin),
        language,
        alertSpeed
      );
    } else if (selectedStopEtaMin > alertThresholdMin + 2) {
      arrivalAlertFiredRef.current = false;
    }
  }, [
    van.isLive,
    soundUnlocked,
    voiceAlerts,
    selectedStopEtaMin,
    alertThresholdMin,
    language,
    alertSpeed,
    buildArrivalAnnouncement,
  ]);

  // Automatically read aloud new driver delay/route messages for citizens
  useEffect(() => {
    if (stage !== 'app' || role !== 'citizen' || !voiceAlerts) return;
    if (!van.delayNote) {
      lastSpokenDelayKeyRef.current = null;
      return;
    }
    const textToRead = van.delayNote[language];
    if (!textToRead) return;
    const key = `${van.delayNote.createdAt}:${language}`;
    if (lastSpokenDelayKeyRef.current === key) return;
    lastSpokenDelayKeyRef.current = key;
    if (soundUnlocked) {
      playArrivalChime();
    }
    void speakText(
      `${t.driverNoticeBanner}: ${textToRead}`,
      language,
      alertSpeed
    );
  }, [
    stage,
    role,
    voiceAlerts,
    van.delayNote,
    language,
    alertSpeed,
    soundUnlocked,
    t.driverNoticeBanner,
  ]);

  const persistCurrentPrefs = useCallback(
    async (overrideRole?: UserRole, overrideAcc?: AccessibilityState) => {
      if (!firebaseUser) return;
      const acc = overrideAcc ?? accessibility;
      const prefs: UserPreferences = {
        displayName,
        email: firebaseUser.email || '',
        role: overrideRole ?? role,
        language,
        selectedStopId,
        voiceAlerts,
        alertSpeed,
        alertThresholdMin,
        darkMode: acc.darkMode,
        textSize: acc.textSize,
        highContrast: acc.highContrast,
        readableFont: acc.readableFont,
        reduceMotion: acc.reduceMotion,
      };
      await saveUserProfile(firebaseUser, prefs, !hasProfileInDb);
      setHasProfileInDb(true);
    },
    [
      firebaseUser,
      accessibility,
      displayName,
      role,
      language,
      selectedStopId,
      voiceAlerts,
      alertSpeed,
      alertThresholdMin,
      hasProfileInDb,
    ]
  );

  const handleCitizenGoogleSignIn = async (navigateHome = true) => {
    unlockAudio();
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
      setIsGuest(false);
      setSoundUnlocked(true);
      setRole('citizen');
      if (navigateHome) {
        setScreen('home');
        setStage('app');
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In could not complete.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCitizenGuestContinue = () => {
    unlockAudio();
    setAuthError(null);
    setIsGuest(true);
    setSoundUnlocked(true);
    setDisplayName(t.guestLabel);
    setRole('citizen');
    setScreen('home');
    setStage('app');
  };

  const handleDriverIdSignIn = async (
    driverId: string,
    optionalName?: string
  ) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const resp = await fetch('/api/driver/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driverId,
          driverName: optionalName,
        }),
      });
      const data = (await resp.json()) as {
        token?: string;
        driver?: { driverId: string; driverName: string; vanId: string };
        error?: string;
      };
      if (!resp.ok || !data.token || !data.driver) {
        setAuthError(data.error || t.driverIdError);
        return;
      }
      setDriverSession({
        driverId: data.driver.driverId,
        driverName: data.driver.driverName,
        vanId: data.driver.vanId,
        token: data.token,
      });
      setIsGuest(false);
      setDisplayName(data.driver.driverName);
      setRole('driver');
      setScreen('driver');
      setStage('app');
    } catch {
      setAuthError('Could not verify Government Driver ID.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDriverGuestContinue = () => {
    setAuthError(null);
    setDriverSession(null);
    setIsGuest(true);
    setDisplayName(t.guestDriverLabel);
    setRole('driver');
    setScreen('driver');
    setStage('app');
  };

  const handleSwitchRole = () => {
    const nextRole: UserRole = role === 'citizen' ? 'driver' : 'citizen';
    setRole(nextRole);
    setScreen(nextRole === 'driver' ? 'driver' : 'home');
    if (firebaseUser) {
      void persistCurrentPrefs(nextRole);
    }
  };

  const handleSignOut = async () => {
    if (firebaseUser) {
      await signOutUser();
    }
    setDriverSession(null);
    setIsGuest(false);
    setAuthError(null);
    setIsAdminAllowlisted(false);
    setDisplayName('Pune Neighbor');
    setScreen('home');
    setStage('signin');
  };

  const handleToggleDemoVan = async (start: boolean) => {
    const resp = await fetch('/api/van/demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: start ? 'start' : 'stop' }),
    });
    if (resp.ok) {
      const data = (await resp.json()) as { van: VanState };
      setVan(data.van);
    }
  };

  const handleUnlockSound = () => {
    unlockAudio();
    playArrivalChime();
    setSoundUnlocked(true);
  };

  const handleReadDriverNote = (text: string) => {
    unlockAudio();
    setSoundUnlocked(true);
    void speakText(`${t.driverNoticeBanner}: ${text}`, language, alertSpeed);
  };

  const handleTestAlert = () => {
    unlockAudio();
    setSoundUnlocked(true);
    playArrivalChime();
    void speakText(
      buildArrivalAnnouncement(selectedStopEtaMin),
      language,
      alertSpeed
    );
  };

  const handleUpdateAccessibility = (patch: Partial<AccessibilityState>) => {
    setAccessibility((prev) => {
      const next = { ...prev, ...patch };
      if (firebaseUser) {
        void persistCurrentPrefs(undefined, next);
      }
      return next;
    });
  };

  if (stage === 'splash' || !authReady) {
    return <SplashScreen t={t} />;
  }

  if (stage === 'language') {
    return (
      <LanguageScreen
        language={language}
        onSelectLanguage={setLanguage}
        onContinue={() =>
          setStage(firebaseUser || driverSession || isGuest ? 'app' : 'signin')
        }
        t={t}
      />
    );
  }

  if (stage === 'signin') {
    return (
      <SignInScreen
        t={t}
        authLoading={authLoading}
        authError={authError}
        isAdminAllowlisted={isAdminAllowlisted}
        onCitizenGoogleSignIn={() => void handleCitizenGoogleSignIn(true)}
        onCitizenGuestContinue={handleCitizenGuestContinue}
        onDriverIdSignIn={handleDriverIdSignIn}
        onDriverGuestContinue={handleDriverGuestContinue}
        onOpenDemoAdmin={() => {
          setRole('citizen');
          setScreen('demo-admin');
          setStage('app');
        }}
        onOpenWardAdmin={() => {
          setRole('citizen');
          setScreen('admin');
          setStage('app');
        }}
      />
    );
  }

  return (
    <AppShell
      t={t}
      screen={screen}
      onNavigate={setScreen}
      role={role}
      onSwitchRole={handleSwitchRole}
      onSignOut={() => void handleSignOut()}
      isAdminAllowlisted={isAdminAllowlisted}
      selectedStopId={selectedStopId}
      onSelectStop={setSelectedStopId}
      accessibility={accessibility}
      onUpdateAccessibility={handleUpdateAccessibility}
      quotaBannerVisible={quotaBannerVisible}
    >
      {screen === 'home' && role === 'citizen' && (
        <HomeView
          t={t}
          language={language}
          displayName={displayName}
          role={role}
          van={van}
          selectedStopId={selectedStopId}
          selectedStopEtaMin={selectedStopEtaMin}
          soundUnlocked={soundUnlocked}
          onUnlockSound={handleUnlockSound}
          onReadDriverNote={handleReadDriverNote}
          onNavigate={setScreen}
          onSwitchRole={handleSwitchRole}
          onSignOut={() => void handleSignOut()}
        />
      )}

      {screen === 'map' && role === 'citizen' && (
        <CitizenMapView
          t={t}
          language={language}
          van={van}
          bins={bins}
          selectedStopId={selectedStopId}
          onSelectStop={setSelectedStopId}
          onToggleDemoVan={handleToggleDemoVan}
          onReadDriverNote={handleReadDriverNote}
          onQuotaExceeded={() => setQuotaBannerVisible(true)}
        />
      )}

      {screen === 'bins' && role === 'citizen' && (
        <NearbyBinsView t={t} bins={bins} selectedStopId={selectedStopId} />
      )}

      {screen === 'driver' && role === 'driver' && (
        <DriverConsoleView
          t={t}
          language={language}
          driverName={displayName}
          driverSession={driverSession}
          driverAuthLoading={authLoading}
          driverAuthError={authError}
          onDriverIdSignIn={handleDriverIdSignIn}
          onClearDriverSession={() => {
            setDriverSession(null);
            setDisplayName(t.guestDriverLabel);
          }}
          van={van}
          onVanUpdated={setVan}
          onSwitchRole={handleSwitchRole}
          onSignOut={() => void handleSignOut()}
        />
      )}

      {screen === 'ask' && role === 'citizen' && (
        <AskAssistantView
          t={t}
          language={language}
          selectedStopId={selectedStopId}
          alertSpeed={alertSpeed}
        />
      )}

      {screen === 'initiatives' && role === 'citizen' && (
        <InitiativesView t={t} language={language} />
      )}

      {screen === 'reports' && role === 'citizen' && (
        <ReportsView
          t={t}
          firebaseUser={firebaseUser}
          displayName={displayName}
          selectedStopId={selectedStopId}
          onTriggerGoogleSignIn={() => void handleCitizenGoogleSignIn(false)}
        />
      )}

      {screen === 'admin' && role === 'citizen' && isAdminAllowlisted && (
        <WardAdminView t={t} readOnlyDemo={false} />
      )}

      {screen === 'demo-admin' && role === 'citizen' && (
        <WardAdminView t={t} readOnlyDemo={true} />
      )}

      {screen === 'profile' && (
        <ProfileView
          t={t}
          firebaseUser={firebaseUser}
          driverSession={driverSession}
          isGuest={isGuest}
          role={role}
          displayName={displayName}
          onChangeDisplayName={setDisplayName}
          selectedStopId={selectedStopId}
          onSelectStop={setSelectedStopId}
          language={language}
          onChangeLanguage={setLanguage}
          onSavePreferences={() => persistCurrentPrefs()}
          onDriverIdSignIn={handleDriverIdSignIn}
          driverAuthLoading={authLoading}
          driverAuthError={authError}
          onNavigate={setScreen}
          onSwitchRole={handleSwitchRole}
          onSignOut={() => void handleSignOut()}
          onDeleteFirestoreData={async () => {
            if (!firebaseUser) return;
            await deleteUserProfileDoc(firebaseUser.uid);
            setHasProfileInDb(false);
          }}
        />
      )}

      {screen === 'settings' && (
        <SettingsView
          t={t}
          voiceAlerts={voiceAlerts}
          onChangeVoiceAlerts={setVoiceAlerts}
          alertSpeed={alertSpeed}
          onChangeAlertSpeed={setAlertSpeed}
          alertThresholdMin={alertThresholdMin}
          onChangeAlertThreshold={setAlertThresholdMin}
          onTestAlert={handleTestAlert}
          accessibility={accessibility}
          onUpdateAccessibility={handleUpdateAccessibility}
          onSavePreferences={() => persistCurrentPrefs()}
          onNavigate={setScreen}
        />
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SafaiRathApp />
    </ErrorBoundary>
  );
}
