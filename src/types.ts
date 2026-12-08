export type LangIndex = 0 | 1 | 2; // 0 = EN, 1 = ML, 2 = HI

export type AppTab =
  | 'home'
  | 'services'
  | 'news'
  | 'polls'
  | 'nearby'
  | 'community'
  | 'crm';

export type CommunitySubTab = 'blood' | 'help' | 'groups' | 'offers';

export type AccountType = 'citizen' | 'provider';

export interface UserProfile {
  uid: string;
  displayName: string;
  accountType: AccountType;
  district: string;
  centreName?: string;
  centreCode?: string;
  specialties?: string;
  acceptingEnquiries: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateInfo {
  uid: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  crmWebhookUrl?: string;
  updatedAt?: unknown;
}

export interface ProviderRegistry {
  uid: string;
  displayName: string;
  centreName: string;
  centreCode?: string;
  district: string;
  town?: string;
  specialties?: string;
  officeHours?: string;
  acceptingEnquiries: boolean;
  visibility: 'public' | 'paused';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EnquiryDirection = 'requester_to_provider' | 'provider_to_requester';
export type EnquiryChannel = 'in_app' | 'akshaya_desk' | 'home_visit' | 'phone_callback';
export type EnquiryStatus = 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed';
export type EnquiryPriority = 'normal' | 'priority_care' | 'urgent';

export interface Enquiry {
  id: string;
  direction: EnquiryDirection;
  requesterUid: string;
  requesterName: string;
  providerUid: string;
  providerName?: string;
  serviceCategory: string;
  district: string;
  subject: string;
  description: string;
  preferredChannel: EnquiryChannel;
  status: EnquiryStatus;
  priority: EnquiryPriority;
  visibility: 'provider_pool' | 'direct';
  messageCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnquiryMessage {
  id: string;
  enquiryId: string;
  senderUid: string;
  senderName: string;
  senderRole: 'requester' | 'provider' | 'admin';
  body: string;
  createdAt?: unknown;
}

export interface EnquiryContact {
  enquiryId: string;
  ownerUid: string;
  callbackPhone?: string;
  locality?: string;
  updatedAt?: unknown;
}

export interface ProviderOffer {
  id: string;
  providerUid: string;
  providerName: string;
  centreCode?: string;
  district: string;
  serviceCategory: string;
  title: string;
  details: string;
  availability?: string;
  isFreeService: boolean;
  status: 'active' | 'paused';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';

export interface BloodPost {
  id: string;
  authorUid: string;
  authorName: string;
  mode: 'donor' | 'request';
  bloodGroup: BloodGroup;
  district: string;
  town?: string;
  details?: string;
  status: 'open' | 'matched' | 'closed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HelpPost {
  id: string;
  authorUid: string;
  authorName: string;
  category: string;
  mode: 'request' | 'offer';
  district: string;
  details: string;
  approxLat?: number;
  approxLng?: number;
  status: 'open' | 'in_progress' | 'resolved';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HelpGroup {
  id: string;
  ownerUid: string;
  orgName: string;
  category: string;
  district: string;
  services: string;
  websiteUrl?: string;
  whatsappLink?: string;
  publicHelpline?: string;
  visibility: 'public' | 'archived';
  seed?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type NewsCategory =
  | 'breaking'
  | 'service_poster'
  | 'camp_alert'
  | 'deadline'
  | 'scheme_update'
  | 'citizen_notice';

export interface NewsComment {
  id: string;
  postId: string;
  authorUid: string;
  authorName: string;
  text: string;
  createdAt?: unknown;
}

export interface NewsPost {
  id: string;
  authorUid: string;
  authorName: string;
  authorRole: 'citizen' | 'akshaya_staff' | 'official' | 'community_rep';
  title: string;
  content: string;
  titleI18n?: [string, string, string];
  contentI18n?: [string, string, string];
  category: NewsCategory;
  posterUrl?: string;
  serviceName?: string;
  district: string;
  likesCount: number;
  likedBy?: string[];
  externalLink?: string;
  helplinePhone?: string;
  isTickerAlert?: boolean;
  commentsCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type PollCategory =
  | 'civic'
  | 'social_welfare'
  | 'political_policy'
  | 'transport_roads'
  | 'digital_kerala'
  | 'environment'
  | 'youth_education'
  | 'healthcare';

export interface PollAiInsights {
  sentiment: string;
  summary: string;
  proVsCon: string;
  civicImplication: string;
  recommendation: string;
  lastAnalyzedAt?: number;
}

export interface OpinionPoll {
  id: string;
  authorUid: string;
  authorName: string;
  question: string;
  description?: string;
  imageUrl?: string;
  questionI18n?: [string, string, string];
  descriptionI18n?: [string, string, string];
  optionsI18n?: [string, string, string][];
  aiInsightsI18n?: {
    sentiment: [string, string, string];
    summary: [string, string, string];
    proVsCon: [string, string, string];
    civicImplication: [string, string, string];
    recommendation: [string, string, string];
  };
  category: PollCategory;
  district: string;
  options: string[];
  votes: Record<string, number>;
  totalVotes: number;
  voters?: string[];
  aiInsights?: PollAiInsights;
  status: 'active' | 'closed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

