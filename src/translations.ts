import type { LanguageCode } from './data/puneSeed';

export interface TranslationPack {
  appName: string;
  tagline: string;
  hackathonDisclaimer: string;
  chooseLanguage: string;
  chooseLanguageSub: string;
  continueBtn: string;
  signInTitle: string;
  signInSub: string;
  signInGoogle: string;
  continueGuest: string;
  driverIdLabel: string;
  driverIdPlaceholder: string;
  driverNameLabel: string;
  driverIdSignIn: string;
  driverIdHint: string;
  guestDriverLabel: string;
  driverIdError: string;
  howToTryTitle: string;
  howToTrySteps: string[];
  roleTitle: string;
  roleSub: string;
  iAmCitizen: string;
  citizenDesc: string;
  iAmDriver: string;
  driverDesc: string;
  demoAdminBtn: string;
  openWardAdmin: string;
  switchRole: string;
  signOut: string;
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  guestLabel: string;
  unlockSound: string;
  soundUnlocked: string;
  liveEtaLabel: string;
  vanStatusLabel: string;
  nearbyBinsCountLabel: string;
  vanLive: string;
  vanDemo: string;
  vanIdle: string;
  minutesAway: string;
  tileTrackVan: string;
  tileTrackVanDesc: string;
  tileNearbyBins: string;
  tileNearbyBinsDesc: string;
  tileReportDumping: string;
  tileReportDumpingDesc: string;
  tileAskAssistant: string;
  tileAskAssistantDesc: string;
  tileInitiatives: string;
  tileInitiativesDesc: string;
  tileSettings: string;
  tileSettingsDesc: string;
  navHome: string;
  navBins: string;
  navMap: string;
  navAsk: string;
  navMore: string;
  quickSearchPlaceholder: string;
  searchTitle: string;
  searchNoResults: string;
  myStopLabel: string;
  startDemoVan: string;
  stopDemoVan: string;
  showBinsOnMap: string;
  driverNoticeBanner: string;
  noActiveRouteHint: string;
  binFilterAll: string;
  binFilterGeneral: string;
  binFilterWet: string;
  binFilterDry: string;
  binFilterEwaste: string;
  findNearestBtn: string;
  usingGps: string;
  usingStopFallback: string;
  openDirections: string;
  driverConsoleTitle: string;
  driverConsoleSub: string;
  goLiveGps: string;
  simulateGps: string;
  stopBroadcast: string;
  wakeLockActive: string;
  wakeLockTip: string;
  delayNoteTitle: string;
  delayPresets: string[];
  customNotePlaceholder: string;
  sendNoteBtn: string;
  recordVoiceNote: string;
  stopRecording: string;
  clearNoteBtn: string;
  askTitle: string;
  askSub: string;
  askPlaceholder: string;
  askSend: string;
  askMicHold: string;
  listenBtn: string;
  stopListenBtn: string;
  askPrompts: string[];
  initiativesTitle: string;
  initiativesSub: string;
  refreshBtn: string;
  cooldownMsg: string;
  whatYouCanDo: string;
  howToJoinLabel: string;
  exploreEventsCta: string;
  officialSource: string;
  eventsTitle: string;
  eventsSub: string;
  tileEvents: string;
  tileEventsDesc: string;
  navEvents: string;
  driverLiveMapTitle: string;
  driverCenterMap: string;
  driverNextStop: string;
  eventFilterAll: string;
  eventFilterNeighborhood: string;
  eventFilterRiver: string;
  eventFilterHill: string;
  eventFilterEwaste: string;
  eventFilterAwareness: string;
  joinEventBtn: string;
  joinedEventBtn: string;
  volunteersJoined: string;
  whatToBringLabel: string;
  meetingPointLabel: string;
  govtBackedLabel: string;
  hostEventBtn: string;
  hostEventTitle: string;
  hostEventSubmit: string;
  reportTitle: string;
  reportSub: string;
  reportSignInPrompt: string;
  reportAreaLabel: string;
  reportCategoryLabel: string;
  reportDescLabel: string;
  useCurrentGps: string;
  submitReport: string;
  myReportsTitle: string;
  noReportsYet: string;
  statusPending: string;
  statusInProgress: string;
  statusResolved: string;
  wardAdminTitle: string;
  demoAdminBanner: string;
  adminNoteLabel: string;
  saveStatusBtn: string;
  settingsTitle: string;
  profileSection: string;
  displayNameLabel: string;
  saveProfileBtn: string;
  alertsSection: string;
  voiceAlertsToggle: string;
  alertSpeedLabel: string;
  speedSlow: string;
  speedNormal: string;
  alertThresholdLabel: string;
  testAlertBtn: string;
  accessibilitySection: string;
  darkModeLabel: string;
  textSizeLabel: string;
  highContrastLabel: string;
  readableFontLabel: string;
  reduceMotionLabel: string;
  languageLabel: string;
  deleteDataBtn: string;
  deleteConfirmMsg: string;
  quotaWarningPrefix: string;
  quotaWarningLink: string;
  profileTitle: string;
  profileSub: string;
  tileProfile: string;
  tileProfileDesc: string;
  navProfile: string;
  navConsole: string;
  navSettings: string;
  accountTypeLabel: string;
  googleAccountLabel: string;
  guestAccountLabel: string;
  govtDriverAccountLabel: string;
  vehicleIdLabel: string;
  openSettingsBtn: string;
  openMyReportsBtn: string;
  autoReadNotesLabel: string;
  readAloudBtn: string;
  faqTitle: string;
  faqSub: string;
  askTabAi: string;
  askTabFaq: string;
  faqItems: Array<{ q: string; a: string }>;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationPack> = {
  en: {
    appName: 'Safai Rath',
    tagline: 'Gaadi aayi? Kachra road par nahi, rath mein.',
    hackathonDisclaimer:
      'Prototype built for a hackathon. Not an official government app.',
    chooseLanguage: 'Choose your language',
    chooseLanguageSub: 'You can change this anytime in Settings.',
    continueBtn: 'Continue',
    signInTitle: 'Clean streets start on your lane',
    signInSub:
      'Track your Pune waste collection van live, find segregated bins, and get arrival alerts.',
    signInGoogle: 'Sign in with Google',
    continueGuest: 'Continue as guest',
    driverIdLabel: 'Government Driver ID',
    driverIdPlaceholder: 'e.g. PMC-RATH-04',
    driverNameLabel: 'Driver Name (optional)',
    driverIdSignIn: 'Sign in with Driver ID',
    driverIdHint: 'Enter your municipal / ward driver ID (4–24 letters or numbers).',
    guestDriverLabel: 'Guest Driver',
    driverIdError: 'Enter a valid Govt Driver ID (e.g. PMC-RATH-04).',
    howToTryTitle: 'How to try this',
    howToTrySteps: [
      '1. Pick Citizen to track the van on the Pune map and start the Demo Van.',
      '2. Switch to Driver anytime to broadcast GPS or record a voice delay update.',
      '3. Ask Safai Rath in Marathi, Hindi, or English for the nearest e-waste or wet bin.',
    ],
    roleTitle: 'How will you use Safai Rath?',
    roleSub: 'Switch modes anytime from the header or drawer.',
    iAmCitizen: 'I am a Citizen',
    citizenDesc: 'Track van arrival, find nearby bins, and report dumping.',
    iAmDriver: 'I am a Driver',
    driverDesc: 'Share live route GPS and send multilingual delay updates.',
    demoAdminBtn: 'Demo admin (read-only)',
    openWardAdmin: 'Open Ward Admin',
    switchRole: 'Switch Citizen / Driver',
    signOut: 'Sign out',
    greetingMorning: 'Good morning',
    greetingAfternoon: 'Good afternoon',
    greetingEvening: 'Good evening',
    guestLabel: 'Pune Neighbor',
    unlockSound: 'Enable arrival voice & chime alerts',
    soundUnlocked: 'Voice & chime alerts ready',
    liveEtaLabel: 'Van ETA',
    vanStatusLabel: 'Rath Status',
    nearbyBinsCountLabel: 'Pune Bins',
    vanLive: 'Live GPS',
    vanDemo: 'Demo Route',
    vanIdle: 'Parked',
    minutesAway: 'min away',
    tileTrackVan: 'Track Van',
    tileTrackVanDesc: 'Live map & ETA',
    tileNearbyBins: 'Nearby Bins',
    tileNearbyBinsDesc: 'Dry, wet & e-waste',
    tileReportDumping: 'Report Dumping',
    tileReportDumpingDesc: 'Tag ward cleanup',
    tileAskAssistant: 'Ask Safai Rath',
    tileAskAssistantDesc: 'Voice & text guide',
    tileInitiatives: 'Govt Initiatives',
    tileInitiativesDesc: 'PMC & Swachh drives',
    tileSettings: 'Settings',
    tileSettingsDesc: 'Alerts & accessibility',
    navHome: 'Home',
    navBins: 'Bins',
    navMap: 'Map',
    navAsk: 'Ask',
    navMore: 'More',
    quickSearchPlaceholder: 'Search stops or screens...',
    searchTitle: 'Quick Jump',
    searchNoResults: 'No matching stop or screen.',
    myStopLabel: 'My Stop',
    startDemoVan: 'Start Demo Van',
    stopDemoVan: 'Stop Demo Van',
    showBinsOnMap: 'Show bins on map',
    driverNoticeBanner: 'Driver Update',
    noActiveRouteHint:
      'Van is currently parked. Tap Start Demo Van to preview live tracking along Kothrud to FC Road.',
    binFilterAll: 'All',
    binFilterGeneral: 'General',
    binFilterWet: 'Wet',
    binFilterDry: 'Dry',
    binFilterEwaste: 'E-Waste',
    findNearestBtn: 'Find Nearest Bin',
    usingGps: 'Using your live GPS',
    usingStopFallback: 'Using your selected stop',
    openDirections: 'Directions',
    driverConsoleTitle: 'Driver Console',
    driverConsoleSub: 'Broadcast live van coordinates to neighborhood citizens.',
    goLiveGps: 'Go Live (GPS)',
    simulateGps: 'Simulate GPS',
    stopBroadcast: 'Stop',
    wakeLockActive: 'Screen awake lock active',
    wakeLockTip:
      'Keep your screen on and disable aggressive battery saver while driving.',
    delayNoteTitle: 'Broadcast Delay or Route Note',
    delayPresets: [
      'Delayed 10 mins due to traffic near Nal Stop',
      'Arriving at Goodluck Chowk in 5 mins',
      'Rath full — returning after transfer in 15 mins',
    ],
    customNotePlaceholder: 'Type a quick note in English, Marathi, or Hindi...',
    sendNoteBtn: 'Broadcast Note',
    recordVoiceNote: 'Record Voice Note',
    stopRecording: 'Stop & Translate',
    clearNoteBtn: 'Clear Notice',
    askTitle: 'Ask Safai Rath',
    askSub: 'Ask about segregation, van arrival, or nearest Pune bins.',
    askPlaceholder: 'Where can I drop old batteries near Deccan?',
    askSend: 'Ask',
    askMicHold: 'Voice Question',
    listenBtn: 'Listen',
    stopListenBtn: 'Stop',
    askPrompts: [
      'Where is the nearest e-waste bin?',
      'When will the van reach my stop?',
      'How do I separate sanitary waste?',
    ],
    initiativesTitle: 'What the Government is Doing',
    initiativesSub: 'Live Pune & Maharashtra cleanliness initiatives and how citizens can join.',
    refreshBtn: 'Refresh',
    cooldownMsg: 'Recently refreshed. Manual refresh unlocks in ~1 hour.',
    whatYouCanDo: 'How you can help clean',
    howToJoinLabel: 'Where to join',
    exploreEventsCta: 'Browse Pune Cleanup Events',
    officialSource: 'Official source',
    eventsTitle: 'Pune Cleanliness Events',
    eventsSub: 'Join real citizen drives, river cleanups, and PMC Swachhata camps near you.',
    tileEvents: 'Cleanup Events',
    tileEventsDesc: 'Join Pune drives',
    navEvents: 'Events',
    driverLiveMapTitle: 'Your Live Driver Map',
    driverCenterMap: 'Center on me',
    driverNextStop: 'Next stop',
    eventFilterAll: 'All',
    eventFilterNeighborhood: 'Lane Cleanup',
    eventFilterRiver: 'River Cleanup',
    eventFilterHill: 'Tekdi Plogging',
    eventFilterEwaste: 'E-Waste Camp',
    eventFilterAwareness: 'Workshop',
    joinEventBtn: 'Join drive',
    joinedEventBtn: 'Joined',
    volunteersJoined: 'volunteers joined',
    whatToBringLabel: 'Bring',
    meetingPointLabel: 'Meet at',
    govtBackedLabel: 'PMC / Govt Drive',
    hostEventBtn: 'Post a local cleanup',
    hostEventTitle: 'Organize a Pune Lane Cleanup',
    hostEventSubmit: 'Publish Drive',
    reportTitle: 'Report Illegal Dumping',
    reportSub: 'Pin unclean spots so your Pune ward crew can clear them.',
    reportSignInPrompt:
      'Sign in with Google to submit a location-tagged dumping report and track ward clearance.',
    reportAreaLabel: 'Neighborhood / Landmark',
    reportCategoryLabel: 'Waste Category',
    reportDescLabel: 'Details',
    useCurrentGps: 'Use GPS coordinates',
    submitReport: 'Submit Report',
    myReportsTitle: 'My Submitted Reports',
    noReportsYet: 'No dumping reports submitted yet.',
    statusPending: 'Pending',
    statusInProgress: 'In Progress',
    statusResolved: 'Resolved',
    wardAdminTitle: 'Ward Admin Console',
    demoAdminBanner:
      'Read-only Demo Admin preview showing sample Pune ward reports.',
    adminNoteLabel: 'Crew dispatch note',
    saveStatusBtn: 'Update',
    settingsTitle: 'Alerts & Accessibility',
    profileSection: 'Profile & Stop',
    displayNameLabel: 'Display Name',
    saveProfileBtn: 'Save Preferences',
    alertsSection: 'Arrival & Message Alerts',
    voiceAlertsToggle: 'Voice alerts & read driver messages',
    alertSpeedLabel: 'Voice speed',
    speedSlow: 'Slow',
    speedNormal: 'Normal',
    alertThresholdLabel: 'Alert threshold (minutes)',
    testAlertBtn: 'Test Arrival Alert',
    accessibilitySection: 'Display & Accessibility',
    darkModeLabel: 'Dark mode',
    textSizeLabel: 'Text size',
    highContrastLabel: 'High contrast',
    readableFontLabel: 'Readable font',
    reduceMotionLabel: 'Reduce motion',
    languageLabel: 'Language',
    deleteDataBtn: 'Delete saved Firestore profile',
    deleteConfirmMsg: 'Saved cloud profile removed.',
    quotaWarningPrefix: 'Google Maps Platform quota reached.',
    quotaWarningLink: 'View setup guide',
    profileTitle: 'My Profile',
    profileSub: 'Manage your identity, neighborhood stop, and language.',
    tileProfile: 'Profile',
    tileProfileDesc: 'Account, stop & role',
    navProfile: 'Profile',
    navConsole: 'Console',
    navSettings: 'Settings',
    accountTypeLabel: 'Account',
    googleAccountLabel: 'Google Account',
    guestAccountLabel: 'Guest Session',
    govtDriverAccountLabel: 'Verified Govt Driver',
    vehicleIdLabel: 'Assigned Van',
    openSettingsBtn: 'Alerts & Accessibility',
    openMyReportsBtn: 'View My Reports',
    autoReadNotesLabel: 'Driver updates are read aloud automatically.',
    readAloudBtn: 'Read aloud',
    faqTitle: 'Most Asked Questions',
    faqSub: 'Quick answers about Pune waste collection, bins, and Safai Rath.',
    askTabAi: 'Ask Assistant',
    askTabFaq: 'Common Q&A',
    faqItems: [
      {
        q: 'How should I separate wet, dry, and sanitary waste in Pune?',
        a: 'Keep kitchen food scraps and peels in the Green (wet) bin, clean paper, plastic, and cardboard in the Blue (dry) bin, and wrap sanitary waste in newspaper marked with a clear Red Dot before handing it separately.',
      },
      {
        q: 'What time does the Safai Rath van arrive along Kothrud to FC Road?',
        a: 'Morning routes start at Karve Statue around 07:30 AM, reach Nal Stop Metro around 07:45 AM, Garware College at 08:00 AM, Goodluck Chowk at 08:15 AM, Bhandarkar Road at 08:30 AM, and Prabhat Road around 08:45 AM.',
      },
      {
        q: 'Where can I drop old batteries, chargers, and e-waste?',
        a: 'Use the E-Waste filter on Nearby Bins to locate authorized Pune drop boxes near Garware College Metro Entry and Law College Road, instead of mixing electronics with household dry waste.',
      },
      {
        q: 'What happens if the collection van is delayed or full?',
        a: 'Drivers send delay updates from their console. You will see the notice on Home and Track Van, and if voice alerts are on, Safai Rath will automatically read the announcement aloud in your chosen language.',
      },
      {
        q: 'How do I report illegal garbage dumping in my neighborhood?',
        a: 'Open Report Dumping, sign in with Google if needed, tap Use GPS coordinates to pin the spot, choose the waste category, and submit it to your ward queue.',
      },
      {
        q: 'Does the daily van collect construction debris or bulk garden trimmings?',
        a: 'Daily ghantagadi vans only collect segregated household wet and dry waste. For construction debris (C&D) or large garden trimmings, request PMC bulk pickup or report the pile for ward clearance.',
      },
    ],
  },
  mr: {
    appName: 'सफ़ाई रथ',
    tagline: 'गाडी आली? कचरा रोड पर नाही, रथ में.',
    hackathonDisclaimer:
      'हॅकेथॉनसाठी तयार केलेला प्रोटोटाइप. अधिकृत सरकारी अ‍ॅप नाही.',
    chooseLanguage: 'तुमची भाषा निवडा',
    chooseLanguageSub: 'तुम्ही सेटिंग्जमधून कधीही भाषा बदलू शकता.',
    continueBtn: 'पुढे जा',
    signInTitle: 'स्वच्छ परिसर आपल्या गल्लीतून सुरू होतो',
    signInSub:
      'पुण्यातील कचरा गाडीचे थेट लोकेशन पहा, जवळचे डबे शोधा आणि अलर्ट मिळवा.',
    signInGoogle: 'Google ने साइन इन करा',
    continueGuest: 'अतिथी म्हणून पुढे जा',
    driverIdLabel: 'शासकीय चालक आयडी (Govt ID)',
    driverIdPlaceholder: 'उदा. PMC-RATH-04',
    driverNameLabel: 'चालकाचे नाव (ऐच्छिक)',
    driverIdSignIn: 'चालक आयडीने साइन इन करा',
    driverIdHint: 'तुमचा महानगरपालिका / प्रभाग चालक आयडी टाका (४–२४ अक्षरे/अंक).',
    guestDriverLabel: 'अतिथी चालक',
    driverIdError: 'कृपया वैध शासकीय चालक आयडी टाका (उदा. PMC-RATH-04).',
    howToTryTitle: 'हे कसे वापरावे',
    howToTrySteps: [
      '१. नकाशावर गाडी पाहण्यासाठी नागरिक निवडा आणि डेमो रथ सुरू करा.',
      '२. GPS शेअर करण्यासाठी किंवा आवाजात विलंब संदेश देण्यासाठी चालक मोड निवडा.',
      '३. मराठी, हिंदी किंवा इंग्रजीत जवळच्या ई-कचरा डब्याबद्दल विचारा.',
    ],
    roleTitle: 'तुम्ही सफ़ाई रथ कसा वापरणार?',
    roleSub: 'मेनूमधून कधीही भूमिका बदलता येते.',
    iAmCitizen: 'मी नागरिक आहे',
    citizenDesc: 'गाडीची वेळ पहा, डबे शोधा आणि कचऱ्याची तक्रार नोंदवा.',
    iAmDriver: 'मी चालक आहे',
    driverDesc: 'थेट GPS शेअर करा आणि प्रवाशांना विलंब सूचना द्या.',
    demoAdminBtn: 'डेमो अ‍ॅडमिन (वाचन-फक्त)',
    openWardAdmin: 'वॉर्ड अ‍ॅडमिन उघडा',
    switchRole: 'नागरिक / चालक बदला',
    signOut: 'साइन आउट',
    greetingMorning: 'सुप्रभात',
    greetingAfternoon: 'शुभ दुपार',
    greetingEvening: 'शुभ संध्याकाळ',
    guestLabel: 'पुणेकर नागरिक',
    unlockSound: 'आगमन आवाज व घंटा अलर्ट सुरू करा',
    soundUnlocked: 'आवाज व घंटा अलर्ट तयार आहेत',
    liveEtaLabel: 'गाडी पोहोचण्याची वेळ',
    vanStatusLabel: 'रथ स्थिती',
    nearbyBinsCountLabel: 'पुणे डबे',
    vanLive: 'थेट GPS',
    vanDemo: 'डेमो मार्ग',
    vanIdle: 'थांबलेली',
    minutesAway: 'मिनिटांत',
    tileTrackVan: 'गाडी पहा',
    tileTrackVanDesc: 'थेट नकाशा व वेळ',
    tileNearbyBins: 'जवळचे डबे',
    tileNearbyBinsDesc: 'ओला, सुका व ई-कचरा',
    tileReportDumping: 'तक्रार नोंदवा',
    tileReportDumpingDesc: 'अस्वच्छ ठिकाण कळवा',
    tileAskAssistant: 'सफ़ाई रथला विचारा',
    tileAskAssistantDesc: 'आवाज व मजकूर मदत',
    tileInitiatives: 'सरकारी उपक्रम',
    tileInitiativesDesc: 'PMC व स्वच्छ मोहीम',
    tileSettings: 'सेटिंग्ज',
    tileSettingsDesc: 'अलर्ट व सुलभता',
    navHome: 'मुख्यपृष्ठ',
    navBins: 'डबे',
    navMap: 'नकाशा',
    navAsk: 'विचारा',
    navMore: 'अधिक',
    quickSearchPlaceholder: 'थांबे किंवा विभाग शोधा...',
    searchTitle: 'झटपट शोधा',
    searchNoResults: 'जुळणारा थांबा सापडला नाही.',
    myStopLabel: 'माझा थांबा',
    startDemoVan: 'डेमो गाडी सुरू करा',
    stopDemoVan: 'डेमो गाडी थांबवा',
    showBinsOnMap: 'नकाशावर डबे दाखवा',
    driverNoticeBanner: 'चालक सूचना',
    noActiveRouteHint:
      'गाडी सध्या थांबलेली आहे. कोथरूड ते एफसी रोड मार्ग पाहण्यासाठी डेमो गाडी सुरू करा.',
    binFilterAll: 'सर्व',
    binFilterGeneral: 'सामान्य',
    binFilterWet: 'ओला',
    binFilterDry: 'सुका',
    binFilterEwaste: 'ई-कचरा',
    findNearestBtn: 'सर्वात जवळचा डबा शोधा',
    usingGps: 'तुमचे थेट GPS वापरत आहे',
    usingStopFallback: 'निवडलेला थांबा वापरत आहे',
    openDirections: 'दिशा पहा',
    driverConsoleTitle: 'चालक कन्सोल',
    driverConsoleSub: 'नागरिकांसाठी गाडीचे थेट GPS लोकेशन शेअर करा.',
    goLiveGps: 'थेट सुरू करा (GPS)',
    simulateGps: 'GPS सिम्युलेट करा',
    stopBroadcast: 'थांबवा',
    wakeLockActive: 'स्क्रीन चालू ठेवणे सक्रिय आहे',
    wakeLockTip: 'गाडी चालवताना स्क्रीन चालू ठेवा आणि बॅटरी सेव्हर बंद ठेवा.',
    delayNoteTitle: 'विलंब किंवा मार्ग सूचना पाठवा',
    delayPresets: [
      'नळ स्टॉपजवळ ट्रॅफिकमुळे १० मिनिटे उशीर होईल',
      '५ मिनिटांत गुडलक चौक येथे पोहोचत आहे',
      'गाडी भरली आहे — १५ मिनिटांत परत येतो',
    ],
    customNotePlaceholder: 'मराठी, हिंदी किंवा इंग्रजीत संदेश लिहा...',
    sendNoteBtn: 'सूचना पाठवा',
    recordVoiceNote: 'आवाजात संदेश रेकॉर्ड करा',
    stopRecording: 'थांबवा व भाषांतर करा',
    clearNoteBtn: 'सूचना काढा',
    askTitle: 'सफ़ाई रथला विचारा',
    askSub: 'कचरा वर्गीकरण, गाडीची वेळ किंवा जवळच्या डब्याबद्दल विचारा.',
    askPlaceholder: 'डेक्कनजवळ जुन्या बॅटऱ्या कुठे टाकाव्यात?',
    askSend: 'विचारा',
    askMicHold: 'आवाजात विचारा',
    listenBtn: 'ऐका',
    stopListenBtn: 'थांबवा',
    askPrompts: [
      'सर्वात जवळचा ई-कचरा डबा कुठे आहे?',
      'गाडी माझ्या थांब्यावर कधी येईल?',
      'सॅनिटरी कचरा वेगळा कसा द्यावा?',
    ],
    initiativesTitle: 'सरकार काय करत आहे',
    initiativesSub: 'पुणे व महाराष्ट्रातील ताज्या स्वच्छता मोहिमा आणि सहभागी होण्याचे मार्ग.',
    refreshBtn: 'ताजे करा',
    cooldownMsg: 'नुकतेच ताजे केले आहे. १ तासानंतर पुन्हा प्रयत्न करा.',
    whatYouCanDo: 'तुम्ही कशी मदत करू शकता',
    howToJoinLabel: 'सहभागी होण्याचे ठिकाण',
    exploreEventsCta: 'पुणे स्वच्छता मोहिमा पहा',
    officialSource: 'अधिकृत स्रोत',
    eventsTitle: 'पुणे स्वच्छता उपक्रम व मोहिमा',
    eventsSub: 'नदी स्वच्छता, टेकडी प्लॉगिंग आणि प्रभागातील स्वच्छता मोहिमांत सहभागी व्हा.',
    tileEvents: 'स्वच्छता मोहिमा',
    tileEventsDesc: 'पुणे उपक्रमांत सामील व्हा',
    navEvents: 'मोहिमा',
    driverLiveMapTitle: 'तुमचा थेट चालक नकाशा',
    driverCenterMap: 'माझ्या लोकेशनवर आणा',
    driverNextStop: 'पुढील थांबा',
    eventFilterAll: 'सर्व',
    eventFilterNeighborhood: 'परिसर स्वच्छता',
    eventFilterRiver: 'नदी स्वच्छता',
    eventFilterHill: 'टेकडी प्लॉगिंग',
    eventFilterEwaste: 'ई-कचरा शिबिर',
    eventFilterAwareness: 'जनजागृती',
    joinEventBtn: 'सहभागी व्हा',
    joinedEventBtn: 'सहभागी झालात',
    volunteersJoined: 'स्वयंसेवक सहभागी',
    whatToBringLabel: 'सोबत आणा',
    meetingPointLabel: 'भेटण्याचे ठिकाण',
    govtBackedLabel: 'PMC / शासकीय मोहीम',
    hostEventBtn: 'स्थानिक स्वच्छता मोहीम नोंदवा',
    hostEventTitle: 'पुणे परिसर स्वच्छता मोहीम सुरू करा',
    hostEventSubmit: 'मोहीम प्रकाशित करा',
    reportTitle: 'कचरा टाकण्याची तक्रार',
    reportSub: 'अस्वच्छ ठिकाणाचे लोकेशन नोंदवून वॉर्ड पथकाला कळवा.',
    reportSignInPrompt:
      'तक्रार नोंदवण्यासाठी आणि स्थिती पाहण्यासाठी Google ने साइन इन करा.',
    reportAreaLabel: 'परिसर / खुणेची जागा',
    reportCategoryLabel: 'कचऱ्याचा प्रकार',
    reportDescLabel: 'तपशील',
    useCurrentGps: 'सध्याचे GPS घ्या',
    submitReport: 'तक्रार पाठवा',
    myReportsTitle: 'माझ्या तक्रारी',
    noReportsYet: 'अद्याप कोणतीही तक्रार नोंदवलेली नाही.',
    statusPending: 'प्रलंबित',
    statusInProgress: 'काम सुरू',
    statusResolved: 'निराकरण झाले',
    wardAdminTitle: 'वॉर्ड अ‍ॅडमिन कन्सोल',
    demoAdminBanner: 'वाचन-फक्त डेमो अ‍ॅडमिन दृश्य (नमुना पुणे तक्रारी).',
    adminNoteLabel: 'पथक सूचना',
    saveStatusBtn: 'अपडेट करा',
    settingsTitle: 'अलर्ट व सुलभता',
    profileSection: 'प्रोफाइल व थांबा',
    displayNameLabel: 'नाव',
    saveProfileBtn: 'सेटिंग्ज जतन करा',
    alertsSection: 'आगमन व संदेश अलर्ट',
    voiceAlertsToggle: 'आवाज अलर्ट व चालक संदेश वाचा',
    alertSpeedLabel: 'आवाजाचा वेग',
    speedSlow: 'हळू',
    speedNormal: 'सामान्य',
    alertThresholdLabel: 'अलर्ट मर्यादा (मिनिटे)',
    testAlertBtn: 'चाचणी अलर्ट वाजवा',
    accessibilitySection: 'दिसणे व सुलभता',
    darkModeLabel: 'डार्क मोड',
    textSizeLabel: 'अक्षरांचा आकार',
    highContrastLabel: 'हाय कॉन्ट्रास्ट',
    readableFontLabel: 'स्पष्ट फॉन्ट',
    reduceMotionLabel: 'अ‍ॅनिमेशन कमी करा',
    languageLabel: 'भाषा',
    deleteDataBtn: 'जतन केलेली प्रोफाइल माहिती हटवा',
    deleteConfirmMsg: 'क्लाउड प्रोफाइल माहिती हटवली.',
    quotaWarningPrefix: 'Google Maps कोटा मर्यादा पूर्ण झाली.',
    quotaWarningLink: 'मार्गदर्शक पहा',
    profileTitle: 'माझे प्रोफाइल',
    profileSub: 'तुमची ओळख, थांबा आणि भाषा येथून व्यवस्थापित करा.',
    tileProfile: 'प्रोफाइल',
    tileProfileDesc: 'खाते, थांबा व भूमिका',
    navProfile: 'प्रोफाइल',
    navConsole: 'कन्सोल',
    navSettings: 'सेटिंग्ज',
    accountTypeLabel: 'खाते प्रकार',
    googleAccountLabel: 'Google खाते',
    guestAccountLabel: 'अतिथी सत्र',
    govtDriverAccountLabel: 'नोंदणीकृत शासकीय चालक',
    vehicleIdLabel: 'नेमलेली गाडी',
    openSettingsBtn: 'अलर्ट व सुलभता सेटिंग्ज',
    openMyReportsBtn: 'माझ्या तक्रारी पहा',
    autoReadNotesLabel: 'चालकाचा संदेश आपोआप वाचून दाखवला जातो.',
    readAloudBtn: 'वाचून दाखवा',
    faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
    faqSub: 'पुण्यातील कचरा वर्गीकरण, गाडी वेळ व सफ़ाई रथबद्दल झटपट उत्तरे.',
    askTabAi: 'मदत विचारा',
    askTabFaq: 'सामान्य प्रश्न (Q&A)',
    faqItems: [
      {
        q: 'पुण्यात ओला, सुका आणि सॅनिटरी कचरा वेगळा कसा करावा?',
        a: 'स्वयंपाकघरातील अन्न व साली हिरव्या (ओल्या) डब्यात, स्वच्छ कागद व प्लास्टिक निळ्या (सुक्या) डब्यात ठेवा. सॅनिटरी कचरा कागदात गुंडाळून त्यावर लाल ठिपका (Red Dot) काढून वेगळा द्या.',
      },
      {
        q: 'कोथरूड ते एफसी रोड मार्गावर गाडी साधारण किती वाजता येते?',
        a: 'सकाळी ०७:३० वाजता कर्वे पुतळा, ०७:४५ ला नळ स्टॉप मेट्रो, ०८:०० ला गरवारे कॉलेज, ०८:१५ ला गुडलक चौक, ०८:३० ला भांडारकर रोड आणि ०८:४५ ला प्रभात रोड येथे गाडी येते.',
      },
      {
        q: 'जुन्या बॅटऱ्या, चार्जर आणि ई-कचरा कुठे टाकावा?',
        a: 'जवळचे डबे विभागातील ई-कचरा फिल्टर वापरून गरवारे कॉलेज मेट्रो प्रवेशद्वार किंवा लॉ कॉलेज रोड येथील अधिकृत ई-कचरा पेटीत टाका; सुक्या कचऱ्यात मिसळू नका.',
      },
      {
        q: 'गाडी उशिरा येणार असल्यास किंवा भरली असल्यास कसे कळेल?',
        a: 'चालक कन्सोलवरून संदेश पाठवताच मुख्यपृष्ठ आणि नकाशावर सूचना दिसते आणि आवाज अलर्ट सुरू असल्यास सफ़ाई रथ तो संदेश मराठीत वाचून दाखवतो.',
      },
      {
        q: 'परिसरात बेकायदेशीर कचऱ्याची तक्रार कशी नोंदवावी?',
        a: 'तक्रार नोंदवा उघडा, Google ने साइन इन करा, सध्याचे GPS वापरून ठिकाण नोंदवा आणि कचऱ्याचा प्रकार निवडून वॉर्ड पथकाकडे पाठवा.',
      },
      {
        q: 'बांधकामाचा राडारोडा किंवा झाडांच्या मोठ्या फांद्या रोजच्या गाडीत घेतात का?',
        a: 'नाही, रोजची घंटागाडी फक्त घरगुती ओला व सुका कचरा घेते. बांधकाम राडारोडा किंवा मोठ्या कचऱ्यासाठी प्रभाग तक्रार नोंदवा किंवा मनपाच्या स्वतंत्र सेवेची मागणी करा.',
      },
    ],
  },
  hi: {
    appName: 'सफ़ाई रथ',
    tagline: 'गाड़ी आई? कचरा रोड पर नहीं, रथ में.',
    hackathonDisclaimer:
      'हैकथॉन के लिए बनाया गया प्रोटोटाइप। आधिकारिक सरकारी ऐप नहीं।',
    chooseLanguage: 'अपनी भाषा चुनें',
    chooseLanguageSub: 'आप सेटिंग्स में कभी भी भाषा बदल सकते हैं।',
    continueBtn: 'आगे बढ़ें',
    signInTitle: 'स्वच्छ शहर आपकी गली से शुरू होता है',
    signInSub:
      'पुणे की कचरा गाड़ी की लाइव लोकेशन देखें, नजदीकी डस्टबिन खोजें और अलर्ट पाएं।',
    signInGoogle: 'Google से साइन इन करें',
    continueGuest: 'अतिथि के रूप में जारी रखें',
    driverIdLabel: 'सरकारी ड्राइवर आईडी (Govt ID)',
    driverIdPlaceholder: 'जैसे PMC-RATH-04',
    driverNameLabel: 'ड्राइवर का नाम (वैकल्पिक)',
    driverIdSignIn: 'ड्राइवर आईडी से साइन इन करें',
    driverIdHint: 'अपना नगर निगम / वार्ड ड्राइवर आईडी दर्ज करें (4–24 अक्षर/अंक)।',
    guestDriverLabel: 'अतिथि ड्राइवर',
    driverIdError: 'कृपया मान्य सरकारी ड्राइवर आईडी दर्ज करें (जैसे PMC-RATH-04)।',
    howToTryTitle: 'इसे कैसे आज़माएं',
    howToTrySteps: [
      '1. मैप पर गाड़ी देखने के लिए नागरिक चुनें और डेमो रथ शुरू करें।',
      '2. लाइव GPS या वॉइस देरी संदेश भेजने के लिए कभी भी ड्राइवर मोड पर जाएं।',
      '3. मराठी, हिंदी या अंग्रेजी में नजदीकी ई-वेस्ट या गीले कचरे का बिन पूछें।',
    ],
    roleTitle: 'आप सफ़ाई रथ का उपयोग कैसे करेंगे?',
    roleSub: 'आप मेन्यू से कभी भी भूमिका बदल सकते हैं।',
    iAmCitizen: 'मैं नागरिक हूँ',
    citizenDesc: 'गाड़ी का समय देखें, बिन खोजें और कचरा रिपोर्ट करें।',
    iAmDriver: 'मैं ड्राइवर हूँ',
    driverDesc: 'लाइव GPS साझा करें और देरी की सूचना भेजें।',
    demoAdminBtn: 'डेमो एडमिन (केवल पढ़ने हेतु)',
    openWardAdmin: 'वार्ड एडमिन खोलें',
    switchRole: 'नागरिक / ड्राइवर बदलें',
    signOut: 'साइन आउट',
    greetingMorning: 'सुप्रभात',
    greetingAfternoon: 'नमस्कार',
    greetingEvening: 'शुभ संध्या',
    guestLabel: 'पुणे निवासी',
    unlockSound: 'आगमन आवाज़ और घंटी अलर्ट चालू करें',
    soundUnlocked: 'आवाज़ और घंटी अलर्ट तैयार हैं',
    liveEtaLabel: 'रथ आगमन',
    vanStatusLabel: 'रथ स्थिति',
    nearbyBinsCountLabel: 'पुणे बिन',
    vanLive: 'लाइव GPS',
    vanDemo: 'डेमो रूट',
    vanIdle: 'रुका हुआ',
    minutesAway: 'मिनट दूर',
    tileTrackVan: 'गाड़ी ट्रैक करें',
    tileTrackVanDesc: 'लाइव मैप और समय',
    tileNearbyBins: 'नजदीकी बिन',
    tileNearbyBinsDesc: 'गीला, सूखा और ई-वेस्ट',
    tileReportDumping: 'रिपोर्ट करें',
    tileReportDumpingDesc: 'कचरा डंपिंग बताएं',
    tileAskAssistant: 'सफ़ाई रथ से पूछें',
    tileAskAssistantDesc: 'वॉइस और टेक्स्ट मदद',
    tileInitiatives: 'सरकारी पहल',
    tileInitiativesDesc: 'PMC और स्वच्छ अभियान',
    tileSettings: 'सेटिंग्स',
    tileSettingsDesc: 'अलर्ट और सुगमता',
    navHome: 'होम',
    navBins: 'बिन',
    navMap: 'मैप',
    navAsk: 'पूछें',
    navMore: 'अधिक',
    quickSearchPlaceholder: 'स्टॉप या स्क्रीन खोजें...',
    searchTitle: 'त्वरित खोज',
    searchNoResults: 'कोई स्टॉप या स्क्रीन नहीं मिली।',
    myStopLabel: 'मेरा स्टॉप',
    startDemoVan: 'डेमो गाड़ी शुरू करें',
    stopDemoVan: 'डेमो गाड़ी रोकें',
    showBinsOnMap: 'मैप पर बिन दिखाएं',
    driverNoticeBanner: 'ड्राइवर सूचना',
    noActiveRouteHint:
      'गाड़ी अभी रुकी हुई है। कोथरूड से एफसी रोड रूट देखने के लिए डेमो गाड़ी शुरू करें।',
    binFilterAll: 'सभी',
    binFilterGeneral: 'सामान्य',
    binFilterWet: 'गीला',
    binFilterDry: 'सूखा',
    binFilterEwaste: 'ई-वेस्ट',
    findNearestBtn: 'नजदीकी बिन खोजें',
    usingGps: 'आपका लाइव GPS उपयोग हो रहा है',
    usingStopFallback: 'आपका चुना हुआ स्टॉप उपयोग हो रहा है',
    openDirections: 'दिशा-निर्देश',
    driverConsoleTitle: 'ड्राइवर कंसोल',
    driverConsoleSub: 'नागरिकों के लिए गाड़ी का लाइव GPS साझा करें।',
    goLiveGps: 'लाइव जाएं (GPS)',
    simulateGps: 'GPS सिम्युलेट करें',
    stopBroadcast: 'रोकें',
    wakeLockActive: 'स्क्रीन वेक लॉक सक्रिय है',
    wakeLockTip: 'गाड़ी चलाते समय स्क्रीन चालू रखें और बैटरी सेवर बंद रखें।',
    delayNoteTitle: 'देरी या रूट सूचना भेजें',
    delayPresets: [
      'नल स्टॉप ट्रैफिक के कारण 10 मिनट देरी होगी',
      '5 मिनट में गुडलक चौक पहुंच रहे हैं',
      'गाड़ी भर गई है — 15 मिनट में वापस आएंगे',
    ],
    customNotePlaceholder: 'हिंदी, मराठी या अंग्रेजी में संदेश लिखें...',
    sendNoteBtn: 'सूचना भेजें',
    recordVoiceNote: 'वॉइस नोट रिकॉर्ड करें',
    stopRecording: 'रोकें और अनुवाद करें',
    clearNoteBtn: 'सूचना हटाएं',
    askTitle: 'सफ़ाई रथ से पूछें',
    askSub: 'कचरा पृथक्करण, गाड़ी का समय या नजदीकी बिन पूछें।',
    askPlaceholder: 'डेक्कन के पास पुरानी बैटरी कहाँ डालें?',
    askSend: 'पूछें',
    askMicHold: 'आवाज़ से पूछें',
    listenBtn: 'सुनें',
    stopListenBtn: 'रोकें',
    askPrompts: [
      'सबसे नजदीकी ई-वेस्ट बिन कहाँ है?',
      'गाड़ी मेरे स्टॉप पर कब आएगी?',
      'सैनिटरी कचरा अलग कैसे दें?',
    ],
    initiativesTitle: 'सरकार क्या कर रही है',
    initiativesSub: 'पुणे और महाराष्ट्र की ताज़ा स्वच्छता पहल और जुड़ने के तरीके।',
    refreshBtn: 'रीफ्रेश',
    cooldownMsg: 'हाल ही में रीफ्रेश किया गया। मैनुअल रीफ्रेश 1 घंटे बाद खुलेगा।',
    whatYouCanDo: 'आप सफाई में कैसे मदद कर सकते हैं',
    howToJoinLabel: 'जुड़ने का तरीका',
    exploreEventsCta: 'पुणे सफाई अभियान देखें',
    officialSource: 'आधिकारिक स्रोत',
    eventsTitle: 'पुणे स्वच्छता अभियान और कार्यक्रम',
    eventsSub: 'पुणे में नदी सफाई, टेकड़ी प्लॉगिंग और मोहल्ला स्वच्छता अभियानों से जुड़ें।',
    tileEvents: 'स्वच्छता अभियान',
    tileEventsDesc: 'पुणे ड्राइव से जुड़ें',
    navEvents: 'अभियान',
    driverLiveMapTitle: 'आपका लाइव ड्राइवर मैप',
    driverCenterMap: 'मेरी लोकेशन पर आएं',
    driverNextStop: 'अगला स्टॉप',
    eventFilterAll: 'सभी',
    eventFilterNeighborhood: 'मोहल्ला सफाई',
    eventFilterRiver: 'नदी सफाई',
    eventFilterHill: 'टेकड़ी प्लॉगिंग',
    eventFilterEwaste: 'ई-वेस्ट कैंप',
    eventFilterAwareness: 'कार्यशाला',
    joinEventBtn: 'अभियान से जुड़ें',
    joinedEventBtn: 'जुड़ चुके हैं',
    volunteersJoined: 'स्वयंसेवक जुड़े',
    whatToBringLabel: 'साथ लाएं',
    meetingPointLabel: 'मिलने का स्थान',
    govtBackedLabel: 'PMC / सरकारी पहल',
    hostEventBtn: 'नया सफाई अभियान जोड़ें',
    hostEventTitle: 'पुणे मोहल्ला सफाई अभियान शुरू करें',
    hostEventSubmit: 'अभियान प्रकाशित करें',
    reportTitle: 'अवैध कचरा रिपोर्ट करें',
    reportSub: 'गंदी जगह पिन करें ताकि वार्ड टीम सफाई कर सके।',
    reportSignInPrompt:
      'लोकेशन-टैग रिपोर्ट सबमिट करने के लिए Google से साइन इन करें।',
    reportAreaLabel: 'इलाका / लैंडमार्क',
    reportCategoryLabel: 'कचरा श्रेणी',
    reportDescLabel: 'विवरण',
    useCurrentGps: 'वर्तमान GPS जोड़ें',
    submitReport: 'रिपोर्ट भेजें',
    myReportsTitle: 'मेरी रिपोर्ट्स',
    noReportsYet: 'अभी तक कोई रिपोर्ट नहीं भेजी गई है।',
    statusPending: 'लंबित',
    statusInProgress: 'कार्य प्रगति पर',
    statusResolved: 'हल हो गया',
    wardAdminTitle: 'वार्ड एडमिन कंसोल',
    demoAdminBanner: 'केवल पढ़ने हेतु डेमो एडमिन पूर्वावलोकन।',
    adminNoteLabel: 'टीम नोट',
    saveStatusBtn: 'अपडेट करें',
    settingsTitle: 'अलर्ट और सुगमता',
    profileSection: 'प्रोफाइल और स्टॉप',
    displayNameLabel: 'नाम',
    saveProfileBtn: 'सेटिंग्स सहेजें',
    alertsSection: 'आगमन और संदेश अलर्ट',
    voiceAlertsToggle: 'आवाज़ अलर्ट और ड्राइवर संदेश सुनें',
    alertSpeedLabel: 'आवाज़ की गति',
    speedSlow: 'धीमी',
    speedNormal: 'सामान्य',
    alertThresholdLabel: 'अलर्ट समय सीमा (मिनट)',
    testAlertBtn: 'टेस्ट अलर्ट चलाएं',
    accessibilitySection: 'डिस्प्ले और सुगमता',
    darkModeLabel: 'डार्क मोड',
    textSizeLabel: 'टेक्स्ट का आकार',
    highContrastLabel: 'हाई कॉन्ट्रास्ट',
    readableFontLabel: 'पठनीय फ़ॉन्ट',
    reduceMotionLabel: 'मोशन कम करें',
    languageLabel: 'भाषा',
    deleteDataBtn: 'सहेजा गया क्लाउड डेटा हटाएं',
    deleteConfirmMsg: 'क्लाउड प्रोफाइल डेटा हटा दिया गया।',
    quotaWarningPrefix: 'Google Maps कोटा सीमा समाप्त हो गई।',
    quotaWarningLink: 'गाइड देखें',
    profileTitle: 'मेरा प्रोफाइल',
    profileSub: 'अपनी पहचान, नजदीकी स्टॉप और भाषा यहां से बदलें।',
    tileProfile: 'प्रोफाइल',
    tileProfileDesc: 'खाता, स्टॉप और भूमिका',
    navProfile: 'प्रोफाइल',
    navConsole: 'कंसोल',
    navSettings: 'सेटिंग्स',
    accountTypeLabel: 'खाता प्रकार',
    googleAccountLabel: 'Google खाता',
    guestAccountLabel: 'अतिथि सत्र',
    govtDriverAccountLabel: 'सत्यापित सरकारी ड्राइवर',
    vehicleIdLabel: 'नियत गाड़ी',
    openSettingsBtn: 'अलर्ट और सुगमता सेटिंग्स',
    openMyReportsBtn: 'मेरी रिपोर्ट्स देखें',
    autoReadNotesLabel: 'ड्राइवर के संदेश अपने आप पढ़कर सुनाए जाते हैं।',
    readAloudBtn: 'सुनें',
    faqTitle: 'सबसे ज़्यादा पूछे जाने वाले सवाल',
    faqSub: 'पुणे कचरा संग्रहण, बिन और सफ़ाई रथ से जुड़े तुरंत उत्तर।',
    askTabAi: 'सहायक से पूछें',
    askTabFaq: 'सामान्य सवाल (Q&A)',
    faqItems: [
      {
        q: 'पुणे में गीला, सूखा और सैनिटरी कचरा अलग कैसे रखें?',
        a: 'रसोई का बचा भोजन और छिलके हरे (गीले) बिन में, साफ कागज-प्लास्टिक नीले (सूखे) बिन में रखें। सैनिटरी कचरे को अखबार में लपेटकर उस पर स्पष्ट लाल बिंदु (Red Dot) बनाकर अलग दें।',
      },
      {
        q: 'कोथरूड से एफसी रोड रूट पर गाड़ी कितने बजे आती है?',
        a: 'सुबह की गाड़ी लगभग 07:30 कर्वे स्टैच्यू, 07:45 नल स्टॉप मेट्रो, 08:00 गरवारे कॉलेज, 08:15 गुडलक चौक, 08:30 भांडारकर रोड और 08:45 प्रभात रोड पहुंचती है।',
      },
      {
        q: 'पुरानी बैटरी, चार्जर और ई-वेस्ट कहां डालें?',
        a: 'नजदीकी बिन पेज पर ई-वेस्ट फ़िल्टर चुनकर गरवारे कॉलेज मेट्रो एंट्री या लॉ कॉलेज रोड स्थित ई-वेस्ट बॉक्स में डालें; सामान्य सूखे कचरे में न मिलाएं।',
      },
      {
        q: 'अगर गाड़ी लेट हो या भर जाए तो कैसे पता चलेगा?',
        a: 'ड्राइवर जैसे ही सूचना भेजता है, होम और मैप पर अलर्ट दिखता है और आवाज़ अलर्ट चालू होने पर सफ़ाई रथ आपकी चुनी हुई भाषा में संदेश पढ़कर सुनाता है।',
      },
      {
        q: 'अवैध कचरा डंपिंग की शिकायत कैसे दर्ज करें?',
        a: 'रिपोर्ट करें पेज खोलें, Google से साइन इन करें, वर्तमान GPS जोड़ें से जगह पिन करें और श्रेणी चुनकर वार्ड टीम को भेजें।',
      },
      {
        q: 'क्या रोज़ की गाड़ी निर्माण मलबा या बड़ी टहनियां ले जाती है?',
        a: 'नहीं, दैनिक घंटागाड़ी केवल अलग किया हुआ घरेलू गीला और सूखा कचरा ले जाती है। निर्माण मलबे के लिए वार्ड सफाई अनुरोध या PMC बल्क पिकअप सेवा का उपयोग करें।',
      },
    ],
  },
};
