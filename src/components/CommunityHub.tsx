import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ExternalLink, Globe, HeartHandshake, MapPin, MessageSquarePlus, Phone, Loader2, CheckCircle2 } from 'lucide-react';
import {
  BLOOD_GROUPS,
  GROUP_CATEGORIES,
  HELP_CATEGORIES,
  KERALA_DISTRICTS,
  normalizeExternalUrl,
  normalizeWhatsAppUrl,
  SEEDED_GROUPS,
  tr,
} from '../data/keralaData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BloodGroup,
  BloodPost,
  CommunitySubTab,
  HelpGroup,
  HelpPost,
  LangIndex,
  ProviderOffer,
} from '../types';

interface CommunityHubProps {
  lang: LangIndex;
  user: User | null;
  subTab: CommunitySubTab;
  onChangeSubTab: (t: CommunitySubTab) => void;
  onSignIn: () => void;
  onConnectCrm: (prefill: {
    providerUid: string;
    providerName: string;
    serviceCategory: string;
    district: string;
    subject: string;
  }) => void;
  myCoords: { lat: number; lng: number } | null;
}

function getTimestampSeconds(ts: unknown): number {
  if (!ts || typeof ts !== 'object') return 0;
  const maybe = ts as { seconds?: number };
  return typeof maybe.seconds === 'number' ? maybe.seconds : 0;
}

export const CommunityHub: React.FC<CommunityHubProps> = ({
  lang,
  user,
  subTab,
  onChangeSubTab,
  onSignIn,
  onConnectCrm,
  myCoords,
}) => {
  const [bloodPosts, setBloodPosts] = useState<BloodPost[]>([]);
  const [helpPosts, setHelpPosts] = useState<HelpPost[]>([]);
  const [groups, setGroups] = useState<HelpGroup[]>([]);
  const [offers, setOffers] = useState<ProviderOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [submittingBlood, setSubmittingBlood] = useState(false);
  const [submittingHelp, setSubmittingHelp] = useState(false);
  const [submittingGroup, setSubmittingGroup] = useState(false);

  // Filters
  const [bloodGroupFilter, setBloodGroupFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [groupCategoryFilter, setGroupCategoryFilter] = useState('');

  // Forms
  const [bloodMode, setBloodMode] = useState<'donor' | 'request'>('donor');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [bloodDistrict, setBloodDistrict] = useState<string>(KERALA_DISTRICTS[0]);
  const [bloodTown, setBloodTown] = useState('');
  const [bloodDetails, setBloodDetails] = useState('');

  const [helpCategory, setHelpCategory] = useState<string>(HELP_CATEGORIES[0]);
  const [helpMode, setHelpMode] = useState<'request' | 'offer'>('request');
  const [helpDistrict, setHelpDistrict] = useState<string>(KERALA_DISTRICTS[0]);
  const [helpDetails, setHelpDetails] = useState('');
  const [attachGps, setAttachGps] = useState(false);

  const [grpName, setGrpName] = useState('');
  const [grpCategory, setGrpCategory] = useState<string>(GROUP_CATEGORIES[1]);
  const [grpDistrict, setGrpDistrict] = useState('All Kerala');
  const [grpServices, setGrpServices] = useState('');
  const [grpWebsite, setGrpWebsite] = useState('');
  const [grpWhatsapp, setGrpWhatsapp] = useState('');
  const [grpHelpline, setGrpHelpline] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      if (subTab === 'blood') {
        const snap = await getDocs(
          query(collection(db, 'blood_posts'), where('status', 'in', ['open', 'matched']), limit(50))
        );
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<BloodPost, 'id'>) }))
          .sort((a, b) => getTimestampSeconds(b.createdAt) - getTimestampSeconds(a.createdAt));
        setBloodPosts(rows);
      } else if (subTab === 'help') {
        const snap = await getDocs(
          query(collection(db, 'help_posts'), where('status', 'in', ['open', 'in_progress']), limit(50))
        );
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<HelpPost, 'id'>) }))
          .sort((a, b) => getTimestampSeconds(b.createdAt) - getTimestampSeconds(a.createdAt));
        setHelpPosts(rows);
      } else if (subTab === 'groups') {
        const snap = await getDocs(
          query(collection(db, 'groups'), where('visibility', '==', 'public'), limit(50))
        );
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<HelpGroup, 'id'>) }))
          .sort((a, b) => getTimestampSeconds(b.createdAt) - getTimestampSeconds(a.createdAt));
        setGroups(rows);
      } else if (subTab === 'offers') {
        const snap = await getDocs(
          query(collection(db, 'provider_offers'), where('status', '==', 'active'), limit(50))
        );
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ProviderOffer, 'id'>) }))
          .sort((a, b) => getTimestampSeconds(b.createdAt) - getTimestampSeconds(a.createdAt));
        setOffers(rows);
      }
    } catch (err) {
      const pathMap: Record<CommunitySubTab, string> = {
        blood: 'blood_posts',
        help: 'help_posts',
        groups: 'groups',
        offers: 'provider_offers',
      };
      handleFirestoreError(err, OperationType.LIST, pathMap[subTab]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setNotice('');
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subTab]);

  const handleSubmitBlood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onSignIn();
      return;
    }
    setSubmittingBlood(true);
    setNotice('');
    try {
      await addDoc(collection(db, 'blood_posts'), {
        authorUid: user.uid,
        authorName: (user.displayName || 'Community Member').slice(0, 100),
        mode: bloodMode,
        bloodGroup,
        district: bloodDistrict,
        town: bloodTown.trim().slice(0, 80),
        details: bloodDetails.trim().slice(0, 800),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setBloodTown('');
      setBloodDetails('');
      setNotice('Saved successfully to the live Blood Network.');
      await loadData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'blood_posts');
    } finally {
      setSubmittingBlood(false);
    }
  };

  const handleSubmitHelp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onSignIn();
      return;
    }
    if (!helpDetails.trim()) return;
    setSubmittingHelp(true);
    setNotice('');
    try {
      const payload: Record<string, unknown> = {
        authorUid: user.uid,
        authorName: (user.displayName || 'Community Member').slice(0, 100),
        category: helpCategory,
        mode: helpMode,
        district: helpDistrict,
        details: helpDetails.trim().slice(0, 1200),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (attachGps && myCoords) {
        payload.approxLat = Number(myCoords.lat.toFixed(4));
        payload.approxLng = Number(myCoords.lng.toFixed(4));
      }
      await addDoc(collection(db, 'help_posts'), payload);
      setHelpDetails('');
      setAttachGps(false);
      setNotice('Posted successfully to the Priority Help Board.');
      await loadData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'help_posts');
    } finally {
      setSubmittingHelp(false);
    }
  };

  const handleSubmitGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onSignIn();
      return;
    }
    if (!grpName.trim() || !grpServices.trim()) return;
    setSubmittingGroup(true);
    setNotice('');
    try {
      await addDoc(collection(db, 'groups'), {
        ownerUid: user.uid,
        orgName: grpName.trim().slice(0, 120),
        category: grpCategory,
        district: grpDistrict,
        services: grpServices.trim().slice(0, 1000),
        websiteUrl: grpWebsite.trim().slice(0, 250),
        whatsappLink: grpWhatsapp.trim().slice(0, 250),
        publicHelpline: grpHelpline.trim().slice(0, 30),
        visibility: 'public',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setGrpName('');
      setGrpServices('');
      setGrpWebsite('');
      setGrpWhatsapp('');
      setGrpHelpline('');
      setNotice('Organisation registered successfully in the public directory.');
      await loadData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'groups');
    } finally {
      setSubmittingGroup(false);
    }
  };

  const handleCloseOwnBlood = async (id: string) => {
    try {
      await updateDoc(doc(db, 'blood_posts', id), {
        status: 'closed',
        updatedAt: serverTimestamp(),
      });
      await loadData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `blood_posts/${id}`);
    }
  };

  const handleResolveOwnHelp = async (id: string) => {
    try {
      await updateDoc(doc(db, 'help_posts', id), {
        status: 'resolved',
        updatedAt: serverTimestamp(),
      });
      await loadData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `help_posts/${id}`);
    }
  };

  const filteredBlood = useMemo(
    () =>
      bloodPosts.filter(
        (b) =>
          (!bloodGroupFilter || b.bloodGroup === bloodGroupFilter) &&
          (!districtFilter || b.district === districtFilter)
      ),
    [bloodPosts, bloodGroupFilter, districtFilter]
  );

  const filteredHelp = useMemo(
    () => helpPosts.filter((h) => !districtFilter || h.district === districtFilter),
    [helpPosts, districtFilter]
  );

  const allGroups = useMemo(
    () =>
      [...SEEDED_GROUPS, ...groups].filter(
        (g) =>
          (!groupCategoryFilter || g.category === groupCategoryFilter) &&
          (!districtFilter || g.district === districtFilter || g.district === 'All Kerala')
      ),
    [groups, groupCategoryFilter, districtFilter]
  );

  const filteredOffers = useMemo(
    () => offers.filter((o) => !districtFilter || o.district === districtFilter || o.district === 'All Kerala'),
    [offers, districtFilter]
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
            {tr('navCommunity', lang)} &amp; Free Public Support
          </h2>
          <p className="mt-1 text-sm text-[#4a5585] dark:text-[#c7ccec]">
            Real-time distributed directory for blood donation, priority care, NGOs, and Akshaya service camps.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#9d174d]/20 bg-white/50 p-1.5 backdrop-blur-md dark:border-[#be185d]/30 dark:bg-[#0a1030]/60">
          {(
            [
              ['blood', `🩸 ${tr('tabBlood', lang)}`],
              ['help', `🤝 ${tr('tabHelp', lang)}`],
              ['offers', `⛺ ${tr('tabOffers', lang)}`],
              ['groups', `🏢 ${tr('tabGroups', lang)}`],
            ] as [CommunitySubTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onChangeSubTab(id)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                subTab === id
                  ? 'bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] text-white shadow-sm dark:from-[#1e3282] dark:to-[#be185d]'
                  : 'text-[#1b2a6b] hover:bg-white/70 dark:text-[#e2d4f0] dark:hover:bg-white/10'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-300/60 bg-emerald-50/75 px-4 py-3 text-sm font-medium text-emerald-900 backdrop-blur-md dark:border-emerald-700/50 dark:bg-emerald-950/50 dark:text-emerald-200">
          {notice}
        </div>
      )}

      {/* District filter bar */}
      <div className="flex flex-wrap gap-3">
        <select
          aria-label="Filter by District"
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="min-h-[42px] rounded-xl border border-[#9d174d]/30 bg-white px-3.5 py-2 text-sm font-medium text-[#0a1128] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
        >
          <option value="">All Districts</option>
          {KERALA_DISTRICTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        {subTab === 'blood' && (
          <select
            aria-label="Filter by Blood Group"
            value={bloodGroupFilter}
            onChange={(e) => setBloodGroupFilter(e.target.value)}
            className="min-h-[42px] rounded-xl border border-[#9d174d]/30 bg-white px-3.5 py-2 text-sm font-medium text-[#0a1128] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
          >
            <option value="">All Blood Groups</option>
            {BLOOD_GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        )}

        {subTab === 'groups' && (
          <select
            aria-label="Filter by Group Category"
            value={groupCategoryFilter}
            onChange={(e) => setGroupCategoryFilter(e.target.value)}
            className="min-h-[42px] rounded-xl border border-[#9d174d]/30 bg-white px-3.5 py-2 text-sm font-medium text-[#0a1128] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
          >
            <option value="">All Categories</option>
            {GROUP_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* BLOOD SUBTAB */}
      {subTab === 'blood' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#9d174d]/20 bg-white/65 p-5 backdrop-blur-xl lg:col-span-5 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
            <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
              Register Blood Donor or Urgent Request
            </h3>
            <p className="mt-1 text-xs text-[#4a5585] dark:text-[#c7ccec]">
              Personal phone numbers are never exposed publicly. Responders connect safely through private CRM messaging.
            </p>
            {notice && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900 backdrop-blur-md dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{notice}</span>
              </div>
            )}
            <form onSubmit={handleSubmitBlood} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#9d174d]/20 bg-white/50 p-1 backdrop-blur-md dark:border-[#be185d]/30 dark:bg-[#0a1030]/60">
                <button
                  type="button"
                  onClick={() => setBloodMode('donor')}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                    bloodMode === 'donor'
                      ? 'bg-[#1b2a6b] text-white shadow-sm dark:bg-[#be185d]'
                      : 'text-[#1b2a6b] hover:bg-white/60 dark:text-[#e2d4f0] dark:hover:bg-white/10'
                  }`}
                >
                  Offer Blood (Donor)
                </button>
                <button
                  type="button"
                  onClick={() => setBloodMode('request')}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                    bloodMode === 'request'
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'text-[#1b2a6b] hover:bg-white/60 dark:text-[#e2d4f0] dark:hover:bg-white/10'
                  }`}
                >
                  Request Blood
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    Blood Group
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-sm font-medium text-[#0a1128] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                  >
                    {BLOOD_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        🩸 {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    District
                  </label>
                  <select
                    value={bloodDistrict}
                    onChange={(e) => setBloodDistrict(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-sm font-medium text-[#0a1128] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                  >
                    {KERALA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Town / Hospital Area
                </label>
                <input
                  type="text"
                  value={bloodTown}
                  onChange={(e) => setBloodTown(e.target.value)}
                  placeholder="e.g. Manjeri Medical College"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Notes / Urgency
                </label>
                <textarea
                  rows={2}
                  value={bloodDetails}
                  onChange={(e) => setBloodDetails(e.target.value)}
                  placeholder="Units needed or preferred availability window"
                  className="mt-1 w-full rounded-xl border border-[#9d174d]/30 bg-white p-3 text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                />
              </div>

              <button
                type="submit"
                disabled={submittingBlood}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#9d174d] px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#831843] disabled:opacity-50 dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
              >
                {submittingBlood ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving to Blood Network…</span>
                  </>
                ) : (
                  <span>{user ? tr('submit', lang) : tr('signIn', lang)}</span>
                )}
              </button>
            </form>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {loading ? (
              <div className="rounded-2xl border border-[#9d174d]/20 bg-white/65 p-6 text-sm text-[#4a5585] backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:text-[#c7ccec]">
                Loading blood network…
              </div>
            ) : filteredBlood.length === 0 ? (
              <div className="rounded-2xl border border-[#9d174d]/20 bg-white/65 p-6 text-sm text-[#4a5585] backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:text-[#c7ccec]">
                {tr('noItems', lang)}
              </div>
            ) : (
              filteredBlood.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#9d174d]/20 bg-white/65 p-4 backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-[#4a5585] dark:text-[#c7ccec]">
                      <span
                        className={`font-mono-tabular font-bold ${
                          item.mode === 'request' ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {item.bloodGroup}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.mode === 'request' ? 'Urgent Request' : 'Volunteer Donor'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.district}</span>
                      {item.town && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.town}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <h4 className="mt-1.5 font-semibold text-[#0f1a3a] dark:text-[#fce7f3]">
                    {item.authorName}
                  </h4>
                  {item.details && (
                    <p className="mt-1 text-sm text-[#2d3866] dark:text-[#e2d4f0]">{item.details}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onConnectCrm({
                          providerUid: item.authorUid,
                          providerName: item.authorName,
                          serviceCategory: `Blood ${item.bloodGroup} (${item.mode})`,
                          district: item.district,
                          subject: `${item.bloodGroup} blood ${item.mode === 'request' ? 'support' : 'coordination'} in ${item.district}`,
                        })
                      }
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1b2a6b]/95 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#131e52] dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      <span>Connect via CRM</span>
                    </button>
                    {user?.uid === item.authorUid && (
                      <button
                        type="button"
                        onClick={() => handleCloseOwnBlood(item.id)}
                        className="min-h-[40px] rounded-xl border border-[#9d174d]/25 bg-white/55 px-3 py-1.5 text-xs font-semibold text-[#831843] backdrop-blur-md hover:bg-[#9d174d]/12 dark:border-[#be185d]/35 dark:bg-white/5 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/30"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* PRIORITY HELP SUBTAB */}
      {subTab === 'help' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#9d174d]/20 bg-white/65 p-5 backdrop-blur-xl lg:col-span-5 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
            <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
              {tr('priorityTitle', lang)}
            </h3>
            <p className="mt-1 text-xs text-[#4a5585] dark:text-[#c7ccec]">
              {tr('priorityDesc', lang)}
            </p>
            {notice && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900 backdrop-blur-md dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{notice}</span>
              </div>
            )}
            <form onSubmit={handleSubmitHelp} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#9d174d]/20 bg-white/50 p-1 backdrop-blur-md dark:border-[#be185d]/30 dark:bg-[#0a1030]/60">
                <button
                  type="button"
                  onClick={() => setHelpMode('request')}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                    helpMode === 'request'
                      ? 'bg-[#1b2a6b] text-white shadow-sm dark:bg-[#be185d]'
                      : 'text-[#1b2a6b] hover:bg-white/60 dark:text-[#e2d4f0] dark:hover:bg-white/10'
                  }`}
                >
                  Requesting Help
                </button>
                <button
                  type="button"
                  onClick={() => setHelpMode('offer')}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                    helpMode === 'offer'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-[#1b2a6b] hover:bg-white/60 dark:text-[#e2d4f0] dark:hover:bg-white/10'
                  }`}
                >
                  Offering Help
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Category
                </label>
                <select
                  value={helpCategory}
                  onChange={(e) => setHelpCategory(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-sm font-medium text-[#0a1128] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                >
                  {HELP_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  District
                </label>
                <select
                  value={helpDistrict}
                  onChange={(e) => setHelpDistrict(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-sm font-medium text-[#0a1128] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                >
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Details
                </label>
                <textarea
                  rows={3}
                  required
                  value={helpDetails}
                  onChange={(e) => setHelpDetails(e.target.value)}
                  placeholder="Describe needed support, home-visit requirement, or volunteer availability"
                  className="mt-1 w-full rounded-xl border border-[#9d174d]/30 bg-white p-3 text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#2d3866] dark:text-[#e2d4f0]">
                <input
                  type="checkbox"
                  checked={attachGps}
                  onChange={(e) => setAttachGps(e.target.checked)}
                  className="h-4 w-4 rounded border-[#9d174d]/40 accent-[#9d174d]"
                />
                <span>
                  Attach approximate GPS coordinates{' '}
                  {myCoords ? `(${myCoords.lat.toFixed(3)}, ${myCoords.lng.toFixed(3)})` : '(detect in Nearby tab first)'}
                </span>
              </label>

              <button
                type="submit"
                disabled={submittingHelp}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#9d174d] px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#831843] disabled:opacity-50 dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
              >
                {submittingHelp ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Posting to Help Board…</span>
                  </>
                ) : (
                  <span>{user ? tr('submit', lang) : tr('signIn', lang)}</span>
                )}
              </button>
            </form>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {loading ? (
              <div className="rounded-2xl border border-[#9d174d]/20 bg-white/65 p-6 text-sm text-[#4a5585] backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:text-[#c7ccec]">
                Loading community help board…
              </div>
            ) : filteredHelp.length === 0 ? (
              <div className="rounded-2xl border border-[#9d174d]/20 bg-white/65 p-6 text-sm text-[#4a5585] backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:text-[#c7ccec]">
                {tr('noItems', lang)}
              </div>
            ) : (
              filteredHelp.map((post) => (
                <article
                  key={post.id}
                  className="rounded-2xl border border-[#9d174d]/20 bg-white/65 p-4 backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4a5585] dark:text-[#c7ccec]">
                    <span className="font-semibold text-[#9d174d] dark:text-[#f472b6]">
                      {post.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{post.mode === 'request' ? 'Requesting Help' : 'Offering Help'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.district}</span>
                  </div>
                  <h4 className="mt-1.5 font-semibold text-[#0f1a3a] dark:text-[#fce7f3]">
                    {post.authorName}
                  </h4>
                  <p className="mt-1 text-sm text-[#2d3866] dark:text-[#e2d4f0]">{post.details}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onConnectCrm({
                          providerUid: post.authorUid,
                          providerName: post.authorName,
                          serviceCategory: post.category,
                          district: post.district,
                          subject: `${post.category} — ${post.mode === 'request' ? 'Offering support' : 'Requesting help'}`,
                        })
                      }
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1b2a6b]/95 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#131e52] dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
                    >
                      <HeartHandshake className="h-3.5 w-3.5" />
                      <span>Connect via CRM</span>
                    </button>
                    {typeof post.approxLat === 'number' && typeof post.approxLng === 'number' && (
                      <a
                        href={`https://www.google.com/maps?q=${post.approxLat},${post.approxLng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#9d174d]/25 bg-white/55 px-3 py-1.5 text-xs font-semibold text-[#831843] backdrop-blur-md hover:bg-[#9d174d]/12 dark:border-[#be185d]/35 dark:bg-white/5 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/30"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        <span>View Map Area</span>
                      </a>
                    )}
                    {user?.uid === post.authorUid && (
                      <button
                        type="button"
                        onClick={() => handleResolveOwnHelp(post.id)}
                        className="min-h-[40px] rounded-xl border border-[#9d174d]/25 bg-white/55 px-3 py-1.5 text-xs font-semibold text-[#831843] backdrop-blur-md hover:bg-[#9d174d]/12 dark:border-[#be185d]/35 dark:bg-white/5 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/30"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* PROVIDER OFFERS SUBTAB (Provider -> Requester) */}
      {subTab === 'offers' && (
        <div className="space-y-3">
          {loading ? (
            <div className="rounded-2xl border border-[#9d174d]/20 bg-white/65 p-6 text-sm text-[#4a5585] backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:text-[#c7ccec]">
              Loading active Akshaya provider camps &amp; offers…
            </div>
          ) : filteredOffers.length === 0 ? (
            <div className="rounded-2xl border border-[#9d174d]/20 bg-white/65 p-6 text-sm text-[#4a5585] backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:text-[#c7ccec]">
              No active provider outreach camps listed yet. Registered Akshaya Providers can publish free service camps from the Akshaya CRM tab.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredOffers.map((offer) => (
                <article
                  key={offer.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#9d174d]/20 bg-white/65 p-5 backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4a5585] dark:text-[#c7ccec]">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {offer.isFreeService ? 'Free Public Service' : 'Akshaya Desk'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{offer.district}</span>
                      <span aria-hidden="true">·</span>
                      <span>{offer.serviceCategory}</span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                      {offer.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#4a5585] dark:text-[#c7ccec]">
                      Provider: {offer.providerName}
                      {offer.centreCode ? ` (${offer.centreCode})` : ''}
                      {offer.availability ? ` · ${offer.availability}` : ''}
                    </p>
                    <p className="mt-2 text-sm text-[#2d3866] dark:text-[#e2d4f0]">{offer.details}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onConnectCrm({
                        providerUid: offer.providerUid,
                        providerName: offer.providerName,
                        serviceCategory: offer.serviceCategory,
                        district: offer.district,
                        subject: `Enquiry regarding: ${offer.title}`,
                      })
                    }
                    className="mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#9d174d] px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#831843] dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
                  >
                    <MessageSquarePlus className="h-4 w-4" />
                    <span>Connect with Provider</span>
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* GROUPS & NGOs SUBTAB */}
      {subTab === 'groups' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {allGroups.length === 0 ? (
              <div className="rounded-2xl border border-[#9d174d]/20 bg-white/65 p-6 text-sm text-[#4a5585] backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:text-[#c7ccec]">
                {tr('noItems', lang)}
              </div>
            ) : (
              allGroups.map((grp) => {
                const web = normalizeExternalUrl(grp.websiteUrl);
                const wa = normalizeWhatsAppUrl(grp.whatsappLink);
                return (
                  <article
                    key={grp.id}
                    className="rounded-2xl border border-[#9d174d]/20 bg-white/65 p-4 backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4a5585] dark:text-[#c7ccec]">
                      <span className="font-semibold text-[#9d174d] dark:text-[#f472b6]">{grp.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{grp.district}</span>
                      {grp.seed && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            Official Public Resource
                          </span>
                        </>
                      )}
                    </div>
                    <h4 className="mt-1.5 text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                      {grp.orgName}
                    </h4>
                    <p className="mt-1 text-sm text-[#2d3866] dark:text-[#e2d4f0]">{grp.services}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {web && (
                        <a
                          href={web}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1b2a6b]/95 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#131e52] dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
                        >
                          <Globe className="h-3.5 w-3.5" />
                          <span>Website</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {wa && (
                        <a
                          href={wa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#9d174d]/30 bg-[#9d174d]/12 px-3.5 py-1.5 text-xs font-semibold text-[#831843] backdrop-blur-md hover:bg-[#9d174d]/20 dark:border-[#be185d]/45 dark:bg-[#9d174d]/28 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/45"
                        >
                          <span>WhatsApp</span>
                        </a>
                      )}
                      {grp.publicHelpline && (
                        <a
                          href={`tel:${grp.publicHelpline}`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#9d174d]/25 bg-white/55 px-3.5 py-1.5 text-xs font-semibold text-[#1b2a6b] backdrop-blur-md hover:bg-[#9d174d]/12 dark:border-[#be185d]/35 dark:bg-white/5 dark:text-[#fce7f3] dark:hover:bg-[#9d174d]/30"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span className="font-mono-tabular">{grp.publicHelpline}</span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>

          <div className="rounded-3xl border border-[#9d174d]/20 bg-white/65 p-5 backdrop-blur-xl lg:col-span-5 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
            <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
              Register Social Help Group or NGO
            </h3>
            <p className="mt-1 text-xs text-[#4a5585] dark:text-[#c7ccec]">
              Publish your organisation’s website, WhatsApp group, or public office helpline free of charge.
            </p>
            {notice && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900 backdrop-blur-md dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{notice}</span>
              </div>
            )}
            <form onSubmit={handleSubmitGroup} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Organisation Name
                </label>
                <input
                  type="text"
                  required
                  value={grpName}
                  onChange={(e) => setGrpName(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-sm font-medium text-[#0a1128] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    Category
                  </label>
                  <select
                    value={grpCategory}
                    onChange={(e) => setGrpCategory(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-sm font-medium text-[#0a1128] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                  >
                    {GROUP_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    District
                  </label>
                  <select
                    value={grpDistrict}
                    onChange={(e) => setGrpDistrict(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-sm font-medium text-[#0a1128] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                  >
                    <option value="All Kerala">All Kerala</option>
                    {KERALA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Services Offered
                </label>
                <textarea
                  rows={2}
                  required
                  value={grpServices}
                  onChange={(e) => setGrpServices(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#9d174d]/30 bg-white p-3 text-sm font-medium text-[#0a1128] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Website URL (optional)
                </label>
                <input
                  type="text"
                  value={grpWebsite}
                  onChange={(e) => setGrpWebsite(e.target.value)}
                  placeholder="https://"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    WhatsApp Group / No.
                  </label>
                  <input
                    type="text"
                    value={grpWhatsapp}
                    onChange={(e) => setGrpWhatsapp(e.target.value)}
                    placeholder="https://chat.whatsapp.com/..."
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    Public Office Helpline
                  </label>
                  <input
                    type="text"
                    value={grpHelpline}
                    onChange={(e) => setGrpHelpline(e.target.value)}
                    placeholder="0471-xxxxxxx"
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submittingGroup}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#9d174d] px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#831843] disabled:opacity-50 dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
              >
                {submittingGroup ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Registering Organisation…</span>
                  </>
                ) : (
                  <span>{user ? tr('submit', lang) : tr('signIn', lang)}</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
