import React, { useMemo, useState } from 'react';
import { Compass, ExternalLink, MapPin, Navigation } from 'lucide-react';
import {
  PUNE_STOPS,
  findNearestBin,
  haversineDistanceKm,
  type BinType,
  type WasteBin,
} from '../data/puneSeed';
import type { TranslationPack } from '../translations';

export function NearbyBinsView({
  t,
  bins,
  selectedStopId,
}: {
  t: TranslationPack;
  bins: WasteBin[];
  selectedStopId: string;
}) {
  const [filter, setFilter] = useState<BinType | 'all'>('all');
  const [coords, setCoords] = useState<{
    lat: number;
    lng: number;
    fromGps: boolean;
  } | null>(null);
  const [locating, setLocating] = useState(false);

  const selectedStop =
    PUNE_STOPS.find((s) => s.id === selectedStopId) ?? PUNE_STOPS[0];

  const refLocation = coords ?? {
    lat: selectedStop.lat,
    lng: selectedStop.lng,
    fromGps: false,
  };

  const handleFindNearest = () => {
    if (!navigator.geolocation) {
      setCoords({
        lat: selectedStop.lat,
        lng: selectedStop.lng,
        fromGps: false,
      });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          fromGps: true,
        });
        setLocating(false);
      },
      () => {
        setCoords({
          lat: selectedStop.lat,
          lng: selectedStop.lng,
          fromGps: false,
        });
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const nearest = useMemo(
    () => findNearestBin(refLocation.lat, refLocation.lng, filter, bins),
    [refLocation.lat, refLocation.lng, filter, bins]
  );

  const sortedBins = useMemo(() => {
    const list =
      filter === 'all' ? bins : bins.filter((b) => b.type === filter);
    return list
      .map((b) => {
        const km = haversineDistanceKm(
          refLocation.lat,
          refLocation.lng,
          b.lat,
          b.lng
        );
        return {
          ...b,
          distanceKm: km,
          distanceMeters: Math.round(km * 1000),
        };
      })
      .sort((a, b) => a.distanceMeters - b.distanceMeters);
  }, [bins, filter, refLocation.lat, refLocation.lng]);

  const filterChips: Array<{ id: BinType | 'all'; label: string }> = [
    { id: 'all', label: t.binFilterAll },
    { id: 'general', label: t.binFilterGeneral },
    { id: 'wet', label: t.binFilterWet },
    { id: 'dry', label: t.binFilterDry },
    { id: 'e-waste', label: t.binFilterEwaste },
  ];

  const typeLabel = (type: BinType) => {
    if (type === 'wet') return t.binFilterWet;
    if (type === 'dry') return t.binFilterDry;
    if (type === 'e-waste') return t.binFilterEwaste;
    return t.binFilterGeneral;
  };

  return (
    <div className="space-y-4">
      <section className="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-editorial text-2xl font-bold">
              {t.tileNearbyBins}
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {refLocation.fromGps
                ? t.usingGps
                : `${t.usingStopFallback}: ${selectedStop.name}`}
            </p>
          </div>

          <button
            type="button"
            disabled={locating}
            onClick={handleFindNearest}
            className="min-h-[44px] px-4 rounded-2xl bg-[#1f7a4f] hover:bg-[#23895a] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shrink-0 transition-colors"
          >
            <Compass className="w-4 h-4" />
            <span>{locating ? '...' : t.findNearestBtn}</span>
          </button>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-2">
          {filterChips.map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#1f7a4f] text-white'
                    : 'bg-white/65 dark:bg-emerald-950/45 border border-[var(--border-hairline)] hover:border-[#1f7a4f]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Nearest Highlight */}
        {nearest && (
          <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[#1f7a4f] dark:text-[#34b378]">
                {typeLabel(nearest.bin.type)} · {nearest.distanceMeters} m
              </div>
              <div className="font-bold text-base">{nearest.bin.name}</div>
              <div className="text-xs text-[var(--text-secondary)]">
                {nearest.bin.landmark} · {nearest.bin.hours}
              </div>
            </div>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${nearest.bin.lat},${nearest.bin.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-4 rounded-xl bg-[#1f7a4f] hover:bg-[#23895a] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition-colors"
            >
              <Navigation className="w-4 h-4" />
              <span>{t.openDirections}</span>
            </a>
          </div>
        )}
      </section>

      {/* All Matching Pune Bins */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {sortedBins.map((bin) => (
          <article
            key={bin.id}
            className="glass-panel rounded-2xl p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                <span className="font-semibold text-[#1f7a4f] dark:text-[#34b378]">
                  {typeLabel(bin.type)} · {bin.area}
                </span>
                <span className="font-mono-tabular font-bold">
                  {bin.distanceKm < 1
                    ? `${bin.distanceMeters} m`
                    : `${bin.distanceKm.toFixed(2)} km`}
                </span>
              </div>
              <h2 className="font-bold text-base">{bin.name}</h2>
              <p className="text-xs text-[var(--text-secondary)] flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  {bin.landmark} · {bin.hours}
                </span>
              </p>
            </div>

            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${bin.lat},${bin.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-3.5 rounded-xl bg-emerald-900/10 dark:bg-emerald-100/10 hover:bg-emerald-900/15 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>{t.openDirections}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </article>
        ))}
      </section>
    </div>
  );
}
