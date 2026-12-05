/// <reference types="google.maps" />
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  Play,
  Square,
  Trash2,
  Truck,
  Volume2,
} from 'lucide-react';
import {
  PUNE_CENTER,
  PUNE_STOPS,
  estimateHaversineEtaMinutes,
  type LanguageCode,
  type PuneStop,
  type VanState,
  type WasteBin,
} from '../data/puneSeed';
import type { TranslationPack } from '../translations';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

function RouteOverlay({
  origin,
  destination,
  onRouteEta,
  onQuotaExceeded,
}: {
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
  onRouteEta: (etaMinutes: number | null, distanceMeters: number | null) => void;
  onQuotaExceeded: () => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ReturnType<typeof google.maps.routes.Route.computeRoutes>;
  } | null>(null);
  const onRouteEtaRef = useRef(onRouteEta);
  const onQuotaRef = useRef(onQuotaExceeded);

  useEffect(() => {
    onRouteEtaRef.current = onRouteEta;
    onQuotaRef.current = onQuotaExceeded;
  });

  // Quantize origin slightly (~100m) so polling every 3s doesn't spam Routes API on tiny movements
  const originLatQ = Number(origin.lat.toFixed(3));
  const originLngQ = Number(origin.lng.toFixed(3));
  const destLatQ = Number(destination.lat.toFixed(4));
  const destLngQ = Number(destination.lng.toFixed(4));
  const requestKey = `${originLatQ},${originLngQ}->${destLatQ},${destLngQ}`;

  useEffect(() => {
    if (!routesLib || !map) return;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    let activePromise: ReturnType<typeof google.maps.routes.Route.computeRoutes>;

    if (inFlightRef.current?.key === requestKey) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      const req: google.maps.routes.ComputeRoutesRequest = {
        origin: { lat: originLatQ, lng: originLngQ },
        destination: { lat: destLatQ, lng: destLngQ },
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis'],
      };
      activePromise = routesLib.Route.computeRoutes(req);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    activePromise
      .then((response) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) inFlightRef.current = null;
        lastFetchedKeyRef.current = requestKey;
        const primary = response.routes?.[0];
        if (!primary) {
          onRouteEtaRef.current(null, null);
          return;
        }
        const lines = primary.createPolylines();
        lines.forEach((line) => {
          line.setOptions({
            strokeColor: '#1f7a4f',
            strokeWeight: 5,
            strokeOpacity: 0.85,
          });
          line.setMap(map);
        });
        polylinesRef.current = lines;

        const mins =
          typeof primary.durationMillis === 'number'
            ? Math.max(1, Math.round(primary.durationMillis / 60000))
            : null;
        onRouteEtaRef.current(mins, primary.distanceMeters ?? null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) inFlightRef.current = null;
        lastFetchedKeyRef.current = requestKey;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          onQuotaRef.current();
        }
        onRouteEtaRef.current(null, null);
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, requestKey, originLatQ, originLngQ, destLatQ, destLngQ]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

function SelectableMarker({
  position,
  title,
  children,
  onSelect,
}: {
  position: { lat: number; lng: number };
  title: string;
  children: React.ReactNode;
  onSelect: (marker: google.maps.marker.AdvancedMarkerElement) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  return (
    <AdvancedMarker
      ref={markerRef}
      position={position}
      title={title}
      onClick={() => {
        if (marker) onSelect(marker);
      }}
    >
      {children}
    </AdvancedMarker>
  );
}

export function CitizenMapView({
  t,
  language,
  van,
  bins,
  selectedStopId,
  onSelectStop,
  onToggleDemoVan,
  onReadDriverNote,
  onQuotaExceeded,
}: {
  t: TranslationPack;
  language: LanguageCode;
  van: VanState;
  bins: WasteBin[];
  selectedStopId: string;
  onSelectStop: (stopId: string) => void;
  onToggleDemoVan: (start: boolean) => Promise<void>;
  onReadDriverNote: (text: string) => void;
  onQuotaExceeded: () => void;
}) {
  const [showBins, setShowBins] = useState(true);
  const [demoBusy, setDemoBusy] = useState(false);
  const [routesEtaMin, setRoutesEtaMin] = useState<number | null>(null);
  const [routesDistM, setRoutesDistM] = useState<number | null>(null);
  const [infoAnchor, setInfoAnchor] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [infoPayload, setInfoPayload] = useState<{
    title: string;
    subtitle: string;
  } | null>(null);

  const selectedStop: PuneStop =
    PUNE_STOPS.find((s) => s.id === selectedStopId) ?? PUNE_STOPS[0];

  const haversineEta = estimateHaversineEtaMinutes(
    van.lat,
    van.lng,
    selectedStop.lat,
    selectedStop.lng,
    van.speedKmh || 18
  );
  const displayEta = routesEtaMin ?? haversineEta;

  const handleRouteEta = useCallback(
    (etaMin: number | null, distM: number | null) => {
      setRoutesEtaMin(etaMin);
      setRoutesDistM(distM);
    },
    []
  );

  const handleDemoClick = async () => {
    setDemoBusy(true);
    try {
      await onToggleDemoVan(van.mode !== 'demo');
    } finally {
      setDemoBusy(false);
    }
  };

  const delayBannerText = van.delayNote ? van.delayNote[language] : null;

  return (
    <div className="space-y-4">
      {/* Stop selector + Demo controls */}
      <section className="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex-1 min-w-0">
            <label
              htmlFor="my-stop-select"
              className="block text-xs font-semibold text-[var(--text-secondary)] mb-1"
            >
              {t.myStopLabel}
            </label>
            <select
              id="my-stop-select"
              value={selectedStopId}
              onChange={(e) => {
                setRoutesEtaMin(null);
                setRoutesDistM(null);
                onSelectStop(e.target.value);
              }}
              className="w-full min-h-[44px] rounded-xl px-3 bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] text-sm font-semibold outline-none focus:border-[#1f7a4f]"
            >
              {PUNE_STOPS.map((stop) => (
                <option key={stop.id} value={stop.id}>
                  {stop.name} ({stop.scheduleLabel})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-1 sm:pt-0">
            <div className="text-left sm:text-right">
              <div className="text-[11px] text-[var(--text-secondary)]">
                {t.liveEtaLabel}
              </div>
              <div className="font-mono-tabular text-xl font-bold text-[#1f7a4f] dark:text-[#34b378] leading-tight">
                {displayEta} {t.minutesAway}
              </div>
              {routesDistM !== null && (
                <div className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                  {(routesDistM / 1000).toFixed(1)} km
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            disabled={demoBusy}
            onClick={handleDemoClick}
            className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors ${
              van.mode === 'demo'
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-[#1f7a4f] text-white hover:bg-[#23895a]'
            }`}
          >
            {van.mode === 'demo' ? (
              <>
                <Square className="w-4 h-4" />
                <span>{t.stopDemoVan}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>{t.startDemoVan}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowBins((v) => !v)}
            className={`min-h-[42px] px-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-colors ${
              showBins
                ? 'bg-[#1f7a4f]/12 border-[#1f7a4f]/40 text-[#1f7a4f] dark:text-[#34b378]'
                : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
            }`}
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.showBinsOnMap}</span>
          </button>
        </div>

        {van.mode === 'driver' && (
          <div className="flex items-center justify-between gap-2 text-xs text-[#1f7a4f] dark:text-[#34b378] font-medium">
            <span>
              {van.driverId
                ? `${van.driverName || 'Driver'} · ID ${van.driverId}`
                : van.driverName || t.guestDriverLabel}
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
              {van.vanId}
            </span>
          </div>
        )}

        {!van.isLive && (
          <p className="text-xs text-[var(--text-secondary)]">
            {t.noActiveRouteHint}
          </p>
        )}
      </section>

      {/* Driver Delay Notice Banner */}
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

      {/* Interactive Google Map */}
      <section className="glass-panel rounded-3xl overflow-hidden shadow-lg">
        {MAPS_API_KEY ? (
          <div className="w-full h-[350px] sm:h-[450px]">
            <APIProvider apiKey={MAPS_API_KEY} libraries={['marker', 'routes']}>
              <GoogleMap
                mapId="DEMO_MAP_ID"
                defaultCenter={PUNE_CENTER}
                defaultZoom={14}
                gestureHandling="greedy"
                disableDefaultUI={false}
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                style={{ width: '100%', height: '100%' }}
              >
                <RouteOverlay
                  origin={{ lat: van.lat, lng: van.lng }}
                  destination={{ lat: selectedStop.lat, lng: selectedStop.lng }}
                  onRouteEta={handleRouteEta}
                  onQuotaExceeded={onQuotaExceeded}
                />

                {/* Live Van Marker */}
                <SelectableMarker
                  position={{ lat: van.lat, lng: van.lng }}
                  title={`Safai Rath (${van.vanId})`}
                  onSelect={(marker) => {
                    setInfoAnchor(marker);
                    setInfoPayload({
                      title: van.driverId
                        ? `${t.appName} (${van.driverId})`
                        : `${t.appName} (${van.vanId})`,
                      subtitle: `${van.isLive ? t.vanLive : t.vanIdle} · ${displayEta} ${t.minutesAway}`,
                    });
                  }}
                >
                  <div className="w-10 h-10 rounded-full bg-[#1f7a4f] text-white border-2 border-white shadow-lg flex items-center justify-center">
                    <Truck className="w-5 h-5" />
                  </div>
                </SelectableMarker>

                {/* 6 Pune Route Stops */}
                {PUNE_STOPS.map((stop) => {
                  const isMine = stop.id === selectedStopId;
                  return (
                    <SelectableMarker
                      key={stop.id}
                      position={{ lat: stop.lat, lng: stop.lng }}
                      title={stop.name}
                      onSelect={(marker) => {
                        setInfoAnchor(marker);
                        setInfoPayload({
                          title: stop.name,
                          subtitle: `${stop.area} · ${stop.scheduleLabel}`,
                        });
                      }}
                    >
                      <div
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold shadow-md border ${
                          isMine
                            ? 'bg-emerald-950 text-white border-emerald-300'
                            : 'bg-white text-emerald-950 border-emerald-700/30'
                        }`}
                      >
                        {stop.order}. {stop.area}
                      </div>
                    </SelectableMarker>
                  );
                })}

                {/* Toggleable Bin Markers */}
                {showBins &&
                  bins.map((bin) => (
                    <SelectableMarker
                      key={bin.id}
                      position={{ lat: bin.lat, lng: bin.lng }}
                      title={bin.name}
                      onSelect={(marker) => {
                        setInfoAnchor(marker);
                        setInfoPayload({
                          title: bin.name,
                          subtitle: `${bin.type.toUpperCase()} · ${bin.landmark}`,
                        });
                      }}
                    >
                      <div className="w-7 h-7 rounded-full bg-teal-700 text-white border-2 border-white shadow flex items-center justify-center">
                        <Trash2 className="w-3.5 h-3.5" />
                      </div>
                    </SelectableMarker>
                  ))}

                {infoAnchor && infoPayload && (
                  <InfoWindow
                    anchor={infoAnchor}
                    onCloseClick={() => {
                      setInfoAnchor(null);
                      setInfoPayload(null);
                    }}
                  >
                    <div className="text-slate-900 p-1 max-w-[200px]">
                      <div className="font-bold text-xs">{infoPayload.title}</div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        {infoPayload.subtitle}
                      </div>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            </APIProvider>
          </div>
        ) : (
          <div className="p-6 text-center space-y-2">
            <p className="text-sm font-semibold">
              Pune Corridor Route ({PUNE_STOPS[0].area} → {PUNE_STOPS[5].area})
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Van coordinates: {van.lat.toFixed(4)}, {van.lng.toFixed(4)} · ETA{' '}
              {displayEta} min
            </p>
          </div>
        )}
      </section>

      {/* Stop Sequence Strip */}
      <section className="glass-panel rounded-3xl p-4 space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {PUNE_STOPS.map((stop) => {
            const eta = estimateHaversineEtaMinutes(
              van.lat,
              van.lng,
              stop.lat,
              stop.lng,
              van.speedKmh || 18
            );
            const active = stop.id === selectedStopId;
            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => onSelectStop(stop.id)}
                className={`min-h-[52px] px-3.5 py-2.5 rounded-2xl text-left flex items-center justify-between border transition-colors ${
                  active
                    ? 'bg-[#1f7a4f] text-white border-[#1f7a4f]'
                    : 'bg-white/55 dark:bg-emerald-950/35 border-[var(--border-hairline)] hover:border-[#1f7a4f]/50'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="text-xs font-bold truncate">
                    {stop.order}. {stop.name}
                  </div>
                  <div
                    className={`text-[11px] ${
                      active ? 'text-emerald-100' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {stop.scheduleLabel}
                  </div>
                </div>
                <div className="font-mono-tabular text-xs font-bold shrink-0">
                  {eta}m
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
