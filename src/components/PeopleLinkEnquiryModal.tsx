import React, { useEffect, useState } from 'react';
import { collection, getDocs, limit, query, setDoc, doc, where } from 'firebase/firestore';
import { Compass, Loader2, MapPin, Send, X, CheckCircle2 } from 'lucide-react';
import { AKSHAYA_SERVICES, haversineKm, tr } from '../data/keralaData';
import { db } from '../firebase';
import { LangIndex } from '../types';
import {
  GoogleTypingBar,
  GoogleTypingInput,
  GoogleTypingTextarea,
} from './GoogleTypingField';

export interface PublicCentre {
  centreId: string;
  centerCode: string;
  centerName: string;
  centerPlace: string;
  district: string;
  address: string;
  publicPhone: string;
  lat: number;
  lng: number;
  acceptingEnquiries: boolean;
}

interface PeopleLinkEnquiryModalProps {
  lang: LangIndex;
  isOpen: boolean;
  onClose: () => void;
  initialService?: string;
  initialSubject?: string;
}

export const PeopleLinkEnquiryModal: React.FC<PeopleLinkEnquiryModalProps> = ({
  lang,
  isOpen,
  onClose,
  initialService,
  initialSubject,
}) => {
  const [centres, setCentres] = useState<PublicCentre[]>([]);
  const [loadingCentres, setLoadingCentres] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);

  // Citizen form state
  const [citizenName, setCitizenName] = useState('');
  const [mobile, setMobile] = useState('');
  const [serviceName, setServiceName] = useState(initialService || AKSHAYA_SERVICES[0].names[0]);
  const [notes, setNotes] = useState(initialSubject || '');
  const [citizenPlace, setCitizenPlace] = useState('');

  // GPS & Centre routing state
  const [citizenLat, setCitizenLat] = useState<number | null>(null);
  const [citizenLng, setCitizenLng] = useState<number | null>(null);
  const [selectedCentreId, setSelectedCentreId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [successResult, setSuccessResult] = useState<{ centreName: string; distance: number | null } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // 1. Fetch active centres from Firestore on mount/open
  useEffect(() => {
    if (!isOpen) return;
    setSuccessResult(null);
    setErrorMsg('');
    setServiceName(initialService || AKSHAYA_SERVICES[0].names[0]);
    setNotes(initialSubject || '');

    const fetchCentres = async () => {
      setLoadingCentres(true);
      try {
        const q = query(
          collection(db, 'publicCentres'),
          where('acceptingEnquiries', '==', true),
          limit(100)
        );
        const snap = await getDocs(q);
        const list = snap.docs.map((d) => ({
          ...(d.data() as PublicCentre),
          centreId: d.data().centreId || d.id,
        }));
        setCentres(list);

        // If we have centres, trigger GPS lookup automatically
        detectGpsAndRoute(list);
      } catch (err) {
        console.warn('Unable to load publicCentres:', err);
        setErrorMsg('Unable to load active Akshaya centres right now. Please try again.');
      } finally {
        setLoadingCentres(false);
      }
    };

    void fetchCentres();
  }, [isOpen, initialService, initialSubject]);

  const detectGpsAndRoute = (loadedCentres: PublicCentre[]) => {
    if (!('geolocation' in navigator)) {
      if (loadedCentres.length > 0) {
        setSelectedCentreId(loadedCentres[0].centreId);
      }
      return;
    }

    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCitizenLat(lat);
        setCitizenLng(lng);
        setLocatingGps(false);

        if (loadedCentres.length === 0) return;

        // Calculate Haversine distance to each centre and pick nearest
        let nearestId = loadedCentres[0].centreId;
        let minKm = Infinity;

        loadedCentres.forEach((c) => {
          if (typeof c.lat === 'number' && typeof c.lng === 'number') {
            const dist = haversineKm(lat, lng, c.lat, c.lng);
            if (dist < minKm) {
              minKm = dist;
              nearestId = c.centreId;
            }
          }
        });

        setSelectedCentreId(nearestId);
      },
      () => {
        setLocatingGps(false);
        if (loadedCentres.length > 0) {
          setSelectedCentreId(loadedCentres[0].centreId);
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  // Compute sorted centres with distance from citizen GPS
  const centresWithDistance = centres.map((c) => {
    const dist =
      citizenLat !== null && citizenLng !== null && typeof c.lat === 'number' && typeof c.lng === 'number'
        ? haversineKm(citizenLat, citizenLng, c.lat, c.lng)
        : null;
    return { ...c, distanceKm: dist };
  }).sort((a, b) => {
    if (a.distanceKm === null) return 1;
    if (b.distanceKm === null) return -1;
    return a.distanceKm - b.distanceKm;
  });

  const selectedCentre =
    centresWithDistance.find((c) => c.centreId === selectedCentreId) || centresWithDistance[0] || null;

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCentre) {
      setErrorMsg('Please select a target Akshaya centre.');
      return;
    }
    if (!citizenName.trim() || !mobile.trim() || !serviceName.trim()) {
      setErrorMsg('Please fill in your name, mobile number, and service requirement.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const targetCentreId = selectedCentre.centreId;
      const enquiryRef = doc(collection(db, 'centres', targetCentreId, 'peopleEnquiries'));
      const enquiryId = enquiryRef.id;

      const payload = {
        citizenName: citizenName.trim().slice(0, 120),
        mobile: mobile.trim().slice(0, 20),
        serviceName: serviceName.trim().slice(0, 160),
        notes: notes.trim().slice(0, 500),
        citizenPlace: citizenPlace.trim().slice(0, 120),
        citizenLat: citizenLat,
        citizenLng: citizenLng,
        distanceKm: selectedCentre.distanceKm !== null ? Number(selectedCentre.distanceKm.toFixed(2)) : null,
        targetCentreId: targetCentreId,
        targetCentreCode: selectedCentre.centerCode || 'AKSHAYA',
        targetCentreName: selectedCentre.centerName || 'Akshaya Centre',
        source: 'peoples_app',
        status: 'new',
        linkedQueueToken: 0,
        staffNote: '',
        handledByUid: '',
        handledByName: '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await setDoc(enquiryRef, payload);

      setSuccessResult({
        centreName: selectedCentre.centerName,
        distance: selectedCentre.distanceKm,
      });
    } catch (err) {
      console.warn('People Link enquiry submit error:', err);
      setErrorMsg('Failed to submit enquiry. Please check network connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-[#9d174d]/35 bg-white/90 p-6 shadow-2xl backdrop-blur-2xl dark:border-[#be185d]/45 dark:bg-[#0b1236]/90 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl border border-[#9d174d]/25 bg-white/60 p-2 text-[#1b2a6b] backdrop-blur-md hover:bg-white dark:border-[#be185d]/35 dark:bg-[#0a1030]/60 dark:text-[#fbcfe8]"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-wrap items-center justify-between gap-3 pr-10">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9d174d] to-[#1b2a6b] text-white shadow-md">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#0f1a3a] dark:text-[#fce7f3]">
                {tr('brandShort', lang)} · {tr('findNearbyCta', lang)}
              </h2>
              <p className="text-xs text-[#4a5585] dark:text-[#c7ccec]">
                {tr('askHelpPrompt', lang)}
              </p>
            </div>
          </div>
          <GoogleTypingBar compact />
        </div>

        {successResult ? (
          <div className="mt-6 space-y-5 rounded-2xl border border-emerald-300/60 bg-emerald-50/80 p-6 text-center backdrop-blur-xl dark:border-emerald-800/50 dark:bg-emerald-950/50">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-bold text-emerald-900 dark:text-emerald-100">
              Enquiry Routed Successfully!
            </h3>
            <p className="text-sm text-emerald-800 dark:text-emerald-200">
              Your service request was securely transmitted to{' '}
              <strong className="font-semibold">{successResult.centreName}</strong>
              {successResult.distance !== null && ` (${successResult.distance.toFixed(1)} km away)`}. Akshaya staff will review and contact you shortly.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-emerald-800"
            >
              Done / Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitEnquiry} className="mt-6 space-y-4">
            {/* Nearest Centre Selection Banner */}
            <div className="rounded-2xl border border-[#9d174d]/25 bg-[#9d174d]/8 p-4 backdrop-blur-md dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#9d174d] dark:text-[#f472b6]">
                    🎯 Nearest Routed Akshaya Centre {locatingGps && '(Locating GPS…)'}
                  </p>
                  {loadingCentres ? (
                    <div className="mt-1 flex items-center gap-2 text-sm text-[#1b2a6b] dark:text-[#fce7f3]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Loading active Akshaya centres…</span>
                    </div>
                  ) : selectedCentre ? (
                    <div className="mt-1">
                      <p className="text-sm font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                        {selectedCentre.centerName} ({selectedCentre.centerCode})
                      </p>
                      <p className="text-xs text-[#4a5585] dark:text-[#c7ccec]">
                        {selectedCentre.centerPlace}, {selectedCentre.district} ·{' '}
                        {selectedCentre.distanceKm !== null
                          ? `${selectedCentre.distanceKm.toFixed(1)} km away`
                          : 'GPS location pending'}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
                      No active Akshaya centres found accepting enquiries.
                    </p>
                  )}
                </div>

                {centresWithDistance.length > 1 && (
                  <div className="shrink-0">
                    <label htmlFor="switch-centre" className="sr-only">Switch Centre</label>
                    <select
                      id="switch-centre"
                      value={selectedCentreId}
                      onChange={(e) => setSelectedCentreId(e.target.value)}
                      className="min-h-[38px] rounded-xl border border-[#9d174d]/35 bg-white px-3 text-xs font-bold text-[#0a1128] shadow-sm focus:border-[#9d174d] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/50 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d]"
                    >
                      {centresWithDistance.map((c) => (
                        <option key={c.centreId} value={c.centreId}>
                          Switch to: {c.centerName} {c.distanceKm !== null ? `(${c.distanceKm.toFixed(1)} km)` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
                {errorMsg}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Citizen Name *
                </label>
                <GoogleTypingInput
                  type="text"
                  required
                  maxLength={120}
                  value={citizenName}
                  onValueChange={setCitizenName}
                  placeholder="Your full name"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/50 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Mobile Number * (7–20 digits)
                </label>
                <input
                  type="tel"
                  required
                  maxLength={20}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/50 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Service Name *
                </label>
                <select
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-sm font-medium text-[#0a1128] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/50 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                >
                  {AKSHAYA_SERVICES.map((s) => (
                    <option key={s.id} value={s.names[0]}>
                      {s.emoji} {s.names[lang]}
                    </option>
                  ))}
                  <option value="General Public Enquiry">🤝 General Public Enquiry</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Citizen Place / Ward (max 120 chars)
                </label>
                <GoogleTypingInput
                  type="text"
                  maxLength={120}
                  value={citizenPlace}
                  onValueChange={setCitizenPlace}
                  placeholder="Village / Town / Panchayat"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/50 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                Notes / Requirements (max 500 chars)
              </label>
              <GoogleTypingTextarea
                rows={3}
                maxLength={500}
                value={notes}
                onValueChange={setNotes}
                placeholder="Describe your enquiry, certificate details, or home assistance request…"
                className="mt-1 w-full rounded-xl border border-[#9d174d]/30 bg-white p-3.5 text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/50 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl border border-[#9d174d]/25 bg-white/60 px-5 py-2.5 text-sm font-semibold text-[#1b2a6b] backdrop-blur-md hover:bg-white dark:border-[#be185d]/35 dark:bg-[#0a1030]/60 dark:text-[#fbcfe8]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !selectedCentre}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/25 bg-[#9d174d] px-6 py-2.5 text-sm font-semibold text-white shadow-md backdrop-blur-md transition-colors hover:bg-[#831843] disabled:opacity-50 dark:bg-[#be185d] dark:hover:bg-[#9d174d]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Routing &amp; Submitting…</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Route to Nearest Akshaya Centre</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
