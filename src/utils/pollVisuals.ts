import { PollCategory } from '../types';

export const POLL_CATEGORY_IMAGES: Record<PollCategory, string> = {
  transport_roads: '/src/assets/images/poll_transport_kerala_1796705193747.jpg',
  social_welfare: '/src/assets/images/poll_welfare_care_1796705192995.jpg',
  digital_kerala: '/src/assets/images/poll_digital_kerala_1796705193167.jpg',
  environment: '/src/assets/images/poll_environment_solar_1796705194673.jpg',
  civic: '/src/assets/images/poll_civic_governance_1796705213519.jpg',
  political_policy: '/src/assets/images/poll_political_policy_1796705214257.jpg',
  youth_education: '/src/assets/images/poll_youth_education_1796705213994.jpg',
  healthcare: '/src/assets/images/poll_public_healthcare_1796705214832.jpg',
};

const KEYWORD_IMAGE_RULES: Array<{ keywords: string[]; image: string }> = [
  {
    keywords: ['bus', 'ksrtc', 'road', 'highway', 'train', 'rail', 'metro', 'traffic', 'auto', 'feeder', 'transport', 'യാത്ര', 'ബസ്', 'റോഡ്', 'बस', 'सड़क'],
    image: POLL_CATEGORY_IMAGES.transport_roads,
  },
  {
    keywords: ['solar', 'green', 'tree', 'climate', 'waste', 'plastic', 'river', 'flood', 'energy', 'kseb', 'water', 'സോളാർ', 'വൈദ്യുതി', 'പരിസ്ഥിതി', 'सौर', 'पर्यावरण'],
    image: POLL_CATEGORY_IMAGES.environment,
  },
  {
    keywords: ['hospital', 'doctor', 'health', 'clinic', 'ambulance', 'medicine', 'blood', 'karunya', 'ayushman', 'ആരോഗ്യം', 'ആശുപത്രി', 'स्वास्थ्य', 'अस्पताल'],
    image: POLL_CATEGORY_IMAGES.healthcare,
  },
  {
    keywords: ['school', 'college', 'student', 'exam', 'scholarship', 'youth', 'job', 'psc', 'education', 'വിദ്യാഭ്യാസം', 'സ്കോളർഷിപ്പ്', 'शिक्षा', 'छात्र'],
    image: POLL_CATEGORY_IMAGES.youth_education,
  },
  {
    keywords: ['pension', 'elder', 'senior', 'udid', 'disability', 'widow', 'ration', 'welfare', 'doorstep', 'പെൻഷൻ', 'വയോജന', 'ഭിന്നശേഷി', 'पेंशन', 'बुजुर्ग'],
    image: POLL_CATEGORY_IMAGES.social_welfare,
  },
  {
    keywords: ['scam', 'upi', 'digital', 'cyber', 'internet', 'wifi', 'phone', 'online', 'fraud', 'aadhaar', 'ഡിജിറ്റൽ', 'സൈബർ', 'डिजिटल', 'साइबर'],
    image: POLL_CATEGORY_IMAGES.digital_kerala,
  },
  {
    keywords: ['election', 'vote', 'policy', 'minister', 'parliament', 'law', 'tax', 'assembly', 'politic', 'രാഷ്ട്രീയം', 'നിയമം', 'നയം', 'राजनीति', 'नीति'],
    image: POLL_CATEGORY_IMAGES.political_policy,
  },
  {
    keywords: ['panchayat', 'ward', 'village', 'civic', 'municipal', 'corporation', 'sabha', 'town', 'പഞ്ചായത്ത്', 'വാർഡ്', 'ग्राम', 'नगर'],
    image: POLL_CATEGORY_IMAGES.civic,
  },
];

export function autoPickPollImage(question: string, category: PollCategory): string {
  const lower = question.toLowerCase();
  for (const rule of KEYWORD_IMAGE_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule.image;
    }
  }
  return POLL_CATEGORY_IMAGES[category] || POLL_CATEGORY_IMAGES.civic;
}

export function getPollShareUrl(pollId: string): string {
  if (typeof window === 'undefined') return `/?poll=${encodeURIComponent(pollId)}`;
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('poll', pollId);
  return url.toString();
}
