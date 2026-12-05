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
      <div className="rounded-2xl border border-[#efd0de] bg-white p-5 sm:p-6 dark:border-[#2a3478] dark:bg-[#141c4a]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
              📍 {tr('navNearby', lang)} · Akshaya Centres
            </h2>
            <p className="mt-1 text-sm text-[#525c8a] dark:text-[#b5bce0]">
              High-accuracy GPS triangulation &amp; district lookup with direct Android Maps intents.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDetectGps}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1b2a6b] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#131e52] whitespace-nowrap shrink-0 dark:bg-[#f7a9c8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
          >
            <Compass className="h-4 w-4 shrink-0" />
            <span>{tr('detectGps', lang)}</span>
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="district-locator"
              className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]"
            >
              {tr('selectDistrict', lang)}
            </label>
            <select
              id="district-locator"
              value={selectedDistrict}
              onChange={(e) => handlePickDistrict(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#e8bfd1] bg-white px-3.5 py-2 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#2a3478] dark:bg-[#0e153b] dark:text-[#fdeef3]"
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
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#f2c4d6] bg-[#fbdce7] px-4 py-2 text-sm font-semibold text-[#1b2a6b] transition-colors hover:bg-[#f7c8d9] dark:border-[#3a4696] dark:bg-[#232d6b] dark:text-[#f7a9c8] dark:hover:bg-[#2e3a85]"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>{tr('officialSite', lang)}</span>
            </a>
          </div>
        </div>

        {locating && !fix && (
          <p className="mt-4 text-sm font-medium text-[#c82d63] dark:text-[#ff7aa8]">
            {tr('findingGps', lang)}
          </p>
        )}

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm font-medium text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
            {errorMsg}
          </div>
        )}

        {fix && (
          <div className="mt-5 border-t border-[#efd0de] pt-5 dark:border-[#2a3478]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#0f1a3a] tabular-nums dark:text-[#fdeef3]">
                  {tr('accuracyLabel', lang)}: ±{fix.acc} m
                </p>
                <p className="text-xs text-[#525c8a] dark:text-[#b5bce0]">
                  {fix.final ? qualityLabel : tr('findingGps', lang)}
                </p>
              </div>
              <p className="font-mono-tabular text-xs text-[#525c8a] dark:text-[#b5bce0]">
                {fix.lat.toFixed(5)}, {fix.lng.toFixed(5)}
              </p>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#fbdce7] dark:bg-[#232d6b]">
              <div
                className="h-full bg-gradient-to-r from-[#1b2a6b] to-[#e8467c] transition-all duration-300 dark:from-[#f7a9c8] dark:to-[#ff7aa8]"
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
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#d93b75] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c02d63] dark:bg-[#ff7aa8] dark:text-[#0a1030]"
              >
                <MapPin className="h-4 w-4 shrink-0" />
                <span>{tr('mapsAtSpot', lang)}</span>
              </a>
              <a
                href={`geo:${fix.lat},${fix.lng}?q=Akshaya+centre`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#f2c4d6] bg-[#fbdce7] px-4 py-2 text-sm font-semibold text-[#1b2a6b] hover:bg-[#f7c8d9] dark:border-[#3a4696] dark:bg-[#232d6b] dark:text-[#f7a9c8]"
              >
                <Navigation className="h-4 w-4 shrink-0" />
                <span>{tr('androidMaps', lang)}</span>
              </a>
              <button
                type="button"
                onClick={handleDetectGps}
                aria-label="Refresh GPS"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#e8bfd1] bg-white px-3 text-[#1b2a6b] hover:bg-[#fbdce7] dark:border-[#2a3478] dark:bg-[#0e153b] dark:text-[#f7a9c8]"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {nearestTowns.length > 0 && fix && (
        <div className="space-y-3">
          <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
            {tr('nearestTowns', lang)}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {nearestTowns.map((town) => (
              <div
                key={town.name}
                className="flex flex-col justify-between rounded-2xl border border-[#efd0de] bg-white p-4 dark:border-[#2a3478] dark:bg-[#141c4a]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="font-semibold text-[#0f1a3a] dark:text-[#fdeef3]">{town.name}</h4>
                  <span className="font-mono-tabular text-sm font-bold text-[#c82d63] dark:text-[#ff7aa8]">
                    {town.km < 1 ? `${Math.round(town.km * 1000)} m` : `${town.km.toFixed(1)} km`}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${fix.lat},${fix.lng}&destination=${town.lat},${town.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#f2c4d6] px-3 py-1.5 text-xs font-semibold text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#2a3478] dark:text-[#f7a9c8] dark:hover:bg-[#232d6b]"
                  >
                    {tr('directions', lang)}
                  </a>
                  <a
                    href={`https://www.google.com/maps/search/Akshaya+Kendram/@${town.lat},${town.lng},15z`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#f2c4d6] px-3 py-1.5 text-xs font-semibold text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#2a3478] dark:text-[#f7a9c8] dark:hover:bg-[#232d6b]"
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
