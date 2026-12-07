import React, { useEffect, useRef, useState } from 'react';
import { Compass, ExternalLink, MapPin, Navigation, RefreshCw } from 'lucide-react';
import { haversineKm, KERALA_DISTRICTS, KERALA_TOWNS, tr } from '../data/keralaData';
import { LangIndex } from '../types';

interface NearbyLocatorProps {
  lang: LangIndex;
  onLocationUpdated?: (coords: { lat: number; lng: number; acc: number }) => void;
}

interface FixState {
  lat: number;
  lng: number;
  acc: number;
  final: boolean;
}

export const NearbyLocator: React.FC<NearbyLocatorProps> = ({ lang, onLocationUpdated }) => {
  const [fix, setFix] = useState<FixState | null>(null);
  const [locating, setLocating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const watchIdRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const bestFixRef = useRef<GeolocationPosition | null>(null);

  const stopWatch = () => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setLocating(false);
  };

  useEffect(() => {
    return () => stopWatch();
  }, []);

  const applyPosition = (pos: GeolocationPosition, isFinal: boolean) => {
    const next: FixState = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      acc: Math.round(pos.coords.accuracy),
      final: isFinal,
    };
    setFix(next);
    onLocationUpdated?.({ lat: next.lat, lng: next.lng, acc: next.acc });
  };

  const handleDetectGps = () => {
    stopWatch();
    setErrorMsg('');
    bestFixRef.current = null;

    if (!('geolocation' in navigator)) {
      setErrorMsg(tr('locationBlocked', lang));
      return;
    }

    setLocating(true);
    const startedAt = Date.now();

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        if (!bestFixRef.current || pos.coords.accuracy < bestFixRef.current.coords.accuracy) {
          bestFixRef.current = pos;
        }
        const best = bestFixRef.current;
        const done = best.coords.accuracy <= 20 || Date.now() - startedAt > 25000;
        applyPosition(best, done);
        if (done) stopWatch();
      },
      () => {
        stopWatch();
        setErrorMsg(tr('locationBlocked', lang));
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 }
    );

    timeoutRef.current = window.setTimeout(() => {
      if (bestFixRef.current) {
        applyPosition(bestFixRef.current, true);
      }
      stopWatch();
    }, 26000);
  };

  const handlePickDistrict = (district: string) => {
    setSelectedDistrict(district);
    stopWatch();
    setErrorMsg('');
    if (!district) return;
    const match =
      KERALA_TOWNS.find((town) => town.name === district) ||
      KERALA_TOWNS.find((town) => town.name.startsWith(district.slice(0, 6)));
    if (match) {
      const next: FixState = { lat: match.lat, lng: match.lng, acc: 5000, final: true };
      setFix(next);
      onLocationUpdated?.({ lat: next.lat, lng: next.lng, acc: next.acc });
    }
  };

  const inKerala =
    fix && fix.lat > 8.1 && fix.lat < 12.85 && fix.lng > 74.8 && fix.lng < 77.5;

  const qualityLabel = fix
    ? fix.acc <= 30
      ? tr('gpsExcellent', lang)
      : fix.acc <= 100
      ? tr('gpsFair', lang)
      : tr('gpsLow', lang)
    : '';

  const nearestTowns = fix
    ? KERALA_TOWNS.map((town) => ({
        ...town,
        km: haversineKm(fix.lat, fix.lng, town.lat, town.lng),
      }))
        .sort((a, b) => a.km - b.km)
        .slice(0, 6)
    : [];

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-[#9d174d]/20 bg-white/65 p-5 backdrop-blur-xl sm:p-6 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
              📍 {tr('navNearby', lang)} · Akshaya Centres
            </h2>
            <p className="mt-1 text-sm text-[#4a5585] dark:text-[#c7ccec]">
              High-accuracy GPS triangulation &amp; district lookup with direct Android Maps intents.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDetectGps}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1b2a6b]/95 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#131e52] whitespace-nowrap shrink-0 dark:bg-[#be185d]/90 dark:text-white dark:hover:bg-[#9d174d]"
          >
            <Compass className="h-4 w-4 shrink-0" />
            <span>{tr('detectGps', lang)}</span>
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="district-locator"
              className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]"
            >
              {tr('selectDistrict', lang)}
            </label>
            <select
              id="district-locator"
              value={selectedDistrict}
              onChange={(e) => handlePickDistrict(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 py-2 text-sm font-medium text-[#0a1128] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/50 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
            >
              <option value="">—</option>
              {KERALA_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <a
              href="https://akshaya.kerala.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#9d174d]/30 bg-[#9d174d]/12 px-4 py-2 text-sm font-semibold text-[#831843] backdrop-blur-md transition-colors hover:bg-[#9d174d]/20 dark:border-[#be185d]/45 dark:bg-[#9d174d]/28 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/45"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>{tr('officialSite', lang)}</span>
            </a>
          </div>
        </div>

        {locating && !fix && (
          <p className="mt-4 text-sm font-medium text-[#9d174d] dark:text-[#f472b6]">
            {tr('findingGps', lang)}
          </p>
        )}

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-amber-300/60 bg-amber-50/75 p-3.5 text-sm font-medium text-amber-900 backdrop-blur-md dark:border-amber-700/50 dark:bg-amber-950/50 dark:text-amber-200">
            {errorMsg}
          </div>
        )}

        {fix && (
          <div className="mt-5 border-t border-[#9d174d]/15 pt-5 dark:border-[#be185d]/25">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#0f1a3a] tabular-nums dark:text-[#fce7f3]">
                  {tr('accuracyLabel', lang)}: ±{fix.acc} m
                </p>
                <p className="text-xs text-[#4a5585] dark:text-[#c7ccec]">
                  {fix.final ? qualityLabel : tr('findingGps', lang)}
                </p>
              </div>
              <p className="font-mono-tabular text-xs text-[#4a5585] dark:text-[#c7ccec]">
                {fix.lat.toFixed(5)}, {fix.lng.toFixed(5)}
              </p>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#9d174d]/15 dark:bg-[#1a245c]">
              <div
                className="h-full bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] transition-all duration-300 dark:from-[#3b82f6] dark:to-[#db2777]"
                style={{ width: `${Math.max(8, Math.min(100, 100 - fix.acc / 3))}%` }}
              />
            </div>

            {!inKerala && (
              <p className="mt-3 text-xs font-semibold text-amber-700 dark:text-amber-300">
                {tr('outsideKerala', lang)}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={`https://www.google.com/maps/search/Akshaya+Kendram+e-centre/@${fix.lat},${fix.lng},16z`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9d174d] px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#831843] dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
              >
                <MapPin className="h-4 w-4 shrink-0" />
                <span>{tr('mapsAtSpot', lang)}</span>
              </a>
              <a
                href={`geo:${fix.lat},${fix.lng}?q=Akshaya+centre`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#9d174d]/30 bg-[#9d174d]/12 px-4 py-2 text-sm font-semibold text-[#831843] backdrop-blur-md hover:bg-[#9d174d]/20 dark:border-[#be185d]/45 dark:bg-[#9d174d]/28 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/45"
              >
                <Navigation className="h-4 w-4 shrink-0" />
                <span>{tr('androidMaps', lang)}</span>
              </a>
              <button
                type="button"
                onClick={handleDetectGps}
                aria-label="Refresh GPS"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#1b2a6b]/20 bg-white/60 px-3 text-[#1b2a6b] backdrop-blur-md hover:bg-[#9d174d]/12 dark:border-[#be185d]/35 dark:bg-[#0a1030]/65 dark:text-[#f472b6] dark:hover:bg-[#9d174d]/30"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {nearestTowns.length > 0 && fix && (
        <div className="space-y-3">
          <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
            {tr('nearestTowns', lang)}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {nearestTowns.map((town) => (
              <div
                key={town.name}
                className="flex flex-col justify-between rounded-2xl border border-[#9d174d]/20 bg-white/65 p-4 backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="font-semibold text-[#0f1a3a] dark:text-[#fce7f3]">{town.name}</h4>
                  <span className="font-mono-tabular text-sm font-bold text-[#9d174d] dark:text-[#f472b6]">
                    {town.km < 1 ? `${Math.round(town.km * 1000)} m` : `${town.km.toFixed(1)} km`}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${fix.lat},${fix.lng}&destination=${town.lat},${town.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#9d174d]/25 bg-white/55 px-3 py-1.5 text-xs font-semibold text-[#1b2a6b] backdrop-blur-md hover:bg-[#9d174d]/12 dark:border-[#be185d]/35 dark:bg-white/5 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/30"
                  >
                    {tr('directions', lang)}
                  </a>
                  <a
                    href={`https://www.google.com/maps/search/Akshaya+Kendram/@${town.lat},${town.lng},15z`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#9d174d]/25 bg-white/55 px-3 py-1.5 text-xs font-semibold text-[#1b2a6b] backdrop-blur-md hover:bg-[#9d174d]/12 dark:border-[#be185d]/35 dark:bg-white/5 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/30"
                  >
                    Akshaya Centres
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
