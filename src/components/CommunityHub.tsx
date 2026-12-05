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
import { ExternalLink, Globe, HeartHandshake, MapPin, MessageSquarePlus, Phone } from 'lucide-react';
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
      setNotice('Saved to the live Blood Network.');
      await loadData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'blood_posts');
    }
  };

  const handleSubmitHelp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onSignIn();
      return;
    }
    if (!helpDetails.trim()) return;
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
      setNotice('Posted to the Priority Help Board.');
      await loadData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'help_posts');
    }
  };

  const handleSubmitGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onSignIn();
      return;
    }
    if (!grpName.trim() || !grpServices.trim()) return;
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
      setNotice('Organisation registered in the public directory.');
      await loadData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'groups');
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
          <h2 className="text-xl font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
            {tr('navCommunity', lang)} &amp; Free Public Support
          </h2>
          <p className="mt-1 text-sm text-[#525c8a] dark:text-[#b5bce0]">
            Real-time distributed directory for blood donation, priority care, NGOs, and Akshaya service camps.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#fbdce7]/70 p-1.5 dark:bg-[#141c4a]">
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
                  ? 'bg-[#1b2a6b] text-white shadow-sm dark:bg-[#f7a9c8] dark:text-[#0a1030]'
                  : 'text-[#1b2a6b] hover:bg-white/60 dark:text-[#b5bce0] dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
          {notice}
        </div>
      )}

      {/* District filter bar */}
      <div className="flex flex-wrap gap-3">
        <select
          aria-label="Filter by District"
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="min-h-[42px] rounded-xl border border-[#e8bfd1] bg-white px-3.5 py-2 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#fdeef3]"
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
            className="min-h-[42px] rounded-xl border border-[#e8bfd1] bg-white px-3.5 py-2 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#fdeef3]"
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
            className="min-h-[42px] rounded-xl border border-[#e8bfd1] bg-white px-3.5 py-2 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#fdeef3]"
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
          <div className="rounded-2xl border border-[#efd0de] bg-white p-5 lg:col-span-5 dark:border-[#2a3478] dark:bg-[#141c4a]">
            <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
              Register Blood Donor or Urgent Request
            </h3>
            <p className="mt-1 text-xs text-[#525c8a] dark:text-[#b5bce0]">
              Personal phone numbers are never exposed publicly. Responders connect safely through private CRM messaging.
            </p>
            <form onSubmit={handleSubmitBlood} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#fbdce7]/70 p-1 dark:bg-[#0e153b]">
                <button
                  type="button"
                  onClick={() => setBloodMode('donor')}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold ${
                    bloodMode === 'donor'
                      ? 'bg-[#1b2a6b] text-white shadow-sm dark:bg-[#f7a9c8] dark:text-[#0a1030]'
                      : 'text-[#1b2a6b] dark:text-[#b5bce0]'
                  }`}
                >
                  Offer Blood (Donor)
                </button>
                <button
                  type="button"
                  onClick={() => setBloodMode('request')}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold ${
                    bloodMode === 'request'
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'text-[#1b2a6b] dark:text-[#b5bce0]'
                  }`}
                >
                  Request Blood
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    Blood Group
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                  >
                    {BLOOD_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        🩸 {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    District
                  </label>
                  <select
                    value={bloodDistrict}
                    onChange={(e) => setBloodDistrict(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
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
                <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                  Town / Hospital Area
                </label>
                <input
                  type="text"
                  value={bloodTown}
                  onChange={(e) => setBloodTown(e.target.value)}
                  placeholder="e.g. Manjeri Medical College"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                  Notes / Urgency
                </label>
                <textarea
                  rows={2}
                  value={bloodDetails}
                  onChange={(e) => setBloodDetails(e.target.value)}
                  placeholder="Units needed or preferred availability window"
                  className="mt-1 w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] p-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                />
              </div>

              <button
                type="submit"
                className="min-h-[44px] w-full rounded-xl bg-[#d93b75] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c02d63] dark:bg-[#ff7aa8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
              >
                {user ? tr('submit', lang) : tr('signIn', lang)}
              </button>
            </form>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {loading ? (
              <div className="rounded-2xl border border-[#efd0de] bg-white p-6 text-sm text-[#525c8a] dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#b5bce0]">
                Loading blood network…
              </div>
            ) : filteredBlood.length === 0 ? (
              <div className="rounded-2xl border border-[#efd0de] bg-white p-6 text-sm text-[#525c8a] dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#b5bce0]">
                {tr('noItems', lang)}
              </div>
            ) : (
              filteredBlood.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#efd0de] bg-white p-4 dark:border-[#2a3478] dark:bg-[#141c4a]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-[#525c8a] dark:text-[#b5bce0]">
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
                  <h4 className="mt-1.5 font-semibold text-[#0f1a3a] dark:text-[#fdeef3]">
                    {item.authorName}
                  </h4>
                  {item.details && (
                    <p className="mt-1 text-sm text-[#354070] dark:text-[#d9dff7]">{item.details}</p>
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
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1b2a6b] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#131e52] dark:bg-[#f7a9c8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      <span>Connect via CRM</span>
                    </button>
                    {user?.uid === item.authorUid && (
                      <button
                        type="button"
                        onClick={() => handleCloseOwnBlood(item.id)}
                        className="min-h-[40px] rounded-xl border border-[#e8bfd1] px-3 py-1.5 text-xs font-semibold text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#303c8a] dark:text-[#f7a9c8] dark:hover:bg-[#232d6b]"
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
          <div className="rounded-2xl border border-[#efd0de] bg-white p-5 lg:col-span-5 dark:border-[#2a3478] dark:bg-[#141c4a]">
            <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
              {tr('priorityTitle', lang)}
            </h3>
            <p className="mt-1 text-xs text-[#525c8a] dark:text-[#b5bce0]">
              {tr('priorityDesc', lang)}
            </p>
            <form onSubmit={handleSubmitHelp} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#fbdce7]/70 p-1 dark:bg-[#0e153b]">
                <button
                  type="button"
                  onClick={() => setHelpMode('request')}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold ${
                    helpMode === 'request'
                      ? 'bg-[#1b2a6b] text-white shadow-sm dark:bg-[#f7a9c8] dark:text-[#0a1030]'
                      : 'text-[#1b2a6b] dark:text-[#b5bce0]'
                  }`}
                >
                  Requesting Help
                </button>
                <button
                  type="button"
                  onClick={() => setHelpMode('offer')}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold ${
                    helpMode === 'offer'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-[#1b2a6b] dark:text-[#b5bce0]'
                  }`}
                >
                  Offering Help
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                  Category
                </label>
                <select
                  value={helpCategory}
                  onChange={(e) => setHelpCategory(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                >
                  {HELP_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                  District
                </label>
                <select
                  value={helpDistrict}
                  onChange={(e) => setHelpDistrict(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                >
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                  Details
                </label>
                <textarea
                  rows={3}
                  required
                  value={helpDetails}
                  onChange={(e) => setHelpDetails(e.target.value)}
                  placeholder="Describe needed support, home-visit requirement, or volunteer availability"
                  className="mt-1 w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] p-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#354070] dark:text-[#d9dff7]">
                <input
                  type="checkbox"
                  checked={attachGps}
                  onChange={(e) => setAttachGps(e.target.checked)}
                  className="h-4 w-4 rounded border-[#e8bfd1] accent-[#d93b75]"
                />
                <span>
                  Attach approximate GPS coordinates{' '}
                  {myCoords ? `(${myCoords.lat.toFixed(3)}, ${myCoords.lng.toFixed(3)})` : '(detect in Nearby tab first)'}
                </span>
              </label>

              <button
                type="submit"
                className="min-h-[44px] w-full rounded-xl bg-[#d93b75] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c02d63] dark:bg-[#ff7aa8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
              >
                {user ? tr('submit', lang) : tr('signIn', lang)}
              </button>
            </form>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {loading ? (
              <div className="rounded-2xl border border-[#efd0de] bg-white p-6 text-sm text-[#525c8a] dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#b5bce0]">
                Loading community help board…
              </div>
            ) : filteredHelp.length === 0 ? (
              <div className="rounded-2xl border border-[#efd0de] bg-white p-6 text-sm text-[#525c8a] dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#b5bce0]">
                {tr('noItems', lang)}
              </div>
            ) : (
              filteredHelp.map((post) => (
                <article
                  key={post.id}
                  className="rounded-2xl border border-[#efd0de] bg-white p-4 dark:border-[#2a3478] dark:bg-[#141c4a]"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                    <span className="font-semibold text-[#c82d63] dark:text-[#ff7aa8]">
                      {post.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{post.mode === 'request' ? 'Requesting Help' : 'Offering Help'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.district}</span>
                  </div>
                  <h4 className="mt-1.5 font-semibold text-[#0f1a3a] dark:text-[#fdeef3]">
                    {post.authorName}
                  </h4>
                  <p className="mt-1 text-sm text-[#354070] dark:text-[#d9dff7]">{post.details}</p>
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
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1b2a6b] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#131e52] dark:bg-[#f7a9c8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
                    >
                      <HeartHandshake className="h-3.5 w-3.5" />
                      <span>Connect via CRM</span>
                    </button>
                    {typeof post.approxLat === 'number' && typeof post.approxLng === 'number' && (
                      <a
                        href={`https://www.google.com/maps?q=${post.approxLat},${post.approxLng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e8bfd1] px-3 py-1.5 text-xs font-semibold text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#303c8a] dark:text-[#f7a9c8] dark:hover:bg-[#232d6b]"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        <span>View Map Area</span>
                      </a>
                    )}
                    {user?.uid === post.authorUid && (
                      <button
                        type="button"
                        onClick={() => handleResolveOwnHelp(post.id)}
                        className="min-h-[40px] rounded-xl border border-[#e8bfd1] px-3 py-1.5 text-xs font-semibold text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#303c8a] dark:text-[#f7a9c8] dark:hover:bg-[#232d6b]"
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
            <div className="rounded-2xl border border-[#efd0de] bg-white p-6 text-sm text-[#525c8a] dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#b5bce0]">
              Loading active Akshaya provider camps &amp; offers…
            </div>
          ) : filteredOffers.length === 0 ? (
            <div className="rounded-2xl border border-[#efd0de] bg-white p-6 text-sm text-[#525c8a] dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#b5bce0]">
              No active provider outreach camps listed yet. Registered Akshaya Providers can publish free service camps from the Akshaya CRM tab.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredOffers.map((offer) => (
                <article
                  key={offer.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#efd0de] bg-white p-5 dark:border-[#2a3478] dark:bg-[#141c4a]"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {offer.isFreeService ? 'Free Public Service' : 'Akshaya Desk'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{offer.district}</span>
                      <span aria-hidden="true">·</span>
                      <span>{offer.serviceCategory}</span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                      {offer.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#525c8a] dark:text-[#b5bce0]">
                      Provider: {offer.providerName}
                      {offer.centreCode ? ` (${offer.centreCode})` : ''}
                      {offer.availability ? ` · ${offer.availability}` : ''}
                    </p>
                    <p className="mt-2 text-sm text-[#354070] dark:text-[#d9dff7]">{offer.details}</p>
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
                    className="mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#d93b75] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c02d63] dark:bg-[#ff7aa8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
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
              <div className="rounded-2xl border border-[#efd0de] bg-white p-6 text-sm text-[#525c8a] dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#b5bce0]">
                {tr('noItems', lang)}
              </div>
            ) : (
              allGroups.map((grp) => {
                const web = normalizeExternalUrl(grp.websiteUrl);
                const wa = normalizeWhatsAppUrl(grp.whatsappLink);
                return (
                  <article
                    key={grp.id}
                    className="rounded-2xl border border-[#efd0de] bg-white p-4 dark:border-[#2a3478] dark:bg-[#141c4a]"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                      <span className="font-semibold text-[#c82d63] dark:text-[#ff7aa8]">{grp.category}</span>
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
                    <h4 className="mt-1.5 text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                      {grp.orgName}
                    </h4>
                    <p className="mt-1 text-sm text-[#354070] dark:text-[#d9dff7]">{grp.services}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {web && (
                        <a
                          href={web}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1b2a6b] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#131e52] dark:bg-[#f7a9c8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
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
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#f2c4d6] bg-[#fbdce7] px-3.5 py-1.5 text-xs font-semibold text-[#1b2a6b] hover:bg-[#f7c8d9] dark:border-[#3a4696] dark:bg-[#232d6b] dark:text-[#f7a9c8] dark:hover:bg-[#2e3a85]"
                        >
                          <span>WhatsApp</span>
                        </a>
                      )}
                      {grp.publicHelpline && (
                        <a
                          href={`tel:${grp.publicHelpline}`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e8bfd1] px-3.5 py-1.5 text-xs font-semibold text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#303c8a] dark:text-[#fdeef3] dark:hover:bg-[#232d6b]"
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

          <div className="rounded-2xl border border-[#efd0de] bg-white p-5 lg:col-span-5 dark:border-[#2a3478] dark:bg-[#141c4a]">
            <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
              Register Social Help Group or NGO
            </h3>
            <p className="mt-1 text-xs text-[#525c8a] dark:text-[#b5bce0]">
              Publish your organisation’s website, WhatsApp group, or public office helpline free of charge.
            </p>
            <form onSubmit={handleSubmitGroup} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                  Organisation Name
                </label>
                <input
                  type="text"
                  required
                  value={grpName}
                  onChange={(e) => setGrpName(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    Category
                  </label>
                  <select
                    value={grpCategory}
                    onChange={(e) => setGrpCategory(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                  >
                    {GROUP_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    District
                  </label>
                  <select
                    value={grpDistrict}
                    onChange={(e) => setGrpDistrict(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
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
                <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                  Services Offered
                </label>
                <textarea
                  rows={2}
                  required
                  value={grpServices}
                  onChange={(e) => setGrpServices(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] p-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                  Website URL (optional)
                </label>
                <input
                  type="text"
                  value={grpWebsite}
                  onChange={(e) => setGrpWebsite(e.target.value)}
                  placeholder="https://"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    WhatsApp Group / No.
                  </label>
                  <input
                    type="text"
                    value={grpWhatsapp}
                    onChange={(e) => setGrpWhatsapp(e.target.value)}
                    placeholder="https://chat.whatsapp.com/..."
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    Public Office Helpline
                  </label>
                  <input
                    type="text"
                    value={grpHelpline}
                    onChange={(e) => setGrpHelpline(e.target.value)}
                    placeholder="0471-xxxxxxx"
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="min-h-[44px] w-full rounded-xl bg-[#d93b75] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c02d63] dark:bg-[#ff7aa8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
              >
                {user ? tr('submit', lang) : tr('signIn', lang)}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
