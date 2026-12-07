import { BloodGroup, HelpGroup, LangIndex, NewsPost, OpinionPoll } from '../types';

export const LANG_LABELS = ['EN', 'മ', 'हि'] as const;
export const LANG_CODES = ['en', 'ml', 'hi'] as const;

export const UI_TEXT = {
  brandShort: ['People Link', 'പീപ്പിൾ ലിങ്ക്', 'पीपल लिंक'],
  title: ['Akshaya Jana Sahaya', 'അക്ഷയ ജനസഹായ', 'अक्षय जन सहायता'],
  subtitle: [
    'Akshaya Hastham · Help at Anywhere',
    'അക്ഷയ ഹസ്തം · എവിടെയും സഹായം',
    'अक्षय हस्तम · हर जगह सहायता',
  ],
  navHome: ['Home', 'ഹോം', 'होम'],
  navServices: ['Services', 'സേവനങ്ങൾ', 'सेवाएँ'],
  navNews: ['Live News & Posters', 'തത്സമയ വാർത്തകൾ', 'लाइव समाचार'],
  navPolls: ['Citizens Polls & AI', 'ജനകീയ വോട്ടെടുപ്പ്', 'जनमत व AI'],
  navMain: ['Main', 'പ്രധാനം', 'मुख्य'],
  navNearby: ['Nearby', 'അടുത്ത്', 'नज़दीक'],
  navCommunity: ['Community', 'സമൂഹം', 'समुदाय'],
  navCrm: ['Akshaya CRM', 'അക്ഷയ CRM', 'अक्षय CRM'],
  askHelpOrService: [
    'Ask a Help or Service',
    'സഹായമോ സേവനമോ ചോദിക്കുക',
    'मदद या सेवा पूछें',
  ],
  askHelpPrompt: [
    'Type what you need or choose a shortcut below — completely free.',
    'നിങ്ങൾക്ക് ആവശ്യമുള്ള സഹായം ടൈപ്പ് ചെയ്യുക അല്ലെങ്കിൽ താഴെ തിരഞ്ഞെടുക്കുക — പൂർണ്ണമായും സൗജന്യം.',
    'अपनी ज़रूरत लिखें या नीचे दिए शॉर्टकट चुनें — पूरी तरह निःशुल्क।',
  ],
  quickShortcuts: [
    'All Service Shortcuts',
    'എല്ലാ സേവന കുറുക്കുവഴികളും',
    'सभी सेवा शॉर्टकट',
  ],
  signIn: ['Sign in with Google', 'ഗൂഗിൾ ലോഗിൻ', 'Google साइन इन'],
  signOut: ['Sign out', 'ലോഗൗട്ട്', 'साइन आउट'],
  welcome: ['Welcome', 'സ്വാഗതം', 'स्वागत है'],
  heroTitle: [
    'Akshaya services & citizen help, connected free',
    'അക്ഷയ സേവനങ്ങളും ജനസഹായവും ഒരിടത്ത്, സൗജന്യമായി',
    'अक्षय सेवाएँ और जन सहायता, सबके लिए निःशुल्क',
  ],
  heroDesc: [
    'Locate nearby Akshaya e-centres with live GPS, browse required documents, connect with blood donors & priority welfare support, or reach verified Akshaya providers directly through the two-way CRM.',
    'GPS വഴി അടുത്തുള്ള അക്ഷയ കേന്ദ്രങ്ങൾ കണ്ടെത്തുക, രേഖകൾ പരിശോധിക്കുക, രക്തദാതാക്കളുമായും മുൻഗണനാ സഹായവുമായും ബന്ധപ്പെടുക, അക്ഷയ CRM വഴി നേരിട്ട് സംശയങ്ങൾ ചോദിക്കുക.',
    'GPS से नज़दीकी अक्षय केंद्र खोजें, ज़रूरी दस्तावेज़ देखें, रक्तदान व जन सहायता से जुड़ें और दो-तरफ़ा अक्षय CRM से सीधे सेवा प्रदाताओं से जुड़ें।',
  ],
  findNearbyCta: ['Locate Nearest Centre', 'അടുത്ത കേന്ദ്രം കണ്ടെത്തുക', 'नज़दीकी केंद्र खोजें'],
  openCrmCta: ['Open Akshaya CRM', 'അക്ഷയ CRM തുറക്കുക', 'अक्षय CRM खोलें'],
  installAndroid: ['Install Android App', 'ആൻഡ്രോയിഡ് ആപ്പ് ഇൻസ്റ്റാൾ', 'Android ऐप इंस्टॉल करें'],
  emergencyTitle: ['24x7 Emergency Helplines', 'അടിയന്തര ഹെൽപ്‌ലൈൻ', 'आपातकालीन हेल्पलाइन'],
  priorityTitle: ['Priority Care & Doorstep Support', 'മുൻഗണനാ പരിചരണം', 'प्राथमिक देखभाल सहायता'],
  priorityDesc: [
    'Free assistance with forms, welfare pensions, UDID disability cards, scholarships, and certificates for persons with disability, SC/ST families, elders, widows, and destitute households.',
    'ഭിന്നശേഷിക്കാർ, പട്ടികജാതി/വർഗ്ഗം, വയോജനങ്ങൾ, വിധവകൾ എന്നിവർക്ക് ഫോറം, പെൻഷൻ, UDID, സ്കോളർഷിപ്പ് എന്നിവയിൽ സൗജന്യ സഹായം.',
    'दिव्यांग, SC/ST, बुज़ुर्ग, विधवा और निर्धन परिवारों को फ़ॉर्म, पेंशन, UDID और छात्रवृत्ति में निःशुल्क सहायता।',
  ],
  searchServices: [
    'Search services or documents…',
    'സേവനമോ രേഖകളോ തിരയുക…',
    'सेवा या दस्तावेज़ खोजें…',
  ],
  documentsLabel: ['Required Documents', 'ആവശ്യമായ രേഖകൾ', 'आवश्यक दस्तावेज़'],
  askCrmBtn: ['Ask via Akshaya CRM', 'അക്ഷയ CRM-ൽ ചോദിക്കുക', 'अक्षय CRM से पूछें'],
  officialSite: ['Official Akshaya Portal', 'ഔദ്യോഗിക അക്ഷയ പോർട്ടൽ', 'आधिकारिक अक्षय पोर्टल'],
  detectGps: ['Detect My Exact GPS', 'എന്റെ കൃത്യമായ GPS കണ്ടെത്തുക', 'मेरी सटीक GPS लोकेशन'],
  selectDistrict: ['Choose Kerala District', 'ജില്ല തിരഞ്ഞെടുക്കുക', 'केरल ज़िला चुनें'],
  nearestTowns: ['Nearest Kerala Towns', 'അടുത്തുള്ള നഗരങ്ങൾ', 'नज़दीकी शहर'],
  accuracyLabel: ['GPS Accuracy', 'GPS കൃത്യത', 'GPS सटीकता'],
  findingGps: ['Refining GPS lock…', 'GPS കൃത്യത മെച്ചപ്പെടുത്തുന്നു…', 'GPS सिग्नल सुधार रहे हैं…'],
  gpsExcellent: ['Excellent GPS lock', 'മികച്ച കൃത്യത', 'बेहतरीन सिग्नल'],
  gpsFair: ['Good signal', 'നല്ല കൃത്യത', 'अच्छा सिग्नल'],
  gpsLow: [
    'Low precision — step outdoors or enable high-accuracy GPS',
    'കുറഞ്ഞ കൃത്യത — പുറത്തിറങ്ങി GPS ഓണാക്കുക',
    'कम सटीकता — बाहर जाएँ और सटीक GPS चालू करें',
  ],
  outsideKerala: [
    'Coordinates appear outside Kerala. Showing nearest Kerala towns for reference.',
    'നിങ്ങൾ കേരളത്തിന് പുറത്താണെന്ന് തോന്നുന്നു. അടുത്തുള്ള കേരള നഗരങ്ങൾ കാണിക്കുന്നു.',
    'लोकेशन केरल से बाहर लगती है। संदर्भ के लिए नज़दीकी शहर दिखा रहे हैं।',
  ],
  locationBlocked: [
    'Location access is blocked. Enable location in browser/Android settings or pick a district below.',
    'ലൊക്കേഷൻ അനുമതി തടഞ്ഞിരിക്കുന്നു. സെറ്റിംഗ്സിൽ അനുവദിക്കുക അല്ലെങ്കിൽ താഴെ ജില്ല തിരഞ്ഞെടുക്കുക.',
    'लोकेशन अनुमति बंद है। सेटिंग में अनुमति दें या नीचे ज़िला चुनें।',
  ],
  mapsAtSpot: ['Akshaya Centres Near Me', 'എന്റെ സ്ഥലത്തെ അക്ഷയ കേന്ദ്രങ്ങൾ', 'मेरे पास अक्षय केंद्र'],
  androidMaps: ['Open in Android Maps', 'ആൻഡ്രോയിഡ് മാപ്പിൽ തുറക്കുക', 'Android मैप में खोलें'],
  directions: ['Directions', 'വഴി', 'रास्ता'],
  tabBlood: ['Blood Network', 'രക്തദാനം', 'रक्त नेटवर्क'],
  tabHelp: ['Priority Help', 'ജനസഹായം', 'जन सहायता'],
  tabGroups: ['NGOs & Groups', 'സംഘടനകൾ', 'संगठन और NGO'],
  tabOffers: ['Provider Camps', 'സേവന ക്യാമ്പുകൾ', 'सेवा शिविर'],
  crmTitle: ['Akshaya Account & Two-Way CRM', 'അക്ഷയ അക്കൗണ്ടും CRM-ഉം', 'अक्षय खाता और दो-तरफ़ा CRM'],
  crmSubtitle: [
    'Direct, completely free connection between citizens (requesters) and Akshaya centres / volunteers (providers) or vice versa.',
    'പൊതുജനങ്ങളും അക്ഷയ കേന്ദ്രങ്ങളും / സന്നദ്ധപ്രവർത്തകരും തമ്മിലുള്ള സൗജന്യ നേരിട്ടുള്ള CRM ബന്ധം.',
    'नागरिकों (अनुरोधकर्ताओं) और अक्षय केंद्रों / सेवा प्रदाताओं के बीच निःशुल्क सीधा CRM जुड़ाव।',
  ],
  signInPrompt: [
    'Sign in with Google to save posts, register your Akshaya Account, or exchange CRM messages.',
    'പോസ്റ്റുകൾ സേവ് ചെയ്യാനും അക്ഷയ അക്കൗണ്ട് തുറക്കാനും CRM സന്ദേശങ്ങൾ അയക്കാനും ഗൂഗിൾ ലോഗിൻ ചെയ്യുക.',
    'पोस्ट सहेजने, अक्षय खाता बनाने या CRM संदेश भेजने के लिए Google से साइन इन करें।',
  ],
  noItems: ['No entries match this filter yet.', 'ഈ വിഭാഗത്തിൽ വിവരങ്ങളൊന്നുമില്ല.', 'इस श्रेणी में अभी कोई प्रविष्टि नहीं है।'],
  submit: ['Submit', 'സമർപ്പിക്കുക', 'जमा करें'],
  allLabel: ['All', 'എല്ലാം', 'सभी'],
} as const;

export const tr = (key: keyof typeof UI_TEXT, lang: LangIndex): string => UI_TEXT[key][lang];

export interface AkshayaServiceItem {
  id: string;
  code: string;
  emoji: string;
  image: string;
  names: [string, string, string];
  summaries: [string, string, string];
  docs: string;
  category: string;
}

export const AKSHAYA_SERVICES: AkshayaServiceItem[] = [
  {
    id: 'aadhaar',
    code: '01',
    emoji: '🆔',
    image: '/src/assets/images/svc_identity_kiosk_1796461180689.jpg',
    names: ['Aadhaar update & enrolment', 'ആധാർ പുതുക്കൽ', 'आधार अपडेट'],
    summaries: [
      'Update address, mobile number, photo, or biometrics on your Aadhaar card.',
      'ആധാർ കാർഡിലെ വിലാസം, ഫോൺ നമ്പർ, ഫോട്ടോ എന്നിവ പുതുക്കുക.',
      'अपने आधार कार्ड में पता, मोबाइल नंबर या बायोमेट्रिक अपडेट करें।',
    ],
    docs: 'Existing Aadhaar, address proof, active mobile number',
    category: 'Identity & Civil',
  },
  {
    id: 'certificates',
    code: '02',
    emoji: '📜',
    image: '/src/assets/images/svc_certificates_desk_1796461180775.jpg',
    names: ['Income / Caste / Nativity certificate', 'വരുമാന / ജാതി / നേറ്റിവിറ്റി സർട്ടിഫിക്കറ്റ്', 'आय / जाति / निवास प्रमाणपत्र'],
    summaries: [
      'Apply for official e-District revenue certificates for jobs, college, or schemes.',
      'ജോലി, പഠനം, സർക്കാർ ആനുകൂല്യങ്ങൾ എന്നിവയ്ക്കുള്ള ഇ-ഡിസ്ട്രിക്ട് സർട്ടിഫിക്കറ്റുകൾ.',
      'नौकरी, कॉलेज और सरकारी योजनाओं के लिए आधिकारिक प्रमाणपत्र बनवाएँ।',
    ],
    docs: 'Ration card, Aadhaar, school certificate, passport photo',
    category: 'Revenue Certificates',
  },
  {
    id: 'ration',
    code: '03',
    emoji: '🍚',
    image: '/src/assets/images/svc_ration_utilities_1796461181536.jpg',
    names: ['Ration card services', 'റേഷൻ കാർഡ് സേവനങ്ങൾ', 'राशन कार्ड सेवाएँ'],
    summaries: [
      'Add or remove family members, transfer card, or apply for priority ration card.',
      'റേഷൻ കാർഡിൽ അംഗങ്ങളെ ചേർക്കൽ, തിരുത്തൽ, മുൻഗണനാ കാർഡ് അപേക്ഷ.',
      'राशन कार्ड में परिवार के सदस्य जोड़ें, हटाएँ या कार्ड ट्रांसफर करें।',
    ],
    docs: 'Aadhaar of family members, existing card, house tax receipt',
    category: 'Civil Supplies',
  },
  {
    id: 'utility',
    code: '04',
    emoji: '💡',
    image: '/src/assets/images/svc_ration_utilities_1796461181536.jpg',
    names: ['KSEB & Kerala Water bill payment', 'വൈദ്യുതി / വെള്ളക്കരം അടക്കൽ', 'बिजली / पानी बिल भुगतान'],
    summaries: [
      'Pay electricity (KSEB) and Kerala Water Authority bills and get instant receipts.',
      'വൈദ്യുതി, കുടിവെള്ള ബില്ലുകൾ അടച്ച് രസീത് ഉടൻ കൈപ്പറ്റുക.',
      'बिजली (KSEB) और पानी के बिल भरें और तुरंत रसीद प्राप्त करें।',
    ],
    docs: 'Consumer number / latest bill copy',
    category: 'Utility Bills',
  },
  {
    id: 'pension',
    code: '05',
    emoji: '👵',
    image: '/src/assets/images/svc_welfare_care_1796461181455.jpg',
    names: ['Social welfare pension & mustering', 'ക്ഷേമ പെൻഷൻ', 'कल्याण पेंशन'],
    summaries: [
      'Apply for old-age, widow, or agricultural pension and complete annual biometric mustering.',
      'വാർദ്ധക്യ, വിധവ പെൻഷൻ അപേക്ഷകളും വാർഷിക ബയോമെട്രിക് മസ്റ്ററിംഗും.',
      'वृद्धावस्था, विधवा पेंशन आवेदन और वार्षिक बायोमेट्रिक मस्टरिंग करवाएँ।',
    ],
    docs: 'Aadhaar, bank passbook, age/disability/widow proof, income certificate',
    category: 'Welfare & Priority',
  },
  {
    id: 'scholarship',
    code: '06',
    emoji: '🎓',
    image: '/src/assets/images/svc_education_jobs_1796461182732.jpg',
    names: ['Scholarships (SC/ST/OBC/Minority)', 'സ്കോളർഷിപ്പുകൾ', 'छात्रवृत्ति आवेदन'],
    summaries: [
      'Submit e-Grantz, NSP, and minority student scholarship applications before deadlines.',
      'വിദ്യാർത്ഥികൾക്കുള്ള ഇ-ഗ്രാന്റ്സ്, എൻ.എസ്.പി സ്കോളർഷിപ്പ് അപേക്ഷകൾ.',
      'छात्रों के लिए ई-ग्रांट्स, NSP और अल्पसंख्यक छात्रवृत्ति फ़ॉर्म भरें।',
    ],
    docs: 'Caste & income certificate, marksheet, bank passbook, bonafide letter',
    category: 'Education',
  },
  {
    id: 'passport',
    code: '07',
    emoji: '🛂',
    image: '/src/assets/images/svc_identity_kiosk_1796461180689.jpg',
    names: ['Passport / PAN / Voter ID', 'പാസ്പോർട്ട് / പാൻ / വോട്ടർ ഐഡി', 'पासपोर्ट / पैन / वोटर आईडी'],
    summaries: [
      'Book passport appointments, apply for new PAN card, or update Voter ID details.',
      'പാസ്പോർട്ട് അപേക്ഷ, പുതിയ പാൻ കാർഡ്, വോട്ടർ ഐഡി തിരുത്തലുകൾ.',
      'पासपोर्ट अपॉइंटमेंट, नया पैन कार्ड या वोटर आईडी अपडेट करवाएँ।',
    ],
    docs: 'Aadhaar, birth proof, address proof, photo',
    category: 'Identity & Civil',
  },
  {
    id: 'insurance',
    code: '08',
    emoji: '🏥',
    image: '/src/assets/images/svc_health_banking_1796461182778.jpg',
    names: ['Health insurance (Karunya, Ayushman)', 'ആരോഗ്യ ഇൻഷുറൻസ്', 'स्वास्थ्य बीमा (आयुष्मान/कारुण्य)'],
    summaries: [
      'Enrol your family in KASP Karunya Arogya Suraksha Padhathi & Ayushman Bharat cards.',
      'കാരുണ്യ ആരോഗ്യ സുരക്ഷാ പദ്ധതി (KASP), ആയുഷ്മാൻ ഭാരത് കാർഡ് രജിസ്ട്രേഷൻ.',
      'कारुण्य और आयुष्मान भारत मुफ्त अस्पताल स्वास्थ्य कार्ड बनवाएँ।',
    ],
    docs: 'Ration card, Aadhaar of family members',
    category: 'Health & Welfare',
  },
  {
    id: 'udid',
    code: '09',
    emoji: '♿',
    image: '/src/assets/images/svc_welfare_care_1796461181455.jpg',
    names: ['Disability ID (UDID) & benefits', 'ഭിന്നശേഷി ഐഡി (UDID)', 'दिव्यांग पहचान पत्र (UDID)'],
    summaries: [
      'Register for Unique Disability ID card, travel concessions, and priority welfare schemes.',
      'ഭിന്നശേഷിക്കാർക്കുള്ള UDID കാർഡ്, യാത്രാ ആനുകൂല്യങ്ങൾ, പെൻഷൻ സഹായം.',
      'दिव्यांगजनों के लिए UDID कार्ड, यात्रा छूट और पेंशन सहायता प्राप्त करें।',
    ],
    docs: 'Medical board certificate, photo, Aadhaar',
    category: 'Welfare & Priority',
  },
  {
    id: 'psc',
    code: '10',
    emoji: '💼',
    image: '/src/assets/images/svc_education_jobs_1796461182732.jpg',
    names: ['PSC & public job applications', 'പിഎസ്‌സി / തൊഴിൽ അപേക്ഷകൾ', 'PSC / नौकरी आवेदन'],
    summaries: [
      'Create Kerala PSC Thulasi profile, scan photo/signature, and apply for govt exams.',
      'കേരള പി.എസ്.സി തുളസി പ്രൊഫൈൽ നിർമ്മാണവും പരീക്ഷാ അപേക്ഷകളും.',
      'केरल PSC प्रोफ़ाइल बनाएँ और सरकारी नौकरी परीक्षाओं के लिए आवेदन करें।',
    ],
    docs: 'Photo, signature scan, SSLC & qualification certificates',
    category: 'Employment',
  },
  {
    id: 'land',
    code: '11',
    emoji: '🏠',
    image: '/src/assets/images/svc_certificates_desk_1796461180775.jpg',
    names: ['Land tax & property services', 'ഭൂനികുതി / റവന്യൂ സേവനങ്ങൾ', 'भूमि कर / संपत्ति सेवाएँ'],
    summaries: [
      'Pay annual land tax (Thandapper), request possession certificate, or check encumbrance.',
      'ഭൂനികുതി അടക്കൽ, കൈവശാവകാശ സർട്ടിഫിക്കറ്റ്, തണ്ടപ്പേര് സേവനങ്ങൾ.',
      'वार्षिक भूमि कर जमा करें और संपत्ति / स्वामित्व प्रमाणपत्र प्राप्त करें।',
    ],
    docs: 'Previous tax receipt, survey number, Aadhaar',
    category: 'Revenue Certificates',
  },
  {
    id: 'banking',
    code: '12',
    emoji: '💸',
    image: '/src/assets/images/svc_health_banking_1796461182778.jpg',
    names: ['Bank & social security (PMJJBY, PMSBY)', 'ബാങ്ക് / ഇൻഷുറൻസ് സേവനങ്ങൾ', 'बैंक और बीमा योजनाएँ'],
    summaries: [
      'Enrol in low-cost life & accident insurance (PMJJBY/PMSBY) and link Aadhaar DBT.',
      'PMJJBY, PMSBY ഇൻഷുറൻസ് പദ്ധതികളിലും ആധാർ ബാങ്ക് ലിങ്കിംഗിലും ചേരുക.',
      'कम प्रीमियम जीवन व दुर्घटना बीमा (PMJJBY/PMSBY) और DBT लिंक करवाएँ।',
    ],
    docs: 'Aadhaar, active savings bank passbook',
    category: 'Financial Inclusion',
  },
];

export const EMERGENCY_HELPLINES = [
  { number: '112', emoji: '🚓', label: 'Police / Emergency', short: 'Police' },
  { number: '108', emoji: '🚑', label: 'Ambulance', short: 'Ambulance' },
  { number: '1098', emoji: '🧒', label: 'Childline', short: 'Childline' },
  { number: '14567', emoji: '👴', label: 'Elderline', short: 'Elderline' },
  { number: '181', emoji: '👩', label: 'Women Helpline', short: 'Women' },
  { number: '1056', emoji: '🩺', label: 'DISHA Health', short: 'DISHA' },
] as const;

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export const KERALA_DISTRICTS = [
  'Thiruvananthapuram',
  'Kollam',
  'Pathanamthitta',
  'Alappuzha',
  'Kottayam',
  'Idukki',
  'Ernakulam',
  'Thrissur',
  'Palakkad',
  'Malappuram',
  'Kozhikode',
  'Wayanad',
  'Kannur',
  'Kasaragod',
] as const;

export const HELP_CATEGORIES = [
  '🧒 Child in distress',
  '👴 Elderly help',
  '♿ Disability support',
  '🧑‍🌾 SC/ST welfare',
  '🍲 Food / shelter',
  '💊 Medicine / treatment',
  '📚 Education aid',
  '🤝 Other',
] as const;

export const GROUP_CATEGORIES = [
  'Government services',
  'NGO / Charitable trust',
  'Blood donors group',
  'Child welfare',
  'Elder care / palliative',
  'Disability support',
  'SC/ST welfare',
  'Women support',
  'Free legal aid',
  'Food / shelter',
  'Education / scholarship',
  'Health / medical',
  'Volunteer group',
  'Other',
] as const;

export const SEEDED_GROUPS: HelpGroup[] = [
  {
    id: 'seed-akshaya-ksitm',
    ownerUid: 'official-seed',
    orgName: 'Akshaya (Kerala State IT Mission)',
    category: 'Government services',
    district: 'All Kerala',
    services: 'Official Akshaya e-governance portal, centre locator, and citizen service guidelines.',
    websiteUrl: 'https://akshaya.kerala.gov.in',
    publicHelpline: '04712525444',
    visibility: 'public',
    seed: true,
  },
  {
    id: 'seed-childline-1098',
    ownerUid: 'official-seed',
    orgName: 'CHILDLINE 1098 India',
    category: 'Child welfare',
    district: 'All Kerala',
    services: '24x7 free emergency helpline and outreach protection for children in distress.',
    websiteUrl: 'https://www.childlineindia.org',
    publicHelpline: '1098',
    visibility: 'public',
    seed: true,
  },
  {
    id: 'seed-elderline-14567',
    ownerUid: 'official-seed',
    orgName: 'National Helpline for Senior Citizens (Elderline)',
    category: 'Elder care / palliative',
    district: 'All Kerala',
    services: 'Free guidance, pension support, rescue, and care coordination for senior citizens.',
    publicHelpline: '14567',
    visibility: 'public',
    seed: true,
  },
];

export interface KeralaTown {
  name: string;
  lat: number;
  lng: number;
}

export const KERALA_TOWNS: KeralaTown[] = [
  { name: 'Thiruvananthapuram', lat: 8.5241, lng: 76.9366 },
  { name: 'Neyyattinkara', lat: 8.399, lng: 77.083 },
  { name: 'Attingal', lat: 8.696, lng: 76.815 },
  { name: 'Varkala', lat: 8.7338, lng: 76.7163 },
  { name: 'Kollam', lat: 8.8932, lng: 76.6141 },
  { name: 'Karunagappally', lat: 9.058, lng: 76.533 },
  { name: 'Kottarakkara', lat: 9.0, lng: 76.777 },
  { name: 'Punalur', lat: 9.015, lng: 76.927 },
  { name: 'Adoor', lat: 9.154, lng: 76.731 },
  { name: 'Pathanamthitta', lat: 9.2648, lng: 76.787 },
  { name: 'Thiruvalla', lat: 9.384, lng: 76.574 },
  { name: 'Chengannur', lat: 9.317, lng: 76.611 },
  { name: 'Alappuzha', lat: 9.4981, lng: 76.3388 },
  { name: 'Cherthala', lat: 9.684, lng: 76.34 },
  { name: 'Kottayam', lat: 9.5916, lng: 76.5222 },
  { name: 'Changanassery', lat: 9.443, lng: 76.541 },
  { name: 'Pala', lat: 9.714, lng: 76.684 },
  { name: 'Vaikom', lat: 9.749, lng: 76.396 },
  { name: 'Kattappana', lat: 9.75, lng: 77.11 },
  { name: 'Thodupuzha', lat: 9.896, lng: 76.718 },
  { name: 'Munnar', lat: 10.0889, lng: 77.0595 },
  { name: 'Muvattupuzha', lat: 9.989, lng: 76.579 },
  { name: 'Kochi', lat: 9.9312, lng: 76.2673 },
  { name: 'Aluva', lat: 10.1004, lng: 76.357 },
  { name: 'Perumbavoor', lat: 10.114, lng: 76.478 },
  { name: 'Angamaly', lat: 10.196, lng: 76.386 },
  { name: 'Kodungallur', lat: 10.226, lng: 76.195 },
  { name: 'Irinjalakuda', lat: 10.342, lng: 76.211 },
  { name: 'Chalakudy', lat: 10.305, lng: 76.334 },
  { name: 'Thrissur', lat: 10.5276, lng: 76.2144 },
  { name: 'Guruvayur', lat: 10.594, lng: 76.041 },
  { name: 'Kunnamkulam', lat: 10.65, lng: 76.075 },
  { name: 'Chittur', lat: 10.698, lng: 76.748 },
  { name: 'Palakkad', lat: 10.7867, lng: 76.6548 },
  { name: 'Ottapalam', lat: 10.77, lng: 76.377 },
  { name: 'Mannarkkad', lat: 10.993, lng: 76.46 },
  { name: 'Ponnani', lat: 10.767, lng: 75.926 },
  { name: 'Tirur', lat: 10.912, lng: 75.922 },
  { name: 'Tirurangadi', lat: 11.041, lng: 75.929 },
  { name: 'Perinthalmanna', lat: 10.976, lng: 76.226 },
  { name: 'Malappuram', lat: 11.0732, lng: 76.074 },
  { name: 'Manjeri', lat: 11.12, lng: 76.12 },
  { name: 'Kondotty', lat: 11.148, lng: 75.962 },
  { name: 'Nilambur', lat: 11.28, lng: 76.23 },
  { name: 'Kozhikode', lat: 11.2588, lng: 75.7804 },
  { name: 'Koyilandy', lat: 11.439, lng: 75.695 },
  { name: 'Vadakara', lat: 11.6, lng: 75.59 },
  { name: 'Kalpetta', lat: 11.6103, lng: 76.083 },
  { name: 'Sulthan Bathery', lat: 11.664, lng: 76.257 },
  { name: 'Mananthavady', lat: 11.801, lng: 76.004 },
  { name: 'Thalassery', lat: 11.748, lng: 75.489 },
  { name: 'Kannur', lat: 11.8745, lng: 75.3704 },
  { name: 'Taliparamba', lat: 12.039, lng: 75.362 },
  { name: 'Payyannur', lat: 12.103, lng: 75.201 },
  { name: 'Kanhangad', lat: 12.308, lng: 75.089 },
  { name: 'Kasaragod', lat: 12.4996, lng: 74.9869 },
  { name: 'Manjeshwar', lat: 12.71, lng: 74.889 },
];

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export function normalizeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function normalizeWhatsAppUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/\D/g, '').slice(-10);
  if (digits.length < 10) return null;
  return `https://wa.me/91${digits}`;
}

export const POSTER_TEMPLATES = [
  {
    name: 'Aadhaar Free Update Drive',
    url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1000&q=80',
    category: 'breaking' as const,
  },
  {
    name: 'Doorstep UDID & Disability Camp',
    url: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=1000&q=80',
    category: 'camp_alert' as const,
  },
  {
    name: 'Welfare Pension & Mustering Notice',
    url: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=1000&q=80',
    category: 'deadline' as const,
  },
  {
    name: 'Kerala e-District Services Banner',
    url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1000&q=80',
    category: 'service_poster' as const,
  },
  {
    name: 'Student Scholarship & Fellowship Desk',
    url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80',
    category: 'scheme_update' as const,
  },
];

export const SEEDED_NEWS_POSTS: NewsPost[] = [
  {
    id: 'seed-news-1',
    authorUid: 'akshaya_state_desk',
    authorName: 'Akshaya State Mission Kerala',
    authorRole: 'official',
    title: '🔴 Free Aadhaar Document (POI & POA) Update Deadline Extended — Visit Your Nearest Akshaya',
    content: 'UIDAI has announced an extension for citizens to update their Proof of Identity (POI) and Proof of Address (POA) documents in Aadhaar cards issued over 10 years ago. Citizens can complete demographic updates, biometrics, and mobile linking at any authorized Akshaya centre across Kerala.',
    category: 'breaking',
    posterUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1000&q=80',
    serviceName: 'Aadhaar Card Services',
    district: 'All Kerala',
    likesCount: 142,
    externalLink: 'https://myaadhaar.uidai.gov.in',
    helplinePhone: '1947',
    isTickerAlert: true,
    commentsCount: 18,
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 3600 },
  },
  {
    id: 'seed-news-2',
    authorUid: 'pang_south_centre',
    authorName: 'Akshaya Centre Pang South (MPM-104)',
    authorRole: 'akshaya_staff',
    title: '📢 Special Doorstep UDID Disability Card & Senior Citizen Mustering Drive',
    content: 'Our team is conducting special doorstep visits for bedridden elders and differently-abled citizens who cannot visit centres in person. Assistance includes UDID card renewal, life certificate mustering, and welfare pension verification. Request a home visit via People Link CRM or call directly.',
    category: 'camp_alert',
    posterUrl: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=1000&q=80',
    serviceName: 'UDID Disability ID Card',
    district: 'Malappuram',
    likesCount: 98,
    helplinePhone: '0483-2734100',
    isTickerAlert: true,
    commentsCount: 12,
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 7200 },
  },
  {
    id: 'seed-news-3',
    authorUid: 'kozhikode_akshaya_forum',
    authorName: 'District e-Governance Society Kozhikode',
    authorRole: 'official',
    title: '⭐ Ration Card e-KYC Verification Camps Active at All Ward Akshaya Desks',
    content: 'All ration card members must complete e-KYC verification using Aadhaar biometric authentication before month-end to ensure uninterrupted PDS grain allocations and state welfare card subsidies. Bring original ration card and Aadhaar.',
    category: 'deadline',
    posterUrl: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=1000&q=80',
    serviceName: 'Ration Card e-KYC',
    district: 'Kozhikode',
    likesCount: 86,
    externalLink: 'https://civilsupplieskerala.gov.in',
    isTickerAlert: true,
    commentsCount: 9,
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 14400 },
  },
  {
    id: 'seed-news-4',
    authorUid: 'citizen_rep_ernakulam',
    authorName: 'Ernakulam Civic Volunteers Association',
    authorRole: 'community_rep',
    title: '🖼️ Service Poster: CMDRF Financial Relief & Medical Assistance Application Guidelines',
    content: 'Visual poster infographic outlining eligibility, village officer income certification, hospital bills summary, and bank account linking required for Chief Ministers Distress Relief Fund (CMDRF). Free upload and tracking available at all local centres.',
    category: 'service_poster',
    posterUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1000&q=80',
    serviceName: 'CMDRF Relief & Distress Fund',
    district: 'Ernakulam',
    likesCount: 65,
    externalLink: 'https://cmdrf.kerala.gov.in',
    isTickerAlert: false,
    commentsCount: 4,
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 28800 },
  },
  {
    id: 'seed-news-5',
    authorUid: 'citizen_rahul_k',
    authorName: 'Rahul K. (Kottayam Citizen)',
    authorRole: 'citizen',
    title: '📢 Notice: Free Passport Seva Appointment & Document Pre-check Desk at Changanassery',
    content: 'Sharing a quick tip for anyone applying for Tatkaal or normal passports: Changanassery Akshaya desk is offering free pre-verification of Annexure affidavits and educational certificates before paying the official portal fee to avoid slot cancellations.',
    category: 'citizen_notice',
    serviceName: 'Passport Seva Kendra Appointment',
    district: 'Kottayam',
    likesCount: 41,
    isTickerAlert: false,
    commentsCount: 6,
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 43200 },
  },
];

export const SEEDED_POLLS: OpinionPoll[] = [
  {
    id: 'seed-poll-1',
    authorUid: 'kerala_civic_pulse',
    authorName: 'Kerala Civic Observatory',
    question: 'Should KSRTC introduce 24x7 electric feeder mini-buses connecting rural Panchayats to major Akshaya, hospital, and railway hubs?',
    description: 'Rural citizens often face high auto fares or lack of late-night transport to reach district hospitals, government offices, and Akshaya e-governance centres.',
    category: 'transport_roads',
    district: 'All Kerala',
    options: [
      'Strongly Support (Essential for rural equity)',
      'Support with peak-hour priority',
      'Neutral / Depends on financial viability',
      'Oppose (Existing private/bus services sufficient)',
    ],
    votes: { '0': 342, '1': 118, '2': 31, '3': 15 },
    totalVotes: 506,
    status: 'active',
    aiInsights: {
      sentiment: 'Overwhelming 90%+ Public Support',
      summary: 'With over 500 citizen votes, there is sweeping consensus that rural electric feeder connectivity directly impacts healthcare access and economic inclusion across Kerala Panchayats.',
      proVsCon: 'Supporters emphasize high auto costs for senior citizens and night emergencies, while conservative voters urge route rationalization to avoid overlapping with private stage carriages.',
      civicImplication: 'Local Self Government Department (LSGD) and Transport Ministry could co-fund green mini-buses through Panchayats plan funds.',
      recommendation: 'Launch a 6-month pilot in 3 hilly and coastal taluks before statewide scaling.',
      lastAnalyzedAt: Date.now() - 3600000,
    },
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 86400 },
  },
  {
    id: 'seed-poll-2',
    authorUid: 'social_justice_forum',
    authorName: 'Senior Citizens & Disability Rights Council',
    question: 'Should Kerala implement mandatory doorstep delivery for all revenue certificates and welfare musterings for citizens aged 75+ and UDID cardholders?',
    description: 'Evaluating whether Grama Panchayats and Akshaya centres should have a statutory obligation to dispatch mobile operators directly to elder and bedridden citizens.',
    category: 'social_welfare',
    district: 'All Kerala',
    options: [
      'Yes, make it a mandatory statutory right',
      'Yes, but allow nominal service charge for travel',
      'Keep voluntary through NGO/volunteer networks',
      'No, current portal/agent system is adequate',
    ],
    votes: { '0': 289, '1': 94, '2': 22, '3': 7 },
    totalVotes: 412,
    status: 'active',
    aiInsights: {
      sentiment: 'Decisive 92% Favor Statutory Doorstep Care',
      summary: 'Citizens overwhelmingly back codifying doorstep service as an entitlement for vulnerable elders and persons with disabilities.',
      proVsCon: 'Advocates stress human dignity and preventing arduous physical travel to taluk offices; minor debate centers on funding travel allowances for operators.',
      civicImplication: 'Akshaya State Mission could introduce a dedicated Doorstep Care honorarium scheme utilizing state welfare cess.',
      recommendation: 'Formulate Grama Panchayat mobile Akshaya rosters with dedicated weekly ward schedules.',
      lastAnalyzedAt: Date.now() - 7200000,
    },
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 172800 },
  },
  {
    id: 'seed-poll-3',
    authorUid: 'digital_kerala_initiative',
    authorName: 'Cyber Safe Kerala Collective',
    question: 'Are digital literacy and scam-prevention drives at local Akshaya centres effective enough to protect senior pensioners from online financial fraud?',
    description: 'With increasing UPI fraud, OTP phishing, and fake pension calls targeting elders, how can grassroots digital literacy be overhauled?',
    category: 'digital_kerala',
    district: 'All Kerala',
    options: [
      'Current drives need major expansion & weekly hands-on workshops',
      'Somewhat effective, but needs Kerala Police Cyberdome tie-up',
      'Sufficient for basic awareness',
      'Ineffective — requires strict bank-level physical safeguards',
    ],
    votes: { '0': 214, '1': 148, '2': 19, '3': 38 },
    totalVotes: 419,
    status: 'active',
    aiInsights: {
      sentiment: 'Active Demand for Cyberdome + Akshaya Alliance',
      summary: 'Public vote signals that while basic digital awareness exists, sophisticated scam tactics demand urgent interactive workshops and police cyber cell collaboration.',
      proVsCon: 'Elders frequently feel overwhelmed by rapid tech shifts; respondents want trusted physical Akshaya desks to act as certified cyber-safe help points.',
      civicImplication: 'Instituting a "Cyber Mitra" volunteer desk at each Akshaya centre would provide immediate triage for suspicious calls and messages.',
      recommendation: 'Deliver bilingual anti-fraud visual pamphlets with every welfare pension muster receipt.',
      lastAnalyzedAt: Date.now() - 10800000,
    },
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 259200 },
  },
  {
    id: 'seed-poll-4',
    authorUid: 'green_kerala_network',
    authorName: 'Kerala Environmental & Energy Policy Forum',
    question: 'Should domestic rooftop solar installations (PM Surya Ghar / ANERT) have unified single-window subsidy desks at all Akshaya centres?',
    description: 'Citizens report multiple bureaucratic delays between electricity board (KSEB), empaneled vendors, and national portal subsidies.',
    category: 'environment',
    district: 'All Kerala',
    options: [
      'Yes, unified single-window at Akshaya is urgently needed',
      'Yes, with transparent vendor rating & milestone tracking',
      'Current KSEB portal process is sufficient',
      'Neutral / Need more subsidy awareness',
    ],
    votes: { '0': 185, '1': 112, '2': 14, '3': 21 },
    totalVotes: 332,
    status: 'active',
    aiInsights: {
      sentiment: 'Strong 89% Call for Single-Window Streamlining',
      summary: 'Citizens strongly support consolidating rooftop green energy applications into the familiar, accessible Akshaya network.',
      proVsCon: 'Speedy subsidy clearance and accountability are paramount; citizens cite confusion navigating separate technical portals.',
      civicImplication: 'ANERT and KSEB could integrate their API pipelines into the Kerala Akshaya service menu.',
      recommendation: 'Train 2 operators per centre as certified PM Surya Ghar navigators.',
      lastAnalyzedAt: Date.now() - 14400000,
    },
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 345600 },
  },
];

