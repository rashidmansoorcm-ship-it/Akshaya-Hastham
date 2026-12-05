import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Building2,
  CheckCircle2,
  Copy,
  Download,
  Plus,
  Send,
  Settings,
  ShieldCheck,
  UserCheck,
  Webhook,
} from 'lucide-react';
import { AKSHAYA_SERVICES, KERALA_DISTRICTS, tr } from '../data/keralaData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AccountType,
  Enquiry,
  EnquiryChannel,
  EnquiryContact,
  EnquiryMessage,
  EnquiryPriority,
  EnquiryStatus,
  LangIndex,
  ProviderOffer,
  ProviderRegistry,
  UserPrivateInfo,
  UserProfile,
} from '../types';

export interface CrmPrefill {
  providerUid?: string;
  providerName?: string;
  serviceCategory?: string;
  district?: string;
  subject?: string;
}

interface AkshayaCRMProps {
  lang: LangIndex;
  user: User | null;
  authReady: boolean;
  onSignIn: () => void;
  prefill: CrmPrefill | null;
  onClearPrefill: () => void;
}

type CrmSection = 'desk' | 'new' | 'account' | 'providers';

function getTsSeconds(ts: unknown): number {
  if (!ts || typeof ts !== 'object') return 0;
  const maybe = ts as { seconds?: number };
  return typeof maybe.seconds === 'number' ? maybe.seconds : 0;
}

export const AkshayaCRM: React.FC<AkshayaCRMProps> = ({
  lang,
  user,
  authReady,
  onSignIn,
  prefill,
  onClearPrefill,
}) => {
  const [section, setSection] = useState<CrmSection>(prefill ? 'new' : 'desk');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo | null>(null);
  const [isRegisteredProvider, setIsRegisteredProvider] = useState(false);

  const [providers, setProviders] = useState<ProviderRegistry[]>([]);
  const [myEnquiries, setMyEnquiries] = useState<Enquiry[]>([]);
  const [poolEnquiries, setPoolEnquiries] = useState<Enquiry[]>([]);
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string | null>(null);
  const [messages, setMessages] = useState<EnquiryMessage[]>([]);
  const [selectedContact, setSelectedContact] = useState<EnquiryContact | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTicket, setSearchTicket] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Account form state
  const [accDisplayName, setAccDisplayName] = useState('');
  const [accType, setAccType] = useState<AccountType>('citizen');
  const [accDistrict, setAccDistrict] = useState<string>(KERALA_DISTRICTS[0]);
  const [accCentreName, setAccCentreName] = useState('');
  const [accCentreCode, setAccCentreCode] = useState('');
  const [accTown, setAccTown] = useState('');
  const [accSpecialties, setAccSpecialties] = useState('');
  const [accOfficeHours, setAccOfficeHours] = useState('09:30 AM – 05:30 PM');
  const [accPhone, setAccPhone] = useState('');
  const [accWhatsapp, setAccWhatsapp] = useState('');
  const [accWebhookUrl, setAccWebhookUrl] = useState('');

  // New enquiry form state
  const [targetProviderUid, setTargetProviderUid] = useState('');
  const [targetProviderName, setTargetProviderName] = useState('');
  const [svcCategory, setSvcCategory] = useState<string>(AKSHAYA_SERVICES[0].names[0]);
  const [enqDistrict, setEnqDistrict] = useState<string>(KERALA_DISTRICTS[0]);
  const [enqPriority, setEnqPriority] = useState<EnquiryPriority>('normal');
  const [enqChannel, setEnqChannel] = useState<EnquiryChannel>('in_app');
  const [enqSubject, setEnqSubject] = useState('');
  const [enqDesc, setEnqDesc] = useState('');
  const [enqCallbackPhone, setEnqCallbackPhone] = useState('');
  const [enqLocality, setEnqLocality] = useState('');

  // Message reply state
  const [replyBody, setReplyBody] = useState('');

  // Provider outreach offer form state
  const [offerTitle, setOfferTitle] = useState('');
  const [offerCategory, setOfferCategory] = useState<string>(AKSHAYA_SERVICES[0].names[0]);
  const [offerDistrict, setOfferDistrict] = useState<string>(KERALA_DISTRICTS[0]);
  const [offerAvailability, setOfferAvailability] = useState('Mon–Sat · Free Public Desk');
  const [offerDetails, setOfferDetails] = useState('');

  useEffect(() => {
    if (prefill) {
      setSection('new');
      if (prefill.providerUid) setTargetProviderUid(prefill.providerUid);
      if (prefill.providerName) setTargetProviderName(prefill.providerName);
      if (prefill.serviceCategory) setSvcCategory(prefill.serviceCategory);
      if (prefill.district && KERALA_DISTRICTS.includes(prefill.district as (typeof KERALA_DISTRICTS)[number])) {
        setEnqDistrict(prefill.district);
      }
      if (prefill.subject) setEnqSubject(prefill.subject);
    }
  }, [prefill]);

  // Load public provider directory (accessible even before signing in)
  useEffect(() => {
    const loadProviders = async () => {
      try {
        const snap = await getDocs(
          query(collection(db, 'providers'), where('visibility', '==', 'public'), limit(50))
        );
        setProviders(
          snap.docs.map((d) => d.data() as ProviderRegistry)
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'providers');
      }
    };
    void loadProviders();
  }, []);

  // Load signed-in user's Akshaya Account & private CRM settings
  useEffect(() => {
    if (!authReady || !user) {
      setProfile(null);
      setPrivateInfo(null);
      setIsRegisteredProvider(false);
      return;
    }

    const loadUserAccount = async () => {
      try {
        const profSnap = await getDoc(doc(db, 'users', user.uid));
        if (profSnap.exists()) {
          const data = profSnap.data() as UserProfile;
          setProfile(data);
          setAccDisplayName(data.displayName);
          setAccType(data.accountType);
          setAccDistrict(data.district);
          setAccCentreName(data.centreName || '');
          setAccCentreCode(data.centreCode || '');
          setAccSpecialties(data.specialties || '');
        } else {
          setAccDisplayName(user.displayName || 'Citizen User');
        }

        const provSnap = await getDoc(doc(db, 'providers', user.uid));
        if (provSnap.exists()) {
          const pData = provSnap.data() as ProviderRegistry;
          setIsRegisteredProvider(true);
          setAccTown(pData.town || '');
          setAccOfficeHours(pData.officeHours || '09:30 AM – 05:30 PM');
        } else {
          setIsRegisteredProvider(false);
        }

        const privSnap = await getDoc(doc(db, 'users', user.uid, 'private', 'contact'));
        if (privSnap.exists()) {
          const priv = privSnap.data() as UserPrivateInfo;
          setPrivateInfo(priv);
          setAccPhone(priv.phone || '');
          setAccWhatsapp(priv.whatsapp || '');
          setAccWebhookUrl(priv.crmWebhookUrl || '');
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
      }
    };

    void loadUserAccount();
  }, [authReady, user]);

  // Live sync for user's own enquiries (as requester OR assigned provider)
  useEffect(() => {
    if (!authReady || !user) {
      setMyEnquiries([]);
      return;
    }

    let reqDocs: Enquiry[] = [];
    let provDocs: Enquiry[] = [];

    const mergeAndSort = () => {
      const map = new Map<string, Enquiry>();
      [...reqDocs, ...provDocs].forEach((e) => map.set(e.id, e));
      setMyEnquiries(
        Array.from(map.values()).sort(
          (a, b) => getTsSeconds(b.updatedAt) - getTsSeconds(a.updatedAt)
        )
      );
    };

    const unsubReq = onSnapshot(
      query(collection(db, 'enquiries'), where('requesterUid', '==', user.uid), limit(50)),
      (snap) => {
        reqDocs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Enquiry, 'id'>) }));
        mergeAndSort();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'enquiries')
    );

    const unsubProv = onSnapshot(
      query(collection(db, 'enquiries'), where('providerUid', '==', user.uid), limit(50)),
      (snap) => {
        provDocs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Enquiry, 'id'>) }));
        mergeAndSort();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'enquiries')
    );

    return () => {
      unsubReq();
      unsubProv();
    };
  }, [authReady, user]);

  // Live sync for Provider Pool enquiries (only when registered as Akshaya Provider)
  useEffect(() => {
    if (!authReady || !user || !isRegisteredProvider) {
      setPoolEnquiries([]);
      return;
    }

    const unsubPool = onSnapshot(
      query(collection(db, 'enquiries'), where('visibility', '==', 'provider_pool'), limit(50)),
      (snap) => {
        setPoolEnquiries(
          snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Enquiry, 'id'>) }))
            .sort((a, b) => getTsSeconds(b.updatedAt) - getTsSeconds(a.updatedAt))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'enquiries')
    );

    return () => unsubPool();
  }, [authReady, user, isRegisteredProvider]);

  const allVisibleEnquiries = useMemo(() => {
    const map = new Map<string, Enquiry>();
    myEnquiries.forEach((e) => map.set(e.id, e));
    poolEnquiries.forEach((e) => map.set(e.id, e));
    return Array.from(map.values())
      .filter((e) => statusFilter === 'all' || e.status === statusFilter)
      .filter((e) => {
        if (!searchTicket.trim()) return true;
        const s = searchTicket.toLowerCase();
        return (
          e.subject.toLowerCase().includes(s) ||
          e.serviceCategory.toLowerCase().includes(s) ||
          e.district.toLowerCase().includes(s) ||
          e.requesterName.toLowerCase().includes(s)
        );
      })
      .sort((a, b) => getTsSeconds(b.updatedAt) - getTsSeconds(a.updatedAt));
  }, [myEnquiries, poolEnquiries, statusFilter, searchTicket]);

  const selectedEnquiry = useMemo(
    () => allVisibleEnquiries.find((e) => e.id === selectedEnquiryId) || null,
    [allVisibleEnquiries, selectedEnquiryId]
  );

  // Live messages & contact details for selected enquiry
  useEffect(() => {
    if (!authReady || !user || !selectedEnquiryId) {
      setMessages([]);
      setSelectedContact(null);
      return;
    }

    const unsubMsgs = onSnapshot(
      query(
        collection(db, 'enquiries', selectedEnquiryId, 'messages'),
        orderBy('createdAt', 'asc'),
        limit(100)
      ),
      (snap) => {
        setMessages(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryMessage, 'id'>) }))
        );
      },
      (err) =>
        handleFirestoreError(err, OperationType.LIST, `enquiries/${selectedEnquiryId}/messages`)
    );

    const loadContact = async () => {
      try {
        const cSnap = await getDoc(
          doc(db, 'enquiries', selectedEnquiryId, 'contact', 'details')
        );
        setSelectedContact(cSnap.exists() ? (cSnap.data() as EnquiryContact) : null);
      } catch {
        setSelectedContact(null);
      }
    };
    void loadContact();

    return () => unsubMsgs();
  }, [authReady, user, selectedEnquiryId]);

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const cleanName = accDisplayName.trim() || user.displayName || 'Citizen';
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const existingProf = await getDoc(userDocRef);

      const profilePayload: Record<string, unknown> = {
        uid: user.uid,
        displayName: cleanName.slice(0, 100),
        accountType: accType,
        district: accDistrict,
        centreName: accCentreName.trim().slice(0, 120),
        centreCode: accCentreCode.trim().slice(0, 40),
        specialties: accSpecialties.trim().slice(0, 240),
        acceptingEnquiries: accType === 'provider',
        updatedAt: serverTimestamp(),
      };

      if (existingProf.exists()) {
        await updateDoc(userDocRef, {
          displayName: profilePayload.displayName,
          accountType: profilePayload.accountType,
          district: profilePayload.district,
          centreName: profilePayload.centreName,
          centreCode: profilePayload.centreCode,
          specialties: profilePayload.specialties,
          acceptingEnquiries: profilePayload.acceptingEnquiries,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(userDocRef, {
          ...profilePayload,
          createdAt: serverTimestamp(),
        });
      }

      // Sync private contact / CRM webhook settings
      await setDoc(doc(db, 'users', user.uid, 'private', 'contact'), {
        uid: user.uid,
        email: (user.email || '').slice(0, 160),
        phone: accPhone.trim().slice(0, 24),
        whatsapp: accWhatsapp.trim().slice(0, 120),
        crmWebhookUrl: accWebhookUrl.trim().slice(0, 300),
        updatedAt: serverTimestamp(),
      });

      // Register or remove public provider directory record
      const provDocRef = doc(db, 'providers', user.uid);
      if (accType === 'provider') {
        const provExists = await getDoc(provDocRef);
        const centreTitle = accCentreName.trim() || `${cleanName} Akshaya Desk`;
        if (provExists.exists()) {
          await updateDoc(provDocRef, {
            displayName: cleanName.slice(0, 100),
            centreName: centreTitle.slice(0, 120),
            centreCode: accCentreCode.trim().slice(0, 40),
            district: accDistrict,
            town: accTown.trim().slice(0, 80),
            specialties: accSpecialties.trim().slice(0, 240),
            officeHours: accOfficeHours.trim().slice(0, 100),
            acceptingEnquiries: true,
            visibility: 'public',
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(provDocRef, {
            uid: user.uid,
            displayName: cleanName.slice(0, 100),
            centreName: centreTitle.slice(0, 120),
            centreCode: accCentreCode.trim().slice(0, 40),
            district: accDistrict,
            town: accTown.trim().slice(0, 80),
            specialties: accSpecialties.trim().slice(0, 240),
            officeHours: accOfficeHours.trim().slice(0, 100),
            acceptingEnquiries: true,
            visibility: 'public',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setIsRegisteredProvider(true);
      } else if (isRegisteredProvider) {
        await deleteDoc(provDocRef);
        setIsRegisteredProvider(false);
      }

      const freshSnap = await getDocs(
        query(collection(db, 'providers'), where('visibility', '==', 'public'), limit(50))
      );
      setProviders(freshSnap.docs.map((d) => d.data() as ProviderRegistry));

      setProfile({
        uid: user.uid,
        displayName: cleanName,
        accountType: accType,
        district: accDistrict,
        centreName: accCentreName,
        centreCode: accCentreCode,
        specialties: accSpecialties,
        acceptingEnquiries: accType === 'provider',
      });
      setPrivateInfo({
        uid: user.uid,
        email: user.email || '',
        phone: accPhone,
        whatsapp: accWhatsapp,
        crmWebhookUrl: accWebhookUrl,
      });
      setFeedbackMsg(
        accType === 'provider'
          ? 'Akshaya Provider Account & CRM access saved.'
          : 'Citizen Akshaya Account saved.'
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
    }
  };

  const handleCreateEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onSignIn();
      return;
    }
    if (!enqSubject.trim() || !enqDesc.trim()) return;

    try {
      const enquiryRef = doc(collection(db, 'enquiries'));
      const isDirect = Boolean(targetProviderUid.trim());

      await setDoc(enquiryRef, {
        direction: 'requester_to_provider',
        requesterUid: user.uid,
        requesterName: (profile?.displayName || user.displayName || 'Citizen').slice(0, 100),
        providerUid: isDirect ? targetProviderUid.trim() : '',
        providerName: isDirect ? targetProviderName.slice(0, 120) : 'Open Akshaya Provider Pool',
        serviceCategory: svcCategory.slice(0, 80),
        district: enqDistrict,
        subject: enqSubject.trim().slice(0, 140),
        description: enqDesc.trim().slice(0, 2000),
        preferredChannel: enqChannel,
        status: 'open',
        priority: enqPriority,
        visibility: isDirect ? 'direct' : 'provider_pool',
        messageCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (enqCallbackPhone.trim() || enqLocality.trim()) {
        await setDoc(doc(db, 'enquiries', enquiryRef.id, 'contact', 'details'), {
          enquiryId: enquiryRef.id,
          ownerUid: user.uid,
          callbackPhone: enqCallbackPhone.trim().slice(0, 24),
          locality: enqLocality.trim().slice(0, 120),
          updatedAt: serverTimestamp(),
        });
      }

      setEnqSubject('');
      setEnqDesc('');
      setEnqCallbackPhone('');
      setEnqLocality('');
      setTargetProviderUid('');
      setTargetProviderName('');
      onClearPrefill();
      setSelectedEnquiryId(enquiryRef.id);
      setSection('desk');
      setFeedbackMsg('Enquiry submitted to the Akshaya CRM desk.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'enquiries');
    }
  };

  const handlePublishProviderOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isRegisteredProvider) return;
    if (!offerTitle.trim() || !offerDetails.trim()) return;

    try {
      const newRef = doc(collection(db, 'provider_offers'));
      const payload: Omit<ProviderOffer, 'id'> = {
        providerUid: user.uid,
        providerName: (profile?.centreName || profile?.displayName || user.displayName || 'Akshaya Centre').slice(0, 120),
        centreCode: (profile?.centreCode || '').slice(0, 40),
        district: offerDistrict,
        serviceCategory: offerCategory.slice(0, 80),
        title: offerTitle.trim().slice(0, 140),
        details: offerDetails.trim().slice(0, 1500),
        availability: offerAvailability.trim().slice(0, 120),
        isFreeService: true,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(newRef, payload);
      setOfferTitle('');
      setOfferDetails('');
      setFeedbackMsg('Free Provider Camp / Service Offer published to the Community Hub.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'provider_offers');
    }
  };

  const handleClaimTicket = async (enq: Enquiry) => {
    if (!user || !isRegisteredProvider) return;
    try {
      await updateDoc(doc(db, 'enquiries', enq.id), {
        providerUid: user.uid,
        providerName: (profile?.centreName || profile?.displayName || user.displayName || 'Akshaya Provider').slice(0, 120),
        status: 'assigned',
        updatedAt: serverTimestamp(),
      });
      setFeedbackMsg('Ticket claimed and assigned to your Akshaya desk.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enq.id}`);
    }
  };

  const handleUpdateTicketStatus = async (enq: Enquiry, nextStatus: EnquiryStatus) => {
    if (!user) return;
    try {
      if (enq.providerUid === user.uid) {
        await updateDoc(doc(db, 'enquiries', enq.id), {
          status: nextStatus,
          priority: enq.priority,
          updatedAt: serverTimestamp(),
        });
      } else if (enq.requesterUid === user.uid && nextStatus === 'closed') {
        await updateDoc(doc(db, 'enquiries', enq.id), {
          status: 'closed',
          updatedAt: serverTimestamp(),
        });
      }
      setFeedbackMsg(`Ticket status updated to ${nextStatus}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enq.id}`);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedEnquiry || !replyBody.trim()) return;

    const isAdminUser = user.email === 'akshayapang@gmail.com' && user.emailVerified;
    const isTicketProvider =
      selectedEnquiry.providerUid === user.uid ||
      (isRegisteredProvider &&
        selectedEnquiry.visibility === 'provider_pool' &&
        selectedEnquiry.requesterUid !== user.uid);

    const senderRole: 'requester' | 'provider' | 'admin' = isTicketProvider
      ? 'provider'
      : selectedEnquiry.requesterUid === user.uid
      ? 'requester'
      : isAdminUser
      ? 'admin'
      : 'requester';

    try {
      const batch = writeBatch(db);
      const msgRef = doc(collection(db, 'enquiries', selectedEnquiry.id, 'messages'));
      batch.set(msgRef, {
        enquiryId: selectedEnquiry.id,
        senderUid: user.uid,
        senderName: (
          (senderRole === 'provider' ? profile?.centreName : undefined) ||
          profile?.displayName ||
          user.displayName ||
          'Participant'
        ).slice(0, 100),
        senderRole,
        body: replyBody.trim().slice(0, 1500),
        createdAt: serverTimestamp(),
      });
      batch.update(doc(db, 'enquiries', selectedEnquiry.id), {
        messageCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setReplyBody('');
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `enquiries/${selectedEnquiry.id}/messages`
      );
    }
  };

  const handleExportCsv = () => {
    const header = [
      'TicketID',
      'Status',
      'Priority',
      'District',
      'ServiceCategory',
      'Requester',
      'Provider',
      'Subject',
      'Channel',
      'Messages',
    ];
    const escapeCell = (val: string | number) =>
      `"${String(val).replace(/"/g, '""')}"`;
    const rows = allVisibleEnquiries.map((e) =>
      [
        e.id,
        e.status,
        e.priority,
        e.district,
        e.serviceCategory,
        e.requesterName,
        e.providerName || 'Open Pool',
        e.subject,
        e.preferredChannel,
        e.messageCount,
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `akshaya-crm-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSyncWebhook = async (enq: Enquiry) => {
    const payload = {
      source: 'Akshaya Jana Sahaya — People Link',
      ticketId: enq.id,
      status: enq.status,
      priority: enq.priority,
      district: enq.district,
      serviceCategory: enq.serviceCategory,
      subject: enq.subject,
      description: enq.description,
      requesterName: enq.requesterName,
      providerName: enq.providerName,
      preferredChannel: enq.preferredChannel,
    };

    if (privateInfo?.crmWebhookUrl) {
      try {
        const res = await fetch(privateInfo.crmWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          setFeedbackMsg(`Synced ticket ${enq.id.slice(0, 8)} to your external CRM webhook.`);
          return;
        }
      } catch {
        // Fallback to clipboard copy if external webhook blocks browser CORS
      }
    }

    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setFeedbackMsg(
        privateInfo?.crmWebhookUrl
          ? 'External webhook blocked browser CORS — CRM JSON payload copied to clipboard.'
          : 'CRM JSON payload copied to clipboard. Add a webhook URL in Akshaya Account settings for direct push.'
      );
    } catch {
      setFeedbackMsg('Use Export CSV to import tickets into your external CRM.');
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
            {tr('crmTitle', lang)}
          </h2>
          <p className="mt-1 text-sm text-[#525c8a] dark:text-[#b5bce0]">
            {tr('crmSubtitle', lang)}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#fbdce7]/70 p-1.5 dark:bg-[#141c4a]">
          {(
            [
              ['desk', 'CRM Desk'],
              ['new', 'New Enquiry'],
              ['providers', 'Akshaya Providers'],
              ['account', 'Akshaya Account'],
            ] as [CrmSection, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                section === id
                  ? 'bg-[#1b2a6b] text-white shadow-sm dark:bg-[#f7a9c8] dark:text-[#0a1030]'
                  : 'text-[#1b2a6b] hover:bg-white/60 dark:text-[#b5bce0] dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {feedbackMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
          {feedbackMsg}
        </div>
      )}

      {!user && section !== 'providers' && (
        <div className="rounded-2xl border border-[#efd0de] bg-white p-6 dark:border-[#2a3478] dark:bg-[#141c4a]">
          <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
            Sign in for Free Akshaya Account &amp; CRM
          </h3>
          <p className="mt-1.5 text-sm text-[#525c8a] dark:text-[#b5bce0]">
            {tr('signInPrompt', lang)}
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#d93b75] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#c02d63] dark:bg-[#ff7aa8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{tr('signIn', lang)}</span>
          </button>
        </div>
      )}

      {/* PROVIDERS DIRECTORY (Publicly browsable) */}
      {section === 'providers' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#525c8a] dark:text-[#b5bce0]">
              Verified Akshaya Centres &amp; Service Providers registered on People Link. Connect free with any desk.
            </p>
            {user && !isRegisteredProvider && (
              <button
                type="button"
                onClick={() => {
                  setAccType('provider');
                  setSection('account');
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#f2c4d6] bg-[#fbdce7] px-3.5 py-2 text-xs font-semibold text-[#1b2a6b] hover:bg-[#f7c8d9] dark:border-[#3a4696] dark:bg-[#232d6b] dark:text-[#f7a9c8] dark:hover:bg-[#2e3a85]"
              >
                <Building2 className="h-4 w-4" />
                <span>Register as Akshaya Provider</span>
              </button>
            )}
          </div>

          {providers.length === 0 ? (
            <div className="rounded-2xl border border-[#efd0de] bg-white p-6 text-sm text-[#525c8a] dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#b5bce0]">
              No Akshaya Providers registered yet. Sign in and switch your Akshaya Account to Provider mode to appear here and start receiving enquiries.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {providers.map((prov) => (
                <article
                  key={prov.uid}
                  className="flex flex-col justify-between rounded-2xl border border-[#efd0de] bg-white p-5 dark:border-[#2a3478] dark:bg-[#141c4a]"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {prov.acceptingEnquiries ? 'Open for Enquiries' : 'Desk Busy'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{prov.district}</span>
                      {prov.centreCode && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular text-[#c82d63] dark:text-[#ff7aa8]">{prov.centreCode}</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                      {prov.centreName}
                    </h3>
                    <p className="mt-1 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                      {prov.displayName}
                      {prov.town ? ` · ${prov.town}` : ''}
                      {prov.officeHours ? ` · ${prov.officeHours}` : ''}
                    </p>
                    {prov.specialties && (
                      <p className="mt-2 text-sm text-[#354070] dark:text-[#d9dff7]">
                        {prov.specialties}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTargetProviderUid(prov.uid);
                      setTargetProviderName(prov.centreName);
                      setEnqDistrict(prov.district);
                      setSection('new');
                    }}
                    className="mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#1b2a6b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#131e52] dark:bg-[#f7a9c8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Send Enquiry to Centre</span>
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* NEW ENQUIRY FORM (Requester -> Provider) */}
      {user && section === 'new' && (
        <div className="rounded-2xl border border-[#efd0de] bg-white p-6 dark:border-[#2a3478] dark:bg-[#141c4a]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                Submit Akshaya or Public Service Enquiry
              </h3>
              <p className="mt-0.5 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                Route to the open Akshaya Provider pool or select a specific registered Akshaya centre.
              </p>
            </div>
            {targetProviderUid && (
              <button
                type="button"
                onClick={() => {
                  setTargetProviderUid('');
                  setTargetProviderName('');
                }}
                className="text-xs font-semibold text-[#c82d63] hover:underline dark:text-[#ff7aa8]"
              >
                Switch to Open Provider Pool
              </button>
            )}
          </div>

          <form onSubmit={handleCreateEnquiry} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                Target Provider / Desk
              </label>
              <select
                value={targetProviderUid}
                onChange={(e) => {
                  const uid = e.target.value;
                  setTargetProviderUid(uid);
                  const found = providers.find((p) => p.uid === uid);
                  setTargetProviderName(found ? found.centreName : '');
                }}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
              >
                <option value="">All Registered Akshaya Providers (Open Pool)</option>
                {targetProviderUid &&
                  !providers.some((p) => p.uid === targetProviderUid) && (
                    <option value={targetProviderUid}>
                      {targetProviderName || 'Direct Contact'}
                    </option>
                  )}
                {providers.map((p) => (
                  <option key={p.uid} value={p.uid}>
                    {p.centreName} ({p.district})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                Service Category
              </label>
              <select
                value={svcCategory}
                onChange={(e) => setSvcCategory(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
              >
                {AKSHAYA_SERVICES.map((s) => (
                  <option key={s.id} value={s.names[0]}>
                    {s.emoji} {s.names[lang]}
                  </option>
                ))}
                <option value="Other Public Service">🤝 Other Public Service</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                District
              </label>
              <select
                value={enqDistrict}
                onChange={(e) => setEnqDistrict(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
              >
                {KERALA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                  Priority
                </label>
                <select
                  value={enqPriority}
                  onChange={(e) => setEnqPriority(e.target.value as EnquiryPriority)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                >
                  <option value="normal">📋 Normal</option>
                  <option value="priority_care">♿ Priority Care (Elder/UDID/SC-ST)</option>
                  <option value="urgent">🚨 Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                  Channel
                </label>
                <select
                  value={enqChannel}
                  onChange={(e) => setEnqChannel(e.target.value as EnquiryChannel)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                >
                  <option value="in_app">💬 In-App CRM Desk</option>
                  <option value="akshaya_desk">🏛️ Akshaya Centre Visit</option>
                  <option value="home_visit">🏠 Home Visit Support</option>
                  <option value="phone_callback">📞 Phone Callback</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                Subject
              </label>
              <input
                type="text"
                required
                value={enqSubject}
                onChange={(e) => setEnqSubject(e.target.value)}
                placeholder="e.g. Documents needed for Caste & Income Certificate renewal"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                Enquiry Details
              </label>
              <textarea
                rows={3}
                required
                value={enqDesc}
                onChange={(e) => setEnqDesc(e.target.value)}
                placeholder="Explain your request clearly so an Akshaya operator or volunteer can guide you quickly."
                className="mt-1 w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] p-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                Private Callback Phone (optional — visible only to assigned provider)
              </label>
              <input
                type="tel"
                value={enqCallbackPhone}
                onChange={(e) => setEnqCallbackPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                Private Locality / Panchayat (optional)
              </label>
              <input
                type="text"
                value={enqLocality}
                onChange={(e) => setEnqLocality(e.target.value)}
                placeholder="Ward / Panchayat / Town"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#d93b75] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#c02d63] dark:bg-[#ff7aa8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
              >
                Submit Free Enquiry
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CRM DESK (Two-way Requester <-> Provider queue & thread) */}
      {user && section === 'desk' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-[#efd0de] bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#2a3478] dark:bg-[#141c4a]">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={searchTicket}
                onChange={(e) => setSearchTicket(e.target.value)}
                placeholder="Search tickets…"
                className="min-h-[40px] w-48 rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
              />
              <select
                aria-label="Filter status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="min-h-[40px] rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="assigned">Assigned</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e8bfd1] px-3.5 py-1.5 text-xs font-semibold text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#303c8a] dark:text-[#f7a9c8] dark:hover:bg-[#232d6b]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={() => setSection('new')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#d93b75] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#c02d63] dark:bg-[#ff7aa8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Enquiry</span>
              </button>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Ticket List */}
            <div className="space-y-2.5 lg:col-span-5">
              {allVisibleEnquiries.length === 0 ? (
                <div className="rounded-2xl border border-[#efd0de] bg-white p-6 text-sm text-[#525c8a] dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#b5bce0]">
                  No enquiries yet. Submit a new enquiry or register your Akshaya Account as a Provider to assist citizens.
                </div>
              ) : (
                allVisibleEnquiries.map((enq) => {
                  const active = enq.id === selectedEnquiryId;
                  return (
                    <button
                      key={enq.id}
                      type="button"
                      onClick={() => setSelectedEnquiryId(enq.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                        active
                          ? 'border-[#d93b75] bg-[#fbdce7]/65 dark:border-[#ff7aa8] dark:bg-[#232d6b]'
                          : 'border-[#efd0de] bg-white hover:border-[#d93b75]/60 dark:border-[#2a3478] dark:bg-[#141c4a] dark:hover:border-[#3a4696]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                        <span className="font-mono-tabular uppercase text-[#c82d63] dark:text-[#ff7aa8]">
                          {enq.status.replace('_', ' ')} · {enq.priority.replace('_', ' ')}
                        </span>
                        <span className="tabular-nums">{enq.messageCount} msgs</span>
                      </div>
                      <h4 className="mt-1 font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                        {enq.subject}
                      </h4>
                      <p className="mt-1 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                        {enq.serviceCategory} · {enq.district} · {enq.requesterName}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            {/* Ticket Detail & Real-time CRM Thread */}
            <div className="rounded-2xl border border-[#efd0de] bg-white p-5 lg:col-span-7 dark:border-[#2a3478] dark:bg-[#141c4a]">
              {!selectedEnquiry ? (
                <div className="py-12 text-center text-sm text-[#525c8a] dark:text-[#b5bce0]">
                  Select an enquiry from the list to inspect details, update CRM status, or message in real time.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#efd0de] pb-4 dark:border-[#2a3478]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                        <span className="font-mono-tabular text-[#c82d63] dark:text-[#ff7aa8]">#{selectedEnquiry.id.slice(0, 8)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#1b2a6b] dark:text-[#f7a9c8]">
                          {selectedEnquiry.status.replace('_', ' ')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{selectedEnquiry.district}</span>
                        <span aria-hidden="true">·</span>
                        <span>{selectedEnquiry.preferredChannel.replace('_', ' ')}</span>
                      </div>
                      <h3 className="mt-1 text-lg font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                        {selectedEnquiry.subject}
                      </h3>
                      <p className="mt-1 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                        Requester: {selectedEnquiry.requesterName} · Desk:{' '}
                        {selectedEnquiry.providerName || 'Unassigned Pool'}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {isRegisteredProvider &&
                        selectedEnquiry.visibility === 'provider_pool' &&
                        !selectedEnquiry.providerUid && (
                          <button
                            type="button"
                            onClick={() => handleClaimTicket(selectedEnquiry)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>Claim Ticket</span>
                          </button>
                        )}

                      <button
                        type="button"
                        onClick={() => handleSyncWebhook(selectedEnquiry)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#e8bfd1] px-3 py-1.5 text-xs font-semibold text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#303c8a] dark:text-[#f7a9c8] dark:hover:bg-[#232d6b]"
                      >
                        {privateInfo?.crmWebhookUrl ? (
                          <Webhook className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>Sync to CRM</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[#354070] dark:text-[#d9dff7]">
                    {selectedEnquiry.description}
                  </p>

                  {selectedContact && (
                    <div className="rounded-xl border border-[#efd0de] bg-[#fef9fb] p-3 text-xs text-[#354070] dark:border-[#2a3478] dark:bg-[#0e153b] dark:text-[#d9dff7]">
                      <span className="font-semibold text-[#1b2a6b] dark:text-[#f7a9c8]">Participant-only callback info:</span>{' '}
                      {selectedContact.callbackPhone ? `Phone: ${selectedContact.callbackPhone}` : ''}{' '}
                      {selectedContact.locality ? `· Locality: ${selectedContact.locality}` : ''}
                    </div>
                  )}

                  {/* Workflow status transitions */}
                  {selectedEnquiry.status !== 'closed' && (
                    <div className="flex flex-wrap items-center gap-2 border-y border-[#efd0de] py-3 dark:border-[#2a3478]">
                      {selectedEnquiry.providerUid === user.uid && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleUpdateTicketStatus(selectedEnquiry, 'in_progress')}
                            className="min-h-[36px] rounded-lg border border-[#e8bfd1] px-3 text-xs font-semibold text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#303c8a] dark:text-[#f7a9c8] dark:hover:bg-[#232d6b]"
                          >
                            Mark In Progress
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateTicketStatus(selectedEnquiry, 'resolved')}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Mark Resolved</span>
                          </button>
                        </>
                      )}
                      {selectedEnquiry.requesterUid === user.uid && (
                        <button
                          type="button"
                          onClick={() => handleUpdateTicketStatus(selectedEnquiry, 'closed')}
                          className="min-h-[36px] rounded-lg border border-[#e8bfd1] px-3 text-xs font-semibold text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#303c8a] dark:text-[#f7a9c8] dark:hover:bg-[#232d6b]"
                        >
                          Close Enquiry
                        </button>
                      )}
                    </div>
                  )}

                  {/* Messages */}
                  <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                    {messages.length === 0 ? (
                      <p className="text-xs text-[#525c8a] dark:text-[#b5bce0]">
                        No messages yet. Start the conversation below.
                      </p>
                    ) : (
                      messages.map((m) => {
                        const mine = m.senderUid === user.uid;
                        return (
                          <div
                            key={m.id}
                            className={`rounded-xl p-3 text-sm ${
                              mine
                                ? 'ml-6 bg-[#fbdce7]/70 text-[#0f1a3a] dark:bg-[#232d6b] dark:text-[#fdeef3]'
                                : 'mr-6 border border-[#efd0de] bg-[#fef9fb] text-[#0f1a3a] dark:border-[#2a3478] dark:bg-[#0e153b] dark:text-[#fdeef3]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                              <span className="font-semibold">
                                {m.senderName} ({m.senderRole})
                              </span>
                            </div>
                            <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {selectedEnquiry.status !== 'closed' && (
                    <form onSubmit={handleSendReply} className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                        placeholder="Write guidance, document checklist, or update…"
                        className="min-h-[44px] flex-1 rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                      />
                      <button
                        type="submit"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1b2a6b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#131e52] dark:bg-[#f7a9c8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
                      >
                        <Send className="h-4 w-4" />
                        <span>Send</span>
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AKSHAYA ACCOUNT & CRM CONNECTION SETTINGS + PROVIDER OUTREACH */}
      {user && section === 'account' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#efd0de] bg-white p-6 lg:col-span-7 dark:border-[#2a3478] dark:bg-[#141c4a]">
            <div className="flex items-center gap-2.5">
              <Settings className="h-5 w-5 text-[#c82d63] dark:text-[#ff7aa8]" />
              <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                Akshaya Account Profile &amp; CRM Connection
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#525c8a] dark:text-[#b5bce0]">
              Choose Citizen (Requester) or Akshaya Centre / Volunteer (Provider). Providers unlock the open enquiry pool and can publish free service camps.
            </p>

            <form onSubmit={handleSaveAccount} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#fbdce7]/70 p-1 dark:bg-[#0e153b]">
                <button
                  type="button"
                  onClick={() => setAccType('citizen')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold ${
                    accType === 'citizen'
                      ? 'bg-[#1b2a6b] text-white shadow-sm dark:bg-[#f7a9c8] dark:text-[#0a1030]'
                      : 'text-[#1b2a6b] dark:text-[#b5bce0]'
                  }`}
                >
                  Citizen / Requester
                </button>
                <button
                  type="button"
                  onClick={() => setAccType('provider')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold ${
                    accType === 'provider'
                      ? 'bg-[#d93b75] text-white shadow-sm dark:bg-[#ff7aa8] dark:text-[#0a1030]'
                      : 'text-[#1b2a6b] dark:text-[#b5bce0]'
                  }`}
                >
                  Akshaya Centre / Provider
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={accDisplayName}
                    onChange={(e) => setAccDisplayName(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    District
                  </label>
                  <select
                    value={accDistrict}
                    onChange={(e) => setAccDistrict(e.target.value)}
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

              {accType === 'provider' && (
                <div className="grid gap-3 border-t border-[#efd0de] pt-4 sm:grid-cols-2 dark:border-[#2a3478]">
                  <div>
                    <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                      Akshaya Centre / NGO Name
                    </label>
                    <input
                      type="text"
                      required
                      value={accCentreName}
                      onChange={(e) => setAccCentreName(e.target.value)}
                      placeholder="e.g. Akshaya Centre Pang South"
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                      Centre Code (optional)
                    </label>
                    <input
                      type="text"
                      value={accCentreCode}
                      onChange={(e) => setAccCentreCode(e.target.value)}
                      placeholder="e.g. MPM-104"
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                      Town / Locality
                    </label>
                    <input
                      type="text"
                      value={accTown}
                      onChange={(e) => setAccTown(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                      Office Hours
                    </label>
                    <input
                      type="text"
                      value={accOfficeHours}
                      onChange={(e) => setAccOfficeHours(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                      Service Specialties
                    </label>
                    <input
                      type="text"
                      value={accSpecialties}
                      onChange={(e) => setAccSpecialties(e.target.value)}
                      placeholder="Aadhaar, Revenue certificates, UDID, Welfare Pension, Scholarships"
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                    />
                  </div>
                </div>
              )}

              <div className="grid gap-3 border-t border-[#efd0de] pt-4 sm:grid-cols-2 dark:border-[#2a3478]">
                <div>
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    Private Phone (owner-only storage)
                  </label>
                  <input
                    type="tel"
                    value={accPhone}
                    onChange={(e) => setAccPhone(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    Private WhatsApp (owner-only storage)
                  </label>
                  <input
                    type="text"
                    value={accWhatsapp}
                    onChange={(e) => setAccWhatsapp(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    Optional External CRM Webhook URL (Google Sheets / ERPNext / Odoo / Custom)
                  </label>
                  <input
                    type="url"
                    value={accWebhookUrl}
                    onChange={(e) => setAccWebhookUrl(e.target.value)}
                    placeholder="https://script.google.com/macros/s/..."
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#1b2a6b] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#131e52] dark:bg-[#f7a9c8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
              >
                Save Akshaya Account
              </button>
            </form>
          </div>

          {/* Provider -> Requester Proactive Camp / Offer Publisher */}
          <div className="rounded-2xl border border-[#efd0de] bg-white p-6 lg:col-span-5 dark:border-[#2a3478] dark:bg-[#141c4a]">
            <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
              Publish Free Provider Service Camp
            </h3>
            <p className="mt-1 text-xs text-[#525c8a] dark:text-[#b5bce0]">
              Provider-to-Requester outreach: announce free camps, pension mustering, or doorstep help so citizens can connect with your desk directly.
            </p>

            {!isRegisteredProvider ? (
              <div className="mt-4 rounded-xl border border-[#efd0de] bg-[#fef9fb] p-4 text-xs text-[#525c8a] dark:border-[#2a3478] dark:bg-[#0e153b] dark:text-[#b5bce0]">
                Switch your Akshaya Account to <strong>Akshaya Centre / Provider</strong> and save on the left to unlock publishing service offers.
              </div>
            ) : (
              <form onSubmit={handlePublishProviderOffer} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    Camp / Offer Title
                  </label>
                  <input
                    type="text"
                    required
                    value={offerTitle}
                    onChange={(e) => setOfferTitle(e.target.value)}
                    placeholder="e.g. Free UDID & Pension Mustering Camp"
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                      Service
                    </label>
                    <select
                      value={offerCategory}
                      onChange={(e) => setOfferCategory(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                    >
                      {AKSHAYA_SERVICES.map((s) => (
                        <option key={s.id} value={s.names[0]}>
                          {s.emoji} {s.names[lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                      District
                    </label>
                    <select
                      value={offerDistrict}
                      onChange={(e) => setOfferDistrict(e.target.value)}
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
                    Availability / Schedule
                  </label>
                  <input
                    type="text"
                    value={offerAvailability}
                    onChange={(e) => setOfferAvailability(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#525c8a] dark:text-[#b5bce0]">
                    Details
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={offerDetails}
                    onChange={(e) => setOfferDetails(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e8bfd1] bg-[#fef9fb] p-3 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] w-full rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Publish Free Offer
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
