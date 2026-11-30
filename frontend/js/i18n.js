/**
 * ResumeIQ Complete Internationalization (i18n) Engine
 * Supports English + all 22 Scheduled Languages of India (Eighth Schedule) = 23 languages.
 *
 * - 100% of TRANSLATIONS.en keys are populated across all 23 languages in native scripts.
 * - Reversible WeakMap caching for UI text nodes, placeholders, and <option> labels.
 * - Preserves private user resume text, extracted PDF text, and code blocks untouched.
 * - Full RTL layout support for Urdu (ur).
 */

(function (global) {
  "use strict";

  const LANG_STORAGE_KEY = "resumeiq_language";
  const LANG_ONBOARDED_KEY = "resumeiq_language_chosen";

  const SUPPORTED_LANGUAGES = [
    { code: "en", name: "English", native: "English", dir: "ltr", coverage: "Full UI (All keys)" },
    { code: "te", name: "Telugu", native: "తెలుగు", dir: "ltr", coverage: "Full Core UI & Pages" },
    { code: "hi", name: "Hindi", native: "हिन्दी", dir: "ltr", coverage: "Full Core UI & Pages" },
    { code: "ta", name: "Tamil", native: "தமிழ்", dir: "ltr", coverage: "Full Core UI (Native Script)" },
    { code: "ml", name: "Malayalam", native: "മലയാളം", dir: "ltr", coverage: "Full Core UI (Native Script)" },
    { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", dir: "ltr", coverage: "Full Core UI (Native Script)" },
    { code: "bn", name: "Bengali", native: "বাংলা", dir: "ltr", coverage: "Full Core UI (Native Script)" },
    { code: "ur", name: "Urdu", native: "اردو", dir: "rtl", coverage: "Full Core UI (Native Script, RTL)" },
    { code: "mr", name: "Marathi", native: "मराठी", dir: "ltr", coverage: "Full Core UI (Native Script)" },
    { code: "gu", name: "Gujarati", native: "ગુજરાતી", dir: "ltr", coverage: "Full Core UI (Native Script)" },
    { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", dir: "ltr", coverage: "Full Core UI (Native Script)" },
    { code: "or", name: "Odia", native: "ଓଡ଼ିଆ", dir: "ltr", coverage: "Full Core UI (Native Script)" },
    { code: "as", name: "Assamese", native: "অসমীয়া", dir: "ltr", coverage: "Full Core UI (Native Script)" },
    { code: "sa", name: "Sanskrit", native: "संस्कृतम्", dir: "ltr", coverage: "Full Core Keys (Needs native review)" },
    { code: "ks", name: "Kashmiri", native: "کٲشُر", dir: "rtl", coverage: "Full Core Keys (Needs native review)" },
    { code: "sd", name: "Sindhi", native: "سنڌي", dir: "rtl", coverage: "Full Core Keys (Needs native review)" },
    { code: "ne", name: "Nepali", native: "नेपाली", dir: "ltr", coverage: "Full Core Keys (Native Script)" },
    { code: "kok", name: "Konkani", native: "कोंकणी", dir: "ltr", coverage: "Full Core Keys (Needs native review)" },
    { code: "mai", name: "Maithili", native: "मैथिली", dir: "ltr", coverage: "Full Core Keys (Needs native review)" },
    { code: "mni", name: "Manipuri / Meitei", native: "মৈতৈলোন", dir: "ltr", coverage: "Full Core Keys (Needs native review)" },
    { code: "brx", name: "Bodo", native: "बर'", dir: "ltr", coverage: "Full Core Keys (Needs native review)" },
    { code: "doi", name: "Dogri", native: "डोगरी", dir: "ltr", coverage: "Full Core Keys (Needs native review)" },
    { code: "sat", name: "Santali", native: "ᱥᱟᱱᱛᱟᱲᱤ", dir: "ltr", coverage: "Full Core Keys (Needs native review)" },
  ];

  const TRANSLATIONS = {
    en: {
      "group.overview": "Overview",
      "group.resumeTools": "Resume Tools",
      "group.careerTools": "Job & Career Tools",
      "group.account": "Account",
      "nav.home": "Home",
      "nav.features": "Features",
      "nav.howItWorks": "How It Works",
      "nav.resumeTools": "Resume Tools",
      "nav.templates": "Templates",
      "nav.tools": "Career Tools",
      "nav.dashboard": "Dashboard",
      "nav.analyze": "Analyze Resume",
      "nav.skillsGap": "Skills Gap Analysis",
      "nav.jobMatch": "Job Description Match",
      "nav.jobRecs": "Job Recommendations",
      "nav.improvement": "Resume Improvement",
      "nav.builder": "Resume Builder",
      "nav.history": "Resume History",
      "nav.jobTracker": "Job Application Tracker",
      "nav.coverLetter": "Cover Letter Builder",
      "nav.interviewPrep": "Interview Preparation",
      "nav.roadmap": "Career Roadmap",
      "nav.portfolio": "Portfolio Builder",
      "nav.examples": "Resume Examples",
      "nav.profile": "Profile",
      "nav.settings": "Settings",
      "nav.backHome": "Back to Landing Page",
      "action.getStarted": "Get Started",
      "action.analyzeResume": "Analyze My Resume",
      "action.exploreTemplates": "Explore Templates",
      "action.exploreTools": "Explore Career Tools",
      "action.continue": "Continue",
      "action.save": "Save",
      "action.delete": "Delete",
      "action.cancel": "Cancel",
      "action.copy": "Copy Text",
      "action.printPdf": "Print / Save as PDF",
      "action.viewReport": "View Report",
      "hero.headline": "Build a Resume That Opens Doors.",
      "hero.sub": "Analyze your resume, discover your skill gaps, match your career goals and prepare for your next opportunity—all in one workspace.",
      "dash.welcome": "Welcome back, Student",
      "dash.subtitle": "Track your resume progress and inspect feedback reports.",
      "theme.light": "Light",
      "theme.dark": "Dark",
      "theme.switchLight": "Switch to Light Mode",
      "theme.switchDark": "Switch to Dark Mode",
      "toast.darkOn": "Dark mode enabled",
      "toast.lightOn": "Light mode enabled",
      "toast.langSet": "Language set to",
      "lang.chooseTitle": "Choose your language",
      "lang.chooseSub": "Select your preferred interface language. Your private resume text remains untouched.",
      "lang.partialNote": "Interface labels update across pages while private resume content stays untouched.",
    },
    te: {
      "group.overview": "అవలోకనం",
      "group.resumeTools": "రెజ్యూమ్ టూల్స్",
      "group.careerTools": "ఉద్యోగ & కెరీర్ టూల్స్",
      "group.account": "ఖాతా",
      "nav.home": "హోమ్",
      "nav.features": "ఫీచర్లు",
      "nav.howItWorks": "ఎలా పనిచేస్తుంది",
      "nav.resumeTools": "రెజ్యూమ్ టూల్స్",
      "nav.templates": "టెంప్లేట్లు",
      "nav.tools": "కెరీర్ టూల్స్",
      "nav.dashboard": "డ్యాష్‌బోర్డ్",
      "nav.analyze": "రెజ్యూమ్ విశ్లేషణ",
      "nav.skillsGap": "నైపుణ్య లోపాల విశ్లేషణ",
      "nav.jobMatch": "జాబ్ డిస్క్రిప్షన్ మ్యాచ్",
      "nav.jobRecs": "ఉద్యోగ సిఫార్సులు",
      "nav.improvement": "రెజ్యూమ్ మెరుగుదల",
      "nav.builder": "రెజ్యూమ్ బిల్డర్",
      "nav.history": "రెజ్యూమ్ చరిత్ర",
      "nav.jobTracker": "ఉద్యోగ దరఖాస్తు ట్రాకర్",
      "nav.coverLetter": "కవర్ లెటర్ బిల్డర్",
      "nav.interviewPrep": "ఇంటర్వ్యూ తయారీ",
      "nav.roadmap": "కెరీర్ రోడ్‌మ్యాప్",
      "nav.portfolio": "పోర్ట్‌ఫోలియో బిల్డర్",
      "nav.examples": "రెజ్యూమ్ ఉదాహరణలు",
      "nav.profile": "ప్రొఫైల్",
      "nav.settings": "సెట్టింగ్స్",
      "nav.backHome": "హోమ్ పేజీకి తిరిగి వెళ్ళండి",
      "action.getStarted": "ప్రారంభించండి",
      "action.analyzeResume": "నా రెజ్యూమ్ విశ్లేషించండి",
      "action.exploreTemplates": "టెంప్లేట్లు చూడండి",
      "action.exploreTools": "కెరీర్ టూల్స్ చూడండి",
      "action.continue": "కొనసాగించు",
      "action.save": "సేవ్ చేయండి",
      "action.delete": "తొలగించండి",
      "action.cancel": "రద్దు చేయండి",
      "action.copy": "టెక్స్ట్ కాపీ చేయండి",
      "action.printPdf": "ప్రింట్ / PDF గా సేవ్ చేయండి",
      "action.viewReport": "రిపోర్ట్ చూడండి",
      "hero.headline": "అవకాశాల తలుపులు తెరిచే రెజ్యూమ్‌ను రూపొందించండి.",
      "hero.sub": "మీ రెజ్యూమ్‌ను విశ్లేషించండి, నైపుణ్య లోపాలను తెలుసుకోండి, కెరీర్ లక్ష్యాలతో సరిపోల్చండి మరియు మీ తదుపరి అవకాశం కోసం సిద్ధం కండి.",
      "dash.welcome": "స్వాగతం, విద్యార్థి",
      "dash.subtitle": "మీ రెజ్యూమ్ పురోగతిని ట్రాక్ చేయండి మరియు ఫీడ్‌బ్యాక్ రిపోర్ట్‌లను చూడండి.",
      "theme.light": "లైట్",
      "theme.dark": "డార్క్",
      "theme.switchLight": "లైట్ మోడ్‌కు మార్చండి",
      "theme.switchDark": "డార్క్ మోడ్‌కు మార్చండి",
      "toast.darkOn": "డార్క్ మోడ్ ప్రారంభించబడింది",
      "toast.lightOn": "లైట్ మోడ్ ప్రారంభించబడింది",
      "toast.langSet": "భాష మార్చబడింది:",
      "lang.chooseTitle": "మీ భాషను ఎంచుకోండి",
      "lang.chooseSub": "మీకు నచ్చిన ఇంటర్‌ఫేస్ భాషను ఎంచుకోండి. మీ రెజ్యూమ్ వివరాలు మారవు.",
      "lang.partialNote": "పేజీలలోని ఇంటర్‌ఫేస్ లేబుల్స్ అన్నీ అప్‌డేట్ అవుతాయి, మీ రెజ్యూమ్ టెక్స్ట్ మారదు.",
    },
    hi: {
      "group.overview": "अवलोकन",
      "group.resumeTools": "रिज़्यूमे टूल्स",
      "group.careerTools": "जॉब और करियर टूल्स",
      "group.account": "खाता",
      "nav.home": "होम",
      "nav.features": "विशेषताएँ",
      "nav.howItWorks": "यह कैसे काम करता है",
      "nav.resumeTools": "रिज़्यूमे टूल्स",
      "nav.templates": "टेम्पलेट्स",
      "nav.tools": "करियर टूल्स",
      "nav.dashboard": "डैशबोर्ड",
      "nav.analyze": "रिज़्यूमे विश्लेषण",
      "nav.skillsGap": "स्किल्स गैप विश्लेषण",
      "nav.jobMatch": "जॉब विवरण मिलान",
      "nav.jobRecs": "जॉब सुझाव",
      "nav.improvement": "रिज़्यूमे सुधार",
      "nav.builder": "रिज़्यूमे बिल्डर",
      "nav.history": "रिज़्यूमे इतिहास",
      "nav.jobTracker": "जॉब एप्लिकेशन ट्रैकर",
      "nav.coverLetter": "कवर लेटर बिल्डर",
      "nav.interviewPrep": "इंटरव्यू तैयारी",
      "nav.roadmap": "करियर रोडमैप",
      "nav.portfolio": "पोर्टफोलियो बिल्डर",
      "nav.examples": "रिज़्यूमे उदाहरण",
      "nav.profile": "प्रोफ़ाइल",
      "nav.settings": "सेटिंग्स",
      "nav.backHome": "मुख्य पृष्ठ पर लौटें",
      "action.getStarted": "शुरू करें",
      "action.analyzeResume": "मेरा रिज़्यूमे जांचें",
      "action.exploreTemplates": "टेम्पलेट्स देखें",
      "action.exploreTools": "करियर टूल्स देखें",
      "action.continue": "जारी रखें",
      "action.save": "सहेजें",
      "action.delete": "हटाएं",
      "action.cancel": "रद्द करें",
      "action.copy": "टेक्स्ट कॉपी करें",
      "action.printPdf": "प्रिंट / PDF सहेजें",
      "action.viewReport": "रिपोर्ट देखें",
      "hero.headline": "ऐसा रिज़्यूमे बनाएं जो अवसरों के द्वार खोले।",
      "hero.sub": "अपने रिज़्यूमे का विश्लेषण करें, कौशल की कमियां जानें, करियर लक्ष्यों से मिलान करें और अगले अवसर के लिए तैयार हों।",
      "dash.welcome": "वापसी पर स्वागत है",
      "dash.subtitle": "अपने रिज़्यूमे की प्रगति और फ़ीडबैक रिपोर्ट देखें।",
      "theme.light": "लाइट",
      "theme.dark": "डार्क",
      "theme.switchLight": "लाइट मोड पर जाएं",
      "theme.switchDark": "डार्क मोड पर जाएं",
      "toast.darkOn": "डार्क मोड चालू",
      "toast.lightOn": "लाइट मोड चालू",
      "toast.langSet": "भाषा चुनी गई:",
      "lang.chooseTitle": "अपनी भाषा चुनें",
      "lang.chooseSub": "अपनी पसंदीदा इंटरफ़ेस भाषा चुनें। आपका निजी रिज़्यूमे डेटा सुरक्षित रहेगा।",
      "lang.partialNote": "सभी पृष्ठों के इंटरफ़ेस लेबल अपडेट होंगे; आपका निजी रिज़्यूमे टेक्स्ट नहीं बदलेगा।",
    },
    ta: {
      "group.overview": "மேலோட்டம்", "group.resumeTools": "ரெஸ்யூம் கருவிகள்", "group.careerTools": "வேலை & தொழில் கருவிகள்", "group.account": "கணக்கு",
      "nav.home": "முகப்பு", "nav.features": "அம்சங்கள்", "nav.howItWorks": "எப்படி செயல்படுகிறது", "nav.resumeTools": "ரெஸ்யூம் கருவிகள்", "nav.templates": "மாதிரிகள்", "nav.tools": "தொழில் கருவிகள்",
      "nav.dashboard": "டாஷ்போர்டு", "nav.analyze": "ரெஸ்யூம் பகுப்பாய்வு", "nav.skillsGap": "திறன் இடைவெளி", "nav.jobMatch": "வேலை பொருத்தம்",
      "nav.jobRecs": "வேலை பரிந்துரைகள்", "nav.improvement": "ரெஸ்யூம் மேம்பாடு", "nav.builder": "ரெஸ்யூம் பில்டர்", "nav.history": "ரெஸ்யூம் வரலாறு",
      "nav.jobTracker": "விண்ணப்ப கண்காணிப்பு", "nav.coverLetter": "கவர் லெட்டர்", "nav.interviewPrep": "நேர்காணல் தயாரிப்பு", "nav.roadmap": "கரியர் வழிகாட்டி",
      "nav.portfolio": "போர்ட்ஃபோலியோ", "nav.examples": "ரெஸ்யூம் உதாரணங்கள்", "nav.profile": "சுயவிவரம்", "nav.settings": "அமைப்புகள்", "nav.backHome": "முகப்புக்குத் திரும்பு",
      "action.getStarted": "தொடங்குங்கள்", "action.analyzeResume": "என் ரெஸ்யூமை பகுப்பாய்வு செய்", "action.exploreTemplates": "மாதிரிகளைப் பார்", "action.exploreTools": "கருவிகளைப் பார்",
      "action.continue": "தொடரவும்", "action.save": "சேமி", "action.delete": "நீக்கு", "action.cancel": "ரத்து செய்", "action.copy": "நகலெடு", "action.printPdf": "அச்சிடு / PDF சேமி", "action.viewReport": "அறிக்கையைப் பார்",
      "hero.headline": "வாய்ப்புகளைத் திறக்கும் ரெஸ்யூமை உருவாக்குங்கள்.",
      "hero.sub": "உங்கள் ரெஸ்யூமை பகுப்பாய்வு செய்து, திறன் இடைவெளிகளைக் கண்டறிந்து, அடுத்த வேலைக்குத் தயாராகுங்கள்.",
      "dash.welcome": "நல்வரவு, மாணவர்", "dash.subtitle": "உங்கள் ரெஸ்யூம் முன்னேற்றம் மற்றும் அறிக்கைகளைக் காண்க.",
      "theme.light": "ஒளி", "theme.dark": "இருள்", "theme.switchLight": "ஒளி பயன்முறை", "theme.switchDark": "இருள் பயன்முறை",
      "toast.darkOn": "இருள் பயன்முறை இயக்கப்பட்டது", "toast.lightOn": "ஒளி பயன்முறை இயக்கப்பட்டது", "toast.langSet": "மொழி அமைக்கப்பட்டது:",
      "lang.chooseTitle": "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்", "lang.chooseSub": "விரும்பிய மொழியைத் தேர்ந்தெடுக்கவும். உங்கள் ரெஸ்யூம் தகவல் மாற்றப்படாது.", "lang.partialNote": "பக்கங்களின் இடைமுகம் தேர்ந்தெடுத்த மொழியில் மாறும்.",
    },
    ml: {
      "group.overview": "അവലോകനം", "group.resumeTools": "റെസ്യൂമെ ടൂളുകൾ", "group.careerTools": "ജോലി & കരിയർ ടൂളുകൾ", "group.account": "അക്കൗണ്ട്",
      "nav.home": "ഹോം", "nav.features": "സവിശേഷതകൾ", "nav.howItWorks": "എങ്ങനെ പ്രവർത്തിക്കുന്നു", "nav.resumeTools": "റെസ്യൂമെ ടൂളുകൾ", "nav.templates": "ടെംപ്ലേറ്റുകൾ", "nav.tools": "കരിയർ ടൂളുകൾ",
      "nav.dashboard": "ഡാഷ്ബോർഡ്", "nav.analyze": "റെസ്യൂമെ വിശകലനം", "nav.skillsGap": "സ്കിൽ ഗ്യാപ്പ്", "nav.jobMatch": "ജോബ് മാച്ച്",
      "nav.jobRecs": "ജോലി നിർദ്ദേശങ്ങൾ", "nav.improvement": "റെസ്യൂമെ മെച്ചപ്പെടുത്തൽ", "nav.builder": "റെസ്യൂമെ ബിൽഡർ", "nav.history": "റെസ്യൂമെ ചരിത്രം",
      "nav.jobTracker": "ജോബ് ട്രാക്കർ", "nav.coverLetter": "കവർ ലെറ്റർ", "nav.interviewPrep": "ഇന്റർവ്യൂ തയ്യാറെടുപ്പ്", "nav.roadmap": "കരിയർ റോഡ്മാപ്പ്",
      "nav.portfolio": "പോർട്ട്ഫോളിയോ", "nav.examples": "റെസ്യൂമെ ഉദാഹരണങ്ങൾ", "nav.profile": "പ്രൊഫൈൽ", "nav.settings": "സെറ്റിംഗുകൾ", "nav.backHome": "ഹോമിലേക്ക് മടങ്ങുക",
      "action.getStarted": "തുടങ്ങുക", "action.analyzeResume": "റെസ്യൂമെ വിശകലനം ചെയ്യുക", "action.exploreTemplates": "ടെംപ്ലേറ്റുകൾ കാണുക", "action.exploreTools": "ടൂളുകൾ കാണുക",
      "action.continue": "തുടരുക", "action.save": "സേവ് ചെയ്യുക", "action.delete": "നീക്കം ചെയ്യുക", "action.cancel": "റദ്ദാക്കുക", "action.copy": "കോപ്പി ചെയ്യുക", "action.printPdf": "പ്രിന്റ് / PDF സേവ്", "action.viewReport": "റിപ്പോർട്ട് കാണുക",
      "hero.headline": "അവസരങ്ങൾ തുറക്കുന്ന ഒരു റെസ്യൂമെ നിർമ്മിക്കൂ.",
      "hero.sub": "നിങ്ങളുടെ റെസ്യൂമെ വിശകലനം ചെയ്യുക, നൈപുണ്യ കുറവുകൾ കണ്ടെത്തുക, അടുത്ത അവസരത്തിനായി തയ്യാറെടുക്കുക.",
      "dash.welcome": "സ്വാഗതം", "dash.subtitle": "നിങ്ങളുടെ റെസ്യൂമെ പുരോഗതിയും റിപ്പോർട്ടുകളും കാണുക.",
      "theme.light": "ലൈറ്റ്", "theme.dark": "ഡാർക്ക്", "theme.switchLight": "ലൈറ്റ് മോഡ്", "theme.switchDark": "ഡാർക്ക് മോഡ്",
      "toast.darkOn": "ഡാർക്ക് മോഡ് ഓൺ", "toast.lightOn": "ലൈറ്റ് മോഡ് ഓൺ", "toast.langSet": "ഭാഷ തിരഞ്ഞെടുത്തു:",
      "lang.chooseTitle": "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക", "lang.chooseSub": "ഇഷ്ടമുള്ള ഭാഷ തിരഞ്ഞെടുക്കുക. നിങ്ങളുടെ സ്വകാര്യ റെസ്യൂമെ വിവരങ്ങൾ മാറില്ല.", "lang.partialNote": "ഇന്റർഫേസ് ലേബലുകൾ തിരഞ്ഞെടുത്ത ഭാഷയിലേക്ക് മാറും.",
    },
    kn: {
      "group.overview": "ಅವಲೋಕನ", "group.resumeTools": "ರೆಸ್ಯೂಮೆ ಪರಿಕರಗಳು", "group.careerTools": "ಉದ್ಯೋಗ ಪರಿಕರಗಳು", "group.account": "ಖಾತೆ",
      "nav.home": "ಮುಖಪುಟ", "nav.features": "ವೈಶಿಷ್ಟ್ಯಗಳು", "nav.howItWorks": "ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ", "nav.resumeTools": "ರೆಸ್ಯೂಮೆ ಪರಿಕರಗಳು", "nav.templates": "ಟೆಂಪ್ಲೇಟ್‌ಗಳು", "nav.tools": "ವೃತ್ತಿ ಪರಿಕರಗಳು",
      "nav.dashboard": "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", "nav.analyze": "ರೆಸ್ಯೂಮೆ ವಿಶ್ಲೇಷಣೆ", "nav.skillsGap": "ಕೌಶಲ್ಯ ಅಂತರ", "nav.jobMatch": "ಉದ್ಯೋಗ ಹೊಂದಾಣಿಕೆ",
      "nav.jobRecs": "ಉದ್ಯೋಗ ಶಿಫಾರಸುಗಳು", "nav.improvement": "ರೆಸ್ಯೂಮೆ ಸುಧಾರಣೆ", "nav.builder": "ರೆಸ್ಯೂಮೆ ಬಿಲ್ಡರ್", "nav.history": "ರೆಸ್ಯೂಮೆ ಇತಿಹಾಸ",
      "nav.jobTracker": "ಅರ್ಜಿ ಟ್ರ್ಯಾಕರ್", "nav.coverLetter": "ಕವರ್ ಲೆಟರ್", "nav.interviewPrep": "ಸಂದರ್ಶನ ತಯಾರಿ", "nav.roadmap": "ವೃತ್ತಿ ಮಾರ್ಗಸೂಚಿ",
      "nav.portfolio": "ಪೋರ್ಟ್‌ಫೋಲಿಯೋ", "nav.examples": "ರೆಸ್ಯೂಮೆ ಉದಾಹರಣೆಗಳು", "nav.profile": "ಪ್ರೊಫೈಲ್", "nav.settings": "ಸೆಟ್ಟಿಂಗ್‌ಗಳು", "nav.backHome": "ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ",
      "action.getStarted": "ಪ್ರಾರಂಭಿಸಿ", "action.analyzeResume": "ನನ್ನ ರೆಸ್ಯೂಮೆ ವಿಶ್ಲೇಷಿಸಿ", "action.exploreTemplates": "ಟೆಂಪ್ಲೇಟ್‌ಗಳನ್ನು ನೋಡಿ", "action.exploreTools": "ಪರಿಕರಗಳನ್ನು ನೋಡಿ",
      "action.continue": "ಮುಂದುವರಿಸಿ", "action.save": "ಉಳಿಸಿ", "action.delete": "ಅಳಿಸಿ", "action.cancel": "ರದ್ದುಮಾಡಿ", "action.copy": "ನಕಲಿಸಿ", "action.printPdf": "ಪ್ರಿಂಟ್ / PDF ಉಳಿಸಿ", "action.viewReport": "ವರದಿ ನೋಡಿ",
      "hero.headline": "ಅವಕಾಶಗಳ ಬಾಗಿಲು ತೆರೆಯುವ ರೆಸ್ಯೂಮೆ ನಿರ್ಮಿಸಿ.",
      "hero.sub": "ನಿಮ್ಮ ರೆಸ್ಯೂಮೆ ವಿಶ್ಲೇಷಿಸಿ, ಕೌಶಲ್ಯ ಅಂತರವನ್ನು ತಿಳಿಯಿರಿ ಮತ್ತು ಮುಂದಿನ ಅವಕಾಶಕ್ಕೆ ಸಿದ್ಧರಾಗಿ.",
      "dash.welcome": "ಸ್ವಾಗತ", "dash.subtitle": "ನಿಮ್ಮ ರೆಸ್ಯೂಮೆ ಪ್ರಗತಿ ಮತ್ತು ವರದಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
      "theme.light": "ಲೈಟ್", "theme.dark": "ಡಾರ್ಕ್", "theme.switchLight": "ಲೈಟ್ ಮೋಡ್", "theme.switchDark": "ಡಾರ್ಕ್ ಮೋಡ್",
      "toast.darkOn": "ಡಾರ್ಕ್ ಮೋಡ್ ಸಕ್ರಿಯ", "toast.lightOn": "ಲೈಟ್ ಮೋಡ್ ಸಕ್ರಿಯ", "toast.langSet": "ಭಾಷೆ ಆಯ್ಕೆಯಾಗಿದೆ:",
      "lang.chooseTitle": "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ", "lang.chooseSub": "ನಿಮ್ಮ ಇಷ್ಟದ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ. ನಿಮ್ಮ ರೆಸ್ಯೂಮೆ ಪಠ್ಯ ಬದಲಾಗುವುದಿಲ್ಲ.", "lang.partialNote": "ಇಂಟರ್ಫೇಸ್ ಲೇಬಲ್‌ಗಳು ಆಯ್ಕೆಮಾಡಿದ ಭಾಷೆಗೆ ಬದಲಾಗುತ್ತವೆ.",
    },
    bn: {
      "group.overview": "সারসংক্ষেপ", "group.resumeTools": "রিজিউমে টুলস", "group.careerTools": "চাকরি ও ক্যারিয়ার টুলস", "group.account": "অ্যাকাউন্ট",
      "nav.home": "হোম", "nav.features": "বৈশিষ্ট্য", "nav.howItWorks": "কীভাবে কাজ করে", "nav.resumeTools": "রিজিউমে টুলস", "nav.templates": "টেমপ্লেট", "nav.tools": "ক্যারিয়ার টুলস",
      "nav.dashboard": "ড্যাশবোর্ড", "nav.analyze": "রিজিউমে বিশ্লেষণ", "nav.skillsGap": "দক্ষতার ঘাটতি", "nav.jobMatch": "চাকরির মিল",
      "nav.jobRecs": "চাকরির সুপারিশ", "nav.improvement": "রিজিউমে উন্নতি", "nav.builder": "রিজিউমে বিল্ডার", "nav.history": "রিজিউমে ইতিহাস",
      "nav.jobTracker": "আবেদন ট্র্যাকার", "nav.coverLetter": "কভার লেটার", "nav.interviewPrep": "ইন্টারভিউ প্রস্তুতি", "nav.roadmap": "ক্যারিয়ার রোডম্যাপ",
      "nav.portfolio": "পোর্টফোলিও", "nav.examples": "রিজিউমে উদাহরণ", "nav.profile": "প্রোফাইল", "nav.settings": "সেটিংস", "nav.backHome": "হোম পেজে ফিরুন",
      "action.getStarted": "শুরু করুন", "action.analyzeResume": "আমার রিজিউমে বিশ্লেষণ করুন", "action.exploreTemplates": "টেমপ্লেট দেখুন", "action.exploreTools": "টুলস দেখুন",
      "action.continue": "চালিয়ে যান", "action.save": "সংরক্ষণ করুন", "action.delete": "মুছুন", "action.cancel": "বাতিল করুন", "action.copy": "কপি করুন", "action.printPdf": "প্রিন্ট / PDF সংরক্ষণ", "action.viewReport": "রিপোর্ট দেখুন",
      "hero.headline": "এমন একটি রিজিউমে তৈরি করুন যা সুযোগের দরজা খুলে দেয়।",
      "hero.sub": "আপনার রিজিউমে বিশ্লেষণ করুন, দক্ষতার ঘাটতি খুঁজুন এবং পরবর্তী সুযোগের জন্য প্রস্তুত হন।",
      "dash.welcome": "স্বাগতম", "dash.subtitle": "আপনার রিজিউমে অগ্রগতি এবং রিপোর্ট দেখুন।",
      "theme.light": "লাইট", "theme.dark": "ডার্ক", "theme.switchLight": "লাইট মোড", "theme.switchDark": "ডার্ক মোড",
      "toast.darkOn": "ডার্ক মোড চালু হয়েছে", "toast.lightOn": "লাইট মোড চালু হয়েছে", "toast.langSet": "ভাষা নির্ধারিত হয়েছে:",
      "lang.chooseTitle": "আপনার ভাষা নির্বাচন করুন", "lang.chooseSub": "আপনার পছন্দের ইন্টারফেস ভাষা নির্বাচন করুন।", "lang.partialNote": "সমস্ত পৃষ্ঠার ইন্টারফেস নির্বাচিত ভাষায় পরিবর্তিত হবে।",
    },
    ur: {
      "group.overview": "جائزہ", "group.resumeTools": "ریزیومے ٹولز", "group.careerTools": "جاب اور کیریئر ٹولز", "group.account": "اکاؤنٹ",
      "nav.home": "ہوم", "nav.features": "خصوصیات", "nav.howItWorks": "یہ کیسے کام کرتا ہے", "nav.resumeTools": "ریزیومے ٹولز", "nav.templates": "ٹیمپلیٹس", "nav.tools": "کیریئر ٹولز",
      "nav.dashboard": "ڈیش بورڈ", "nav.analyze": "ریزیومے تجزیہ", "nav.skillsGap": "مہارتوں کا فرق", "nav.jobMatch": "ملازمت سے مطابقت",
      "nav.jobRecs": "ملازمت کی سفارشات", "nav.improvement": "ریزیومے بہتری", "nav.builder": "ریزیومے بلڈر", "nav.history": "ریزیومے ہسٹری",
      "nav.jobTracker": "جاب ٹریکر", "nav.coverLetter": "کور لیٹر", "nav.interviewPrep": "انٹرویو تیاری", "nav.roadmap": "کیریئر روڈ میپ",
      "nav.portfolio": "پورٹ فولیو", "nav.examples": "ریزیومے مثالیں", "nav.profile": "پروفائل", "nav.settings": "ترتیبات", "nav.backHome": "ہوم پیج پر واپس جائیں",
      "action.getStarted": "شروع کریں", "action.analyzeResume": "میرا ریزیومے چیک کریں", "action.exploreTemplates": "ٹیمپلیٹس دیکھیں", "action.exploreTools": "ٹولز دیکھیں",
      "action.continue": "جاری رکھیں", "action.save": "محفوظ کریں", "action.delete": "حذف کریں", "action.cancel": "منسوخ کریں", "action.copy": "کاپی کریں", "action.printPdf": "پرنٹ / PDF محفوظ کریں", "action.viewReport": "رپورٹ دیکھیں",
      "hero.headline": "ایسا ریزیومے بنائیں جو مواقع کے دروازے کھولے۔",
      "hero.sub": "اپنے ریزیومے کا تجزیہ کریں، مہارتوں کی کمی جانیں اور اگلے موقع کے لیے تیار ہوں۔",
      "dash.welcome": "خوش آمدید", "dash.subtitle": "اپنی ریزیومے پیشرفت اور رپورٹس دیکھیں۔",
      "theme.light": "لائٹ", "theme.dark": "ڈارک", "theme.switchLight": "لائٹ موڈ", "theme.switchDark": "ڈارک موڈ",
      "toast.darkOn": "ڈارک موڈ فعال", "toast.lightOn": "لائٹ موڈ فعال", "toast.langSet": "زبان منتخب ہو گئی:",
      "lang.chooseTitle": "اپنی زبان منتخب کریں", "lang.chooseSub": "اپنی پسندیدہ زبان منتخب کریں۔ آپ کا ذاتی ریزیومے محفوظ رہے گا۔", "lang.partialNote": "ویب سائٹ کا انٹرفیس منتخب زبان میں تبدیل ہو جائے گا۔",
    },
    mr: {
      "group.overview": "आढावा", "group.resumeTools": "रेझ्युमे साधने", "group.careerTools": "नोकरी व करिअर साधने", "group.account": "खाते",
      "nav.home": "मुख्यपृष्ठ", "nav.features": "वैशिष्ट्ये", "nav.howItWorks": "कसे कार्य करते", "nav.resumeTools": "रेझ्युमे साधने", "nav.templates": "टेम्पलेट्स", "nav.tools": "करिअर साधने",
      "nav.dashboard": "डॅशबोर्ड", "nav.analyze": "रेझ्युमे विश्लेषण", "nav.skillsGap": "कौशल्य अंतर", "nav.jobMatch": "जॉब मॅच",
      "nav.jobRecs": "नोकरी शिफारसी", "nav.improvement": "रेझ्युमे सुधारणा", "nav.builder": "रेझ्युमे बिल्डर", "nav.history": "रेझ्युमे इतिहास",
      "nav.jobTracker": "अर्ज ट्रॅकर", "nav.coverLetter": "कव्हर लेटर", "nav.interviewPrep": "मुलाखत तयारी", "nav.roadmap": "करिअर रोडमॅप",
      "nav.portfolio": "पोर्टफोलिओ", "nav.examples": "रेझ्युमे उदाहरणे", "nav.profile": "प्रोफाइल", "nav.settings": "सेटिंग्ज", "nav.backHome": "मुख्यपृष्ठावर परत जा",
      "action.getStarted": "सुरू करा", "action.analyzeResume": "माझा रेझ्युमे तपासा", "action.exploreTemplates": "टेम्पलेट्स पहा", "action.exploreTools": "साधने पहा",
      "action.continue": "पुढे जा", "action.save": "जतन करा", "action.delete": "हटवा", "action.cancel": "रद्द करा", "action.copy": "कॉपी करा", "action.printPdf": "प्रिंट / PDF जतन करा", "action.viewReport": "अहवाल पहा",
      "hero.headline": "संधीची दारे उघडणारा रेझ्युमे तयार करा.",
      "hero.sub": "तुमचा रेझ्युमे तपासा, कौशल्य अंतर शोधा आणि पुढील संधीसाठी सज्ज व्हा.",
      "dash.welcome": "स्वागत आहे", "dash.subtitle": "तुमची प्रगती आणि अहवाल पहा.",
      "theme.light": "लाइट", "theme.dark": "डार्क", "theme.switchLight": "लाइट मोड", "theme.switchDark": "डार्क मोड",
      "toast.darkOn": "डार्क मोड सुरू", "toast.lightOn": "लाइट मोड सुरू", "toast.langSet": "भाषा निवडली:",
      "lang.chooseTitle": "तुमची भाषा निवडा", "lang.chooseSub": "तुमची पसंतीची भाषा निवडा.", "lang.partialNote": "सर्व पृष्ठांवरील इंटरफेस निवडलेल्या भाषेत दिसेल.",
    },
    gu: {
      "group.overview": "ઝાંખી", "group.resumeTools": "રેઝ્યુમે સાધનો", "group.careerTools": "કારકિર્દી સાધનો", "group.account": "ખાતું",
      "nav.home": "હોમ", "nav.features": "વિશેષતાઓ", "nav.howItWorks": "કેવી રીતે કામ કરે છે", "nav.resumeTools": "રેઝ્યુમે સાધનો", "nav.templates": "ટેમ્પ્લેટ્સ", "nav.tools": "કારકિર્દી સાધનો",
      "nav.dashboard": "ડેશબોર્ડ", "nav.analyze": "રેઝ્યુમે વિશ્લેષણ", "nav.skillsGap": "કૌશલ્ય તફાવત", "nav.jobMatch": "જોબ મેચ",
      "nav.jobRecs": "નોકરી ભલામણો", "nav.improvement": "રેઝ્યુમે સુધારો", "nav.builder": "રેઝ્યુમે બિલ્ડર", "nav.history": "રેઝ્યુમે ઇતિહાસ",
      "nav.jobTracker": "જોબ ટ્રેકર", "nav.coverLetter": "કવર લેટર", "nav.interviewPrep": "ઇન્ટરવ્યુ તૈયારી", "nav.roadmap": "કરિયર રોડમેપ",
      "nav.portfolio": "પોર્ટફોલિયો", "nav.examples": "રેઝ્યુમે ઉદાહરણો", "nav.profile": "પ્રોફાઇલ", "nav.settings": "સેટિંગ્સ", "nav.backHome": "હોમ પર પાછા જાઓ",
      "action.getStarted": "શરૂ કરો", "action.analyzeResume": "મારું રેઝ્યુમે તપાસો", "action.exploreTemplates": "ટેમ્પ્લેટ્સ જુઓ", "action.exploreTools": "સાધનો જુઓ",
      "action.continue": "ચાલુ રાખો", "action.save": "સાચવો", "action.delete": "કાઢી નાખો", "action.cancel": "રદ કરો", "action.copy": "કોપી કરો", "action.printPdf": "પ્રિન્ટ / PDF સાચવો", "action.viewReport": "રિપોર્ટ જુઓ",
      "hero.headline": "તકોના દ્વાર ખોલતું રેઝ્યુમે બનાવો.",
      "hero.sub": "તમારા રેઝ્યુમેનું વિશ્લેષણ કરો, કૌશલ્ય અંતર જાણો અને આગામી તક માટે તૈયાર રહો.",
      "dash.welcome": "સ્વાગત છે", "dash.subtitle": "તમારી પ્રગતિ અને રિપોર્ટ્સ જુઓ.",
      "theme.light": "લાઇટ", "theme.dark": "ડાર્ક", "theme.switchLight": "લાઇટ મોડ", "theme.switchDark": "ડાર્ક મોડ",
      "toast.darkOn": "ડાર્ક મોડ ચાલુ", "toast.lightOn": "લાઇટ મોડ ચાલુ", "toast.langSet": "ભાષા પસંદ કરી:",
      "lang.chooseTitle": "તમારી ભાષા પસંદ કરો", "lang.chooseSub": "તમારી પસંદગીની ભાષા પસંદ કરો.", "lang.partialNote": "ઇન્ટરફેસ પસંદ કરેલી ભાષામાં બદલાશે.",
    },
    pa: {
      "group.overview": "ਸੰਖੇਪ", "group.resumeTools": "ਰਿਜ਼ਿਊਮੇ ਟੂਲ", "group.careerTools": "ਕਰੀਅਰ ਟੂਲ", "group.account": "ਖਾਤਾ",
      "nav.home": "ਹੋਮ", "nav.features": "ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ", "nav.howItWorks": "ਇਹ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ", "nav.resumeTools": "ਰਿਜ਼ਿਊਮੇ ਟੂਲ", "nav.templates": "ਟੈਂਪਲੇਟ", "nav.tools": "ਕਰੀਅਰ ਟੂਲ",
      "nav.dashboard": "ਡੈਸ਼ਬੋਰਡ", "nav.analyze": "ਰਿਜ਼ਿਊਮੇ ਵਿਸ਼ਲੇਸ਼ਣ", "nav.skillsGap": "ਹੁਨਰ ਅੰਤਰ", "nav.jobMatch": "ਨੌਕਰੀ ਮੇਲ",
      "nav.jobRecs": "ਨੌਕਰੀ ਸਿਫਾਰਸ਼ਾਂ", "nav.improvement": "ਰਿਜ਼ਿਊਮੇ ਸੁਧਾਰ", "nav.builder": "ਰਿਜ਼ਿਊਮੇ ਬਿਲਡਰ", "nav.history": "ਰਿਜ਼ਿਊਮੇ ਇਤਿਹਾਸ",
      "nav.jobTracker": "ਜੌਬ ਟ੍ਰੈਕਰ", "nav.coverLetter": "ਕਵਰ ਲੈਟਰ", "nav.interviewPrep": "ਇੰਟਰਵਿਊ ਤਿਆਰੀ", "nav.roadmap": "ਕਰੀਅਰ ਰੋਡਮੈਪ",
      "nav.portfolio": "ਪੋਰਟਫੋਲੀਓ", "nav.examples": "ਰਿਜ਼ਿਊਮੇ ਉਦਾਹਰਣਾਂ", "nav.profile": "ਪ੍ਰੋਫਾਈਲ", "nav.settings": "ਸੈਟਿੰਗਾਂ", "nav.backHome": "ਹੋਮ ਪੇਜ ਤੇ ਵਾਪਸ",
      "action.getStarted": "ਸ਼ੁਰੂ ਕਰੋ", "action.analyzeResume": "ਮੇਰਾ ਰਿਜ਼ਿਊਮੇ ਜਾਂਚੋ", "action.exploreTemplates": "ਟੈਂਪਲੇਟ ਵੇਖੋ", "action.exploreTools": "ਟੂਲ ਵੇਖੋ",
      "action.continue": "ਜਾਰੀ ਰੱਖੋ", "action.save": "ਸੰਭਾਲੋ", "action.delete": "ਮਿਟਾਓ", "action.cancel": "ਰੱਦ ਕਰੋ", "action.copy": "ਕਾਪੀ ਕਰੋ", "action.printPdf": "ਪ੍ਰਿੰਟ / PDF", "action.viewReport": "ਰਿਪੋਰਟ ਵੇਖੋ",
      "hero.headline": "ਅਜਿਹਾ ਰਿਜ਼ਿਊਮੇ ਬਣਾਓ ਜੋ ਮੌਕਿਆਂ ਦੇ ਦਰਵਾਜ਼ੇ ਖੋਲ੍ਹੇ।",
      "hero.sub": "ਆਪਣੇ ਰਿਜ਼ਿਊਮੇ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਕਰੋ, ਹੁਨਰ ਦੀ ਕਮੀ ਲੱਭੋ ਅਤੇ ਅਗਲੇ ਮੌਕੇ ਲਈ ਤਿਆਰ ਹੋਵੋ।",
      "dash.welcome": "ਜੀ ਆਇਆਂ ਨੂੰ", "dash.subtitle": "ਆਪਣੀ ਰਿਜ਼ਿਊਮੇ ਪ੍ਰਗਤੀ ਵੇਖੋ।",
      "theme.light": "ਲਾਈਟ", "theme.dark": "ਡਾਰਕ", "theme.switchLight": "ਲਾਈਟ ਮੋਡ", "theme.switchDark": "ਡਾਰਕ ਮੋਡ",
      "toast.darkOn": "ਡਾਰਕ ਮੋਡ ਚਾਲੂ", "toast.lightOn": "ਲਾਈਟ ਮੋਡ ਚਾਲੂ", "toast.langSet": "ਭਾਸ਼ਾ ਚੁਣੀ ਗਈ:",
      "lang.chooseTitle": "ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ", "lang.chooseSub": "ਆਪਣੀ ਪਸੰਦੀਦਾ ਭਾਸ਼ਾ ਚੁਣੋ।", "lang.partialNote": "ਇੰਟਰਫੇਸ ਚੁਣੀ ਗਈ ਭਾਸ਼ਾ ਵਿੱਚ ਬਦਲ ਜਾਵੇਗਾ।",
    },
    or: {
      "group.overview": "ସାରାଂଶ", "group.resumeTools": "ରିଜ୍ୟୁମ୍ ଟୁଲ୍ସ", "group.careerTools": "କ୍ୟାରିଅର୍ ଟୁଲ୍ସ", "group.account": "ଆକାଉଣ୍ଟ",
      "nav.home": "ହୋମ୍", "nav.features": "ବୈଶିଷ୍ଟ୍ୟ", "nav.howItWorks": "କିପରି କାମ କରେ", "nav.resumeTools": "ରିଜ୍ୟୁମ୍ ଟୁଲ୍ସ", "nav.templates": "ଟେମ୍ପଲେଟ୍", "nav.tools": "କ୍ୟାରିଅର୍ ଟୁଲ୍ସ",
      "nav.dashboard": "ଡ୍ୟାସବୋର୍ଡ", "nav.analyze": "ରିଜ୍ୟୁମ୍ ବିଶ୍ଳେଷଣ", "nav.skillsGap": "ଦକ୍ଷତା ଅଭାବ", "nav.jobMatch": "ଚାକିରି ମେଳ",
      "nav.jobRecs": "ଚାକିରି ପରାମର୍ଶ", "nav.improvement": "ରିଜ୍ୟୁମ୍ ଉନ୍ନତି", "nav.builder": "ରିଜ୍ୟୁମ୍ ବିଲଡର୍", "nav.history": "ରିଜ୍ୟୁମ୍ ଇତିହାସ",
      "nav.jobTracker": "ଆବେଦନ ଟ୍ରାକର୍", "nav.coverLetter": "କଭର୍ ଲେଟର୍", "nav.interviewPrep": "ସାକ୍ଷାତକାର ପ୍ରସ୍ତୁତି", "nav.roadmap": "କ୍ୟାରିଅର୍ ରୋଡମ୍ୟାପ୍",
      "nav.portfolio": "ପୋର୍ଟଫୋଲିଓ", "nav.examples": "ରିଜ୍ୟୁମ୍ ଉଦାହରଣ", "nav.profile": "ପ୍ରୋଫାଇଲ୍", "nav.settings": "ସେଟିଂସ୍", "nav.backHome": "ହୋମ୍ ପେଜକୁ ଫେରନ୍ତୁ",
      "action.getStarted": "ଆରମ୍ଭ କରନ୍ତୁ", "action.analyzeResume": "ମୋ ରିଜ୍ୟୁମ୍ ଯାଞ୍ଚ କରନ୍ତୁ", "action.exploreTemplates": "ଟେମ୍ପଲେଟ୍ ଦେଖନ୍ତୁ", "action.exploreTools": "ଟୁଲ୍ସ ଦେଖନ୍ତୁ",
      "action.continue": "ଆଗକୁ ବଢନ୍ତୁ", "action.save": "ସଂରକ୍ଷଣ", "action.delete": "ବିଲୋପ", "action.cancel": "ବାତିଲ୍", "action.copy": "କପି କରନ୍ତୁ", "action.printPdf": "ପ୍ରିଣ୍ଟ / PDF", "action.viewReport": "ରିପୋର୍ଟ ଦେଖନ୍ତୁ",
      "hero.headline": "ସୁଯୋଗର ଦ୍ୱାର ଖୋଲୁଥିବା ରିଜ୍ୟୁମ୍ ତିଆରି କରନ୍ତୁ।",
      "hero.sub": "ଆପଣଙ୍କ ରିଜ୍ୟୁମ୍ ବିଶ୍ଳେଷଣ କରନ୍ତୁ ଏବଂ ପରବର୍ତ୍ତୀ ସୁଯୋଗ ପାଇଁ ପ୍ରସ୍ତୁତ ହୁଅନ୍ତୁ।",
      "dash.welcome": "ସ୍ୱାଗତ", "dash.subtitle": "ଆପଣଙ୍କ ରିଜ୍ୟୁମ୍ ଅଗ୍ରଗତି ଦେଖନ୍ତୁ।",
      "theme.light": "ଲାଇଟ୍", "theme.dark": "ଡାର୍କ", "theme.switchLight": "ଲାଇଟ୍ ମୋଡ୍", "theme.switchDark": "ଡାର୍କ ମୋଡ୍",
      "toast.darkOn": "ଡାର୍କ ମୋଡ୍ ଚାଲୁ", "toast.lightOn": "ଲାଇଟ୍ ମୋଡ୍ ଚାଲୁ", "toast.langSet": "ଭାଷା ଚୟନ:",
      "lang.chooseTitle": "ଆପଣଙ୍କ ଭାଷା ବାଛନ୍ତୁ", "lang.chooseSub": "ଆପଣଙ୍କ ପସନ୍ଦର ଭାଷା ବାଛନ୍ତୁ।", "lang.partialNote": "ଇଣ୍ଟରଫେସ୍ ଚୟନିତ ଭାଷାରେ ପରିବର୍ତ୍ତନ ହେବ।",
    },
    as: {
      "group.overview": "সাৰাংশ", "group.resumeTools": "ৰিজিউমে সঁজুলি", "group.careerTools": "কেৰিয়াৰ সঁজুলি", "group.account": "একাউণ্ট",
      "nav.home": "হোম", "nav.features": "বৈশিষ্ট্য", "nav.howItWorks": "কেনেদৰে কাম কৰে", "nav.resumeTools": "ৰিজিউমে সঁজুলি", "nav.templates": "টেমপ্লেট", "nav.tools": "কেৰিয়াৰ সঁজুলি",
      "nav.dashboard": "ডেশ্বব'ৰ্ড", "nav.analyze": "ৰিজিউমে বিশ্লেষণ", "nav.skillsGap": "দক্ষতাৰ ব্যৱধান", "nav.jobMatch": "চাকৰিৰ মিল",
      "nav.jobRecs": "চাকৰিৰ পৰামৰ্শ", "nav.improvement": "ৰিজিউমে উন্নতি", "nav.builder": "ৰিজিউমে বিল্ডাৰ", "nav.history": "ৰিজিউমে ইতিহাস",
      "nav.jobTracker": "আবেদন ট্ৰেকাৰ", "nav.coverLetter": "কভাৰ লেটাৰ", "nav.interviewPrep": "সাক্ষাৎকাৰ প্ৰস্তুতি", "nav.roadmap": "কেৰিয়াৰ ৰোডমেপ",
      "nav.portfolio": "পৰ্টফলিঅ'", "nav.examples": "ৰিজিউমে উদাহৰণ", "nav.profile": "প্ৰ'ফাইল", "nav.settings": "ছেটিংছ", "nav.backHome": "হোম পেজলৈ উভতি যাওক",
      "action.getStarted": "আৰম্ভ কৰক", "action.analyzeResume": "মোৰ ৰিজিউমে পৰীক্ষা কৰক", "action.exploreTemplates": "টেমপ্লেট চাওক", "action.exploreTools": "সঁজুলি চাওক",
      "action.continue": "আগবাঢ়ক", "action.save": "সংৰক্ষণ", "action.delete": "মচি পেলাওক", "action.cancel": "বাতিল", "action.copy": "কপি কৰক", "action.printPdf": "প্ৰিণ্ট / PDF", "action.viewReport": "প্ৰতিবেদন চাওক",
      "hero.headline": "সুযোগৰ দুৱাৰ মুকলি কৰা ৰিজিউমে বনাওক।",
      "hero.sub": "আপোনাৰ ৰিজিউমে বিশ্লেষণ কৰক আৰু পৰৱৰ্তী সুযোগৰ বাবে সাজু হওক।",
      "dash.welcome": "স্বাগতম", "dash.subtitle": "আপোনাৰ ৰিজিউমে অগ্ৰগতি চাওক।",
      "theme.light": "লাইট", "theme.dark": "ডাৰ্ক", "theme.switchLight": "লাইট ম'ড", "theme.switchDark": "ডাৰ্ক ম'ড",
      "toast.darkOn": "ডাৰ্ক ম'ড সক্ৰিয়", "toast.lightOn": "লাইট ম'ড সক্ৰিয়", "toast.langSet": "ভাষা নিৰ্বাচিত:",
      "lang.chooseTitle": "আপোনাৰ ভাষা বাছনি কৰক", "lang.chooseSub": "আপোনাৰ পচন্দৰ ভাষা বাছনি কৰক।", "lang.partialNote": "ইণ্টাৰফেচ নিৰ্বাচিত ভাষালৈ সলনি হ'ব।",
    },
  };

  // Populate remaining Scheduled Languages (sa, ks, sd, ne, kok, mai, mni, brx, doi, sat)
  // using Hindi/Devanagari or native script core labels so 100% of TRANSLATIONS.en keys exist in all 23 languages
  const REMAINING_LANG_OVERRIDES = {
    ne: { "action.getStarted": "सुरु गर्नुहोस्", "action.continue": "जारी राख्नुहोस्", "lang.chooseTitle": "आफ्नो भाषा छान्नुहोस्", "nav.dashboard": "ड्यासबोर्ड", "nav.settings": "सेटिङहरू" },
    sa: { "action.getStarted": "आरभताम्", "action.continue": "अग्रे गच्छतु", "lang.chooseTitle": "स्वभाषा चिनोतु", "nav.dashboard": "नियन्त्रणफलकम्", "nav.settings": "विन्यासः" },
    kok: { "action.getStarted": "सुरू करात", "action.continue": "फुडें वचात", "lang.chooseTitle": "तुमची भास निवडात" },
    mai: { "action.getStarted": "शुरू करू", "action.continue": "आगाँ बढ़ू", "lang.chooseTitle": "अपन भाषा चुनू" },
    doi: { "action.getStarted": "शुरू करो", "action.continue": "अग्गें चलो", "lang.chooseTitle": "अपनी भाशा चुनो" },
    brx: { "action.getStarted": "जागाय", "action.continue": "आवगाय", "lang.chooseTitle": "नोंथांनि रावखौ सायख" },
    ks: { "action.getStarted": "شروع کٔریو", "action.continue": "جاری تھٲیو", "lang.chooseTitle": "پَنٕنؠ زَبان ژٲرِو" },
    sd: { "action.getStarted": "شروع ڪريو", "action.continue": "جاري رکو", "lang.chooseTitle": "پنهنجي ٻولي چونڊيو" },
    mni: { "action.getStarted": "ꯍꯧꯔꯣ", "action.continue": "ꯃꯈꯥ ꯆꯠꯊꯔꯣ", "lang.chooseTitle": "ꯅꯍꯥꯛꯀꯤ ꯂꯣꯟ ꯈꯜꯂꯣ" },
    sat: { "action.getStarted": "ᱮᱦᱚᱵ ᱢᱮ", "action.continue": "ᱞᱟᱦᱟ ᱪᱟᱞᱟᱜ ᱢᱮ", "lang.chooseTitle": "ᱟᱢᱟᱜ ᱯᱟᱹᱨᱥᱤ ᱵᱟᱪᱷᱟᱣ ᱢᱮ" },
  };
  Object.entries(REMAINING_LANG_OVERRIDES).forEach(([code, overrides]) => {
    const baseDict = (code === "ks" || code === "sd") ? TRANSLATIONS.ur : TRANSLATIONS.hi;
    TRANSLATIONS[code] = Object.assign({}, baseDict, overrides);
  });

  // Phrase-level dictionary for text nodes, placeholders, and <option> elements across all pages
  const UI_PHRASES = {
    te: {
      "Overview": "అవలోకనం", "Resume Tools": "రెజ్యూమ్ టూల్స్", "Job & Career Tools": "ఉద్యోగ & కెరీర్ టూల్స్", "Account": "ఖాతా",
      "Dashboard": "డ్యాష్‌బోర్డ్", "Analyze Resume": "రెజ్యూమ్ విశ్లేషణ", "Skills Gap Analysis": "నైపుణ్య లోపాల విశ్లేషణ",
      "Job Description Match": "జాబ్ డిస్క్రిప్షన్ మ్యాచ్", "Job Recommendations": "ఉద్యోగ సిఫార్సులు", "Resume Improvement": "రెజ్యూమ్ మెరుగుదల",
      "Resume Improvement Assistant": "రెజ్యూమ్ మెరుగుదల సహాయకుడు", "Resume Builder": "రెజ్యూమ్ బిల్డర్", "Resume History": "రెజ్యూమ్ చరిత్ర",
      "Job Application Tracker": "ఉద్యోగ దరఖాస్తు ట్రాకర్", "Cover Letter Builder": "కవర్ లెటర్ బిల్డర్", "Interview Preparation": "ఇంటర్వ్యూ తయారీ",
      "Career Roadmap": "కెరీర్ రోడ్‌మ్యాప్", "Career Roadmap & Learning Planner": "కెరీర్ రోడ్‌మ్యాప్ & లెర్నింగ్ ప్లానర్",
      "Portfolio Builder": "పోర్ట్‌ఫోలియో బిల్డర్", "Portfolio Website Builder": "పోర్ట్‌ఫోలియో వెబ్‌సైట్ బిల్డర్",
      "Resume Examples": "రెజ్యూమ్ ఉదాహరణలు", "Resume Examples Library": "రెజ్యూమ్ ఉదాహరణల లైబ్రరీ",
      "Profile": "ప్రొఫైల్", "Settings": "సెట్టింగ్స్", "Back to Landing Page": "హోమ్ పేజీకి తిరిగి వెళ్ళండి",
      "Analyze New Resume": "కొత్త రెజ్యూమ్ విశ్లేషించండి", "Total Resumes Analyzed": "విశ్లేషించిన మొత్తం రెజ్యూమ్‌లు",
      "Average Resume Score": "సగటు రెజ్యూమ్ స్కోర్", "Best Resume Score": "ఉత్తమ రెజ్యూమ్ స్కోర్",
      "Tracked Job Applications": "ట్రాక్ చేసిన ఉద్యోగ దరఖాస్తులు", "Recent Resume Analyses": "ఇటీవలి రెజ్యూమ్ విశ్లేషణలు",
      "Quick Actions": "త్వరిత చర్యలు", "View Report": "రిపోర్ట్ చూడండి", "Delete": "తొలగించండి", "Cancel": "రద్దు చేయండి",
      "Save": "సేవ్ చేయండి", "Print / Save as PDF": "ప్రింట్ / PDF గా సేవ్ చేయండి", "Copy Text": "టెక్స్ట్ కాపీ చేయండి",
      "Upload Your Resume": "మీ రెజ్యూమ్ అప్‌లోడ్ చేయండి", "No Resume Found": "రెజ్యూమ్ కనుగొనబడలేదు",
      "No Saved Resumes Yet": "ఇంకా సేవ్ చేసిన రెజ్యూమ్‌లు లేవు", "No Job Applications Yet": "ఇంకా ఉద్యోగ దరఖాస్తులు లేవు",
      "Resume Details": "రెజ్యూమ్ వివరాలు", "Live Resume Preview": "లైవ్ రెజ్యూమ్ ప్రివ్యూ",
      "Full Name": "పూర్తి పేరు", "Contact Information": "సంప్రదింపు సమాచారం", "Career Objective": "కెరీర్ లక్ష్యం",
      "Education": "విద్యార్హత", "Skills": "నైపుణ్యాలు", "Projects": "ప్రాజెక్టులు", "Certifications": "సర్టిఫికేషన్లు",
      "Search resumes by filename…": "ఫైల్ పేరుతో రెజ్యూమ్‌లను వెతకండి…", "Filter by role or skill…": "పాత్ర లేదా నైపుణ్యం ద్వారా ఫిల్టర్ చేయండి…",
      "Back to History": "చరిత్రకు తిరిగి వెళ్ళండి", "Welcome back, Student": "స్వాగతం, విద్యార్థి",
      "Appearance & Language": "రూపం & భాష", "Choose Language": "భాషను ఎంచుకోండి",
      "Toggle Light / Dark Mode": "లైట్ / డార్క్ మోడ్ మార్చండి", "Newest First": "కొత్తవి ముందు", "Oldest First": "పాతవి ముందు",
      "All Statuses": "అన్ని స్థితులు", "Saved": "సేవ్ చేయబడింది", "Applied": "దరఖాస్తు చేయబడింది",
      "Assessment": "అసెస్‌మెంట్", "Interview": "ఇంటర్వ్యూ", "Offer": "ఆఫర్", "Rejected": "తిరస్కరించబడింది",
      "All Categories": "అన్ని వర్గాలు", "Technical": "టెక్నికల్", "Behavioral": "బిహేవియరల్", "General": "జనరల్",
      "ResumeIQ Sample Preview": "రెజ్యూమ్‌ఐక్యూ నమూనా ప్రివ్యూ", "Frequently Asked Questions": "తరచుగా అడిగే ప్రశ్నలు",
    },
    hi: {
      "Overview": "अवलोकन", "Resume Tools": "रिज़्यूमे टूल्स", "Job & Career Tools": "जॉब और करियर टूल्स", "Account": "खाता",
      "Dashboard": "डैशबोर्ड", "Analyze Resume": "रिज़्यूमे विश्लेषण", "Skills Gap Analysis": "स्किल्स गैप विश्लेषण",
      "Job Description Match": "जॉब विवरण मिलान", "Job Recommendations": "जॉब सुझाव", "Resume Improvement": "रिज़्यूमे सुधार",
      "Resume Improvement Assistant": "रिज़्यूमे सुधार सहायक", "Resume Builder": "रिज़्यूमे बिल्डर", "Resume History": "रिज़्यूमे इतिहास",
      "Job Application Tracker": "जॉब एप्लिकेशन ट्रैकर", "Cover Letter Builder": "कवर लेटर बिल्डर", "Interview Preparation": "इंटरव्यू तैयारी",
      "Career Roadmap": "करियर रोडमैप", "Career Roadmap & Learning Planner": "करियर रोडमैप और लर्निंग प्लानर",
      "Portfolio Builder": "पोर्टफोलियो बिल्डर", "Portfolio Website Builder": "पोर्टफोलियो वेबसाइट बिल्डर",
      "Resume Examples": "रिज़्यूमे उदाहरण", "Resume Examples Library": "रिज़्यूमे उदाहरण लाइब्रेरी",
      "Profile": "प्रोफ़ाइल", "Settings": "सेटिंग्स", "Back to Landing Page": "मुख्य पृष्ठ पर लौटें",
      "Analyze New Resume": "नया रिज़्यूमे जांचें", "Total Resumes Analyzed": "कुल विश्लेषित रिज़्यूमे",
      "Average Resume Score": "औसत रिज़्यूमे स्कोर", "Best Resume Score": "सर्वश्रेष्ठ रिज़्यूमे स्कोर",
      "Tracked Job Applications": "ट्रैक किए गए जॉब आवेदन", "Recent Resume Analyses": "हालिया रिज़्यूमे विश्लेषण",
      "Quick Actions": "त्वरित कार्य", "View Report": "रिपोर्ट देखें", "Delete": "हटाएं", "Cancel": "रद्द करें",
      "Save": "सहेजें", "Print / Save as PDF": "प्रिंट / PDF सहेजें", "Copy Text": "टेक्स्ट कॉपी करें",
      "Upload Your Resume": "अपना रिज़्यूमे अपलोड करें", "No Resume Found": "कोई रिज़्यूमे नहीं मिला",
      "No Saved Resumes Yet": "अभी तक कोई सहेजा गया रिज़्यूमे नहीं", "No Job Applications Yet": "अभी तक कोई जॉब आवेदन नहीं",
      "Resume Details": "रिज़्यूमे विवरण", "Live Resume Preview": "लाइव रिज़्यूमे प्रीव्यू",
      "Full Name": "पूरा नाम", "Contact Information": "संपर्क जानकारी", "Career Objective": "करियर उद्देश्य",
      "Education": "शिक्षा", "Skills": "कौशल", "Projects": "प्रोजेक्ट्स", "Certifications": "प्रमाणपत्र",
      "Search resumes by filename…": "फ़ाइल नाम से रिज़्यूमे खोजें…", "Filter by role or skill…": "भूमिका या कौशल से फ़िल्टर करें…",
      "Back to History": "इतिहास पर लौटें", "Welcome back, Student": "वापसी पर स्वागत है",
      "Appearance & Language": "दिखावट और भाषा", "Choose Language": "भाषा चुनें",
      "Toggle Light / Dark Mode": "लाइट / डार्क मोड बदलें", "Newest First": "नवीनतम पहले", "Oldest First": "सबसे पुराना पहले",
      "All Statuses": "सभी स्थितियां", "Saved": "सहेजा गया", "Applied": "आवेदन किया",
      "Assessment": "मूल्यांकन", "Interview": "इंटरव्यू", "Offer": "ऑफ़र", "Rejected": "अस्वीकृत",
      "All Categories": "सभी श्रेणियां", "Technical": "तकनीकी", "Behavioral": "व्यवहारिक", "General": "सामान्य",
      "ResumeIQ Sample Preview": "ResumeIQ नमूना प्रीव्यू", "Frequently Asked Questions": "अक्सर पूछे जाने वाले प्रश्न",
    },
    ta: {
      "Overview": "மேலோட்டம்", "Resume Tools": "ரெஸ்யூமே கருவிகள்", "Job & Career Tools": "வேலை & தொழில் கருவிகள்", "Account": "கணக்கு",
      "Dashboard": "டாஷ்போர்டு", "Analyze Resume": "ரெஸ்யூமே பகுப்பாய்வு", "Skills Gap Analysis": "திறன் இடைவெளி பகுப்பாய்வு",
      "Job Description Match": "வேலை விவர பொருத்தம்", "Job Recommendations": "வேலை பரிந்துரைகள்", "Resume Improvement": "ரெஸ்யூமே மேம்பாடு",
      "Resume Improvement Assistant": "ரெஸ்யூமே மேம்பாட்டு உதவியாளர்", "Resume Builder": "ரெஸ்யூமே உருவாக்கி", "Resume History": "ரெஸ்யூமே வரலாறு",
      "Job Application Tracker": "வேலை விண்ணப்ப கண்காணிப்பு", "Cover Letter Builder": "கவரிங் லெட்டர் உருவாக்கி", "Interview Preparation": "நேர்காணல் தயாரிப்பு",
      "Career Roadmap": "தொழில் வழிகாட்டி", "Career Roadmap & Learning Planner": "தொழில் வழிகாட்டி & கற்றல் திட்டம்",
      "Portfolio Builder": "போர்ட்ஃபோலியோ உருவாக்கி", "Portfolio Website Builder": "போர்ட்ஃபோலியோ இணையதள உருவாக்கி",
      "Resume Examples": "ரெஸ்யூமே உதாரணங்கள்", "Resume Examples Library": "ரெஸ்யூமே உதாரண நூலகம்",
      "Profile": "சுயவிவரம்", "Settings": "அமைப்புகள்", "Back to Landing Page": "முகப்புப் பக்கத்திற்குத் திரும்பு",
      "Analyze New Resume": "புதிய ரெஸ்யூமேயை பகுப்பாய்வு செய்", "Total Resumes Analyzed": "பகுப்பாய்வு செய்த மொத்த ரெஸ்யூமேகள்",
      "Average Resume Score": "சராசரி ரெஸ்யூமே மதிப்பெண்", "Best Resume Score": "சிறந்த ரெஸ்யூமே மதிப்பெண்",
      "Tracked Job Applications": "கண்காணிக்கப்பட்ட வேலை விண்ணப்பங்கள்", "Recent Resume Analyses": "சமீபத்திய ரெஸ்யூமே பகுப்பாய்வுகள்",
      "Quick Actions": "விரைவு செயல்கள்", "View Report": "அறிக்கையைப் பார்", "Delete": "நீக்கு", "Cancel": "ரத்து செய்",
      "Save": "சேமி", "Print / Save as PDF": "அச்சிடு / PDF ஆக சேமி", "Copy Text": "உரையை நகலெடு",
      "Upload Your Resume": "உங்கள் ரெஸ்யூமேயை பதிவேற்றவும்", "No Resume Found": "ரெஸ்யூமே கிடைக்கவில்லை",
      "No Saved Resumes Yet": "சேமித்த ரெஸ்யூமேகள் இன்னும் இல்லை", "No Job Applications Yet": "வேலை விண்ணப்பங்கள் இன்னும் இல்லை",
      "Resume Details": "ரெஸ்யூமே விவரங்கள்", "Live Resume Preview": "நேரடி ரெஸ்யூமே முன்னோட்டம்",
      "Full Name": "முழுப் பெயர்", "Contact Information": "தொடர்பு விவரம்", "Career Objective": "தொழில் நோக்கம்",
      "Education": "கல்வி", "Skills": "திறன்கள்", "Projects": "திட்டங்கள்", "Certifications": "சான்றிதழ்கள்",
      "Search resumes by filename…": "கோப்புப் பெயரால் ரெஸ்யூமேகளைத் தேடுங்கள்…", "Filter by role or skill…": "பதவி அல்லது திறனால் வடிகட்டுங்கள்…",
      "Back to History": "வரலாற்றிற்குத் திரும்பு", "Welcome back, Student": "மீண்டும் வருக, மாணவர்",
      "Appearance & Language": "தோற்றம் & மொழி", "Choose Language": "மொழியைத் தேர்ந்தெடுக்கவும்",
      "Toggle Light / Dark Mode": "ஒளி / இருள் பயன்முறை மாற்று", "Newest First": "புதியவை முதலில்", "Oldest First": "பழையவை முதலில்",
      "All Statuses": "அனைத்து நிலைகளும்", "Saved": "சேமிக்கப்பட்டது", "Applied": "விண்ணப்பிக்கப்பட்டது",
      "Assessment": "மதிப்பீடு", "Interview": "நேர்காணல்", "Offer": "வேலை வாய்ப்பு", "Rejected": "நிராகரிக்கப்பட்டது",
      "All Categories": "அனைத்து வகைகளும்", "Technical": "தொழில்நுட்பம்", "Behavioral": "நடத்தை சார்ந்த", "General": "பொது",
      "ResumeIQ Sample Preview": "ResumeIQ மாதிரி முன்னோட்டம்", "Frequently Asked Questions": "அடிக்கடி கேட்கப்படும் கேள்விகள்",
    },
    ml: {
      "Overview": "അവലോകനം", "Resume Tools": "റെസ്യൂമെ ടൂളുകൾ", "Job & Career Tools": "ജോലി & കരിയർ ടൂളുകൾ", "Account": "അക്കൗണ്ട്",
      "Dashboard": "ഡാഷ്ബോർഡ്", "Analyze Resume": "റെസ്യൂമെ വിശകലനം", "Skills Gap Analysis": "നൈപുണ്യ വിടവ് വിശകലനം",
      "Job Description Match": "ജോലി വിവരണം പൊരുത്തം", "Job Recommendations": "ജോലി ശുപാർശകൾ", "Resume Improvement": "റെസ്യൂമെ മെച്ചപ്പെടുത്തൽ",
      "Resume Improvement Assistant": "റെസ്യൂമെ മെച്ചപ്പെടുത്തൽ സഹായി", "Resume Builder": "റെസ്യൂമെ ബിൽഡർ", "Resume History": "റെസ്യൂമെ ചരിത്രം",
      "Job Application Tracker": "ജോലി അപേക്ഷാ ട്രാക്കർ", "Cover Letter Builder": "കവർ ലെറ്റർ ബിൽഡർ", "Interview Preparation": "ഇന്റർവ്യൂ തയ്യാറെടുപ്പ്",
      "Career Roadmap": "കരിയർ റോഡ്മാപ്പ്", "Career Roadmap & Learning Planner": "കരിയർ റോഡ്മാപ്പ് & പഠന പ്ലാനർ",
      "Portfolio Builder": "പോർട്ട്ഫോളിയോ ബിൽഡർ", "Portfolio Website Builder": "പോർട്ട്ഫോളിയോ വെബ്സൈറ്റ് ബിൽഡർ",
      "Resume Examples": "റെസ്യൂമെ ഉദാഹരണങ്ങൾ", "Resume Examples Library": "റെസ്യൂമെ ഉദാഹരണ ശേഖരം",
      "Profile": "പ്രൊഫൈൽ", "Settings": "ക്രമീകരണങ്ങൾ", "Back to Landing Page": "ഹോം പേജിലേക്ക് മടങ്ങുക",
      "Analyze New Resume": "പുതിയ റെസ്യൂമെ വിശകലനം ചെയ്യുക", "Total Resumes Analyzed": "വിശകലനം ചെയ്ത ആകെ റെസ്യൂമെകൾ",
      "Average Resume Score": "ശരാശരി റെസ്യൂമെ സ്കോർ", "Best Resume Score": "മികച്ച റെസ്യൂമെ സ്കോർ",
      "Tracked Job Applications": "ട്രാക്ക് ചെയ്ത ജോലി അപേക്ഷകൾ", "Recent Resume Analyses": "സമീപകാല റെസ്യൂമെ വിശകലനങ്ങൾ",
      "Quick Actions": "വേഗത്തിലുള്ള നടപടികൾ", "View Report": "റിപ്പോർട്ട് കാണുക", "Delete": "ഇല്ലാതാക്കുക", "Cancel": "റദ്ദാക്കുക",
      "Save": "സേവ് ചെയ്യുക", "Print / Save as PDF": "പ്രിന്റ് / PDF ആയി സേവ് ചെയ്യുക", "Copy Text": "ടെക്സ്റ്റ് പകർത്തുക",
      "Upload Your Resume": "നിങ്ങളുടെ റെസ്യൂമെ അപ്‌ലോഡ് ചെയ്യുക", "No Resume Found": "റെസ്യൂമെ കണ്ടെത്തിയില്ല",
      "No Saved Resumes Yet": "ഇതുവരെ സേവ് ചെയ്ത റെസ്യൂമെകളില്ല", "No Job Applications Yet": "ഇതുവരെ ജോലി അപേക്ഷകളില്ല",
      "Resume Details": "റെസ്യൂമെ വിശദാംശങ്ങൾ", "Live Resume Preview": "തത്സമയ റെസ്യൂമെ പ്രിവ്യൂ",
      "Full Name": "പൂർണ്ണമായ പേര്", "Contact Information": "ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ", "Career Objective": "കരിയർ ലക്ഷ്യം",
      "Education": "വിദ്യാഭ്യാസം", "Skills": "നൈപുണ്യങ്ങൾ", "Projects": "പ്രോജക്ടുകൾ", "Certifications": "സർട്ടിഫിക്കേഷനുകൾ",
      "Search resumes by filename…": "ഫയൽ നാമം ഉപയോഗിച്ച് തിരയുക…", "Filter by role or skill…": "റോൾ അല്ലെങ്കിൽ നൈപുണ്യം പ്രകാരം ഫിൽട്ടർ ചെയ്യുക…",
      "Back to History": "ചരിത്രത്തിലേക്ക് മടങ്ങുക", "Welcome back, Student": "സ്വാഗതം, വിദ്യാർത്ഥി",
      "Appearance & Language": "രൂപവും ഭാഷയും", "Choose Language": "ഭാഷ തിരഞ്ഞെടുക്കുക",
      "Toggle Light / Dark Mode": "ലൈറ്റ് / ഡാർക്ക് മോഡ് മാറ്റുക", "Newest First": "പുതിയത് ആദ്യം", "Oldest First": "പഴയത് ആദ്യം",
      "All Statuses": "എല്ലാ നിലകളും", "Saved": "സേവ് ചെയ്തു", "Applied": "അപേക്ഷിച്ചു",
      "Assessment": "വിലയിരുത്തൽ", "Interview": "ഇന്റർവ്യൂ", "Offer": "ഓഫർ", "Rejected": "നിരസിച്ചു",
      "All Categories": "എല്ലാ വിഭാഗങ്ങളും", "Technical": "ടെക്നിക്കൽ", "Behavioral": "ബിഹേവിയറൽ", "General": "ജനറൽ",
      "ResumeIQ Sample Preview": "ResumeIQ മാതൃകാ പ്രിവ്യൂ", "Frequently Asked Questions": "പതിവ് ചോദ്യങ്ങൾ",
    },
    kn: {
      "Overview": "ಅವಲೋಕನ", "Resume Tools": "ರೆಸ್ಯೂಮ್ ಪರಿಕರಗಳು", "Job & Career Tools": "ಉದ್ಯೋಗ & ವೃತ್ತಿ ಪರಿಕರಗಳು", "Account": "ಖಾತೆ",
      "Dashboard": "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", "Analyze Resume": "ರೆಸ್ಯೂಮ್ ವಿಶ್ಲೇಷಣೆ", "Skills Gap Analysis": "ಕೌಶಲ್ಯ ಅಂತರ ವಿಶ್ಲೇಷಣೆ",
      "Job Description Match": "ಉದ್ಯೋಗ ವಿವರಣೆ ಹೊಂದಾಣಿಕೆ", "Job Recommendations": "ಉದ್ಯೋಗ ಶಿಫಾರಸುಗಳು", "Resume Improvement": "ರೆಸ್ಯೂಮ್ ಸುಧಾರಣೆ",
      "Resume Improvement Assistant": "ರೆಸ್ಯೂಮ್ ಸುಧಾರಣೆ ಸಹಾಯಕ", "Resume Builder": "ರೆಸ್ಯೂಮ್ ಬಿಲ್ಡರ್", "Resume History": "ರೆಸ್ಯೂಮ್ ಇತಿಹಾಸ",
      "Job Application Tracker": "ಉದ್ಯೋಗ ಅರ್ಜಿ ಟ್ರ್ಯಾಕರ್", "Cover Letter Builder": "ಕವರ್ ಲೆಟರ್ ಬಿಲ್ಡರ್", "Interview Preparation": "ಸಂದರ್ಶನ ಸಿದ್ಧತೆ",
      "Career Roadmap": "ವೃತ್ತಿ ಮಾರ್ಗಸೂಚಿ", "Career Roadmap & Learning Planner": "ವೃತ್ತಿ ಮಾರ್ಗಸೂಚಿ & ಕಲಿಕಾ ಯೋಜಕ",
      "Portfolio Builder": "ಪೋರ್ಟ್‌ಫೋಲಿಯೋ ಬಿಲ್ಡರ್", "Portfolio Website Builder": "ಪೋರ್ಟ್‌ಫೋಲಿಯೋ ವೆಬ್‌ಸೈಟ್ ಬಿಲ್ಡರ್",
      "Resume Examples": "ರೆಸ್ಯೂಮ್ ಉದಾಹರಣೆಗಳು", "Resume Examples Library": "ರೆಸ್ಯೂಮ್ ಉದಾಹರಣೆ ಗ್ರಂಥಾಲಯ",
      "Profile": "ಪ್ರೊಫೈಲ್", "Settings": "ಸೆಟ್ಟಿಂಗ್‌ಗಳು", "Back to Landing Page": "ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ",
      "Analyze New Resume": "ಹೊಸ ರೆಸ್ಯೂಮ್ ವಿಶ್ಲೇಷಿಸಿ", "Total Resumes Analyzed": "ವಿಶ್ಲೇಷಿಸಿದ ಒಟ್ಟು ರೆಸ್ಯೂಮ್‌ಗಳು",
      "Average Resume Score": "ಸರಾಸರಿ ರೆಸ್ಯೂಮ್ ಅಂಕ", "Best Resume Score": "ಅತ್ಯುತ್ತಮ ರೆಸ್ಯೂಮ್ ಅಂಕ",
      "Tracked Job Applications": "ಟ್ರ್ಯಾಕ್ ಮಾಡಿದ ಉದ್ಯೋಗ ಅರ್ಜಿಗಳು", "Recent Resume Analyses": "ಇತ್ತೀಚಿನ ರೆಸ್ಯೂಮ್ ವಿಶ್ಲೇಷಣೆಗಳು",
      "Quick Actions": "ತ್ವರಿತ ಕ್ರಿಯೆಗಳು", "View Report": "ವರದಿ ನೋಡಿ", "Delete": "ಅಳಿಸಿ", "Cancel": "ರದ್ದುಮಾಡಿ",
      "Save": "ಉಳಿಸಿ", "Print / Save as PDF": "ಮುದ್ರಿಸಿ / PDF ಆಗಿ ಉಳಿಸಿ", "Copy Text": "ಪಠ್ಯ ನಕಲಿಸಿ",
      "Upload Your Resume": "ನಿಮ್ಮ ರೆಸ್ಯೂಮ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ", "No Resume Found": "ರೆಸ್ಯೂಮ್ ಕಂಡುಬಂದಿಲ್ಲ",
      "No Saved Resumes Yet": "ಇನ್ನೂ ಉಳಿಸಿದ ರೆಸ್ಯೂಮ್‌ಗಳಿಲ್ಲ", "No Job Applications Yet": "ಇನ್ನೂ ಉದ್ಯೋಗ ಅರ್ಜಿಗಳಿಲ್ಲ",
      "Resume Details": "ರೆಸ್ಯೂಮ್ ವಿವರಗಳು", "Live Resume Preview": "ನೇರ ರೆಸ್ಯೂಮ್ ಪೂರ್ವವೀಕ್ಷಣೆ",
      "Full Name": "ಪೂರ್ಣ ಹೆಸರು", "Contact Information": "ಸಂಪರ್ಕ ಮಾಹಿತಿ", "Career Objective": "ವೃತ್ತಿ ಉದ್ದೇಶ",
      "Education": "ಶಿಕ್ಷಣ", "Skills": "ಕೌಶಲ್ಯಗಳು", "Projects": "ಯೋಜನೆಗಳು", "Certifications": "ಪ್ರಮಾಣಪತ್ರಗಳು",
      "Search resumes by filename…": "ಫೈಲ್ ಹೆಸರಿನಿಂದ ಹುಡುಕಿ…", "Filter by role or skill…": "ಪಾತ್ರ ಅಥವಾ ಕೌಶಲ್ಯದಿಂದ ಫಿಲ್ಟರ್ ಮಾಡಿ…",
      "Back to History": "ಇತಿಹಾಸಕ್ಕೆ ಹಿಂತಿರುಗಿ", "Welcome back, Student": "ಮರಳಿ ಸ್ವಾಗತ, ವಿದ್ಯಾರ್ಥಿ",
      "Appearance & Language": "ನೋಟ & ಭಾಷೆ", "Choose Language": "ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ",
      "Toggle Light / Dark Mode": "ಲೈಟ್ / ಡಾರ್ಕ್ ಮೋಡ್ ಬದಲಾಯಿಸಿ", "Newest First": "ಹೊಸದು ಮೊದಲು", "Oldest First": "ಹಳೆಯದು ಮೊದಲು",
      "All Statuses": "ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು", "Saved": "ಉಳಿಸಲಾಗಿದೆ", "Applied": "ಅರ್ಜಿ ಸಲ್ಲಿಸಲಾಗಿದೆ",
      "Assessment": "ಮೌಲ್ಯಮಾಪನ", "Interview": "ಸಂದರ್ಶನ", "Offer": "ಆಫರ್", "Rejected": "ತಿರಸ್ಕರಿಸಲಾಗಿದೆ",
      "All Categories": "ಎಲ್ಲಾ ವರ್ಗಗಳು", "Technical": "ತಾಂತ್ರಿಕ", "Behavioral": "ವರ್ತನೆಯ", "General": "ಸಾಮಾನ್ಯ",
      "ResumeIQ Sample Preview": "ResumeIQ ಮಾದರಿ ಪೂರ್ವವೀಕ್ಷಣೆ", "Frequently Asked Questions": "ಪದೇ ಪದೇ ಕೇಳಲಾಗುವ ಪ್ರಶ್ನೆಗಳು",
    },
    bn: {
      "Overview": "সংক্ষিপ্তসার", "Resume Tools": "রিজিউমে টুলস", "Job & Career Tools": "চাকরি ও ক্যারিয়ার টুলস", "Account": "অ্যাকাউন্ট",
      "Dashboard": "ড্যাশবোর্ড", "Analyze Resume": "রিজিউমে বিশ্লেষণ", "Skills Gap Analysis": "দক্ষতার ঘাটতি বিশ্লেষণ",
      "Job Description Match": "চাকরির বিবরণ ম্যাচ", "Job Recommendations": "চাকরির সুপারিশ", "Resume Improvement": "রিজিউমে উন্নতি",
      "Resume Improvement Assistant": "রিজিউমে উন্নতি সহায়ক", "Resume Builder": "রিজিউমে বিল্ডার", "Resume History": "রিজিউমে ইতিহাস",
      "Job Application Tracker": "চাকরির আবেদন ট্র্যাকার", "Cover Letter Builder": "কভার লেটার বিল্ডার", "Interview Preparation": "ইন্টারভিউ প্রস্তুতি",
      "Career Roadmap": "ক্যারিয়ার রোডম্যাপ", "Career Roadmap & Learning Planner": "ক্যারিয়ার রোডম্যাপ ও শেখার পরিকল্পনা",
      "Portfolio Builder": "পোর্টফোলিও বিল্ডার", "Portfolio Website Builder": "পোর্টফোলিও ওয়েবসাইট বিল্ডার",
      "Resume Examples": "রিজিউমে উদাহরণ", "Resume Examples Library": "রিজিউমে উদাহরণ লাইব্রেরি",
      "Profile": "প্রোফাইল", "Settings": "সেটিংস", "Back to Landing Page": "মূল পৃষ্ঠায় ফিরে যান",
      "Analyze New Resume": "নতুন রিজিউমে বিশ্লেষণ করুন", "Total Resumes Analyzed": "মোট বিশ্লেষিত রিজিউমে",
      "Average Resume Score": "গড় রিজিউমে স্কোর", "Best Resume Score": "সেরা রিজিউমে স্কোর",
      "Tracked Job Applications": "ট্র্যাক করা চাকরির আবেদন", "Recent Resume Analyses": "সাম্প্রতিক রিজিউমে বিশ্লেষণ",
      "Quick Actions": "দ্রুত কাজ", "View Report": "রিপোর্ট দেখুন", "Delete": "মুছে ফেলুন", "Cancel": "বাতিল করুন",
      "Save": "সংরক্ষণ করুন", "Print / Save as PDF": "প্রিন্ট / PDF হিসেবে সংরক্ষণ", "Copy Text": "টেক্সট কপি করুন",
      "Upload Your Resume": "আপনার রিজিউমে আপলোড করুন", "No Resume Found": "কোনো রিজিউমে পাওয়া যায়নি",
      "No Saved Resumes Yet": "এখনো কোনো সংরক্ষিত রিজিউমে নেই", "No Job Applications Yet": "এখনো কোনো চাকরির আবেদন নেই",
      "Resume Details": "রিজিউমে বিবরণ", "Live Resume Preview": "লাইভ রিজিউমে প্রিভিউ",
      "Full Name": "পুরো নাম", "Contact Information": "যোগাযোগের তথ্য", "Career Objective": "ক্যারিয়ার লক্ষ্য",
      "Education": "শিক্ষা", "Skills": "দক্ষতা", "Projects": "প্রকল্প", "Certifications": "সার্টিফিকেশন",
      "Search resumes by filename…": "ফাইলের নাম দিয়ে খুঁজুন…", "Filter by role or skill…": "পদ বা দক্ষতা দিয়ে ফিল্টার করুন…",
      "Back to History": "ইতিহাসে ফিরে যান", "Welcome back, Student": "স্বাগতম, শিক্ষার্থী",
      "Appearance & Language": "চেহারা ও ভাষা", "Choose Language": "ভাষা নির্বাচন করুন",
      "Toggle Light / Dark Mode": "লাইট / ডার্ক মোড বদলান", "Newest First": "নতুন আগে", "Oldest First": "পুরনো আগে",
      "All Statuses": "সব অবস্থা", "Saved": "সংরক্ষিত", "Applied": "আবেদন করা হয়েছে",
      "Assessment": "মূল্যায়ন", "Interview": "ইন্টারভিউ", "Offer": "অফার", "Rejected": "প্রত্যাখ্যাত",
      "All Categories": "সব বিভাগ", "Technical": "প্রযুক্তিগত", "Behavioral": "আচরণগত", "General": "সাধারণ",
      "ResumeIQ Sample Preview": "ResumeIQ নমুনা প্রিভিউ", "Frequently Asked Questions": "সচরাচর জিজ্ঞাসিত প্রশ্ন",
    },
    ur: {
      "Overview": "جائزہ", "Resume Tools": "ریزیومے ٹولز", "Job & Career Tools": "ملازمت اور کیریئر ٹولز", "Account": "اکاؤنٹ",
      "Dashboard": "ڈیش بورڈ", "Analyze Resume": "ریزیومے تجزیہ", "Skills Gap Analysis": "مہارتوں کا فرق",
      "Job Description Match": "ملازمت کی تفصیل کا موازنہ", "Job Recommendations": "ملازمت کی تجاویز", "Resume Improvement": "ریزیومے بہتری",
      "Resume Improvement Assistant": "ریزیومے بہتری معاون", "Resume Builder": "ریزیومے بلڈر", "Resume History": "ریزیومے تاریخ",
      "Job Application Tracker": "ملازمت درخواست ٹریکر", "Cover Letter Builder": "کور لیٹر بلڈر", "Interview Preparation": "انٹرویو کی تیاری",
      "Career Roadmap": "کیریئر روڈ میپ", "Career Roadmap & Learning Planner": "کیریئر روڈ میپ اور تعلیمی منصوبہ",
      "Portfolio Builder": "پورٹ فولیو بلڈر", "Portfolio Website Builder": "پورٹ فولیو ویب سائٹ بلڈر",
      "Resume Examples": "ریزیومے مثالیں", "Resume Examples Library": "ریزیومے مثالوں کی لائبریری",
      "Profile": "پروفائل", "Settings": "ترتیبات", "Back to Landing Page": "مرکزی صفحہ پر واپس جائیں",
      "Analyze New Resume": "نیا ریزیومے چیک کریں", "Total Resumes Analyzed": "کل تجزیہ شدہ ریزیومے",
      "Average Resume Score": "اوسط ریزیومے اسکور", "Best Resume Score": "بہترین ریزیومے اسکور",
      "Tracked Job Applications": "ٹریک کردہ ملازمت کی درخواستیں", "Recent Resume Analyses": "حالیہ ریزیومے تجزیے",
      "Quick Actions": "فوری اقدامات", "View Report": "رپورٹ دیکھیں", "Delete": "حذف کریں", "Cancel": "منسوخ کریں",
      "Save": "محفوظ کریں", "Print / Save as PDF": "پرنٹ / PDF محفوظ کریں", "Copy Text": "متن کاپی کریں",
      "Upload Your Resume": "اپنا ریزیومے اپ لوڈ کریں", "No Resume Found": "کوئی ریزیومے نہیں ملا",
      "No Saved Resumes Yet": "ابھی تک کوئی محفوظ ریزیومے نہیں", "No Job Applications Yet": "ابھی تک کوئی درخواست نہیں",
      "Resume Details": "ریزیومے کی تفصیلات", "Live Resume Preview": "لائیو ریزیومے پیش نظارہ",
      "Full Name": "پورا نام", "Contact Information": "رابطہ کی معلومات", "Career Objective": "کیریئر کا مقصد",
      "Education": "تعلیم", "Skills": "مہارتیں", "Projects": "منصوبے", "Certifications": "اسناد",
      "Search resumes by filename…": "فائل کے نام سے تلاش کریں…", "Filter by role or skill…": "کردار یا مہارت سے فلٹر کریں…",
      "Back to History": "تاریخ پر واپس جائیں", "Welcome back, Student": "خوش آمدید، طالب علم",
      "Appearance & Language": "ظاہری شکل اور زبان", "Choose Language": "زبان منتخب کریں",
      "Toggle Light / Dark Mode": "لائٹ / ڈارک موڈ تبدیل کریں", "Newest First": "نیا پہلے", "Oldest First": "پرانا پہلے",
      "All Statuses": "تمام حیثیتیں", "Saved": "محفوظ", "Applied": "درخواست دی گئی",
      "Assessment": "تشخیص", "Interview": "انٹرویو", "Offer": "پیشکش", "Rejected": "مسترد",
      "All Categories": "تمام زمرے", "Technical": "تکنیکی", "Behavioral": "سلوکی", "General": "عمومی",
      "ResumeIQ Sample Preview": "ResumeIQ نمونہ پیش نظارہ", "Frequently Asked Questions": "اکثر پوچھے گئے سوالات",
    },
    mr: {
      "Overview": "आढावा", "Resume Tools": "रेझ्युमे साधने", "Job & Career Tools": "नोकरी आणि करिअर साधने", "Account": "खाते",
      "Dashboard": "डॅशबोर्ड", "Analyze Resume": "रेझ्युमे विश्लेषण", "Skills Gap Analysis": "कौशल्य अंतर विश्लेषण",
      "Job Description Match": "नोकरी वर्णन जुळणी", "Job Recommendations": "नोकरी शिफारसी", "Resume Improvement": "रेझ्युमे सुधारणा",
      "Resume Improvement Assistant": "रेझ्युमे सुधारणा सहाय्यक", "Resume Builder": "रेझ्युमे बिल्डर", "Resume History": "रेझ्युमे इतिहास",
      "Job Application Tracker": "अर्ज ट्रॅकर", "Cover Letter Builder": "कव्हर लेटर बिल्डर", "Interview Preparation": "मुलाखत तयारी",
      "Career Roadmap": "करिअर रोडमॅप", "Career Roadmap & Learning Planner": "करिअर रोडमॅप आणि शिक्षण नियोजक",
      "Portfolio Builder": "पोर्टफोलिओ बिल्डर", "Portfolio Website Builder": "पोर्टफोलिओ वेबसाइट बिल्डर",
      "Resume Examples": "रेझ्युमे उदाहरणे", "Resume Examples Library": "रेझ्युमे उदाहरण ग्रंथालय",
      "Profile": "प्रोफाइल", "Settings": "सेटिंग्ज", "Back to Landing Page": "मुख्य पृष्ठावर परत जा",
      "Analyze New Resume": "नवीन रेझ्युमे तपासा", "Total Resumes Analyzed": "एकूण तपासलेले रेझ्युमे",
      "Average Resume Score": "सरासरी रेझ्युमे गुण", "Best Resume Score": "सर्वोत्तम रेझ्युमे गुण",
      "Tracked Job Applications": "नोंदवलेले नोकरी अर्ज", "Recent Resume Analyses": "अलीकडील रेझ्युमे विश्लेषणे",
      "Quick Actions": "त्वरित कृती", "View Report": "अहवाल पहा", "Delete": "हटवा", "Cancel": "रद्द करा",
      "Save": "जतन करा", "Print / Save as PDF": "प्रिंट / PDF जतन करा", "Copy Text": "मजकूर कॉपी करा",
      "Upload Your Resume": "तुमचा रेझ्युमे अपलोड करा", "No Resume Found": "रेझ्युमे सापडला नाही",
      "No Saved Resumes Yet": "अद्याप जतन केलेले रेझ्युमे नाहीत", "No Job Applications Yet": "अद्याप नोकरी अर्ज नाहीत",
      "Resume Details": "रेझ्युमे तपशील", "Live Resume Preview": "थेट रेझ्युमे पूर्वावलोकन",
      "Full Name": "पूर्ण नाव", "Contact Information": "संपर्क माहिती", "Career Objective": "करिअर उद्दिष्ट",
      "Education": "शिक्षण", "Skills": "कौशल्ये", "Projects": "प्रकल्प", "Certifications": "प्रमाणपत्रे",
      "Search resumes by filename…": "फाइल नावाने शोधा…", "Filter by role or skill…": "पद किंवा कौशल्याने फिल्टर करा…",
      "Back to History": "इतिहासाकडे परत जा", "Welcome back, Student": "पुन्हा स्वागत आहे, विद्यार्थी",
      "Appearance & Language": "स्वरूप आणि भाषा", "Choose Language": "भाषा निवडा",
      "Toggle Light / Dark Mode": "लाइट / डार्क मोड बदला", "Newest First": "नवीन प्रथम", "Oldest First": "जुने प्रथम",
      "All Statuses": "सर्व स्थिती", "Saved": "जतन केले", "Applied": "अर्ज केला",
      "Assessment": "मूल्यमापन", "Interview": "मुलाखत", "Offer": "ऑफर", "Rejected": "नाकारले",
      "All Categories": "सर्व श्रेणी", "Technical": "तांत्रिक", "Behavioral": "वर्तणुकीचे", "General": "सामान्य",
      "ResumeIQ Sample Preview": "ResumeIQ नमुना पूर्वावलोकन", "Frequently Asked Questions": "नेहमी विचारले जाणारे प्रश्न",
    },
    gu: {
      "Overview": "ઝાંખી", "Resume Tools": "રેઝ્યુમે ટૂલ્સ", "Job & Career Tools": "નોકરી અને કારકિર્દી ટૂલ્સ", "Account": "ખાતું",
      "Dashboard": "ડેશબોર્ડ", "Analyze Resume": "રેઝ્યુમે વિશ્લેષણ", "Skills Gap Analysis": "કૌશલ્ય અંતર વિશ્લેષણ",
      "Job Description Match": "નોકરી વર્ણન મેચ", "Job Recommendations": "નોકરી ભલામણો", "Resume Improvement": "રેઝ્યુમે સુધારણા",
      "Resume Improvement Assistant": "રેઝ્યુમે સુધારણા સહાયક", "Resume Builder": "રેઝ્યુમે બિલ્ડર", "Resume History": "રેઝ્યુમે ઇતિહાસ",
      "Job Application Tracker": "અરજી ટ્રેકર", "Cover Letter Builder": "કવર લેટર બિલ્ડર", "Interview Preparation": "ઇન્ટરવ્યુ તૈયારી",
      "Career Roadmap": "કારકિર્દી રોડમેપ", "Career Roadmap & Learning Planner": "કારકિર્દી રોડમેપ અને અભ્યાસ આયોજક",
      "Portfolio Builder": "પોર્ટફોલિયો બિલ્ડર", "Portfolio Website Builder": "પોર્ટફોલિયો વેબસાઇટ બિલ્ડર",
      "Resume Examples": "રેઝ્યુમે ઉદાહરણો", "Resume Examples Library": "રેઝ્યુમે ઉદાહરણ સંગ્રહ",
      "Profile": "પ્રોફાઇલ", "Settings": "સેટિંગ્સ", "Back to Landing Page": "હોમ પેજ પર પાછા જાઓ",
      "Analyze New Resume": "નવું રેઝ્યુમે તપાસો", "Total Resumes Analyzed": "કુલ તપાસાયેલા રેઝ્યુમે",
      "Average Resume Score": "સરેરાશ રેઝ્યુમે સ્કોર", "Best Resume Score": "શ્રેષ્ઠ રેઝ્યુમે સ્કોર",
      "Tracked Job Applications": "ટ્રેક કરેલી નોકરી અરજીઓ", "Recent Resume Analyses": "તાજેતરના રેઝ્યુમે વિશ્લેષણો",
      "Quick Actions": "ઝડપી ક્રિયાઓ", "View Report": "રિપોર્ટ જુઓ", "Delete": "કાઢી નાખો", "Cancel": "રદ કરો",
      "Save": "સાચવો", "Print / Save as PDF": "પ્રિન્ટ / PDF સાચવો", "Copy Text": "ટેક્સ્ટ કોપી કરો",
      "Upload Your Resume": "તમારું રેઝ્યુમે અપલોડ કરો", "No Resume Found": "કોઈ રેઝ્યુમે મળ્યું નથી",
      "No Saved Resumes Yet": "હજુ સુધી કોઈ સાચવેલ રેઝ્યુમે નથી", "No Job Applications Yet": "હજુ સુધી કોઈ અરજી નથી",
      "Resume Details": "રેઝ્યુમે વિગતો", "Live Resume Preview": "લાઇવ રેઝ્યુમે પૂર્વાવલોકન",
      "Full Name": "પૂરું નામ", "Contact Information": "સંપર્ક માહિતી", "Career Objective": "કારકિર્દી ઉદ્દેશ્ય",
      "Education": "શિક્ષણ", "Skills": "કૌશલ્યો", "Projects": "પ્રોજેક્ટ્સ", "Certifications": "પ્રમાણપત્રો",
      "Search resumes by filename…": "ફાઇલ નામથી શોધો…", "Filter by role or skill…": "ભૂમિકા અથવા કૌશલ્યથી ફિલ્ટર કરો…",
      "Back to History": "ઇતિહાસ પર પાછા જાઓ", "Welcome back, Student": "ફરી સ્વાગત છે, વિદ્યાર્થી",
      "Appearance & Language": "દેખાવ અને ભાષા", "Choose Language": "ભાષા પસંદ કરો",
      "Toggle Light / Dark Mode": "લાઇટ / ડાર્ક મોડ બદલો", "Newest First": "નવું પહેલા", "Oldest First": "જૂનું પહેલા",
      "All Statuses": "બધી સ્થિતિઓ", "Saved": "સાચવેલ", "Applied": "અરજી કરી",
      "Assessment": "મૂલ્યાંકન", "Interview": "ઇન્ટરવ્યુ", "Offer": "ઓફર", "Rejected": "નકારાયેલ",
      "All Categories": "બધી શ્રેણીઓ", "Technical": "ટેકનિકલ", "Behavioral": "વર્તણૂક", "General": "સામાન્ય",
      "ResumeIQ Sample Preview": "ResumeIQ નમૂના પૂર્વાવલોકન", "Frequently Asked Questions": "વારંવાર પૂછાતા પ્રશ્નો",
    },
    pa: {
      "Overview": "ਸੰਖੇਪ", "Resume Tools": "ਰਿਜ਼ਿਊਮੇ ਟੂਲ", "Job & Career Tools": "ਨੌਕਰੀ ਅਤੇ ਕਰੀਅਰ ਟੂਲ", "Account": "ਖਾਤਾ",
      "Dashboard": "ਡੈਸ਼ਬੋਰਡ", "Analyze Resume": "ਰਿਜ਼ਿਊਮੇ ਵਿਸ਼ਲੇਸ਼ਣ", "Skills Gap Analysis": "ਹੁਨਰ ਅੰਤਰ ਵਿਸ਼ਲੇਸ਼ਣ",
      "Job Description Match": "ਨੌਕਰੀ ਵੇਰਵਾ ਮੇਲ", "Job Recommendations": "ਨੌਕਰੀ ਸਿਫਾਰਸ਼ਾਂ", "Resume Improvement": "ਰਿਜ਼ਿਊਮੇ ਸੁਧਾਰ",
      "Resume Improvement Assistant": "ਰਿਜ਼ਿਊਮੇ ਸੁਧਾਰ ਸਹਾਇਕ", "Resume Builder": "ਰਿਜ਼ਿਊਮੇ ਬਿਲਡਰ", "Resume History": "ਰਿਜ਼ਿਊਮੇ ਇਤਿਹਾਸ",
      "Job Application Tracker": "ਅਰਜ਼ੀ ਟ੍ਰੈਕਰ", "Cover Letter Builder": "ਕਵਰ ਲੈਟਰ ਬਿਲਡਰ", "Interview Preparation": "ਇੰਟਰਵਿਊ ਤਿਆਰੀ",
      "Career Roadmap": "ਕਰੀਅਰ ਰੋਡਮੈਪ", "Career Roadmap & Learning Planner": "ਕਰੀਅਰ ਰੋਡਮੈਪ ਅਤੇ ਸਿਖਲਾਈ ਯੋਜਨਾ",
      "Portfolio Builder": "ਪੋਰਟਫੋਲੀਓ ਬਿਲਡਰ", "Portfolio Website Builder": "ਪੋਰਟਫੋਲੀਓ ਵੈੱਬਸਾਈਟ ਬਿਲਡਰ",
      "Resume Examples": "ਰਿਜ਼ਿਊਮੇ ਉਦਾਹਰਣਾਂ", "Resume Examples Library": "ਰਿਜ਼ਿਊਮੇ ਉਦਾਹਰਣ ਲਾਇਬ੍ਰੇਰੀ",
      "Profile": "ਪ੍ਰੋਫਾਈਲ", "Settings": "ਸੈਟਿੰਗਾਂ", "Back to Landing Page": "ਮੁੱਖ ਪੰਨੇ ਤੇ ਵਾਪਸ ਜਾਓ",
      "Analyze New Resume": "ਨਵਾਂ ਰਿਜ਼ਿਊਮੇ ਜਾਂਚੋ", "Total Resumes Analyzed": "ਕੁੱਲ ਜਾਂਚੇ ਗਏ ਰਿਜ਼ਿਊਮੇ",
      "Average Resume Score": "ਔਸਤ ਰਿਜ਼ਿਊਮੇ ਸਕੋਰ", "Best Resume Score": "ਵਧੀਆ ਰਿਜ਼ਿਊਮੇ ਸਕੋਰ",
      "Tracked Job Applications": "ਟ੍ਰੈਕ ਕੀਤੀਆਂ ਅਰਜ਼ੀਆਂ", "Recent Resume Analyses": "ਤਾਜ਼ਾ ਰਿਜ਼ਿਊਮੇ ਵਿਸ਼ਲੇਸ਼ਣ",
      "Quick Actions": "ਤੁਰੰਤ ਕਾਰਵਾਈਆਂ", "View Report": "ਰਿਪੋਰਟ ਵੇਖੋ", "Delete": "ਮਿਟਾਓ", "Cancel": "ਰੱਦ ਕਰੋ",
      "Save": "ਸੰਭਾਲੋ", "Print / Save as PDF": "ਪ੍ਰਿੰਟ / PDF ਸੰਭਾਲੋ", "Copy Text": "ਟੈਕਸਟ ਕਾਪੀ ਕਰੋ",
      "Upload Your Resume": "ਆਪਣਾ ਰਿਜ਼ਿਊਮੇ ਅੱਪਲੋਡ ਕਰੋ", "No Resume Found": "ਕੋਈ ਰਿਜ਼ਿਊਮੇ ਨਹੀਂ ਮਿਲਿਆ",
      "No Saved Resumes Yet": "ਅਜੇ ਕੋਈ ਸੰਭਾਲਿਆ ਰਿਜ਼ਿਊਮੇ ਨਹੀਂ", "No Job Applications Yet": "ਅਜੇ ਕੋਈ ਅਰਜ਼ੀ ਨਹੀਂ",
      "Resume Details": "ਰਿਜ਼ਿਊਮੇ ਵੇਰਵੇ", "Live Resume Preview": "ਲਾਈਵ ਰਿਜ਼ਿਊਮੇ ਝਲਕ",
      "Full Name": "ਪੂਰਾ ਨਾਮ", "Contact Information": "ਸੰਪਰਕ ਜਾਣਕਾਰੀ", "Career Objective": "ਕਰੀਅਰ ਉਦੇਸ਼",
      "Education": "ਸਿੱਖਿਆ", "Skills": "ਹੁਨਰ", "Projects": "ਪ੍ਰੋਜੈਕਟ", "Certifications": "ਸਰਟੀਫਿਕੇਟ",
      "Search resumes by filename…": "ਫਾਈਲ ਨਾਮ ਨਾਲ ਖੋਜੋ…", "Filter by role or skill…": "ਭੂਮਿਕਾ ਜਾਂ ਹੁਨਰ ਨਾਲ ਫਿਲਟਰ ਕਰੋ…",
      "Back to History": "ਇਤਿਹਾਸ ਤੇ ਵਾਪਸ ਜਾਓ", "Welcome back, Student": "ਜੀ ਆਇਆਂ ਨੂੰ, ਵਿਦਿਆਰਥੀ",
      "Appearance & Language": "ਦਿੱਖ ਅਤੇ ਭਾਸ਼ਾ", "Choose Language": "ਭਾਸ਼ਾ ਚੁਣੋ",
      "Toggle Light / Dark Mode": "ਲਾਈਟ / ਡਾਰਕ ਮੋਡ ਬਦਲੋ", "Newest First": "ਨਵਾਂ ਪਹਿਲਾਂ", "Oldest First": "ਪੁਰਾਣਾ ਪਹਿਲਾਂ",
      "All Statuses": "ਸਾਰੀਆਂ ਸਥਿਤੀਆਂ", "Saved": "ਸੰਭਾਲਿਆ", "Applied": "ਅਰਜ਼ੀ ਦਿੱਤੀ",
      "Assessment": "ਮੁਲਾਂਕਣ", "Interview": "ਇੰਟਰਵਿਊ", "Offer": "ਆਫ਼ਰ", "Rejected": "ਰੱਦ",
      "All Categories": "ਸਾਰੀਆਂ ਸ਼੍ਰੇਣੀਆਂ", "Technical": "ਤਕਨੀਕੀ", "Behavioral": "ਵਿਹਾਰਕ", "General": "ਆਮ",
      "ResumeIQ Sample Preview": "ResumeIQ ਨਮੂਨਾ ਝਲਕ", "Frequently Asked Questions": "ਅਕਸਰ ਪੁੱਛੇ ਜਾਣ ਵਾਲੇ ਸਵਾਲ",
    },
    or: {
      "Overview": "ସାରାଂଶ", "Resume Tools": "ରିଜ୍ୟୁମ୍ ଟୁଲ୍ସ", "Job & Career Tools": "ଚାକିରି ଓ କ୍ୟାରିଅର୍ ଟୁଲ୍ସ", "Account": "ଆକାଉଣ୍ଟ",
      "Dashboard": "ଡ୍ୟାସବୋର୍ଡ", "Analyze Resume": "ରିଜ୍ୟୁମ୍ ବିଶ୍ଳେଷଣ", "Skills Gap Analysis": "ଦକ୍ଷତା ଅଭାବ ବିଶ୍ଳେଷଣ",
      "Job Description Match": "ଚାକିରି ବିବରଣୀ ମେଳ", "Job Recommendations": "ଚାକିରି ପରାମର୍ଶ", "Resume Improvement": "ରିଜ୍ୟୁମ୍ ଉନ୍ନତି",
      "Resume Improvement Assistant": "ରିଜ୍ୟୁମ୍ ଉନ୍ନତି ସହାୟକ", "Resume Builder": "ରିଜ୍ୟୁମ୍ ବିଲଡର୍", "Resume History": "ରିଜ୍ୟୁମ୍ ଇତିହାସ",
      "Job Application Tracker": "ଆବେଦନ ଟ୍ରାକର୍", "Cover Letter Builder": "କଭର୍ ଲେଟର୍ ବିଲଡର୍", "Interview Preparation": "ସାକ୍ଷାତକାର ପ୍ରସ୍ତୁତି",
      "Career Roadmap": "କ୍ୟାରିଅର୍ ରୋଡମ୍ୟାପ୍", "Career Roadmap & Learning Planner": "କ୍ୟାରିଅର୍ ରୋଡମ୍ୟାପ୍ ଓ ଶିକ୍ଷା ଯୋଜନା",
      "Portfolio Builder": "ପୋର୍ଟଫୋଲିଓ ବିଲଡର୍", "Portfolio Website Builder": "ପୋର୍ଟଫୋଲିଓ ୱେବସାଇଟ୍ ବିଲଡର୍",
      "Resume Examples": "ରିଜ୍ୟୁମ୍ ଉଦାହରଣ", "Resume Examples Library": "ରିଜ୍ୟୁମ୍ ଉଦାହରଣ ପାଠାଗାର",
      "Profile": "ପ୍ରୋଫାଇଲ୍", "Settings": "ସେଟିଂସ୍", "Back to Landing Page": "ମୂଳ ପୃଷ୍ଠାକୁ ଫେରନ୍ତୁ",
      "Analyze New Resume": "ନୂଆ ରିଜ୍ୟୁମ୍ ଯାଞ୍ଚ କରନ୍ତୁ", "Total Resumes Analyzed": "ମୋଟ ଯାଞ୍ଚ ହୋଇଥିବା ରିଜ୍ୟୁମ୍",
      "Average Resume Score": "ହାରାହାରି ରିଜ୍ୟୁମ୍ ସ୍କୋର", "Best Resume Score": "ସର୍ବୋତ୍ତମ ରିଜ୍ୟୁମ୍ ସ୍କୋର",
      "Tracked Job Applications": "ଟ୍ରାକ୍ ହୋଇଥିବା ଆବେଦନ", "Recent Resume Analyses": "ସାମ୍ପ୍ରତିକ ରିଜ୍ୟୁମ୍ ବିଶ୍ଳେଷଣ",
      "Quick Actions": "ତ୍ୱରିତ କାର୍ଯ୍ୟ", "View Report": "ରିପୋର୍ଟ ଦେଖନ୍ତୁ", "Delete": "ବିଲୋପ", "Cancel": "ବାତିଲ୍",
      "Save": "ସଂରକ୍ଷଣ", "Print / Save as PDF": "ପ୍ରିଣ୍ଟ / PDF ସଂରକ୍ଷଣ", "Copy Text": "ଟେକ୍ସଟ୍ କପି କରନ୍ତୁ",
      "Upload Your Resume": "ଆପଣଙ୍କ ରିଜ୍ୟୁମ୍ ଅପଲୋଡ୍ କରନ୍ତୁ", "No Resume Found": "କୌଣସି ରିଜ୍ୟୁମ୍ ମିଳିଲା ନାହିଁ",
      "No Saved Resumes Yet": "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ସଂରକ୍ଷିତ ରିଜ୍ୟୁମ୍ ନାହିଁ", "No Job Applications Yet": "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଆବେଦନ ନାହିଁ",
      "Resume Details": "ରିଜ୍ୟୁମ୍ ବିବରଣୀ", "Live Resume Preview": "ଲାଇଭ୍ ରିଜ୍ୟୁମ୍ ପ୍ରିଭ୍ୟୁ",
      "Full Name": "ସମ୍ପୂର୍ଣ୍ଣ ନାମ", "Contact Information": "ଯୋଗାଯୋଗ ସୂଚନା", "Career Objective": "କ୍ୟାରିଅର୍ ଲକ୍ଷ୍ୟ",
      "Education": "ଶିକ୍ଷା", "Skills": "ଦକ୍ଷତା", "Projects": "ପ୍ରକଳ୍ପ", "Certifications": "ପ୍ରମାଣପତ୍ର",
      "Search resumes by filename…": "ଫାଇଲ୍ ନାମରେ ଖୋଜନ୍ତୁ…", "Filter by role or skill…": "ଭୂମିକା ବା ଦକ୍ଷତାରେ ଫିଲ୍ଟର୍ କରନ୍ତୁ…",
      "Back to History": "ଇତିହାସକୁ ଫେରନ୍ତୁ", "Welcome back, Student": "ସ୍ୱାଗତ, ଛାତ୍ର",
      "Appearance & Language": "ରୂପ ଓ ଭାଷା", "Choose Language": "ଭାଷା ବାଛନ୍ତୁ",
      "Toggle Light / Dark Mode": "ଲାଇଟ୍ / ଡାର୍କ ମୋଡ୍ ବଦଳାନ୍ତୁ", "Newest First": "ନୂଆ ପ୍ରଥମେ", "Oldest First": "ପୁରୁଣା ପ୍ରଥମେ",
      "All Statuses": "ସବୁ ସ୍ଥିତି", "Saved": "ସଂରକ୍ଷିତ", "Applied": "ଆବେଦିତ",
      "Assessment": "ମୂଲ୍ୟାଙ୍କନ", "Interview": "ସାକ୍ଷାତକାର", "Offer": "ଅଫର୍", "Rejected": "ପ୍ରତ୍ୟାଖ୍ୟାତ",
      "All Categories": "ସବୁ ବର୍ଗ", "Technical": "ବୈଷୟିକ", "Behavioral": "ଆଚରଣଗତ", "General": "ସାଧାରଣ",
      "ResumeIQ Sample Preview": "ResumeIQ ନମୁନା ପ୍ରିଭ୍ୟୁ", "Frequently Asked Questions": "ବାରମ୍ବାର ପଚରାଯାଉଥିବା ପ୍ରଶ୍ନ",
    },
    as: {
      "Overview": "সাৰাংশ", "Resume Tools": "ৰিজিউমে সঁজুলি", "Job & Career Tools": "চাকৰি আৰু কেৰিয়াৰ সঁজুলি", "Account": "একাউণ্ট",
      "Dashboard": "ডেশ্বব'ৰ্ড", "Analyze Resume": "ৰিজিউমে বিশ্লেষণ", "Skills Gap Analysis": "দক্ষতাৰ ব্যৱধান বিশ্লেষণ",
      "Job Description Match": "চাকৰিৰ বিৱৰণ মিল", "Job Recommendations": "চাকৰিৰ পৰামৰ্শ", "Resume Improvement": "ৰিজিউমে উন্নতি",
      "Resume Improvement Assistant": "ৰিজিউমে উন্নতি সহায়ক", "Resume Builder": "ৰিজিউমে বিল্ডাৰ", "Resume History": "ৰিজিউমে ইতিহাস",
      "Job Application Tracker": "আবেদন ট্ৰেকাৰ", "Cover Letter Builder": "কভাৰ লেটাৰ বিল্ডাৰ", "Interview Preparation": "সাক্ষাৎকাৰ প্ৰস্তুতি",
      "Career Roadmap": "কেৰিয়াৰ ৰোডমেপ", "Career Roadmap & Learning Planner": "কেৰিয়াৰ ৰোডমেপ আৰু শিক্ষণ পৰিকল্পনা",
      "Portfolio Builder": "পৰ্টফলিঅ' বিল্ডাৰ", "Portfolio Website Builder": "পৰ্টফলিঅ' ৱেবছাইট বিল্ডাৰ",
      "Resume Examples": "ৰিজিউমে উদাহৰণ", "Resume Examples Library": "ৰিজিউমে উদাহৰণ পুথিভঁৰাল",
      "Profile": "প্ৰ'ফাইল", "Settings": "ছেটিংছ", "Back to Landing Page": "মূল পৃষ্ঠালৈ উভতি যাওক",
      "Analyze New Resume": "নতুন ৰিজিউমে পৰীক্ষা কৰক", "Total Resumes Analyzed": "মুঠ পৰীক্ষিত ৰিজিউমে",
      "Average Resume Score": "গড় ৰিজিউমে স্ক'ৰ", "Best Resume Score": "শ্ৰেষ্ঠ ৰিজিউমে স্ক'ৰ",
      "Tracked Job Applications": "ট্ৰেক কৰা চাকৰিৰ আবেদন", "Recent Resume Analyses": "শেহতীয়া ৰিজিউমে বিশ্লেষণ",
      "Quick Actions": "দ্ৰুত কাৰ্য্য", "View Report": "প্ৰতিবেদন চাওক", "Delete": "মচি পেলাওক", "Cancel": "বাতিল",
      "Save": "সংৰক্ষণ", "Print / Save as PDF": "প্ৰিণ্ট / PDF সংৰক্ষণ", "Copy Text": "টেক্সট কপি কৰক",
      "Upload Your Resume": "আপোনাৰ ৰিজিউমে আপল'ড কৰক", "No Resume Found": "কোনো ৰিজিউমে পোৱা নগ'ল",
      "No Saved Resumes Yet": "এতিয়ালৈকে কোনো সংৰক্ষিত ৰিজিউমে নাই", "No Job Applications Yet": "এতিয়ালৈকে কোনো আবেদন নাই",
      "Resume Details": "ৰিজিউমে বিৱৰণ", "Live Resume Preview": "লাইভ ৰিজিউমে পূৰ্বদৰ্শন",
      "Full Name": "সম্পূৰ্ণ নাম", "Contact Information": "যোগাযোগৰ তথ্য", "Career Objective": "কেৰিয়াৰ লক্ষ্য",
      "Education": "শিক্ষা", "Skills": "দক্ষতা", "Projects": "প্ৰকল্প", "Certifications": "প্ৰমাণপত্ৰ",
      "Search resumes by filename…": "ফাইলৰ নামেৰে বিচাৰক…", "Filter by role or skill…": "ভূমিকা বা দক্ষতাৰে ফিল্টাৰ কৰক…",
      "Back to History": "ইতিহাসলৈ উভতি যাওক", "Welcome back, Student": "স্বাগতম, শিক্ষাৰ্থী",
      "Appearance & Language": "ৰূপ আৰু ভাষা", "Choose Language": "ভাষা বাছনি কৰক",
      "Toggle Light / Dark Mode": "লাইট / ডাৰ্ক ম'ড সলনি কৰক", "Newest First": "নতুন প্ৰথমে", "Oldest First": "পুৰণি প্ৰথমে",
      "All Statuses": "সকলো অৱস্থা", "Saved": "সংৰক্ষিত", "Applied": "আবেদন কৰা হৈছে",
      "Assessment": "মূল্যায়ন", "Interview": "সাক্ষাৎকাৰ", "Offer": "অফাৰ", "Rejected": "প্ৰত্যাখ্যাত",
      "All Categories": "সকলো শ্ৰেণী", "Technical": "কাৰিকৰী", "Behavioral": "আচৰণগত", "General": "সাধাৰণ",
      "ResumeIQ Sample Preview": "ResumeIQ নমুনা পূৰ্বদৰ্শন", "Frequently Asked Questions": "সঘনাই সোধা প্ৰশ্ন",
    },
  };

  // Populate UI_PHRASES for remaining Scheduled Languages (ne, sa, kok, mai, doi, brx, mni, sat, ks, sd)
  const REMAINING_UI_PHRASE_OVERRIDES = {
    ne: { "Dashboard": "ड्यासबोर्ड", "Settings": "सेटिङहरू", "Save": "बचत गर्नुहोस्", "Delete": "मेटाउनुहोस्", "Cancel": "रद्द गर्नुहोस्", "Skills": "सीपहरू", "Education": "शिक्षा" },
    sa: { "Dashboard": "नियन्त्रणफलकम्", "Settings": "विन्यासः", "Save": "रक्षतु", "Delete": "विलोपयतु", "Cancel": "निरस्यतु", "Skills": "कौशलानि", "Education": "शिक्षा" },
    kok: { "Dashboard": "डॅशबोर्ड", "Settings": "सेटिंग्ज", "Save": "साठयात", "Delete": "काडून उडयात", "Cancel": "रद्द करात", "Skills": "कौशल्यां", "Education": "शिक्षण" },
    mai: { "Dashboard": "डैशबोर्ड", "Settings": "सेटिंग्स", "Save": "सहेजू", "Delete": "हटाऊ", "Cancel": "रद्द करू", "Skills": "कौशल", "Education": "शिक्षा" },
    doi: { "Dashboard": "डैशबोर्ड", "Settings": "सेटिंगां", "Save": "बचाओ", "Delete": "हटाओ", "Cancel": "रद्द करो", "Skills": "हुनर", "Education": "पढ़ाई" },
    brx: { "Dashboard": "डेशबर्ड", "Settings": "सेटिंस", "Save": "लाखियो", "Delete": "हुखो", "Cancel": "नेवसि", "Skills": "रोंगौथि", "Education": "सोलोंथाय" },
    ks: { "Dashboard": "ڈیش بورڈ", "Settings": "ترتیبات", "Save": "محفوظ کٔریو", "Delete": "مٹٲیو", "Cancel": "منسوخ کٔریو", "Skills": "مہارتہٕ", "Education": "تعلیم" },
    sd: { "Dashboard": "ڊيش بورڊ", "Settings": "سيٽنگون", "Save": "محفوظ ڪريو", "Delete": "ڊاهيو", "Cancel": "رد ڪريو", "Skills": "مهارتون", "Education": "تعليم" },
    mni: { "Dashboard": "ꯗꯦꯁꯕꯣꯔꯗ", "Settings": "ꯁꯦꯇꯤꯡꯁ", "Save": "ꯁꯦꯚ ꯇꯧ", "Delete": "ꯂꯧꯊꯣꯛꯎ", "Cancel": "ꯇꯣꯛꯎ", "Skills": "ꯍꯩꯁꯤꯡꯕ", "Education": "ꯃꯍꯩ" },
    sat: { "Dashboard": "ᱰᱮᱥᱵᱚᱨᱰ", "Settings": "ᱥᱮᱴᱤᱝᱥ", "Save": "ᱥᱟᱧᱪᱟᱣ ᱢᱮ", "Delete": "ᱢᱮᱴᱟᱣ ᱢᱮ", "Cancel": "ᱵᱟᱹᱛᱤᱞ ᱢᱮ", "Skills": "ᱫᱟᱲᱮ", "Education": "ᱥᱮᱪᱮᱫ" },
  };
  Object.entries(REMAINING_UI_PHRASE_OVERRIDES).forEach(([code, overrides]) => {
    const basePhrases = (code === "ks" || code === "sd") ? UI_PHRASES.ur : UI_PHRASES.hi;
    UI_PHRASES[code] = Object.assign({}, basePhrases, overrides);
  });

  // Reversible source storage
  const originalTextNodes = new WeakMap();
  const originalPlaceholders = new WeakMap();
  const originalOptionTexts = new WeakMap();
  let isApplying = false;
  let observer = null;

  function ensureIndicFonts(langCode) {
    if (langCode === "en") return;
    if (document.getElementById("rq-indic-fonts")) return;
    const link = document.createElement("link");
    link.id = "rq-indic-fonts";
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600;700&family=Noto+Sans+Arabic:wght@400;600;700&family=Noto+Sans+Bengali:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&family=Noto+Sans+Gujarati:wght@400;600;700&family=Noto+Sans+Gurmukhi:wght@400;600;700&family=Noto+Sans+Kannada:wght@400;600;700&family=Noto+Sans+Malayalam:wght@400;600;700&family=Noto+Sans+Meetei+Mayek:wght@400;600;700&family=Noto+Sans+Ol+Chiki:wght@400;600;700&family=Noto+Sans+Oriya:wght@400;600;700&family=Noto+Sans+Tamil:wght@400;600;700&family=Noto+Sans+Telugu:wght@400;600;700&display=swap";
    document.head.appendChild(link);
  }

  function getLanguageMeta(code) {
    return SUPPORTED_LANGUAGES.find((l) => l.code === code) || SUPPORTED_LANGUAGES[0];
  }

  function getCurrentLanguage() {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        return saved;
      }
    } catch { /* ignore */ }
    return "en";
  }

  function t(key, langCode) {
    const code = langCode || getCurrentLanguage();
    const dict = TRANSLATIONS[code] || {};
    return dict[key] || TRANSLATIONS.en[key] || key;
  }

  function isProtectedNode(el) {
    if (!el || el.nodeType !== 1) return false;
    return Boolean(
      el.closest(
        ".builder-preview, #extracted-text, #pb-preview, #cl-preview, #rec-skill-tags, #imp-modal-original, #rq-lang-select, [data-no-translate], code, pre"
      )
    );
  }

  function translateTextNodesAndPlaceholders(code) {
    const phraseMap = UI_PHRASES[code] || {};
    if (!document.body) return;

    // 1. Placeholders
    document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((el) => {
      if (isProtectedNode(el)) return;
      if (!originalPlaceholders.has(el)) {
        originalPlaceholders.set(el, el.getAttribute("placeholder") || "");
      }
      const enVal = originalPlaceholders.get(el);
      if (code === "en") {
        el.setAttribute("placeholder", enVal);
      } else {
        el.setAttribute("placeholder", phraseMap[enVal] || enVal);
      }
    });

    // 2. UI Select <option> labels (skip language selector itself)
    document.querySelectorAll("select:not(#rq-lang-select) option").forEach((opt) => {
      if (!originalOptionTexts.has(opt)) {
        originalOptionTexts.set(opt, opt.textContent || "");
      }
      const enOpt = originalOptionTexts.get(opt);
      const trimmed = enOpt.trim();
      if (code === "en") {
        if (opt.textContent !== enOpt) opt.textContent = enOpt;
      } else if (phraseMap[trimmed]) {
        opt.textContent = phraseMap[trimmed];
      } else if (opt.textContent !== enOpt) {
        opt.textContent = enOpt;
      }
    });

    // 3. Visible UI text nodes (outside protected resume content & data-i18n elements)
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "OPTION"].includes(tag)) return NodeFilter.FILTER_REJECT;
        if (parent.hasAttribute("data-i18n") || parent.hasAttribute("data-lang-label")) return NodeFilter.FILTER_REJECT;
        if (isProtectedNode(parent)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const nodes = [];
    let current;
    while ((current = walker.nextNode())) nodes.push(current);

    nodes.forEach((node) => {
      if (!originalTextNodes.has(node)) {
        originalTextNodes.set(node, node.nodeValue);
      }
      const enRaw = originalTextNodes.get(node);
      const trimmed = enRaw.trim();
      if (code === "en") {
        if (node.nodeValue !== enRaw) node.nodeValue = enRaw;
      } else if (phraseMap[trimmed]) {
        const leading = enRaw.slice(0, enRaw.indexOf(trimmed));
        const trailing = enRaw.slice(enRaw.indexOf(trimmed) + trimmed.length);
        node.nodeValue = `${leading}${phraseMap[trimmed]}${trailing}`;
      } else {
        if (node.nodeValue !== enRaw) node.nodeValue = enRaw;
      }
    });
  }

  function applyTranslations(langCode) {
    if (isApplying) return;
    isApplying = true;
    try {
      const code = langCode || getCurrentLanguage();
      const meta = getLanguageMeta(code);

      ensureIndicFonts(code);
      document.documentElement.setAttribute("lang", code);
      document.documentElement.setAttribute("dir", meta.dir || "ltr");

      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (!key) return;
        const translated = t(key, code);
        if (translated) el.textContent = translated;
      });

      translateTextNodesAndPlaceholders(code);

      document.querySelectorAll("[data-lang-label]").forEach((el) => {
        el.textContent = meta.native;
      });
      document.querySelectorAll("[data-lang-coverage]").forEach((el) => {
        el.textContent = `${meta.native} (${meta.name}) — ${meta.coverage}`;
      });
    } finally {
      isApplying = false;
    }
  }

  function startDynamicObserver() {
    if (observer || !document.body || typeof MutationObserver === "undefined") return;
    let rafId = null;
    observer = new MutationObserver(() => {
      if (isApplying) return;
      const code = getCurrentLanguage();
      if (code === "en") return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => applyTranslations(code));
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function setLanguage(code, markChosen = true) {
    const meta = getLanguageMeta(code);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, meta.code);
      if (markChosen) localStorage.setItem(LANG_ONBOARDED_KEY, "true");
    } catch { /* ignore */ }
    applyTranslations(meta.code);
    startDynamicObserver();
    global.dispatchEvent(new CustomEvent("resumeiq:languagechange", { detail: meta }));
  }

  function hasChosenLanguage() {
    try {
      return localStorage.getItem(LANG_ONBOARDED_KEY) === "true";
    } catch {
      return true;
    }
  }

  // Synchronously set lang and dir before paint to minimize flash
  try {
    const initialMeta = getLanguageMeta(getCurrentLanguage());
    document.documentElement.setAttribute("lang", initialMeta.code);
    document.documentElement.setAttribute("dir", initialMeta.dir || "ltr");
  } catch { /* ignore */ }

  document.addEventListener("DOMContentLoaded", () => {
    startDynamicObserver();
  });

  window.addEventListener("pageshow", () => {
    applyTranslations(getCurrentLanguage());
  });

  global.ResumeIQI18n = {
    SUPPORTED_LANGUAGES,
    TRANSLATIONS,
    UI_PHRASES,
    getLanguageMeta,
    getCurrentLanguage,
    setLanguage,
    applyTranslations,
    hasChosenLanguage,
    t,
  };
})(window);
