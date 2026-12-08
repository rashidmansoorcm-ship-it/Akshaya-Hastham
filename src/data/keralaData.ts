import {
  BloodGroup,
  HelpGroup,
  LangIndex,
  NewsCategory,
  NewsPost,
  OpinionPoll,
  PollCategory,
} from '../types';
import { POLL_CATEGORY_IMAGES } from '../utils/pollVisuals';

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
  askPlaceholder: [
    'e.g. Income certificate, Aadhaar update, pension, or home visit…',
    'ഉദാ. വരുമാന സർട്ടിഫിക്കറ്റ്, ആധാർ പുതുക്കൽ, പെൻഷൻ, ഹോം വിസിറ്റ്…',
    'जैसे आय प्रमाणपत्र, आधार अपडेट, पेंशन, या होम विज़िट…',
  ],
  askServiceCrmBtn: [
    'Ask Service (CRM)',
    'സേവനം ചോദിക്കുക (CRM)',
    'सेवा पूछें (CRM)',
  ],
  askPriorityHelpBtn: [
    'Ask Priority Help',
    'മുൻഗണനാ സഹായം ചോദിക്കുക',
    'प्राथमिक मदद माँगें',
  ],
  requestBloodBtn: [
    'Request Blood',
    'രക്തം ആവശ്യപ്പെടുക',
    'रक्त का अनुरोध करें',
  ],
  emergency112: ['Emergency 112', 'അടിയന്തര സഹായം 112', 'आपातकालीन 112'],
  quickShortcuts: [
    'All Service Shortcuts',
    'എല്ലാ സേവന കുറുക്കുവഴികളും',
    'सभी सेवा शॉर्टकट',
  ],
  quickShortcutsCardTitle: [
    '⚡ Quick Shortcuts',
    '⚡ വേഗത്തിലുള്ള കുറുക്കുവഴികൾ',
    '⚡ त्वरित शॉर्टकट',
  ],
  quickShortcutsCardDesc: [
    'Ask help or pick a service',
    'സഹായം ചോദിക്കുക അല്ലെങ്കിൽ സേവനം തിരഞ്ഞെടുക്കുക',
    'मदद पूछें या सेवा चुनें',
  ],
  bloodCareCardTitle: [
    '🩸 Blood & Care',
    '🩸 രക്തദാനവും പരിചരണവും',
    '🩸 रक्त व देखभाल',
  ],
  bloodCareCardDesc: [
    'Donors & priority welfare',
    'ദാതാക്കളും മുൻഗണനാ ക്ഷേമവും',
    'रक्तदाता और जन कल्याण',
  ],
  heroCareTitle: [
    'People Link · Akshaya Hastham',
    'പീപ്പിൾ ലിങ്ക് · അക്ഷയ ഹസ്തം',
    'पीपल लिंक · अक्षय हस्तम',
  ],
  heroCareCaption: [
    'Compassionate human support first — Akshaya staff standing beside every citizen in distress.',
    'കരുണാർദ്രമായ മനുഷ്യസ്പർശം — പ്രതിസന്ധിയിലായ ഓരോ പൗരന്റെയും കൂടെ അക്ഷയ ജീവനക്കാർ.',
    'मानवीय संवेदना सर्वोपरि — संकट में हर नागरिक के साथ खड़े अक्षय केंद्र कर्मी।',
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
  directDialHint: [
    'Direct dial on mobile & Android',
    'മൊബൈലിലും ആൻഡ്രോയിഡിലും നേരിട്ട് വിളിക്കാം',
    'मोबाइल व Android से सीधे कॉल करें',
  ],
  priorityTitle: ['Priority Care & Doorstep Support', 'മുൻഗണനാ പരിചരണം', 'प्राथमिक देखभाल सहायता'],
  priorityDesc: [
    'Free assistance with forms, welfare pensions, UDID disability cards, scholarships, and certificates for persons with disability, SC/ST families, elders, widows, and destitute households.',
    'ഭിന്നശേഷിക്കാർ, പട്ടികജാതി/വർഗ്ഗം, വയോജനങ്ങൾ, വിധവകൾ എന്നിവർക്ക് ഫോറം, പെൻഷൻ, UDID, സ്കോളർഷിപ്പ് എന്നിവയിൽ സൗജന്യ സഹായം.',
    'दिव्यांग, SC/ST, बुज़ुर्ग, विधवा और निर्धन परिवारों को फ़ॉर्म, पेंशन, UDID और छात्रवृत्ति में निःशुल्क सहायता।',
  ],
  requestPriorityCareBtn: [
    'Request Priority Care',
    'മുൻഗണനാ പരിചരണം ആവശ്യപ്പെടുക',
    'प्राथमिक सहायता का अनुरोध करें',
  ],
  popularServicesHeading: [
    '🏛️ Popular Akshaya Services',
    '🏛️ പ്രധാന അക്ഷയ സേവനങ്ങൾ',
    '🏛️ लोकप्रिय अक्षय सेवाएँ',
  ],
  viewAllServicesLink: [
    'View all 12 services →',
    'എല്ലാ 12 സേവനങ്ങളും കാണുക →',
    'सभी 12 सेवाएँ देखें →',
  ],
  liveTickerBadge: ['Live Ticker', 'തത്സമയ വാർത്ത', 'लाइव टिकर'],
  keralaAkshayaFeeds: [
    'Kerala Akshaya Feeds:',
    'കേരള അക്ഷയ വാർത്തകൾ:',
    'केरल अक्षय फ़ीड:',
  ],
  viewNewsPostersBtn: [
    'View News & Posters →',
    'വാർത്തകളും പോസ്റ്ററുകളും കാണുക →',
    'समाचार व पोस्टर देखें →',
  ],
  trendingPollBadge: ['Trending Public Poll', 'പ്രധാന ജനകീയ വോട്ടെടുപ്പ്', 'ट्रेंडिंग जनमत सर्वेक्षण'],
  geminiInsightsBadge: ['Gemini AI Insights', 'ജമിനി AI വിശകലനം', 'Gemini AI अंतर्दृष्टि'],
  voteSeeResultsBtn: [
    'Vote & See Results',
    'വോട്ട് ചെയ്യുക & ഫലം കാണുക',
    'वोट करें और परिणाम देखें',
  ],
  modServicesDesc: [
    '12 core Akshaya certificates, pensions, Aadhaar, UDID, and document checklists.',
    '12 പ്രധാന അക്ഷയ സർട്ടിഫിക്കറ്റുകൾ, പെൻഷൻ, ആധാർ, UDID, രേഖാ ലിസ്റ്റുകൾ.',
    '12 मुख्य अक्षय प्रमाणपत्र, पेंशन, आधार, UDID और दस्तावेज़ सूची।',
  ],
  modNewsDesc: [
    'Live scrolling alerts, service posters, community announcements, and social sharing.',
    'തത്സമയ അറിയിപ്പുകൾ, സേവന പോസ്റ്ററുകൾ, പൊതു അറിയിപ്പുകൾ, ഷെയറിംഗ്.',
    'लाइव अलर्ट, सेवा पोस्टर, जन सूचनाएँ और सोशल शेयरिंग।',
  ],
  modPollsDesc: [
    'Live voting on social and political issues, raise your own poll, and get Gemini AI insights.',
    'സാമൂഹിക-രാഷ്ട്രീയ വിഷയങ്ങളിൽ തത്സമയ വോട്ടെടുപ്പ്, സ്വന്തം പോൾ തുടങ്ങൽ, AI വിശകലനം.',
    'सामाजिक व राजनीतिक विषयों पर लाइव वोटिंग, नया पोल बनाएँ और Gemini AI विश्लेषण पाएँ।',
  ],
  modNearbyDesc: [
    'Live GPS triangulation across 57 Kerala towns & 14 districts with Android Maps.',
    '57 കേരള നഗരങ്ങളിലും 14 ജില്ലകളിലും തത്സമയ GPS തിരയലും ആൻഡ്രോയിഡ് മാപ്പും.',
    'केरल के 57 शहरों और 14 ज़िलों में लाइव GPS लोकेशन और Android मैप्स।',
  ],
  modCommunityDesc: [
    'Blood donors, priority welfare help, NGO directory, and free provider camps.',
    'രക്തദാതാക്കൾ, മുൻഗണനാ ക്ഷേമ സഹായം, NGO ഡയറക്ടറി, സൗജന്യ സേവന ക്യാമ്പുകൾ.',
    'रक्तदाता, प्राथमिक जन सहायता, NGO निर्देशिका और निःशुल्क सेवा शिविर।',
  ],
  modCrmDesc: [
    'Free Citizen & Provider accounts, real-time enquiry desk, CSV & CRM webhook sync.',
    'സൗജന്യ സിറ്റിസൺ-പ്രൊവൈഡർ അക്കൗണ്ടുകൾ, തത്സമയ എൻക്വയറി ഡെസ്ക്, CRM സിങ്ക്.',
    'निःशुल्क नागरिक व प्रदाता खाते, लाइव पूछताछ डेस्क और CRM सिंक।',
  ],
  footerTitle: [
    'People Link — Akshaya Hastham',
    'പീപ്പിൾ ലിങ്ക് — അക്ഷയ ഹസ്തം',
    'पीपल लिंक — अक्षय हस्तम',
  ],
  footerSub: [
    'Help at Anywhere · Free Public Service Portal & Android App',
    'എവിടെയും സഹായം · സൗജന്യ പൊതുജന സേവന പോർട്ടലും ആൻഡ്രോയിഡ് ആപ്പും',
    'हर जगह सहायता · निःशुल्क जन सेवा पोर्टल व Android ऐप',
  ],
  footerTagline: [
    '100% Free Citizen ↔ Akshaya Provider Access',
    '100% സൗജന്യം: പൊതുജനം ↔ അക്ഷയ കേന്ദ്രം നേരിട്ടുള്ള സേവനം',
    '100% निःशुल्क नागरिक ↔ अक्षय प्रदाता संपर्क',
  ],
  servicesSubHeading: [
    'Browse visual service cards, see what each service does, check required documents, or open a free CRM enquiry.',
    'സേവന കാർഡുകൾ പരിശോധിക്കുക, ആവശ്യമായ രേഖകൾ കാണുക, അല്ലെങ്കിൽ സൗജന്യമായി CRM അന്വേഷണം അയക്കുക.',
    'सेवा कार्ड देखें, प्रत्येक सेवा का विवरण और आवश्यक दस्तावेज़ जानें, या निःशुल्क CRM पूछताछ शुरू करें।',
  ],
  searchServices: [
    'Search services or documents…',
    'സേവനമോ രേഖകളോ തിരയുക…',
    'सेवा या दस्तावेज़ खोजें…',
  ],
  documentsLabel: ['Required Documents', 'ആവശ്യമായ രേഖകൾ', 'आवश्यक दस्तावेज़'],
  askCrmBtn: ['Ask via Akshaya CRM', 'അക്ഷയ CRM-ൽ ചോദിക്കുക', 'अक्षय CRM से पूछें'],
  officialSite: ['Official Akshaya Portal', 'ഔദ്യോഗിക അക്ഷയ പോർട്ടൽ', 'आधिकारिक अक्षय पोर्टल'],
  nearbySubHeading: [
    'High-accuracy GPS triangulation & district lookup with direct Android Maps intents.',
    'കൃത്യമായ GPS ലൊക്കേഷനും ജില്ലാ തിരയലും ആൻഡ്രോയിഡ് മാപ്പ് വഴികാട്ടിയും.',
    'उच्च-सटीकता GPS लोकेशन और ज़िला खोज, सीधे Android मैप्स दिशा-निर्देश के साथ।',
  ],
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
  akshayaCentresBtn: ['Akshaya Centres', 'അക്ഷയ കേന്ദ്രങ്ങൾ', 'अक्षय केंद्र'],
  communitySubHeading: [
    'Real-time distributed directory for blood donation, priority care, NGOs, and Akshaya service camps.',
    'രക്തദാനം, മുൻഗണനാ സഹായം, NGO സംഘടനകൾ, അക്ഷയ സേവന ക്യാമ്പുകൾ എന്നിവയ്ക്കുള്ള തത്സമയ ഡയറക്ടറി.',
    'रक्तदान, प्राथमिक देखभाल, NGO और अक्षय सेवा शिविरों के लिए लाइव सामुदायिक निर्देशिका।',
  ],
  tabBlood: ['Blood Network', 'രക്തദാനം', 'रक्त नेटवर्क'],
  tabHelp: ['Priority Help', 'ജനസഹായം', 'जन सहायता'],
  tabGroups: ['NGOs & Groups', 'സംഘടനകൾ', 'संगठन और NGO'],
  tabOffers: ['Provider Camps', 'സേവന ക്യാമ്പുകൾ', 'सेवा शिविर'],
  newsTitle: [
    '📰 Akshaya Live News & Service Posters',
    '📰 അക്ഷയ തത്സമയ വാർത്തകളും പോസ്റ്ററുകളും',
    '📰 अक्षय लाइव समाचार और सेवा पोस्टर',
  ],
  newsSubtitle: [
    'Live government deadlines, visual service posters, welfare announcements, and community notices posted by centres & citizens.',
    'സർക്കാർ അറിയിപ്പുകൾ, സേവന പോസ്റ്ററുകൾ, ക്ഷേമ പദ്ധതികൾ, പൗരന്മാരും കേന്ദ്രങ്ങളും പങ്കിടുന്ന തത്സമയ വാർത്തകൾ.',
    'केंद्रों व नागरिकों द्वारा पोस्ट की गई लाइव सरकारी समय-सीमा, सेवा पोस्टर, कल्याण योजनाएँ और जन सूचनाएँ।',
  ],
  newsPostBtn: [
    'Post News or Service Poster',
    'വാർത്ത അല്ലെങ്കിൽ പോസ്റ്റർ പോസ്റ്റ് ചെയ്യുക',
    'समाचार या सेवा पोस्टर पोस्ट करें',
  ],
  newsAllUpdates: ['All Updates', 'എല്ലാ വാർത്തകളും', 'सभी अपडेट'],
  newsSearchPlaceholder: [
    'Search news or posters…',
    'വാർത്തകളോ പോസ്റ്ററുകളോ തിരയുക…',
    'समाचार या पोस्टर खोजें…',
  ],
  pollsTitle: [
    '🗳️ Citizens Live Voting & Opinion Polls',
    '🗳️ ജനകീയ തത്സമയ വോട്ടെടുപ്പും അഭിപ്രായങ്ങളും',
    '🗳️ नागरिकों की लाइव वोटिंग और जनमत सर्वेक्षण',
  ],
  pollsSubtitle: [
    'Raise public polls on social, political, transport, and community topics. Vote live with instant sentiment analysis powered by Gemini AI.',
    'സാമൂഹിക, രാഷ്ട്രീയ, യാത്രാ, പൊതു വിഷയങ്ങളിൽ വോട്ടെടുപ്പ് നടത്തുക. ജമിനി AI-യുടെ തത്സമയ വിശകലനത്തോടെ വോട്ട് ചെയ്യുക.',
    'सामाजिक, राजनीतिक, परिवहन और सामुदायिक विषयों पर पोल बनाएँ। Gemini AI विश्लेषण के साथ लाइव वोट करें।',
  ],
  raisePollBtn: ['Raise a New Poll', 'പുതിയ വോട്ടെടുപ്പ് തുടങ്ങുക', 'नया जनमत पोल बनाएँ'],
  pollsAllSubjects: ['All Subjects', 'എല്ലാ വിഷയങ്ങളും', 'सभी विषय'],
  pollsSearchPlaceholder: [
    'Search polls or topics…',
    'വോട്ടെടുപ്പുകളോ വിഷയങ്ങളോ തിരയുക…',
    'पोल या विषय खोजें…',
  ],
  votesWord: ['votes', 'വോട്ടുകൾ', 'वोट'],
  voteCountedMsg: [
    'Your vote is counted in live community results.',
    'നിങ്ങളുടെ വോട്ട് തത്സമയ ഫലത്തിൽ രേഖപ്പെടുത്തിയിട്ടുണ്ട്.',
    'आपका वोट लाइव सामुदायिक परिणामों में दर्ज हो गया है।',
  ],
  aiInsightsHeader: [
    'Gemini AI Public Insights',
    'ജമിനി AI ജനകീയ വിശകലനം',
    'Gemini AI जनमत अंतर्दृष्टि',
  ],
  analyzeBtn: ['Analyze', 'വിശകലനം ചെയ്യുക', 'विश्लेषण करें'],
  reAnalyzeBtn: ['Re-Analyze', 'വീണ്ടും വിശകലനം', 'पुनः विश्लेषण'],
  publicPulseLabel: ['Public Pulse:', 'പൊതുവികാരം:', 'जन भावना:'],
  keyPerspectivesLabel: ['Key Perspectives:', 'പ്രധാന കാഴ്ചപ്പാടുകൾ:', 'मुख्य दृष्टिकोण:'],
  civicImplicationLabel: ['🏛️ Civic & Policy Implication:', '🏛️ സാമൂഹിക-നയപരമായ പ്രാധാന്യം:', '🏛️ नागरिक व नीतिगत प्रभाव:'],
  raisedByLabel: ['Raised by:', 'ആരംഭിച്ചത്:', 'प्रस्तुतकर्ता:'],
  sharePollBtn: ['Share Poll', 'പോൾ പങ്കിടുക', 'पोल शेयर करें'],
  copyVoteLinkBtn: ['Copy Vote Link', 'വോട്ട് ലിങ്ക് പകർത്തുക', 'वोट लिंक कॉपी करें'],
  openVoteWindowBtn: ['Open Vote Card', 'വോട്ട് കാർഡ് തുറക്കുക', 'वोट कार्ड खोलें'],
  whatsappShareBtn: ['WhatsApp', 'വാട്ട്‌സ്ആപ്പ്', 'व्हाट्सएप'],
  publicVoteModalTitle: [
    'Public Citizen Vote · Interactive Card',
    'പൊതുജന വോട്ട് · തത്സമയ കാർഡ്',
    'जनमत वोट · इंटरैक्टिव कार्ड',
  ],
  publicVoteNoLoginNote: [
    'Instant 1-tap public voting — no sign-in needed.',
    'ലോഗിൻ ആവശ്യമില്ല — ഒറ്റ ക്ലിക്കിൽ ഉടൻ വോട്ട് ചെയ്യാം.',
    'तुरंत 1-टैप सार्वजनिक वोटिंग — साइन-इन की ज़रूरत नहीं।',
  ],
  tapToVotePrompt: [
    'Tap any choice below to cast your live vote:',
    'വോട്ട് രേഖപ്പെടുത്താൻ താഴെ ഒരു ഉത്തരം തിരഞ്ഞെടുക്കുക:',
    'लाइव वोट देने के लिए नीचे किसी विकल्प पर टैप करें:',
  ],
  exploreFullPortalBtn: [
    'Explore All Polls & Akshaya Services →',
    'എല്ലാ പോളുകളും അക്ഷയ സേവനങ്ങളും കാണുക →',
    'सभी पोल और अक्षय सेवाएँ देखें →',
  ],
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
  allKeralaLabel: ['All Kerala', 'കേരളം മുഴുവൻ', 'पूरा केरल'],
  allDistrictsLabel: ['All Districts', 'എല്ലാ ജില്ലകളും', 'सभी ज़िले'],
  allCategoriesLabel: ['All Categories', 'എല്ലാ വിഭാഗങ്ങളും', 'सभी श्रेणियाँ'],
  allBloodGroupsLabel: ['All Blood Groups', 'എല്ലാ രക്തഗ്രൂപ്പുകളും', 'सभी ब्लड ग्रुप'],
  shareWord: ['Share', 'പങ്കിടുക', 'शेयर करें'],
  askCrmShort: ['Ask CRM', 'CRM ചോദിക്കുക', 'CRM पूछें'],
  tapFullPoster: ['Tap to view full poster', 'പോസ്റ്റർ വലുതാക്കി കാണാൻ തൊടുക', 'पूरा पोस्टर देखने के लिए टैप करें'],
  officialPortalLabel: ['Official Portal', 'ഔദ്യോഗിക പോർട്ടൽ', 'आधिकारिक पोर्टल'],
  helplineLabel: ['Helpline', 'ഹെൽപ്‌ലൈൻ', 'हेल्पलाइन'],
  freeDeskLabel: ['Free Requester ↔ Provider Desk', 'സൗജന്യ അപേക്ഷകൻ ↔ സേവന ഡെസ്ക്', 'निःशुल्क नागरिक ↔ प्रदाता डेस्क'],
  liveUpdatesAiLabel: ['Live updates & AI insights', 'തത്സമയ വാർത്തകളും AI വിശകലനവും', 'लाइव अपडेट और AI विश्लेषण'],
} as const;

export const tr = (key: keyof typeof UI_TEXT, lang: LangIndex): string => UI_TEXT[key][lang];

export const SERVICE_CATEGORIES_I18N: Record<string, [string, string, string]> = {
  All: ['All', 'എല്ലാം', 'सभी'],
  'Identity & Civil': ['Identity & Civil', 'തിരിച്ചറിയൽ രേഖകൾ', 'पहचान व नागरिक'],
  'Revenue Certificates': ['Revenue Certificates', 'റവന്യൂ സർട്ടിഫിക്കറ്റുകൾ', 'राजस्व प्रमाणपत्र'],
  'Civil Supplies': ['Civil Supplies', 'സിവിൽ സപ്ലൈസ്', 'नागरिक आपूर्ति'],
  'Utility Bills': ['Utility Bills', 'ബിൽ പേയ്‌മെന്റ്', 'यूटिलिटी बिल'],
  'Welfare & Priority': ['Welfare & Priority', 'ക്ഷേമവും മുൻഗണനയും', 'कल्याण व प्राथमिकता'],
  Education: ['Education', 'വിദ്യാഭ്യാസം', 'शिक्षा'],
  'Health & Welfare': ['Health & Welfare', 'ആരോഗ്യവും ക്ഷേമവും', 'स्वास्थ्य व कल्याण'],
  Employment: ['Employment', 'തൊഴിലും പരീക്ഷകളും', 'रोज़गार व परीक्षा'],
  'Financial Inclusion': ['Financial Inclusion', 'ബാങ്കിംഗും ഇൻഷുറൻസും', 'वित्तीय समावेशन'],
};

export const NEWS_CATEGORY_I18N: Record<NewsCategory, { label: [string, string, string]; emoji: string; color: string }> = {
  breaking: {
    label: ['Breaking Alert', 'പ്രധാന അറിയിപ്പ്', 'ब्रेकिंग अलर्ट'],
    emoji: '🚨',
    color: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30',
  },
  service_poster: {
    label: ['Service Poster', 'സേവന പോസ്റ്റർ', 'सेवा पोस्टर'],
    emoji: '🖼️',
    color: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
  },
  camp_alert: {
    label: ['Camp / Outreach', 'ക്യാമ്പ് അറിയിപ്പ്', 'शिविर / आउटरीच'],
    emoji: '⛺',
    color: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
  },
  deadline: {
    label: ['Deadline Alert', 'അവസാന തീയതി', 'समय-सीमा अलर्ट'],
    emoji: '⏳',
    color: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
  },
  scheme_update: {
    label: ['Welfare Scheme', 'ക്ഷേമ പദ്ധതി', 'कल्याण योजना'],
    emoji: '🏛️',
    color: 'bg-[#9d174d]/15 text-[#831843] dark:text-[#f472b6] border-[#9d174d]/30',
  },
  citizen_notice: {
    label: ['Citizen Notice', 'പൊതു അറിയിപ്പ്', 'नागरिक सूचना'],
    emoji: '📢',
    color: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
  },
};

export const POLL_CATEGORY_I18N: Record<PollCategory, { label: [string, string, string]; emoji: string; color: string }> = {
  civic: {
    label: ['Civic & Governance', 'ഭരണവും പൗരകാര്യങ്ങളും', 'नागरिक व शासन'],
    emoji: '🏛️',
    color: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
  },
  social_welfare: {
    label: ['Social Welfare', 'സാമൂഹ്യ ക്ഷേമം', 'सामाजिक कल्याण'],
    emoji: '👥',
    color: 'bg-[#9d174d]/15 text-[#831843] dark:text-[#f472b6] border-[#9d174d]/30',
  },
  political_policy: {
    label: ['Political & Policy', 'രാഷ്ട്രീയവും നയങ്ങളും', 'राजनीति व नीति'],
    emoji: '⚖️',
    color: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
  },
  transport_roads: {
    label: ['Transport & Roads', 'ഗതാഗതവും റോഡുകളും', 'परिवहन व सड़कें'],
    emoji: '🚌',
    color: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
  },
  digital_kerala: {
    label: ['Digital Kerala', 'ഡിജിറ്റൽ കേരളം', 'डिजिटल केरल'],
    emoji: '💻',
    color: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
  },
  environment: {
    label: ['Environment & Climate', 'പരിസ്ഥിതിയും കാലാവസ്ഥയും', 'पर्यावरण व जलवायु'],
    emoji: '🌿',
    color: 'bg-teal-500/15 text-teal-800 dark:text-teal-300 border-teal-500/30',
  },
  youth_education: {
    label: ['Youth & Education', 'യുവജനങ്ങളും വിദ്യാഭ്യാസവും', 'युवा व शिक्षा'],
    emoji: '🎓',
    color: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
  },
  healthcare: {
    label: ['Public Healthcare', 'പൊതുജനാരോഗ്യം', 'जन स्वास्थ्य'],
    emoji: '🏥',
    color: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  },
};

export interface AkshayaServiceItem {
  id: string;
  code: string;
  emoji: string;
  image: string;
  names: [string, string, string];
  summaries: [string, string, string];
  docs: string;
  docsI18n: [string, string, string];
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
    docsI18n: [
      'Existing Aadhaar, address proof, active mobile number',
      'നിലവിലെ ആധാർ, വിലാസ രേഖ, ഫോൺ നമ്പർ',
      'मौजूदा आधार, पते का प्रमाण, सक्रिय मोबाइल नंबर',
    ],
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
    docsI18n: [
      'Ration card, Aadhaar, school certificate, passport photo',
      'റേഷൻ കാർഡ്, ആധാർ, സ്കൂൾ സർട്ടിഫിക്കറ്റ്, ഫോട്ടോ',
      'राशन कार्ड, आधार, स्कूल प्रमाणपत्र, पासपोर्ट फोटो',
    ],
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
    docsI18n: [
      'Aadhaar of family members, existing card, house tax receipt',
      'അംഗങ്ങളുടെ ആധാർ, നിലവിലെ കാർഡ്, വീട്ടുനികുതി രസീത്',
      'सभी सदस्यों का आधार, मौजूदा कार्ड, घर कर रसीद',
    ],
    category: 'Civil Supplies',
  },
  {
    id: 'utility',
    code: '04',
    emoji: '💡',
    image: '/src/assets/images/poll_environment_solar_1796705194673.jpg',
    names: ['KSEB & Kerala Water bill payment', 'വൈദ്യുതി / വെള്ളക്കരം അടക്കൽ', 'बिजली / पानी बिल भुगतान'],
    summaries: [
      'Pay electricity (KSEB) and Kerala Water Authority bills and get instant receipts.',
      'വൈദ്യുതി, കുടിവെള്ള ബില്ലുകൾ അടച്ച് രസീത് ഉടൻ കൈപ്പറ്റുക.',
      'बिजली (KSEB) और पानी के बिल भरें और तुरंत रसीद प्राप्त करें।',
    ],
    docs: 'Consumer number / latest bill copy',
    docsI18n: [
      'Consumer number / latest bill copy',
      'കൺസ്യൂമർ നമ്പർ / ഏറ്റവും പുതിയ ബിൽ',
      'कंज्यूमर नंबर / नवीनतम बिल की कॉपी',
    ],
    category: 'Utility Bills',
  },
  {
    id: 'pension',
    code: '05',
    emoji: '👵',
    image: '/src/assets/images/poll_welfare_care_1796705192995.jpg',
    names: ['Social welfare pension & mustering', 'ക്ഷേമ പെൻഷൻ', 'कल्याण पेंशन'],
    summaries: [
      'Apply for old-age, widow, or agricultural pension and complete annual biometric mustering.',
      'വാർദ്ധക്യ, വിധവ പെൻഷൻ അപേക്ഷകളും വാർഷിക ബയോമെട്രിക് മസ്റ്ററിംഗും.',
      'वृद्धावस्था, विधवा पेंशन आवेदन और वार्षिक बायोमेट्रिक मस्टरिंग करवाएँ।',
    ],
    docs: 'Aadhaar, bank passbook, age/disability/widow proof, income certificate',
    docsI18n: [
      'Aadhaar, bank passbook, age/disability/widow proof, income certificate',
      'ആധാർ, ബാങ്ക് പാസ്ബുക്ക്, പ്രായം/വരുമാന സർട്ടിഫിക്കറ്റ്',
      'आधार, बैंक पासबुक, आयु/विधवा प्रमाण, आय प्रमाणपत्र',
    ],
    category: 'Welfare & Priority',
  },
  {
    id: 'scholarship',
    code: '06',
    emoji: '🎓',
    image: '/src/assets/images/poll_youth_education_1796705213994.jpg',
    names: ['Scholarships (SC/ST/OBC/Minority)', 'സ്കോളർഷിപ്പുകൾ', 'छात्रवृत्ति आवेदन'],
    summaries: [
      'Submit e-Grantz, NSP, and minority student scholarship applications before deadlines.',
      'വിദ്യാർത്ഥികൾക്കുള്ള ഇ-ഗ്രാന്റ്സ്, എൻ.എസ്.പി സ്കോളർഷിപ്പ് അപേക്ഷകൾ.',
      'छात्रों के लिए ई-ग्रांट्स, NSP और अल्पसंख्यक छात्रवृत्ति फ़ॉर्म भरें।',
    ],
    docs: 'Caste & income certificate, marksheet, bank passbook, bonafide letter',
    docsI18n: [
      'Caste & income certificate, marksheet, bank passbook, bonafide letter',
      'ജാതി-വരുമാന സർട്ടിഫിക്കറ്റ്, മാർക്ക് ലിസ്റ്റ്, ബാങ്ക് പാസ്ബുക്ക്',
      'जाति व आय प्रमाणपत्र, अंकसूची, बैंक पासबुक, बोनाफाइड पत्र',
    ],
    category: 'Education',
  },
  {
    id: 'passport',
    code: '07',
    emoji: '🛂',
    image: '/src/assets/images/poll_political_policy_1796705214257.jpg',
    names: ['Passport / PAN / Voter ID', 'പാസ്പോർട്ട് / പാൻ / വോട്ടർ ഐഡി', 'पासपोर्ट / पैन / वोटर आईडी'],
    summaries: [
      'Book passport appointments, apply for new PAN card, or update Voter ID details.',
      'പാസ്പോർട്ട് അപേക്ഷ, പുതിയ പാൻ കാർഡ്, വോട്ടർ ഐഡി തിരുത്തലുകൾ.',
      'पासपोर्ट अपॉइंटमेंट, नया पैन कार्ड या वोटर आईडी अपडेट करवाएँ।',
    ],
    docs: 'Aadhaar, birth proof, address proof, photo',
    docsI18n: [
      'Aadhaar, birth proof, address proof, photo',
      'ആധാർ, ജനന രേഖ, വിലാസ രേഖ, ഫോട്ടോ',
      'आधार, जन्म प्रमाण, पते का प्रमाण, फोटो',
    ],
    category: 'Identity & Civil',
  },
  {
    id: 'insurance',
    code: '08',
    emoji: '🏥',
    image: '/src/assets/images/poll_public_healthcare_1796705214832.jpg',
    names: ['Health insurance (Karunya, Ayushman)', 'ആരോഗ്യ ഇൻഷുറൻസ്', 'स्वास्थ्य बीमा (आयुष्मान/कारुण्य)'],
    summaries: [
      'Enrol your family in KASP Karunya Arogya Suraksha Padhathi & Ayushman Bharat cards.',
      'കാരുണ്യ ആരോഗ്യ സുരക്ഷാ പദ്ധതി (KASP), ആയുഷ്മാൻ ഭാരത് കാർഡ് രജിസ്ട്രേഷൻ.',
      'कारुण्य और आयुष्मान भारत मुफ्त अस्पताल स्वास्थ्य कार्ड बनवाएँ।',
    ],
    docs: 'Ration card, Aadhaar of family members',
    docsI18n: [
      'Ration card, Aadhaar of family members',
      'റേഷൻ കാർഡ്, കുടുംബാംഗങ്ങളുടെ ആധാർ',
      'राशन कार्ड, परिवार के सदस्यों का आधार',
    ],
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
    docsI18n: [
      'Medical board certificate, photo, Aadhaar',
      'മെഡിക്കൽ ബോർഡ് സർട്ടിഫിക്കറ്റ്, ഫോട്ടോ, ആധാർ',
      'मेडिकल बोर्ड प्रमाणपत्र, फोटो, आधार',
    ],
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
    docsI18n: [
      'Photo, signature scan, SSLC & qualification certificates',
      'ഫോട്ടോ, ഒപ്പ് സ്കാൻ, SSLC & യോഗ്യതാ സർട്ടിഫിക്കറ്റുകൾ',
      'फोटो, हस्ताक्षर स्कैन, SSLC व शैक्षणिक प्रमाणपत्र',
    ],
    category: 'Employment',
  },
  {
    id: 'land',
    code: '11',
    emoji: '🏠',
    image: '/src/assets/images/poll_civic_governance_1796705213519.jpg',
    names: ['Land tax & property services', 'ഭൂനികുതി / റവന്യൂ സേവനങ്ങൾ', 'भूमि कर / संपत्ति सेवाएँ'],
    summaries: [
      'Pay annual land tax (Thandapper), request possession certificate, or check encumbrance.',
      'ഭൂനികുതി അടക്കൽ, കൈവശാവകാശ സർട്ടിഫിക്കറ്റ്, തണ്ടപ്പേര് സേവനങ്ങൾ.',
      'वार्षिक भूमि कर जमा करें और संपत्ति / स्वामित्व प्रमाणपत्र प्राप्त करें।',
    ],
    docs: 'Previous tax receipt, survey number, Aadhaar',
    docsI18n: [
      'Previous tax receipt, survey number, Aadhaar',
      'മുൻ നികുതി രസീത്, സർവേ നമ്പർ, ആധാർ',
      'पिछली कर रसीद, सर्वे नंबर, आधार',
    ],
    category: 'Revenue Certificates',
  },
  {
    id: 'banking',
    code: '12',
    emoji: '💸',
    image: '/src/assets/images/poll_digital_kerala_1796705193167.jpg',
    names: ['Bank & social security (PMJJBY, PMSBY)', 'ബാങ്ക് / ഇൻഷുറൻസ് സേവനങ്ങൾ', 'बैंक और बीमा योजनाएँ'],
    summaries: [
      'Enrol in low-cost life & accident insurance (PMJJBY/PMSBY) and link Aadhaar DBT.',
      'PMJJBY, PMSBY ഇൻഷുറൻസ് പദ്ധതികളിലും ആധാർ ബാങ്ക് ലിങ്കിംഗിലും ചേരുക.',
      'कम प्रीमियम जीवन व दुर्घटना बीमा (PMJJBY/PMSBY) और DBT लिंक करवाएँ।',
    ],
    docs: 'Aadhaar, active savings bank passbook',
    docsI18n: [
      'Aadhaar, active savings bank passbook',
      'ആധാർ, ബാങ്ക് പാസ്ബുക്ക്',
      'आधार, सक्रिय बचत बैंक पासबुक',
    ],
    category: 'Financial Inclusion',
  },
];

export const EMERGENCY_HELPLINES = [
  { number: '112', emoji: '🚓', label: 'Police / Emergency', short: 'Police', shortI18n: ['Police', 'പോലീസ്', 'पुलिस'] as [string, string, string] },
  { number: '108', emoji: '🚑', label: 'Ambulance', short: 'Ambulance', shortI18n: ['Ambulance', 'ആംബുലൻസ്', 'एम्बुलेंस'] as [string, string, string] },
  { number: '1098', emoji: '🧒', label: 'Childline', short: 'Childline', shortI18n: ['Childline', 'ചൈൽഡ്‌ലൈൻ', 'चाइल्डलाइन'] as [string, string, string] },
  { number: '14567', emoji: '👴', label: 'Elderline', short: 'Elderline', shortI18n: ['Elderline', 'എൽഡർലൈൻ', 'एल्डरलाइन'] as [string, string, string] },
  { number: '181', emoji: '👩', label: 'Women Helpline', short: 'Women', shortI18n: ['Women', 'വനിതാ സഹായം', 'महिला हेल्पलाइन'] as [string, string, string] },
  { number: '1056', emoji: '🩺', label: 'DISHA Health', short: 'DISHA', shortI18n: ['DISHA', 'ദിശ ആരോഗ്യം', 'दिशा स्वास्थ्य'] as [string, string, string] },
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
    url: '/src/assets/images/svc_identity_kiosk_1796461180689.jpg',
    category: 'breaking' as const,
  },
  {
    name: 'Doorstep UDID & Disability Camp',
    url: '/src/assets/images/poll_welfare_care_1796705192995.jpg',
    category: 'camp_alert' as const,
  },
  {
    name: 'Welfare Pension & Mustering Notice',
    url: '/src/assets/images/svc_welfare_care_1796461181455.jpg',
    category: 'deadline' as const,
  },
  {
    name: 'Kerala e-District Services Banner',
    url: '/src/assets/images/svc_certificates_desk_1796461180775.jpg',
    category: 'service_poster' as const,
  },
  {
    name: 'Student Scholarship & Fellowship Desk',
    url: '/src/assets/images/poll_youth_education_1796705213994.jpg',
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
    titleI18n: [
      '🔴 Free Aadhaar Document (POI & POA) Update Deadline Extended — Visit Your Nearest Akshaya',
      '🔴 സൗജന്യ ആധാർ രേഖാ പുതുക്കൽ (POI & POA) തീയതി നീട്ടി — അടുത്തുള്ള അക്ഷയ കേന്ദ്രം സന്ദർശിക്കുക',
      '🔴 निःशुल्क आधार दस्तावेज़ (POI व POA) अपडेट की अंतिम तिथि बढ़ी — नज़दीकी अक्षय केंद्र जाएँ',
    ],
    contentI18n: [
      'UIDAI has announced an extension for citizens to update their Proof of Identity (POI) and Proof of Address (POA) documents in Aadhaar cards issued over 10 years ago. Citizens can complete demographic updates, biometrics, and mobile linking at any authorized Akshaya centre across Kerala.',
      '10 വർഷം മുൻപ് എടുത്ത ആധാർ കാർഡുകളിൽ തിരിച്ചറിയൽ രേഖയും (POI) വിലാസ രേഖയും (POA) പുതുക്കാനുള്ള സമയപരിധി UIDAI നീട്ടി. കേരളത്തിലെ ഏത് അക്ഷയ കേന്ദ്രത്തിലും ബയോമെട്രിക്, മൊബൈൽ ലിങ്കിംഗ് സേവനങ്ങൾ ലഭ്യമാണ്.',
      'UIDAI ने 10 वर्ष पुराने आधार कार्ड में पहचान व पते के दस्तावेज़ (POI/POA) अपडेट करने की समय-सीमा बढ़ा दी है। केरल के किसी भी अधिकृत अक्षय केंद्र पर बायोमेट्रिक व मोबाइल लिंकिंग करवाई जा सकती है।',
    ],
    category: 'breaking',
    posterUrl: '/src/assets/images/svc_identity_kiosk_1796461180689.jpg',
    serviceName: 'Aadhaar update & enrolment',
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
    titleI18n: [
      '📢 Special Doorstep UDID Disability Card & Senior Citizen Mustering Drive',
      '📢 വയോജനങ്ങൾക്കും ഭിന്നശേഷിക്കാർക്കുമായി പ്രത്യേക വാതിൽപ്പടി UDID & മസ്റ്ററിംഗ് ക്യാമ്പ്',
      '📢 दिव्यांगजनों व वरिष्ठ नागरिकों के लिए विशेष डोरस्टेप UDID और मस्टरिंग अभियान',
    ],
    contentI18n: [
      'Our team is conducting special doorstep visits for bedridden elders and differently-abled citizens who cannot visit centres in person. Assistance includes UDID card renewal, life certificate mustering, and welfare pension verification. Request a home visit via People Link CRM or call directly.',
      'കേന്ദ്രത്തിൽ എത്താൻ സാധിക്കാത്ത കിടപ്പുരോഗികളായ വയോജനങ്ങൾക്കും ഭിന്നശേഷിക്കാർക്കുമായി വീടുകളിൽ എത്തി UDID കാർഡ്, ലൈഫ് സർട്ടിഫിക്കറ്റ് മസ്റ്ററിംഗ്, ക്ഷേമ പെൻഷൻ സഹായങ്ങൾ നൽകുന്നു. പീപ്പിൾ ലിങ്ക് CRM വഴി ഹോം വിസിറ്റ് ആവശ്യപ്പെടാം.',
      'हमारी टीम केंद्र न आ सकने वाले बुज़ुर्गों और दिव्यांग नागरिकों के घर जाकर UDID कार्ड नवीनीकरण, जीवन प्रमाणपत्र मस्टरिंग और कल्याण पेंशन सत्यापन में मदद कर रही है। पीपल लिंक CRM से होम विज़िट अनुरोध करें।',
    ],
    category: 'camp_alert',
    posterUrl: '/src/assets/images/poll_welfare_care_1796705192995.jpg',
    serviceName: 'Disability ID (UDID) & benefits',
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
    titleI18n: [
      '⭐ Ration Card e-KYC Verification Camps Active at All Ward Akshaya Desks',
      '⭐ എല്ലാ വാർഡ് അക്ഷയ കേന്ദ്രങ്ങളിലും റേഷൻ കാർഡ് e-KYC മസ്റ്ററിംഗ് ക്യാമ്പുകൾ സജീവം',
      '⭐ सभी वार्ड अक्षय केंद्रों पर राशन कार्ड e-KYC सत्यापन शिविर सक्रिय',
    ],
    contentI18n: [
      'All ration card members must complete e-KYC verification using Aadhaar biometric authentication before month-end to ensure uninterrupted PDS grain allocations and state welfare card subsidies. Bring original ration card and Aadhaar.',
      'മുൻഗണനാ റേഷൻ കാർഡുകളിലെ എല്ലാ അംഗങ്ങളും മാസാവസാനത്തിന് മുൻപ് ആധാർ ബയോമെട്രിക് e-KYC പൂർത്തിയാക്കേണ്ടതാണ്. അസ്സൽ റേഷൻ കാർഡും ആധാറും കരുതുക.',
      'निर्बाध राशन वितरण व कल्याण सब्सिडी के लिए सभी राशन कार्ड सदस्य माह के अंत तक आधार बायोमेट्रिक e-KYC अवश्य पूरा करें। मूल राशन कार्ड व आधार साथ लाएँ।',
    ],
    category: 'deadline',
    posterUrl: '/src/assets/images/svc_ration_utilities_1796461181536.jpg',
    serviceName: 'Ration card services',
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
    titleI18n: [
      '🖼️ Service Poster: CMDRF Financial Relief & Medical Assistance Application Guidelines',
      '🖼️ സേവന പോസ്റ്റർ: മുഖ്യമന്ത്രിയുടെ ദുരിതാശ്വാസ നിധി (CMDRF) ചികിത്സാ സഹായ മാർഗ്ഗനിർദ്ദേശങ്ങൾ',
      '🖼️ सेवा पोस्टर: मुख्यमंत्री राहत कोष (CMDRF) चिकित्सा व वित्तीय सहायता दिशानिर्देश',
    ],
    contentI18n: [
      'Visual poster infographic outlining eligibility, village officer income certification, hospital bills summary, and bank account linking required for Chief Ministers Distress Relief Fund (CMDRF). Free upload and tracking available at all local centres.',
      'മുഖ്യമന്ത്രിയുടെ ദുരിതാശ്വാസ നിധി (CMDRF) വഴി ചികിത്സാ സഹായം ലഭിക്കുന്നതിന് ആവശ്യമായ വില്ലേജ് ഓഫീസർ വരുമാന സർട്ടിഫിക്കറ്റ്, ആശുപത്രി ബില്ലുകൾ, ബാങ്ക് വിവരങ്ങൾ എന്നിവയുടെ സമഗ്ര വിവരണം.',
      'मुख्यमंत्री राहत कोष (CMDRF) के लिए पात्रता, आय प्रमाणपत्र, अस्पताल बिल और बैंक खाता लिंकिंग की पूरी जानकारी। सभी स्थानीय केंद्रों पर निःशुल्क अपलोड व ट्रैकिंग उपलब्ध है।',
    ],
    category: 'service_poster',
    posterUrl: '/src/assets/images/poll_public_healthcare_1796705214832.jpg',
    serviceName: 'Health insurance (Karunya, Ayushman)',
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
    titleI18n: [
      '📢 Notice: Free Passport Seva Appointment & Document Pre-check Desk at Changanassery',
      '📢 അറിയിപ്പ്: ചങ്ങനാശ്ശേരി അക്ഷയ കേന്ദ്രത്തിൽ സൗജന്യ പാസ്‌പോർട്ട് രേഖാ പരിശോധനാ ഡെസ്ക്',
      '📢 सूचना: चंगनास्सेरी अक्षय केंद्र में निःशुल्क पासपोर्ट अपॉइंटमेंट व दस्तावेज़ जांच डेस्क',
    ],
    contentI18n: [
      'Sharing a quick tip for anyone applying for Tatkaal or normal passports: Changanassery Akshaya desk is offering free pre-verification of Annexure affidavits and educational certificates before paying the official portal fee to avoid slot cancellations.',
      'തത്കാൽ അല്ലെങ്കിൽ സാധാരണ പാസ്പോർട്ടിന് അപേക്ഷിക്കുന്നവർക്ക് ഫീസ് അടയ്ക്കുന്നതിന് മുൻപായി രേഖകൾ സൗജന്യമായി മുൻകൂർ പരിശോധിക്കാൻ ചങ്ങനാശ്ശേരി അക്ഷയ ഡെസ്കിൽ സൗകര്യമുണ്ട്.',
      'तत्काल या सामान्य पासपोर्ट के लिए आवेदन करने वालों के लिए शुल्क जमा करने से पहले प्रमाणपत्रों की निःशुल्क पूर्व-जांच चंगनास्सेरी अक्षय डेस्क पर उपलब्ध है।',
    ],
    category: 'citizen_notice',
    posterUrl: '/src/assets/images/poll_civic_governance_1796705213519.jpg',
    serviceName: 'Passport / PAN / Voter ID',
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
    imageUrl: POLL_CATEGORY_IMAGES.transport_roads,
    question: 'Should KSRTC introduce 24x7 electric feeder mini-buses connecting rural Panchayats to major Akshaya, hospital, and railway hubs?',
    description: 'Rural citizens often face high auto fares or lack of late-night transport to reach district hospitals, government offices, and Akshaya e-governance centres.',
    questionI18n: [
      'Should KSRTC introduce 24x7 electric feeder mini-buses connecting rural Panchayats to major Akshaya, hospital, and railway hubs?',
      'ഗ്രാമപഞ്ചായത്തുകളെ പ്രധാന അക്ഷയ കേന്ദ്രങ്ങൾ, ആശുപത്രികൾ, റെയിൽവേ സ്റ്റേഷനുകൾ എന്നിവയുമായി ബന്ധിപ്പിച്ച് KSRTC 24x7 ഇലക്ട്രിക് ഫീഡർ മിനി-ബസുകൾ ആരംഭിക്കണമോ?',
      'क्या KSRTC को ग्रामीण पंचायतों को प्रमुख अक्षय केंद्रों, अस्पतालों और रेलवे हब से जोड़ने के लिए 24x7 इलेक्ट्रिक फीडर मिनी-बसें शुरू करनी चाहिए?',
    ],
    descriptionI18n: [
      'Rural citizens often face high auto fares or lack of late-night transport to reach district hospitals, government offices, and Akshaya e-governance centres.',
      'ഗ്രാമപ്രദേശങ്ങളിലെ പൗരന്മാർക്ക് ജില്ലാ ആശുപത്രികളിലും സർക്കാർ ഓഫീസുകളിലും അക്ഷയ കേന്ദ്രങ്ങളിലും എത്താൻ വലിയ ഓട്ടോ ചാർജും രാത്രികാല യാത്രാസൗകര്യക്കുറവും നേരിടേണ്ടി വരുന്നു.',
      'ग्रामीण नागरिकों को ज़िला अस्पतालों, सरकारी दफ़्तरों और अक्षय ई-गवर्नेंस केंद्रों तक पहुँचने में अक्सर भारी ऑटो किराए व रात के परिवहन की कमी का सामना करना पड़ता है।',
    ],
    category: 'transport_roads',
    district: 'All Kerala',
    options: [
      'Strongly Support (Essential for rural equity)',
      'Support with peak-hour priority',
      'Neutral / Depends on financial viability',
      'Oppose (Existing private/bus services sufficient)',
    ],
    optionsI18n: [
      [
        'Strongly Support (Essential for rural equity)',
        'പൂർണ്ണമായും പിന്തുണയ്ക്കുന്നു (ഗ്രാമീണ തുല്യതയ്ക്ക് അനിവാര്യം)',
        'पूर्ण समर्थन (ग्रामीण समानता के लिए आवश्यक)',
      ],
      [
        'Support with peak-hour priority',
        'തിരക്കേറിയ സമയങ്ങളിൽ മുൻഗണനയോടെ പിന്തുണയ്ക്കുന്നു',
        'पीक-आवर प्राथमिकता के साथ समर्थन',
      ],
      [
        'Neutral / Depends on financial viability',
        'നിഷ്പക്ഷം / സാമ്പത്തിക ലാഭക്ഷമതയെ ആശ്രയിച്ചിരിക്കും',
        'तटस्थ / वित्तीय व्यावहारिकता पर निर्भर',
      ],
      [
        'Oppose (Existing private/bus services sufficient)',
        'എതിർക്കുന്നു (നിലവിലെ ബസ് സർവീസുകൾ മതിയാകും)',
        'विरोध (मौजूदा बस सेवाएँ पर्याप्त हैं)',
      ],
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
    aiInsightsI18n: {
      sentiment: [
        'Overwhelming 90%+ Public Support',
        '90%-ത്തിലധികം ശക്തമായ ജനപിന്തുണ',
        '90%+ से अधिक भारी जन समर्थन',
      ],
      summary: [
        'With over 500 citizen votes, there is sweeping consensus that rural electric feeder connectivity directly impacts healthcare access and economic inclusion across Kerala Panchayats.',
        '500-ലധികം വോട്ടുകളിൽ നിന്ന് ഗ്രാമീണ ഇലക്ട്രിക് ഫീഡർ ബസ് സർവീസ് ആരോഗ്യ-സേവന ലഭ്യത വർദ്ധിപ്പിക്കുമെന്ന് ഭൂരിപക്ഷം പൗരന്മാരും അഭിപ്രായപ്പെടുന്നു.',
        '500 से अधिक नागरिक वोटों से स्पष्ट है कि ग्रामीण इलेक्ट्रिक फीडर कनेक्टिविटी केरल की पंचायतों में स्वास्थ्य और डिजिटल सेवाओं की पहुँच को सीधे मज़बूत करती है।',
      ],
      proVsCon: [
        'Supporters emphasize high auto costs for senior citizens and night emergencies, while conservative voters urge route rationalization to avoid overlapping with private stage carriages.',
        'വയോജനങ്ങളുടെ യാത്രാച്ചെലവ് കുറയ്ക്കുന്നതിനെ പിന്തുണയ്ക്കുന്നവർ പ്രശംസിക്കുമ്പോൾ, സ്വകാര്യ ബസ് റൂട്ടുകളുമായി ഏകോപനം വേണമെന്ന് ചിലർ നിർദ്ദേശിക്കുന്നു.',
        'समर्थक वरिष्ठ नागरिकों व आपात स्थिति में कम किराए पर ज़ोर देते हैं, जबकि कुछ मतदाता निजी बस मार्गों के साथ संतुलन की सलाह देते हैं।',
      ],
      civicImplication: [
        'Local Self Government Department (LSGD) and Transport Ministry could co-fund green mini-buses through Panchayats plan funds.',
        'തദ്ദേശ സ്വയംഭരണ വകുപ്പും ഗതാഗത വകുപ്പും പഞ്ചായത്ത് ഫണ്ടിലൂടെ ഹരിത മിനി ബസുകൾ സംയുക്തമായി നടപ്പിലാക്കാവുന്നതാണ്.',
        'स्थानीय स्वशासन विभाग (LSGD) और परिवहन मंत्रालय पंचायत निधि के ज़रिए हरित मिनी-बसों को सह-वित्तपोषित कर सकते हैं।',
      ],
      recommendation: [
        'Launch a 6-month pilot in 3 hilly and coastal taluks before statewide scaling.',
        'സംസ്ഥാനവ്യാപകമാക്കുന്നതിന് മുൻപ് 3 മലയോര-തീരദേശ താലൂക്കുകളിൽ 6 മാസത്തെ പൈലറ്റ് പദ്ധതി നടപ്പിലാക്കുക.',
        'राज्यव्यापी विस्तार से पहले 3 पहाड़ी और तटीय तालुकों में 6 महीने का पायलट प्रोजेक्ट शुरू करें।',
      ],
    },
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 86400 },
  },
  {
    id: 'seed-poll-2',
    authorUid: 'social_justice_forum',
    authorName: 'Senior Citizens & Disability Rights Council',
    imageUrl: POLL_CATEGORY_IMAGES.social_welfare,
    question: 'Should Kerala implement mandatory doorstep delivery for all revenue certificates and welfare musterings for citizens aged 75+ and UDID cardholders?',
    description: 'Evaluating whether Grama Panchayats and Akshaya centres should have a statutory obligation to dispatch mobile operators directly to elder and bedridden citizens.',
    questionI18n: [
      'Should Kerala implement mandatory doorstep delivery for all revenue certificates and welfare musterings for citizens aged 75+ and UDID cardholders?',
      '75 വയസ്സിന് മുകളിലുള്ളവർക്കും UDID കാർഡുള്ള ഭിന്നശേഷിക്കാർക്കും എല്ലാ റവന്യൂ സർട്ടിഫിക്കറ്റുകളും പെൻഷൻ മസ്റ്ററിംഗും വീടുകളിലെത്തി നിർബന്ധമായി നൽകണമോ?',
      'क्या केरल को 75+ आयु वर्ग के नागरिकों व UDID कार्डधारकों के लिए सभी राजस्व प्रमाणपत्र व कल्याण मस्टरिंग की अनिवार्य होम डिलीवरी लागू करनी चाहिए?',
    ],
    descriptionI18n: [
      'Evaluating whether Grama Panchayats and Akshaya centres should have a statutory obligation to dispatch mobile operators directly to elder and bedridden citizens.',
      'കിടപ്പുരോഗികൾക്കും മുതിർന്ന പൗരന്മാർക്കും വീടുകളിൽ സേവനം എത്തിക്കാൻ ഗ്രാമപഞ്ചായത്തുകൾക്കും അക്ഷയ കേന്ദ്രങ്ങൾക്കും നിയമപരമായ ബാധ്യത നൽകേണ്ടതുണ്ടോ എന്ന് വിലയിരുത്തുന്നു.',
      'यह आकलन किया जा रहा है कि क्या ग्राम पंचायतों व अक्षय केंद्रों को बुज़ुर्गों और बिस्तर पर पड़े नागरिकों के घर सीधे मोबाइल ऑपरेटर भेजने का कानूनी दायित्व होना चाहिए।',
    ],
    category: 'social_welfare',
    district: 'All Kerala',
    options: [
      'Yes, make it a mandatory statutory right',
      'Yes, but allow nominal service charge for travel',
      'Keep voluntary through NGO/volunteer networks',
      'No, current portal/agent system is adequate',
    ],
    optionsI18n: [
      ['Yes, make it a mandatory statutory right', 'അതെ, നിയമപരമായ അവകാശമായി നിർബന്ധമാക്കണം', 'हाँ, इसे अनिवार्य कानूनी अधिकार बनाएँ'],
      ['Yes, but allow nominal service charge for travel', 'അതെ, യാത്രാച്ചെലവിനായി ചെറിയ ഫീസ് അനുവദിക്കാം', 'हाँ, लेकिन यात्रा के लिए मामूली शुल्क की अनुमति दें'],
      ['Keep voluntary through NGO/volunteer networks', 'സന്നദ്ധസംഘടനകൾ വഴി സ്വമേധയാ തുടരാം', 'NGO/स्वयंसेवक नेटवर्क के माध्यम से स्वैच्छिक रखें'],
      ['No, current portal/agent system is adequate', 'വേണ്ട, നിലവിലെ സംവിധാനം മതിയാകും', 'नहीं, वर्तमान पोर्टल व्यवस्था पर्याप्त है'],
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
    aiInsightsI18n: {
      sentiment: [
        'Decisive 92% Favor Statutory Doorstep Care',
        '92% വോട്ടർമാരും നിർബന്ധിത വാതിൽപ്പടി സേവനത്തെ പിന്തുണയ്ക്കുന്നു',
        '92% नागरिक अनिवार्य डोरस्टेप देखभाल के पक्ष में हैं',
      ],
      summary: [
        'Citizens overwhelmingly back codifying doorstep service as an entitlement for vulnerable elders and persons with disabilities.',
        'വയോജനങ്ങൾക്കും ഭിന്നശേഷിക്കാർക്കും വാതിൽപ്പടി സേവനം അവകാശമാക്കണമെന്ന് പൊതുജനം ശക്തമായി പിന്തുണയ്ക്കുന്നു.',
        'नागरिक बुज़ुर्गों व दिव्यांगों के लिए घर-द्वार सेवा को कानूनी अधिकार बनाने का ज़ोरदार समर्थन करते हैं।',
      ],
      proVsCon: [
        'Advocates stress human dignity and preventing arduous physical travel to taluk offices; minor debate centers on funding travel allowances for operators.',
        'താലൂക്ക് ഓഫീസുകളിലേക്കുള്ള ബുദ്ധിമുട്ടേറിയ യാത്ര ഒഴിവാക്കണമെന്ന് പിന്തുണയ്ക്കുന്നവർ വാദിക്കുമ്പോൾ, ഓപ്പറേറ്റർമാരുടെ യാത്രാബത്തയെക്കുറിച്ച് ചർച്ചകൾ നടക്കുന്നു.',
        'समर्थक सम्मानजनक जीवन और दफ़्तरों की कठिन यात्रा से बचाव पर ज़ोर देते हैं; ऑपरेटरों के यात्रा भत्ते पर हल्की चर्चा है।',
      ],
      civicImplication: [
        'Akshaya State Mission could introduce a dedicated Doorstep Care honorarium scheme utilizing state welfare cess.',
        'സംസ്ഥാന ക്ഷേമ സെസ് ഉപയോഗിച്ച് അക്ഷയ സ്റ്റേറ്റ് മിഷന് പ്രത്യേക ഡോർസ്റ്റെപ്പ് കെയർ ഓണറേറിയം പദ്ധതി നടപ്പിലാക്കാം.',
        'अक्षय राज्य मिशन राज्य कल्याण उपकर से विशेष डोरस्टेप केयर मानदेय योजना शुरू कर सकता है।',
      ],
      recommendation: [
        'Formulate Grama Panchayat mobile Akshaya rosters with dedicated weekly ward schedules.',
        'ഓരോ വാർഡിലും ആഴ്ചതോറുമുള്ള മൊബൈൽ അക്ഷയ ഷെഡ്യൂൾ പഞ്ചായത്തുകൾ തയ്യാറാക്കുക.',
        'प्रत्येक वार्ड के लिए साप्ताहिक मोबाइल अक्षय रोस्टर तैयार किए जाएँ।',
      ],
    },
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 172800 },
  },
  {
    id: 'seed-poll-3',
    authorUid: 'digital_kerala_initiative',
    authorName: 'Cyber Safe Kerala Collective',
    imageUrl: POLL_CATEGORY_IMAGES.digital_kerala,
    question: 'Are digital literacy and scam-prevention drives at local Akshaya centres effective enough to protect senior pensioners from online financial fraud?',
    description: 'With increasing UPI fraud, OTP phishing, and fake pension calls targeting elders, how can grassroots digital literacy be overhauled?',
    questionI18n: [
      'Are digital literacy and scam-prevention drives at local Akshaya centres effective enough to protect senior pensioners from online financial fraud?',
      'ഓൺലൈൻ സാമ്പത്തിക തട്ടിപ്പുകളിൽ നിന്ന് മുതിർന്ന പെൻഷൻകാരെ സംരക്ഷിക്കാൻ അക്ഷയ കേന്ദ്രങ്ങളിലെ ഡിജിറ്റൽ സാക്ഷരതാ ബോധവൽക്കരണം പര്യാപ്തമാണോ?',
      'क्या वरिष्ठ पेंशनभोगियों को ऑनलाइन वित्तीय धोखाधड़ी से बचाने के लिए स्थानीय अक्षय केंद्रों के डिजिटल साक्षरता अभियान पर्याप्त हैं?',
    ],
    descriptionI18n: [
      'With increasing UPI fraud, OTP phishing, and fake pension calls targeting elders, how can grassroots digital literacy be overhauled?',
      'വ്യാജ പെൻഷൻ കോളുകളും OTP, UPI തട്ടിപ്പുകളും വർദ്ധിക്കുന്ന സാഹചര്യത്തിൽ ഗ്രാമതല ഡിജിറ്റൽ ബോധവൽക്കരണം എങ്ങനെ ശക്തിപ്പെടുത്താം?',
      'बढ़ती UPI धोखाधड़ी, OTP फ़िशिंग व फ़र्ज़ी पेंशन कॉल के बीच ज़मीनी डिजिटल साक्षरता को कैसे बेहतर बनाया जाए?',
    ],
    category: 'digital_kerala',
    district: 'All Kerala',
    options: [
      'Current drives need major expansion & weekly hands-on workshops',
      'Somewhat effective, but needs Kerala Police Cyberdome tie-up',
      'Sufficient for basic awareness',
      'Ineffective — requires strict bank-level physical safeguards',
    ],
    optionsI18n: [
      ['Current drives need major expansion & weekly hands-on workshops', 'വലിയ തോതിലുള്ള വിപുലീകരണവും ആഴ്ചതോറും പരിശീലനവും വേണം', 'अभियानों का बड़ा विस्तार और साप्ताहिक कार्यशालाएँ ज़रूरी'],
      ['Somewhat effective, but needs Kerala Police Cyberdome tie-up', 'ഒരു പരിധി വരെ ഫലപ്രദം, എന്നാൽ പോലീസ് സൈബർഡോം സഹകരണം വേണം', 'कुछ हद तक प्रभावी, पर पुलिस साइबरडोम से जुड़ाव ज़रूरी'],
      ['Sufficient for basic awareness', 'അടിസ്ഥാന ബോധവൽക്കരണത്തിന് പര്യാപ്തമാണ്', 'बुनियादी जागरूकता के लिए पर्याप्त'],
      ['Ineffective — requires strict bank-level physical safeguards', 'പര്യാപ്തമല്ല — കർശനമായ ബാങ്ക് തല സുരക്ഷാ ക്രമീകരണങ്ങൾ വേണം', 'अपर्याप्त — सख्त बैंक-स्तरीय भौतिक सुरक्षा ज़रूरी'],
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
    aiInsightsI18n: {
      sentiment: [
        'Active Demand for Cyberdome + Akshaya Alliance',
        'പോലീസ് സൈബർഡോം + അക്ഷയ കൂട്ടുകെട്ടിന് ശക്തമായ ആവശ്യം',
        'साइबरडोम + अक्षय गठजोड़ की तेज़ माँग',
      ],
      summary: [
        'Public vote signals that while basic digital awareness exists, sophisticated scam tactics demand urgent interactive workshops and police cyber cell collaboration.',
        'പുതിയ തട്ടിപ്പ് രീതികൾ തടയാൻ പ്രായോഗിക ശിൽപശാലകളും പോലീസ് സൈബർ സെൽ സഹകരണവും അടിയന്തരമായി വേണമെന്ന് വോട്ടെടുപ്പ് വ്യക്തമാക്കുന്നു.',
        'वोटिंग दर्शाती है कि नए साइबर फ़्रॉड से बचने के लिए इंटरैक्टिव कार्यशालाएँ व पुलिस साइबर सेल सहयोग तुरंत आवश्यक हैं।',
      ],
      proVsCon: [
        'Elders frequently feel overwhelmed by rapid tech shifts; respondents want trusted physical Akshaya desks to act as certified cyber-safe help points.',
        'സാങ്കേതിക മാറ്റങ്ങളിൽ ആശങ്കപ്പെടുന്ന വയോജനങ്ങൾക്ക് വിശ്വസനീയമായ സഹായകേന്ദ്രങ്ങളായി അക്ഷയ ഡെസ്കുകൾ പ്രവർത്തിക്കണമെന്ന് ഭൂരിപക്ഷം ആവശ്യപ്പെടുന്നു.',
        'तेज़ तकनीकी बदलाव से बुज़ुर्ग घबरा जाते हैं; नागरिक चाहते हैं कि अक्षय डेस्क प्रमाणित साइबर-सुरक्षा सहायता बिंदु बनें।',
      ],
      civicImplication: [
        'Instituting a "Cyber Mitra" volunteer desk at each Akshaya centre would provide immediate triage for suspicious calls and messages.',
        'ഓരോ അക്ഷയ കേന്ദ്രത്തിലും "സൈബർ മിത്ര" ഹെൽപ്പ് ഡെസ്ക് ആരംഭിക്കുന്നത് സംശയാസ്പദമായ കോളുകൾ ഉടൻ പരിശോധിക്കാൻ സഹായിക്കും.',
        'प्रत्येक अक्षय केंद्र पर "साइबर मित्र" हेल्प डेस्क संदिग्ध कॉल व संदेशों की तुरंत जांच कर सकेगा।',
      ],
      recommendation: [
        'Deliver bilingual anti-fraud visual pamphlets with every welfare pension muster receipt.',
        'ഓരോ പെൻഷൻ മസ്റ്ററിംഗ് രസീതിനൊപ്പവും തട്ടിപ്പ് വിരുദ്ധ ബോധവൽക്കരണ ലഘുലേഖ നൽകുക.',
        'प्रत्येक पेंशन मस्टरिंग रसीद के साथ द्विभाषी साइबर-सुरक्षा पर्चा वितरित करें।',
      ],
    },
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 259200 },
  },
  {
    id: 'seed-poll-4',
    authorUid: 'green_kerala_network',
    authorName: 'Kerala Environmental & Energy Policy Forum',
    imageUrl: POLL_CATEGORY_IMAGES.environment,
    question: 'Should domestic rooftop solar installations (PM Surya Ghar / ANERT) have unified single-window subsidy desks at all Akshaya centres?',
    description: 'Citizens report multiple bureaucratic delays between electricity board (KSEB), empaneled vendors, and national portal subsidies.',
    questionI18n: [
      'Should domestic rooftop solar installations (PM Surya Ghar / ANERT) have unified single-window subsidy desks at all Akshaya centres?',
      'ഗാർഹിക സോളാർ പദ്ധതികൾക്കുള്ള (PM Surya Ghar / ANERT) സബ്‌സിഡി അപേക്ഷകൾക്ക് എല്ലാ അക്ഷയ കേന്ദ്രങ്ങളിലും ഏകജാലക ഡെസ്ക് ആരംഭിക്കണമോ?',
      'क्या घरेलू रूफटॉप सोलर (PM सूर्य घर / ANERT) सब्सिडी आवेदनों के लिए सभी अक्षय केंद्रों पर एकीकृत सिंगल-विंडो डेस्क होने चाहिए?',
    ],
    descriptionI18n: [
      'Citizens report multiple bureaucratic delays between electricity board (KSEB), empaneled vendors, and national portal subsidies.',
      'KSEB, വെണ്ടർമാർ, ദേശീയ പോർട്ടൽ എന്നിവയ്ക്കിടയിലെ നടപടിക്രമങ്ങൾ വേഗത്തിലാക്കാൻ ഏകജാലക സഹായം ആവശ്യമുണ്ടോ എന്ന് പരിശോധിക്കുന്നു.',
      'नागरिकों द्वारा KSEB, वेंडर और राष्ट्रीय पोर्टल सब्सिडी के बीच होने वाली देरी को खत्म करने पर जनमत।',
    ],
    category: 'environment',
    district: 'All Kerala',
    options: [
      'Yes, unified single-window at Akshaya is urgently needed',
      'Yes, with transparent vendor rating & milestone tracking',
      'Current KSEB portal process is sufficient',
      'Neutral / Need more subsidy awareness',
    ],
    optionsI18n: [
      ['Yes, unified single-window at Akshaya is urgently needed', 'അതെ, അക്ഷയ വഴി ഏകജാലക സംവിധാനം അടിയന്തരമായി വേണം', 'हाँ, अक्षय पर सिंगल-विंडो व्यवस्था तुरंत ज़रूरी है'],
      ['Yes, with transparent vendor rating & milestone tracking', 'അതെ, സുതാര്യമായ വെണ്ടർ റേറ്റിംഗും ട്രാക്കിംഗും ഉൾപ്പെടുത്തണം', 'हाँ, पारदर्शी वेंडर रेटिंग व ट्रैकिंग के साथ'],
      ['Current KSEB portal process is sufficient', 'നിലവിലെ KSEB പോർട്ടൽ സംവിധാനം മതി', 'वर्तमान KSEB पोर्टल प्रक्रिया पर्याप्त है'],
      ['Neutral / Need more subsidy awareness', 'നിഷ്പക്ഷം / സബ്‌സിഡി ബോധവൽക്കരണം കൂടുതൽ വേണം', 'तटस्थ / सब्सिडी जागरूकता बढ़ाई जाए'],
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
    aiInsightsI18n: {
      sentiment: [
        'Strong 89% Call for Single-Window Streamlining',
        '89% പൗരന്മാരും ഏകജാലക സോളാർ ഡെസ്കിനെ പിന്തുണയ്ക്കുന്നു',
        '89% नागरिकों की सिंगल-विंडो सोलर डेस्क की माँग',
      ],
      summary: [
        'Citizens strongly support consolidating rooftop green energy applications into the familiar, accessible Akshaya network.',
        'സൗരോർജ്ജ അപേക്ഷകൾ അക്ഷയ വഴി ഏകോപിപ്പിക്കുന്നതിനെ ജനങ്ങൾ ശക്തമായി പിന്തുണയ്ക്കുന്നു.',
        'नागरिक रूफटॉप हरित ऊर्जा आवेदनों को सुलभ अक्षय नेटवर्क से जोड़ने का पुरज़ोर समर्थन करते हैं।',
      ],
      proVsCon: [
        'Speedy subsidy clearance and accountability are paramount; citizens cite confusion navigating separate technical portals.',
        'സബ്‌സിഡി വേഗത്തിൽ ലഭിക്കുന്നതിനും പോർട്ടലുകളിലെ ആശയക്കുഴപ്പം ഒഴിവാക്കുന്നതിനും ഏകജാലകം സഹായിക്കും.',
        'तेज़ सब्सिडी निपटान व जवाबदेही प्रमुख हैं; अलग-अलग तकनीकी पोर्टलों से भ्रम होता है।',
      ],
      civicImplication: [
        'ANERT and KSEB could integrate their API pipelines into the Kerala Akshaya service menu.',
        'ANERT-ഉം KSEB-യും അക്ഷയ സേവന മെനുവുമായി നേരിട്ട് സംയോജിപ്പിക്കാവുന്നതാണ്.',
        'ANERT और KSEB अपनी सेवाएँ केरल अक्षय सेवा मेनू में एकीकृत कर सकते हैं।',
      ],
      recommendation: [
        'Train 2 operators per centre as certified PM Surya Ghar navigators.',
        'ഓരോ കേന്ദ്രത്തിലും 2 ഓപ്പറേറ്റർമാർക്ക് PM സൂര്യ ഘർ പരിശീലനം നൽകുക.',
        'प्रत्येक केंद्र पर 2 ऑपरेटरों को प्रमाणित PM सूर्य घर मार्गदर्शक का प्रशिक्षण दें।',
      ],
    },
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 345600 },
  },
];
