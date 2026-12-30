import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  // Read persisted language preference from localStorage, default to Kannada ('kn')
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('ksm_lang');
        if (saved && ['en', 'kn', 'sa', 'te'].includes(saved)) {
          return saved;
        }
      }
    } catch (e) {
      // Ignore localStorage errors
    }
    return 'kn';
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = currentLanguage;
    }
  }, [currentLanguage]);

  const changeLanguage = (langCode) => {
    if (['en', 'kn', 'sa', 'te'].includes(langCode)) {
      setCurrentLanguage(langCode);
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem('ksm_lang', langCode);
        }
      } catch (e) {
        // Ignore localStorage errors
      }
    }
  };

  const translations = {
    // =========================================================================
    // KANNADA (ಕನ್ನಡ) — Primary Official Peetham Language
    // =========================================================================
    kn: {
      // Navigation
      home: 'ಮುಖಪುಟ',
      aboutNav: 'ಶ್ರೀಮಠದ ಬಗ್ಗೆ',
      activities: 'ಕಾರ್ಯಕ್ರಮಗಳು',
      announcements: 'ಘೋಷಣೆಗಳು',
      activitiesAndAnnouncements: 'ಕಾರ್ಯಕ್ರಮಗಳು & ಪ್ರಕಟಣೆಗಳು',
      mediaNav: 'ಮಾಧ್ಯಮ',
      contact: 'ಸಂಪರ್ಕ',
      adminPanel: 'ನಿರ್ವಾಹಕ ಫಲಕ',
      donationNav: 'ಕಾಣಿಕೆ / ಇ-ಸೇವೆ',
      searchLabel: 'ಹುಡುಕಿ',
      searchPlaceholder: 'ಕಾರ್ಯಕ್ರಮಗಳು, ಪ್ರಕಟಣೆಗಳನ್ನು ಹುಡುಕಿ...',

      // Hero / Masthead
      heroTitle: 'ಶ್ರೀ ಕೋಲಾರ ಶೃಂಗೇರಿ ಶಂಕರ ಮಠ',
      heroSubtitle: 'ಕೋಲಾರ ಶೃಂಗೇರಿ ಶ್ರೀಶಂಕರ ಮಠ',
      heroDescription: 'ಆದಿ ಶಂಕರಾಚಾರ್ಯರ ಉಪದೇಶಗಳನ್ನು ಸಂರಕ್ಷಿಸುವ ಮತ್ತು ಪ್ರಸಾರ ಮಾಡುವ ಪವಿತ್ರ ಸಂಸ್ಥೆ. ದಕ್ಷಿಣಾಮ್ನಾಯ ಶೃಂಗೇರಿ ಶ್ರೀಶಾರದಾ ಪೀಠದ ದಿವ್ಯ ಪರಂಪರೆ.',
      topBarWelcome: 'ದಕ್ಷಿಣಾಮ್ನಾಯ ಶೃಂಗೇರಿ ಶ್ರೀಶಾರದಾ ಪೀಠಮ್ ಶಾಖಾ ಮಠ',

      // Darshan Timings & Status
      darshanOpen: 'ದರ್ಶನ ಲಭ್ಯವಿದೆ',
      darshanClosed: 'ಪೂಜಾ ವಿಧಿವಿಧಾನಗಳಿಗಾಗಿ ಬಾಗಿಲು ಮುಚ್ಚಿದೆ',
      darshanClosesAt1230: 'ಮಧ್ಯಾಹ್ನ 12:30 ರವರೆಗೆ ದರ್ಶನ',
      darshanClosesAt830: 'ರಾತ್ರಿ 8:30 ರವರೆಗೆ ದರ್ಶನ',
      nextDarshanPrefix: 'ಮುಂದಿನ ದರ್ಶನ: ',
      morningDarshan: 'ಬೆಳಗಿನ ದರ್ಶನ',
      mahamangalarathi: 'ಮಹಾಮಂಗಳಾರತಿ',
      eveningDarshan: 'ಸಂಜೆಯ ದರ್ಶನ',
      morningDarshanTime: '08:00 AM – 12:30 PM',
      mahamangalarathiTime: '12:00 PM & 08:00 PM',
      eveningDarshanTime: '06:00 PM – 08:30 PM',

      // Quick Actions
      onlineSeva: 'ಕಾಣಿಕೆ / ಇ-ಸೇವೆ',
      onlineSevaSub: 'ಆನ್‌ಲೈನ್ ಸೇವಾ ಬುಕಿಂಗ್',
      spiritualActivities: 'ಧಾರ್ಮಿಕ ಕಾರ್ಯಕ್ರಮಗಳು',
      spiritualActivitiesSub: 'ಪೂಜೆಗಳು & ಉತ್ಸವಗಳು',
      muttAnnouncements: 'ವಿಶೇಷ ಪ್ರಕಟಣೆಗಳು',
      muttAnnouncementsSub: 'ಮಠದ ಸುತ್ತೋಲೆಗಳು',
      visitContact: 'ಮಠದ ವಿಳಾಸ & ಸಂಪರ್ಕ',
      visitContactSub: 'ದರ್ಶನಕ್ಕೆ ಭೇಟಿ ನೀಡಿ',

      // Sacred Shloka
      sacredShloka: '॥ ॐ ಶ್ರೀ ಶಾರದಾಂಬಾ ಪ್ರಸನ್ನ ॐ ॥',

      // Heritage Section
      heritageTitle: 'ಶ್ರೀಮಠದ ಪರಿಚಯ',
      heritageSubtitle: 'ಕೋಲಾರ ಶೃಂಗೇರಿ ಶ್ರೀ ಶಂಕರ ಮಠ — ದಕ್ಷಿಣಾಮ್ನಾಯ ಶೃಂಗೇರಿ ಶ್ರೀ ಶಾರದಾ ಪೀಠದ ಶಾಖಾ ಮಠ',
      heritageIntro: 'ಕೋಲಾರ ಶೃಂಗೇರಿ ಶ್ರೀ ಶಂಕರ ಮಠವು 1928 ರಲ್ಲಿ ಶ್ರೀ ಆದಿ ಶಂಕರಾಚಾರ್ಯರ ಪೂಜ್ಯ ಪರಂಪರೆಯ ದಿವ್ಯ ಆಶೀರ್ವಾದದೊಂದಿಗೆ ಸ್ಥಾಪಿತವಾಯಿತು.',

      // Milestones
      milestonesHeading: 'ಪವಿತ್ರ ಇತಿಹಾಸ ಮತ್ತು ಪ್ರಮುಖ ಮೈಲಿಗಲ್ಲುಗಳು',
      m1928Title: 'ಮಠದ ಸ್ಥಾಪನೆ',
      m1928Desc: 'ಶ್ರೀ ಆದಿ ಶಂಕರಾಚಾರ್ಯರ ಪೂಜ್ಯ ಪರಂಪರೆಯ ದಿವ್ಯ ಆಶೀರ್ವಾದದೊಂದಿಗೆ 1928 ರಲ್ಲಿ ಸ್ಥಾಪಿತವಾಯಿತು.',
      m1930Title: 'ಶ್ರೀ ಶಂಕರಾಚಾರ್ಯ ಪ್ರತಿಷ್ಠಾಪನೆ',
      m1930Desc: '1930 ರಲ್ಲಿ ಪವಿತ್ರ ಶಂಕರಾಚಾರ್ಯ ಪ್ರತಿಷ್ಠಾಪನೆಯನ್ನು ನೆರವೇರಿಸಿ ಮಠಕ್ಕೆ ಭದ್ರ ಆಧ್ಯಾತ್ಮಿಕ ಬುನಾದಿಯನ್ನು ಹಾಕಲಾಯಿತು.',
      m1965Title: 'ಶ್ರೀ ಶಾರದಾಂಬಾ ಪ್ರತಿಷ್ಠಾ ಕುಂಭಾಭಿಷೇಕ',
      m1965Desc: '1965 ರಲ್ಲಿ ಆವಣಿ ಮಠದ ಪರಮಪೂಜ್ಯ ಶ್ರೀ ಅಭಿನವೋದಂಡ ವಿದ್ಯಾರಣ್ಯಭಾರತೀ ಮಹಾಸ್ವಾಮೀಜಿಯವರು ಶ್ರೀ ಶಾರದಾಂಬೆಯ ಪ್ರತಿಷ್ಠಾ ಕುಂಭಾಭಿಷೇಕವನ್ನು ನೆರವೇರಿಸಿ ಮಠದ ಆವರಣವನ್ನು ಮತ್ತಷ್ಟು ಪಾವನಗೊಳಿಸಿದರು.',
      m2019Title: 'ಶೃಂಗೇರಿ ಶಾರದಾ ಪೀಠದ ಮಾರ್ಗದರ್ಶನ',
      m2019Desc: '2019 ರಲ್ಲಿ ಮಠವನ್ನು ಔಪಚಾರಿಕವಾಗಿ ಪೂಜ್ಯ ಶೃಂಗೇರಿ ಶಾರದಾ ಪೀಠದ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ತರಲಾಯಿತು, ಇದರಿಂದ ಮೂಲ ಆಧ್ಯಾತ್ಮಿಕ ಪರಂಪರೆಯೊಂದಿಗಿನ ಸಂಬಂಧ ಮತ್ತಷ್ಟು ಬಲಗೊಂಡಿತು.',
      mPresentTitle: 'ಧರ್ಮಾಧಿಕಾರಿ (ಶಾಖಾ ಮುಖ್ಯಸ್ಥರು)',
      mPresentDesc: 'ಪ್ರಸ್ತುತ ಶ್ರೀ ರಾಮಕೃಷ್ಣ ಜೆ. ಎನ್. ಅವರು ಕೋಲಾರ ಶ್ರೀಮಠದ ಧರ್ಮಾಧಿಕಾರಿಗಳಾಗಿ (ಶಾಖಾ ಮುಖ್ಯಸ್ಥರು) ಸೇವೆ ಸಲ್ಲಿಸುತ್ತಿದ್ದಾರೆ.',

      // Weekly Programs
      programsHeading: 'ಶ್ರೀಮಠದ ಚಟುವಟಿಕೆಗಳು',
      programsIntro: 'ಶ್ರೀಮಠವು ಸನಾತನ ಧರ್ಮದ ಸಂರಕ್ಷಣೆ ಮತ್ತು ಪ್ರಚಾರಕ್ಕೆ ಸಮರ್ಪಿತವಾದ ಧಾರ್ಮಿಕ ಹಾಗೂ ಸಾಂಸ್ಕೃತಿಕ ಚಟುವಟಿಕೆಗಳ ಚೈತನ್ಯಶೀಲ ಕೇಂದ್ರವಾಗಿದೆ.',
      discoursesTitle: 'ಆಧ್ಯಾತ್ಮಿಕ ಪ್ರವಚನಗಳು',
      discoursesSchedule: 'ನಿಯಮಿತ ಪ್ರವಚನ',
      discoursesDesc: 'ವಿದ್ವಾಂಸರಿಂದ ಧರ್ಮ ಮತ್ತು ಅದ್ವೈತ ವೇದಾಂತದ ಕುರಿತು ನಿಯಮಿತವಾಗಿ ಪ್ರವಚನಗಳನ್ನು ನಡೆಸಲಾಗುತ್ತದೆ.',
      stotraTitle: 'ಸ್ತೋತ್ರ ತರಗತಿಗಳು',
      stotraSchedule: 'ಪ್ರತಿ ಗುರುವಾರ',
      stotraDesc: 'ಪವಿತ್ರ ಸ್ತೋತ್ರಗಳು ಮತ್ತು ಶ್ರೀ ಶಂಕರರ ತತ್ವಶಾಸ್ತ್ರವನ್ನು ಕಲಿಸುವುದರ ಮೇಲೆ ಕೇಂದ್ರೀಕೃತವಾಗಿದೆ.',
      sanskritTitle: 'ಸಂಸ್ಕೃತ ತರಗತಿಗಳು',
      sanskritSchedule: 'ಪ್ರತಿ ಶನಿವಾರ ಮತ್ತು ಭಾನುವಾರ – ಸಂಜೆ',
      sanskritDesc: 'ಎಲ್ಲಾ ವಯೋಮಾನದವರಲ್ಲಿ ಸಂಸ್ಕೃತದ ಅಧ್ಯಯನ ಮತ್ತು ದೈನಂದಿನ ಬಳಕೆಯನ್ನು ಪ್ರೋತ್ಸಾಹಿಸಲಾಗುತ್ತದೆ.',

      // Vision
      visionTitle: 'ದೃಷ್ಟಿಕೋನ',
      visionLead: 'ಕೋಲಾರ ಶ್ರೀಮಠವು ಈ ಕೆಳಗಿನವುಗಳ ದೀಪಸ್ತಂಭವಾಗಿ ಮುಂದುವರಿದಿದೆ:',
      visionDesc: 'ಇದು ಅದ್ವೈತ ವೇದಾಂತದ ಶಾಶ್ವತ ಉಪದೇಶಗಳನ್ನು ಎತ್ತಿಹಿಡಿಯುತ್ತಾ ಭಕ್ತಿ, ಅರಿವು ಮತ್ತು ಸಮುದಾಯದ ಪಾಲ್ಗೊಳ್ಳುವಿಕೆಯನ್ನು ಬೆಳೆಸುತ್ತದೆ.',
      vLearning: 'ಆಧ್ಯಾತ್ಮಿಕ ಕಲಿಕೆ',
      vSanskrit: 'ಸಂಸ್ಕೃತ ಪ್ರಚಾರ',
      vCulture: 'ಸಾಂಸ್ಕೃತಿಕ ಪುನರುತ್ಥಾನ',

      // 4 Pillars
      p1Title: 'ಜಗದ್ಗುರು ಪರಂಪರೆ',
      p1Desc: 'ಜಗದ್ಗುರು ಶ್ರೀ ಆದಿ ಶಂಕರಾಚಾರ್ಯರ ಮತ್ತು ಶೃಂಗೇರಿ ಜಗದ್ಗುರುಗಳ ಪಾವನ ಪರಂಪರೆಯ ಪೂಜ್ಯ ಗೌರವ.',
      p2Title: 'ನಿತ್ಯ ಪೂಜೆ & ಸೇವೆಗಳು',
      p2Desc: 'ದೈನಂದಿನ ವೈದಿಕ ವಿಧಿವಿಧಾನಗಳು, ಪಂಚಾಮೃತ ಅಭಿಷೇಕ, ಚಂದ್ರಮೌಳೀಶ್ವರ ಪೂಜೆ ಮತ್ತು ಮಹಾಮಂಗಳಾರತಿ.',
      p3Title: 'ಅನ್ನದಾನ ಮಹಾದಾನ',
      p3Desc: 'ಮಠಕ್ಕೆ ಆಗಮಿಸುವ ಸದ್ಭಕ್ತರಿಗೆ, ಸಾಧಕರಿಗೆ ಶ್ರದ್ಧೆಯಿಂದ ನಿತ್ಯ ಅನ್ನಪ್ರಸಾದ ವಿನಿಯೋಗ.',
      p4Title: 'ವೇದ & ಸಂಸ್ಕೃತ',
      p4Desc: 'ಸಾಂಪ್ರದಾಯಿಕ ವೇದಾಧ್ಯಯನ, ಸ್ತೋತ್ರ ಪಠಣ ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಪ್ರವಚನಗಳ ಪ್ರೋತ್ಸಾಹ.',

      // Seva Banner
      sevaBannerTitle: 'ಆನ್‌ಲೈನ್ ಸೇವಾ ಸಮರ್ಪಣೆ & ಕಾಣಿಕೆ',
      sevaBannerDesc: 'ದೈನಂದಿನ ಪೂಜೆಗಳು, ವಿಶೇಷ ಅರ್ಚನೆ, ಅಭಿಷೇಕ ಮತ್ತು ಅನ್ನದಾನ ಸೇವೆಗಳಲ್ಲಿ ವಿಶ್ವದ ಯಾವುದೇ ಮೂಲೆಯಿಂದ ಭಾಗವಹಿಸಿ. ತಕ್ಷಣವೇ ಅಧಿಕೃತ ದ್ವಿಭಾಷಾ ಡಿಜಿಟಲ್ ರಶೀದಿಯನ್ನು ಪಡೆಯಿರಿ.',
      bookSevaBtn: 'ಇ-ಸೇವೆ ಸಲ್ಲಿಸಿ →',
      contactOfficeBtn: 'ಮಠದ ಕಚೇರಿ ಸಂಪರ್ಕ',

      // Activities & Announcements
      activitiesTitle: 'ಧಾರ್ಮಿಕ ಕಾರ್ಯಕ್ರಮಗಳು',
      activitiesSub: 'ಮುಂಬರುವ ಉತ್ಸವಗಳು, ಹವನಗಳು ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಆಚರಣೆಗಳು',
      viewAllActivities: 'ಎಲ್ಲಾ ಕಾರ್ಯಕ್ರಮಗಳನ್ನು ವೀಕ್ಷಿಸಿ →',
      noActivities: 'ಪ್ರಸ್ತುತ ಯಾವುದೇ ಕಾರ್ಯಕ್ರಮಗಳು ಯೋಜಿಸಲಾಗಿಲ್ಲ.',
      noActivitiesSub: 'ಮುಂದಿನ ಪೂಜಾ ಕಾರ್ಯಕ್ರಮಗಳ ವಿವರಗಳು ಶೀಘ್ರದಲ್ಲೇ ಪ್ರಕಟವಾಗಲಿವೆ.',

      // Announcements & Important Notices
      announcementsTitle: 'ವಿಶೇಷ ಪ್ರಕಟಣೆಗಳು',
      announcementsSub: 'ಮಠದ ಸುತ್ತೋಲೆಗಳು, ಸೇವಾ ವೇಳಾಪಟ್ಟಿ ಮತ್ತು ಮುಖ್ಯ ಸೂಚನೆಗಳು',
      viewAllAnnouncements: 'ಎಲ್ಲಾ ಪ್ರಕಟಣೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ →',
      noAnnouncements: 'ಪ್ರಸ್ತುತ ಯಾವುದೇ ಹೊಸ ಪ್ರಕಟಣೆಗಳಿಲ್ಲ.',
      noAnnouncementsSub: 'ಹೊಸ ಸುತ್ತೋಲೆಗಳು ಇಲ್ಲಿ ಪ್ರಕಟಗೊಳ್ಳಲಿವೆ.',
      importantNoticesTitle: 'ಮುಖ್ಯ ಸೂಚನೆಗಳು',
      importantNoticesSub: 'ತುರ್ತು ಪ್ರಕಟಣೆಗಳು, ಸುತ್ತೋಲೆಗಳು ಮತ್ತು ಜ್ಞಾಪನೆಗಳು',
      viewAllNotices: 'ಎಲ್ಲಾ ಸೂಚನೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ',
      noNotices: 'ಪ್ರಸ್ತುತ ಯಾವುದೇ ಮುಖ್ಯ ಸೂಚನೆಗಳಿಲ್ಲ.',
      priorityUrgent: 'ತುರ್ತು',
      priorityImportant: 'ಪ್ರಮುಖ',
      priorityGeneral: 'ಸಾಮಾನ್ಯ',
      pinnedNotice: 'ಪಿನ್ ಮಾಡಲಾಗಿದೆ',
      activitiesAnnouncementsTitle: 'ಕಾರ್ಯಕ್ರಮಗಳು ಮತ್ತು ಪ್ರಕಟಣೆಗಳು',
      activitiesAnnouncementsSub: 'ಧಾರ್ಮಿಕ ಉತ್ಸವಗಳು, ಮಠದ ಚಟುವಟಿಕೆಗಳು ಮತ್ತು ಅಧಿಕೃತ ಸುತ್ತೋಲೆಗಳು',
      filterAll: 'ಎಲ್ಲಾ',
      filterActivities: 'ಕಾರ್ಯಕ್ರಮಗಳು',
      filterAnnouncements: 'ಪ್ರಕಟಣೆಗಳು',
      noFeedItems: 'ಈ ವಿಭಾಗದಲ್ಲಿ ಪ್ರಸ್ತುತ ಯಾವುದೇ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.',
      noFeedItemsSub: 'ಹೊಸ ಕಾರ್ಯಕ್ರಮಗಳು ಮತ್ತು ಪ್ರಕಟಣೆಗಳು ಶೀಘ್ರದಲ್ಲೇ ಇಲ್ಲಿ ಪ್ರಕಟವಾಗಲಿವೆ.',

      // Common
      readDetails: 'ವಿವರಗಳನ್ನು ಓದಿ →',
      close: 'ಮುಚ್ಚಿ',
      loading: 'ಮಾಹಿತಿ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
      error: 'ವಿಷಯವನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ.',
      retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
      date: 'ದಿನಾಂಕ',
      title: 'ಶೀರ್ಷಿಕೆ',
      attachedMedia: 'ಲಗತ್ತಿಸಲಾದ ದಾಖಲೆಗಳು & ಚಿತ್ರಗಳು',
      openNewTab: 'ಹೊಸ ಪುಟದಲ್ಲಿ ತೆರೆಯಿರಿ',
      pdfDoc: 'PDF ದಾಖಲೆ',
      modalDateRange: 'ದಿನಾಂಕ',
      modalTimings: 'ಸಮಯ',
      modalVenue: 'ಸ್ಥಳ',
      modalParticipate: 'ಸೇವೆಯಲ್ಲಿ ಪಾಲ್ಗೊಳ್ಳಿ / ದೇಣಿಗೆ',

      // Footer
      quickLinks: 'ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು',
      darshanTimings: 'ದರ್ಶನದ ಸಮಯ',
      contactUs: 'ಸಂಪರ್ಕಿಸಿ',
      footerAbout: 'ಕೋಲಾರ ಶೃಂಗೇರಿ ಶ್ರೀಶಂಕರ ಮಠವು ಜಗದ್ಗುರು ಶ್ರೀ ಆದಿ ಶಂಕರಾಚಾರ್ಯರಿಂದ ಸ್ಥಾಪಿತವಾದ ಅದ್ವೈತ ವೇದಾಂತ ಪರಂಪರೆಯನ್ನು ಎತ್ತಿಹಿಡಿಯುವ ಪವಿತ್ರ ಸಂಸ್ಥೆಯಾಗಿದೆ. ಸನಾತನ ಧರ್ಮ, ವೇದಾಧ್ಯಯನ ಮತ್ತು ಸಮಾಜ ಕಲ್ಯಾಣಕ್ಕೆ ಸಮರ್ಪಿತವಾಗಿದೆ.',
      installApp: 'ಮೊಬೈಲ್ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ',
      installAppShort: 'ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್',
      installAppSub: 'ತ್ವರಿತ ದರ್ಶನ, ಪಂಚಾಂಗ ಮತ್ತು ಇ-ಸೇವೆಗಳಿಗಾಗಿ ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ಗೆ ಸೇರಿಸಿ.',
      installBtn: 'ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ'
    },

    // =========================================================================
    // ENGLISH
    // =========================================================================
    en: {
      // Navigation
      home: 'Home',
      aboutNav: 'About Srimath',
      activities: 'Activities',
      announcements: 'Announcements',
      activitiesAndAnnouncements: 'Activities & Announcements',
      mediaNav: 'Media',
      contact: 'Contact',
      adminPanel: 'Admin Panel',
      donationNav: 'Donation / Seva',
      searchLabel: 'Search',
      searchPlaceholder: 'Search activities & notices...',

      // Hero / Masthead
      heroTitle: 'Kolar Sringeri Sri Shankara Math',
      heroSubtitle: 'Branch of Dakshinamnaya Sri Sharada Peetham, Sringeri',
      heroDescription: 'A sacred institution dedicated to preserving and propagating the Advaita Vedanta teachings of Adi Shankaracharya and the rich spiritual heritage of Dakshinamnaya Sri Sharada Peetham, Sringeri.',
      topBarWelcome: 'Branch of Dakshinamnaya Sri Sharada Peetham, Sringeri',

      // Darshan Timings & Status
      darshanOpen: 'Sanctum Open for Darshan',
      darshanClosed: 'Sanctum Closed for Rituals',
      darshanClosesAt1230: 'Open until 12:30 PM',
      darshanClosesAt830: 'Open until 08:30 PM',
      nextDarshanPrefix: 'Next Darshan: ',
      morningDarshan: 'Morning Darshan',
      mahamangalarathi: 'Mahamangalarathi',
      eveningDarshan: 'Evening Darshan',
      morningDarshanTime: '08:00 AM – 12:30 PM',
      mahamangalarathiTime: '12:00 PM & 08:00 PM',
      eveningDarshanTime: '06:00 PM – 08:30 PM',

      // Quick Actions
      onlineSeva: 'Online Seva & Donation',
      onlineSevaSub: 'Digital Devotee Sevas',
      spiritualActivities: 'Spiritual Activities',
      spiritualActivitiesSub: 'Pooja & Utsavas',
      muttAnnouncements: 'Mutt Announcements',
      muttAnnouncementsSub: 'Circulars & Notices',
      visitContact: 'Visit & Contact Us',
      visitContactSub: 'Temple Address & Timings',

      // Sacred Shloka
      sacredShloka: '॥ ॐ Sri Sharadamba Prasanna ॐ ॥',

      // Heritage Section
      heritageTitle: 'About the Srimath',
      heritageSubtitle: 'Kolar Sringeri Sri Shankara Math — Branch of Dakshinamnaya Sri Sharada Peetham, Sringeri',
      heritageIntro: 'Kolar Sringeri Sri Shankara Math was established in 1928 with the divine blessings of the revered lineage (parampara) of Adi Shankaracharya.',

      // Milestones
      milestonesHeading: 'Sacred Historical Milestones & Lineage',
      m1928Title: 'Establishment of the Math',
      m1928Desc: 'Kolar Sringeri Sri Shankara Math was established in 1928 with the divine blessings of the revered lineage (parampara) of Adi Shankaracharya.',
      m1930Title: 'Shankaracharya Pratishthapana',
      m1930Desc: 'In 1930, the sacred Shankaracharya Pratishthapana was performed, laying a strong spiritual foundation for the Math.',
      m1965Title: 'Sri Sharadamba Pratishtha Kumbhabhisheka',
      m1965Desc: 'Later, in 1965, Paramapujya Sri Abhinavodanda Vidyaranyabharathi Mahaswamiji of Avani Math conducted the Pratishtha Kumbhabhisheka of Sri Sharadamba, further sanctifying the premises.',
      m2019Title: 'Sringeri Sharada Peetham Guidance',
      m2019Desc: 'In 2019, the Math was formally brought under the guidance of the esteemed Sringeri Sharada Peetham, strengthening its connection with the main spiritual lineage.',
      mPresentTitle: 'Dharmadhikari (Branch Head)',
      mPresentDesc: 'At present, Sri Ramakrishna J. N. serves as the Dharmadhikari (Branch Head) of the Kolar Srimath.',

      // Weekly Programs
      programsHeading: 'Activities at the Srimath',
      programsIntro: 'The Srimath is a vibrant center for Dharmika and cultural activities, dedicated to preserving and propagating Sanatana Dharma.',
      discoursesTitle: 'Spiritual Discourses',
      discoursesSchedule: 'Regular Talks',
      discoursesDesc: 'Regular talks by learned scholars on Dharma and Advaita Vedanta are conducted.',
      stotraTitle: 'Stotra Classes',
      stotraSchedule: 'Every Thursday',
      stotraDesc: 'Focused on teaching the sacred hymns and the philosophy of Sri Shankara.',
      sanskritTitle: 'Sanskrit Classes',
      sanskritSchedule: 'Every Saturday & Sunday – Evening',
      sanskritDesc: 'Promoting the study and everyday usage of Sanskrit among all age groups.',

      // Vision
      visionTitle: 'Vision',
      visionLead: 'Kolar Srimath continues to stand as a beacon of:',
      visionDesc: 'It fosters devotion, awareness, and community engagement while upholding the timeless teachings of Advaita Vedanta.',
      vLearning: 'Spiritual learning',
      vSanskrit: 'Sanskrit propagation',
      vCulture: 'Cultural revival',

      // 4 Pillars
      p1Title: 'Jagadguru Tradition',
      p1Desc: 'Revering the sacred lineage of Jagadguru Sri Adi Shankaracharya and the reigning Sringeri Pontiffs.',
      p2Title: 'Nitya Pooja & Sevas',
      p2Desc: 'Daily Vedic rituals, Panchamrutha Abhisheka, Chandramouleshwara Pooja, and evening Mahamangalarathi.',
      p3Title: 'Annadanam Mahadan',
      p3Desc: 'Nitya Mahaprasadam served with devotion to visiting pilgrims, students, and devotees.',
      p4Title: 'Veda & Samskrita',
      p4Desc: 'Fostering traditional Vedic learning, Sanskrit recitation, and cultural discourses.',

      // Seva Banner
      sevaBannerTitle: 'Online Seva Booking & Devotee Kaanike',
      sevaBannerDesc: 'Participate in daily sanctum rituals, special archana, panchamrutha abhisheka, and sacred Annadanam from anywhere in the world. Receive instant official bilingual digital receipts.',
      bookSevaBtn: 'Book Online Seva →',
      contactOfficeBtn: 'Contact Mutt Office',

      // Activities & Announcements
      activitiesTitle: 'Spiritual Activities',
      activitiesSub: 'Upcoming celebrations, havans, and cultural festivals',
      viewAllActivities: 'View All Activities →',
      noActivities: 'No activities currently scheduled.',
      noActivitiesSub: 'Check back soon for upcoming celebrations and festivals.',

      // Announcements & Important Notices
      announcementsTitle: 'Important Notices',
      announcementsSub: 'Timely circulars, seva schedules, and mutt notifications',
      viewAllAnnouncements: 'View All Announcements →',
      noAnnouncements: 'No active announcements currently.',
      noAnnouncementsSub: 'Important circulars will be published here.',
      importantNoticesTitle: 'Important Notices',
      importantNoticesSub: 'Priority circulars, urgent updates & reminders',
      viewAllNotices: 'View All Notices',
      noNotices: 'No priority notices at this time.',
      priorityUrgent: 'Urgent',
      priorityImportant: 'Important',
      priorityGeneral: 'General',
      pinnedNotice: 'Pinned',
      activitiesAnnouncementsTitle: 'Activities & Announcements',
      activitiesAnnouncementsSub: 'Sacred celebrations, institutional initiatives, and official circulars',
      filterAll: 'All',
      filterActivities: 'Activities',
      filterAnnouncements: 'Announcements',
      noFeedItems: 'No items currently available in this category.',
      noFeedItemsSub: 'Upcoming activities and official notices will appear here.',

      // Common
      readDetails: 'Read Details →',
      close: 'Close',
      loading: 'Loading sacred content...',
      error: 'Unable to load content. Please check your connection.',
      retry: 'Retry Connection',
      date: 'Date',
      title: 'Title',
      attachedMedia: 'Attached Media & Documents',
      openNewTab: 'Open in New Tab',
      pdfDoc: 'PDF Document',
      modalDateRange: 'Date',
      modalTimings: 'Timings',
      modalVenue: 'Venue',
      modalParticipate: 'Participate / Book Seva',

      // Footer
      quickLinks: 'Quick Links',
      darshanTimings: 'Darshan Timings',
      contactUs: 'Contact Us',
      footerAbout: 'Kolar Sringeri SriShankara Mutt is a sacred institution adhering to the pure Vedic tradition established by Jagadguru Sri Adi Shankaracharya, dedicated to spiritual wisdom, dharma, and community welfare.',
      installApp: 'Install Mobile App',
      installAppShort: 'Get App',
      installAppSub: 'Add to your home screen for quick Darshan, Panchangam & Seva access.',
      installBtn: 'Install'
    },

    // =========================================================================
    // SANSKRIT (संस्कृतम्)
    // =========================================================================
    sa: {
      // Navigation
      home: 'गृहम्',
      aboutNav: 'श्रीमठपरिचयः',
      activities: 'कार्यक्रमाः',
      announcements: 'घोषणाः',
      activitiesAndAnnouncements: 'कार्यक्रमाः घोषणाश्च',
      mediaNav: 'माध्यमम्',
      contact: 'सम्पर्कः',
      adminPanel: 'प्रशासकीयफलकम्',
      donationNav: 'समर्पणम् / ई-सेवा',
      searchLabel: 'अन्वेषणम्',
      searchPlaceholder: 'कार्यक्रमान् सूचनाः च अन्विष्यताम्...',

      // Hero / Masthead
      heroTitle: 'श्री कोलार शृङ्गेरी शङ्करमठः',
      heroSubtitle: 'दक्षिणाम्नाय शृङ्गेरी श्रीशारदापीठस्य शाखा',
      heroDescription: 'आदिशङ्कराचार्यस्य अद्वैतवेदान्तोपदेशानां दक्षिणाम्नाय शृङ्गेरी श्रीशारदापीठस्य च दिव्यपरम्परायाः संरक्षणाय समर्पितं पवित्रं संस्थानम्।',
      topBarWelcome: 'दक्षिणाम्नाय शृङ्गेरी श्रीशारदापीठस्य शाखा',

      // Darshan Timings & Status
      darshanOpen: 'दर्शनं लभ्यते',
      darshanClosed: 'पूजाविधेः कृते पिहितम्',
      darshanClosesAt1230: 'मध्याह्न १२:३० पर्यन्तम्',
      darshanClosesAt830: 'रात्रौ ०८:३० पर्यन्तम्',
      nextDarshanPrefix: 'अग्रिमदर्शनम्: ',
      morningDarshan: 'प्रातः दर्शनम्',
      mahamangalarathi: 'महामङ्गलारती',
      eveningDarshan: 'सायं दर्शनम्',
      morningDarshanTime: '०८:०० AM – १२:३० PM',
      mahamangalarathiTime: '१२:०० PM & ०८:०० PM',
      eveningDarshanTime: '०६:०० PM – ०८:३० PM',

      // Quick Actions
      onlineSeva: 'ई-सेवा तथा समर्पणम्',
      onlineSevaSub: 'आन्तर्जालिकसेवा',
      spiritualActivities: 'धार्मिककार्यक्रमाः',
      spiritualActivitiesSub: 'पूजा उत्सवाश्च',
      muttAnnouncements: 'मठस्य घोषणाः',
      muttAnnouncementsSub: 'विशेषाः सूचकाः',
      visitContact: 'सम्पर्कः तथा वासः',
      visitContactSub: 'मठस्य सङ्केतः',

      // Sacred Shloka
      sacredShloka: '॥ ॐ श्री शारदाम्बा प्रसन्ना ॐ ॥',

      // Heritage Section
      heritageTitle: 'श्रीमठस्य परिचयः',
      heritageSubtitle: 'कोलार शृङ्गेरी श्रीशङ्करमठः — दक्षिणाम्नाय शृङ्गेरी श्रीशारदापीठस्य शाखा',
      heritageIntro: 'कोलार शृङ्गेरी श्री शङ्कर मठः १९२८ तमे वर्षे श्री आदिशङ्कराचार्याणां पूज्यपरम्परायाः दिव्याशीर्वादेन संस्थापितः।',

      // Milestones
      milestonesHeading: 'पवित्राः ऐतिहासिकाः सोपानाः',
      m1928Title: 'मठस्य संस्थापनम्',
      m1928Desc: '१९२८ तमे वर्षे श्री आदिशङ्कराचार्याणां पूज्यपरम्परायाः दिव्याशीर्वादेन स्थापितः।',
      m1930Title: 'श्रीशङ्कराचार्य प्रतिष्ठापनम्',
      m1930Desc: '१९३० तमे वर्षे पवित्रं शङ्कराचार्यप्रतिष्ठापनं कृत्वा मठस्य दृढः आध्यात्मिकः आधारः स्थापितः।',
      m1965Title: 'श्रीशारदाम्बा प्रतिष्ठा कुम्भाभिषेकः',
      m1965Desc: '१९६५ तमे वर्षे अवणिमठस्य परमपूज्यैः श्री अभिनवोदण्डविद्यारण्यभारतीमहास्वामिभिः श्रीशारदाम्बायाः प्रतिष्ठाकुम्भाभिषेकः कृतः।',
      m2019Title: 'शृङ्गेरीशारदापीठस्य मार्गदर्शनम्',
      m2019Desc: '२०१९ तमे वर्षे मठः औपचारिकरूपेण शृङ्गेरीशारदापीठस्य मार्गदर्शने आनीतः, येन मूलपरम्परया सह सम्बन्धः दृढीकृतः।',
      mPresentTitle: 'धर्माधिकारी (शाखाप्रमुखः)',
      mPresentDesc: 'साम्प्रतं श्री रामकृष्ण जे. एन्. महोदयाः कोलारश्रीमठस्य धर्माधिकारिरूपेण सेवां कुर्वन्ति।',

      // Weekly Programs
      programsHeading: 'श्रीमठे कार्यक्रमाः',
      programsIntro: 'श्रीमठः सनातनधर्मस्य संरक्षणाय प्रचाराय च समर्पितं धार्मिक-सांस्कृतिककार्यक्रमाणां जीवन्तं केन्द्रं वर्तते।',
      discoursesTitle: 'आध्यात्मिकप्रवचनानि',
      discoursesSchedule: 'नियतप्रवचनम्',
      discoursesDesc: 'विद्वद्भिः धर्मे अद्वैतवेदान्ते च नियततया प्रवचनानि आयोज्यन्ते।',
      stotraTitle: 'स्तोत्रकक्षाः',
      stotraSchedule: 'प्रतिगुरुवासरम्',
      stotraDesc: 'पवित्रस्तोत्राणां श्रीशङ्करदर्शनस्य च शिक्षणाय समर्पिताः।',
      sanskritTitle: 'संस्कृतकक्षाः',
      sanskritSchedule: 'प्रतिशनि-रविवासरं सायम्',
      sanskritDesc: 'सर्वेषु वयोगणेषु संस्कृतस्य अध्ययनं दैनन्दिनव्यवहारं च प्रोत्साहयति।',

      // Vision
      visionTitle: 'दृष्टिकोणः',
      visionLead: 'कोलारश्रीमठः एतेषां दीपस्तम्भवत् प्रकाशते:',
      visionDesc: 'अद्वैतवेदान्तस्य शाश्वतोपदेशान् धारयन् भक्तिं, जागरूकतां, समाजसहभागितां च संवर्धयति।',
      vLearning: 'आध्यात्मिकशिक्षणम्',
      vSanskrit: 'संस्कृतप्रचारः',
      vCulture: 'सांस्कृतिकपुनरुत्थानम्',

      // 4 Pillars
      p1Title: 'जगद्गुरुपरम्परा',
      p1Desc: 'जगद्गुरु श्री आदिशङ्कराचार्याणां तथा शृङ्गेरीपीठाधीशानां परम्परायाः नमनम्।',
      p2Title: 'नित्यपूजा तथा सेवाः',
      p2Desc: 'दैनिकवैदिकविधयः, पञ्चामृताभिषेकः, चन्द्रमौलीश्वरपूजा, महामङ्गलारती च।',
      p3Title: 'अन्नदानं महादानम्',
      p3Desc: 'मठमागतानां भक्तानां विद्यार्थिनां च कृते नित्यमहाप्रसादवितरणम्।',
      p4Title: 'वेदः तथा संस्कृतम्',
      p4Desc: 'पारम्परिकवेदशिक्षणं स्तोत्रपठनं तथा सांस्कृतिकप्रवचनानि।',

      // Seva Banner
      sevaBannerTitle: 'ई-सेवापञ्जीकरणं तथा भक्तसमर्पणम्',
      sevaBannerDesc: 'नित्यपूजासु अन्नदाने च कुत्रापि स्थित्वा भागं गृह्णन्तु। तत्क्षणमेव आधिकारिकं डिजिटल-पावतीपत्रं प्राप्नुवन्तु।',
      bookSevaBtn: 'ई-सेवा समर्प्यताम् →',
      contactOfficeBtn: 'मठकार्यालयसम्पर्कः',

      // Activities & Announcements
      activitiesTitle: 'साम्प्रतिकानि धार्मिककार्याणि',
      activitiesSub: 'आगामिनः उत्सवाः हवनानि च',
      viewAllActivities: 'सर्वाणि कार्याणि पश्यन्तु →',
      noActivities: 'साम्प्रतं कोऽपि कार्यक्रमः नास्ति।',
      noActivitiesSub: 'शीघ्रमेव नूतनविवरणानि प्रकाश्यन्ते।',

      // Announcements & Important Notices
      announcementsTitle: 'महत्वपूर्णाः घोषणाः',
      announcementsSub: 'मठस्य परिपत्राणि सेवासारिण्यश्च',
      viewAllAnnouncements: 'सर्वाः घोषणाः पश्यन्तु →',
      noAnnouncements: 'साम्प्रतं कोऽपि घोषणा नास्ति।',
      noAnnouncementsSub: 'नूतनाः सूचकाः अत्र आगमिष्यन्ति।',
      importantNoticesTitle: 'प्रमुखसूचनाः',
      importantNoticesSub: 'तत्कालसूचनाः मठपरिपत्राणि च',
      viewAllNotices: 'सर्वाः सूचनाः पश्यन्तु',
      noNotices: 'साम्प्रतं कापि प्रमुखसूचना नास्ति।',
      priorityUrgent: 'अत्यावश्यकम्',
      priorityImportant: 'महत्त्वपूर्णम्',
      priorityGeneral: 'सामान्यम्',
      pinnedNotice: 'स्थापितम्',
      activitiesAnnouncementsTitle: 'कार्यक्रमाः घोषणाश्च',
      activitiesAnnouncementsSub: 'धार्मिकोत्सवाः, मठकार्यक्रमाः, आधिकारिकपरिपत्राणि च',
      filterAll: 'सर्वम्',
      filterActivities: 'कार्यक्रमाः',
      filterAnnouncements: 'घोषणाः',
      noFeedItems: 'अस्मिन् विभागे साम्प्रतं किमपि नास्ति।',
      noFeedItemsSub: 'आगामिनः कार्यक्रमाः सूचनाश्च अत्र प्रकाश्यन्ते।',

      // Common
      readDetails: 'विवरणं पठन्तु →',
      close: 'पिदधतु',
      loading: 'विषयः आरोप्यते...',
      error: 'विषयं लोड् कर्तुं अशक्यम्।',
      retry: 'पुनः प्रयत्नः',
      date: 'दिनाङ्कः',
      title: 'शीर्षिका',
      attachedMedia: 'संलग्नानि चित्राणि तथा पत्राणि',
      openNewTab: 'नूतने विण्डोमध्ये उद्घाटयतु',
      pdfDoc: 'PDF पत्रम्',
      modalDateRange: 'दिनाङ्कः',
      modalTimings: 'समयः',
      modalVenue: 'स्थानम्',
      modalParticipate: 'सेवायां भागं भजन्तु / समर्पणम्',

      // Footer
      quickLinks: 'शीघ्रसम्पर्काः',
      darshanTimings: 'दर्शनसमयाः',
      contactUs: 'सम्पर्कं कुर्वन्तु',
      footerAbout: 'कोलार शङ्करमठः श्रीमदादिशङ्कराचार्यैः संस्थापितायाः अद्वैतपरम्परायाः पालने तत्परः पवित्रः मठः वर्तते। धर्मरक्षणाय समाजकल्याणाय च समर्पितः।',
      installApp: 'मोबाईल-ऐप स्थापयन्तु',
      installAppShort: 'ऐप स्थापयन्तु',
      installAppSub: 'शीघ्रदर्शनाय पञ्चाङ्गाय च गृहपटले स्थापयन्तु।',
      installBtn: 'स्थापयन्तु'
    },

    // =========================================================================
    // TELUGU (తెలుగు)
    // =========================================================================
    te: {
      // Navigation
      home: 'హోమ్',
      aboutNav: 'శ్రీమఠం గురించి',
      activities: 'కార్యక్రమాలు',
      announcements: 'ప్రకటనలు',
      activitiesAndAnnouncements: 'కార్యక్రమాలు & ప్రకటనలు',
      mediaNav: 'మీడియా',
      contact: 'సంప్రదింపులు',
      adminPanel: 'అడ్మిన్ ప్యానెల్',
      donationNav: 'కానుక / సేవ',
      searchLabel: 'వెతకండి',
      searchPlaceholder: 'కార్యక్రమాలు & ప్రకటనలు వెతకండి...',

      // Hero / Masthead
      heroTitle: 'శ్రీ కోలార శృంగేరి శంకర మఠం',
      heroSubtitle: 'దక్షిణామ్నాయ శృంగేరి శ్రీ శారదా పీఠం శాఖా మఠం',
      heroDescription: 'ఆది శంకరాచార్యుల అద్వైత వేదాంత ఉపదేశాలు మరియు దక్షిణామ్నాయ శృంగేరి శ్రీ శారదా పీఠం దివ్య పరంపరను పరిరక్షించే పవిత్ర సంస్థ.',
      topBarWelcome: 'దక్షిణామ్నాయ శృంగేరి శ్రీ శారదా పీఠం శాఖా మఠం',

      // Darshan Timings & Status
      darshanOpen: 'దర్శనం అందుబాటులో ఉంది',
      darshanClosed: 'పూజా కార్యక్రమాల కోసం మూసివేయబడింది',
      darshanClosesAt1230: 'మధ్యాహ్నం 12:30 వరకు దర్శనం',
      darshanClosesAt830: 'రాత్రి 08:30 వరకు దర్శనం',
      nextDarshanPrefix: 'తదుపరి దర్శనం: ',
      morningDarshan: 'ఉదయ దర్శనం',
      mahamangalarathi: 'మహా మంగళహారతి',
      eveningDarshan: 'సాయంత్ర దర్శనం',
      morningDarshanTime: '08:00 AM – 12:30 PM',
      mahamangalarathiTime: '12:00 PM & 08:00 PM',
      eveningDarshanTime: '06:00 PM – 08:30 PM',

      // Quick Actions
      onlineSeva: 'ఆన్‌లైన్ సేవ & కానుక',
      onlineSevaSub: 'డిజిటల్ సేవలు',
      spiritualActivities: 'ఆధ్యాత్మిక కార్యక్రమాలు',
      spiritualActivitiesSub: 'పూజలు & ఉత్సవాలు',
      muttAnnouncements: 'మఠం ప్రకటనలు',
      muttAnnouncementsSub: 'సర్క్యులర్లు & నోటీసులు',
      visitContact: 'సందర్శన & సంప్రదింపులు',
      visitContactSub: 'మఠం చిరునామా',

      // Sacred Shloka
      sacredShloka: '॥ ॐ శ్రీ శారదాంబా ప్రసన్న ॐ ॥',

      // Heritage Section
      heritageTitle: 'శ్రీమఠం పరిచయం',
      heritageSubtitle: 'కోలార శృంగేరి శ్రీ శంకర మఠం — దక్షిణామ్నాయ శృంగేరి శ్రీ శారదా పీఠం శాఖా మఠం',
      heritageIntro: 'కోలార శృంగేరి శ్రీ శంకర మఠం 1928 లో శ్రీ ఆది శంకరాచార్యుల పూజ్య పరంపర దివ్య ఆశీస్సులతో స్థాపించబడింది.',

      // Milestones
      milestonesHeading: 'పవిత్ర చరిత్ర మరియు ముఖ్య మైలురాళ్ళు',
      m1928Title: 'మఠం స్థాపన',
      m1928Desc: 'శ్రీ ఆది శంకరాచార్యుల పూజ్య పరంపర దివ్య ఆశీస్సులతో 1928 లో స్థాపించబడింది.',
      m1930Title: 'శ్రీ శంకరాచార్య ప్రతిష్ఠాపన',
      m1930Desc: '1930 లో పవిత్ర శంకరాచార్య ప్రతిష్ఠాపన జరిగి మఠానికి బలమైన ఆధ్యాత్మిక పునాది వేయబడింది.',
      m1965Title: 'శ్రీ శారదాంబ ప్రతిష్ఠా కుంభాభిషేకం',
      m1965Desc: '1965 లో అవణి మఠం పరమపూజ్య శ్రీ అభినవోదండ విద్యారణ్యభారతీ మహాస్వామీజీ శ్రీ శారదాంబ ప్రతిష్ఠా కుంభాభిషేకాన్ని నిర్వహించి ప్రాంగణాన్ని మరింత పవిత్రం చేశారు.',
      m2019Title: 'శృంగేరి శారదా పీఠం మార్గదర్శకత్వం',
      m2019Desc: '2019 లో మఠాన్ని అధికారికంగా శృంగేరి శారదా పీఠం మార్గదర్శకత్వంలోకి తీసుకువచ్చి, మూల ఆధ్యాత్మిక పరంపరతో సంబంధాన్ని మరింత బలోపేతం చేశారు.',
      mPresentTitle: 'ధర్మాధికారి (శాఖాధిపతి)',
      mPresentDesc: 'ప్రస్తుతం శ్రీ రామకృష్ణ జె. ఎన్. గారు కోలార శ్రీమఠం ధర్మాధికారిగా (శాఖాధిపతిగా) సేవలందిస్తున్నారు.',

      // Weekly Programs
      programsHeading: 'శ్రీమఠంలో కార్యక్రమాలు',
      programsIntro: 'శ్రీమఠం సనాతన ధర్మాన్ని పరిరక్షించడానికి మరియు ప్రచారం చేయడానికి అంకితమైన ధార్మిక, సాంస్కృతిక కార్యక్రమాల చైతన్యవంతమైన కేంద్రం.',
      discoursesTitle: 'ఆధ్యాత్మిక ప్రవచనాలు',
      discoursesSchedule: 'క్రమం తప్పని ప్రవచనాలు',
      discoursesDesc: 'పండితులచే ధర్మం మరియు అద్వైత వేదాంతంపై క్రమం తప్పకుండా ప్రవచనాలు నిర్వహించబడతాయి.',
      stotraTitle: 'స్తోత్ర తరగతులు',
      stotraSchedule: 'ప్రతి గురువారం',
      stotraDesc: 'పవిత్ర స్తోత్రాలు మరియు శ్రీ శంకరుల తత్వశాస్త్రాన్ని బోధించడంపై దృష్టి సారించబడుతుంది.',
      sanskritTitle: 'సంస్కృత తరగతులు',
      sanskritSchedule: 'ప్రతి శనివారం & ఆదివారం – సాయంత్రం',
      sanskritDesc: 'అన్ని వయసుల వారిలో సంస్కృత అధ్యయనం మరియు రోజువారీ వినియోగాన్ని ప్రోత్సహిస్తుంది.',

      // Vision
      visionTitle: 'లక్ష్యం',
      visionLead: 'కోలార శ్రీమఠం వీటికి వెలుగుదివ్వెగా నిలుస్తోంది:',
      visionDesc: 'అద్వైత వేదాంత శాశ్వత బోధనలను నిలబెడుతూ భక్తి, అవగాహన మరియు సమాజ భాగస్వామ్యాన్ని పెంపొందిస్తుంది.',
      vLearning: 'ఆధ్యాత్మిక విద్య',
      vSanskrit: 'సంస్కృత ప్రచారం',
      vCulture: 'సాంస్కృతిక పునరుజ్జీవనం',

      // 4 Pillars
      p1Title: 'జగద్గురు పరంపర',
      p1Desc: 'జగద్గురు శ్రీ ఆది శంకరాచార్యులు మరియు శృంగేరి జగద్గురువుల దివ్య పరంపరకు వందనం.',
      p2Title: 'నిత్య పూజలు & సేవలు',
      p2Desc: 'దైనందిన వైదిక పూజలు, పంచామృతాభిషేకం, చంద్రమౌళీశ్వర పూజ మరియు మంగళహారతి.',
      p3Title: 'అన్నదానం మహాదానం',
      p3Desc: 'విచ్చేసే భక్తులకు, విద్యార్థులకు భక్తితో నిత్య అన్నప్రసాద వితరణ.',
      p4Title: 'వేదం & సంస్కృతం',
      p4Desc: 'సాంప్రదాయ వేద విద్య, సంస్కృత శ్లోక పఠనం మరియు ఆధ్యాత్మిక ప్రవచనాలు.',

      // Seva Banner
      sevaBannerTitle: 'ఆన్‌లైన్ సేవా నమోదు & భక్తుల కానుక',
      sevaBannerDesc: 'నిత్య పూజలు, ప్రత్యేక అర్చనలు, అభిషేకాలు మరియు అన్నదాన సేవల్లో ఎక్కడి నుంచైనా పాల్గొనండి. తక్షణ అధికారిక డిజిటల్ రసీదును పొందండి.',
      bookSevaBtn: 'ఆన్‌లైన్ సేవ చేయండి →',
      contactOfficeBtn: 'మఠం కార్యాలయం',

      // Activities & Announcements
      activitiesTitle: 'ఆధ్యాత్మిక కార్యక్రమాలు',
      activitiesSub: 'రాబోయే ఉత్సవాలు, హోమాలు మరియు సాంస్కృతిక వేడుకలు',
      viewAllActivities: 'అన్ని కార్యక్రమాలను చూడండి →',
      noActivities: 'ప్రస్తుతం ఏ కార్యక్రమాలూ షెడ్యూల్ చేయబడలేదు.',
      noActivitiesSub: 'త్వరలోనే వివరాలు ప్రచురించబడతాయి.',

      // Announcements & Important Notices
      announcementsTitle: 'ముఖ్య ప్రకటనలు',
      announcementsSub: 'మఠం సర్క్యులర్లు, సేవా సమయాలు మరియు ముఖ్య సమాచారం',
      viewAllAnnouncements: 'అన్ని ప్రకటనలను చూడండి →',
      noAnnouncements: 'ప్రస్తుతం ఏ ప్రకటనలూ లేవు.',
      noAnnouncementsSub: 'ముఖ్య నవీకరణలు ఇక్కడ ప్రచురించబడతాయి.',
      importantNoticesTitle: 'ముఖ్యమైన సూచనలు',
      importantNoticesSub: 'అత్యవసర ప్రకటనలు, సర్క్యులర్లు మరియు రిమైండర్లు',
      viewAllNotices: 'అన్ని సూచనలు చూడండి',
      noNotices: 'ప్రస్తుతం ముఖ్యమైన సూచనలు ఏవీ లేవు.',
      priorityUrgent: 'అత్యవసరం',
      priorityImportant: 'ముఖ్యం',
      priorityGeneral: 'సాధారణం',
      pinnedNotice: 'పిన్ చేయబడింది',
      activitiesAnnouncementsTitle: 'కార్యక్రమాలు & ప్రకటనలు',
      activitiesAnnouncementsSub: 'ధార్మిక ఉత్సవాలు, మఠం కార్యక్రమాలు మరియు అధికారిక ప్రకటనలు',
      filterAll: 'అన్నీ',
      filterActivities: 'కార్యక్రమాలు',
      filterAnnouncements: 'ప్రకటనలు',
      noFeedItems: 'ఈ విభాగంలో ప్రస్తుతం సమాచారం అందుబాటులో లేదు.',
      noFeedItemsSub: 'రాబోయే కార్యక్రమాలు మరియు ప్రకటనలు ఇక్కడ ప్రచురించబడతాయి.',

      // Common
      readDetails: 'వివరాలు చదవండి →',
      close: 'మూసివేయి',
      loading: 'సమాచారం లోడ్ అవుతోంది...',
      error: 'సమాచారాన్ని లోడ్ చేయలేకపోయాము.',
      retry: 'మళ్లీ ప్రయత్నించండి',
      date: 'తేదీ',
      title: 'శీర్షిక',
      attachedMedia: 'జతచేసిన పత్రాలు & చిత్రాలు',
      openNewTab: 'కొత్త ట్యాబ్‌లో తెరవండి',
      pdfDoc: 'PDF పత్రం',
      modalDateRange: 'తేదీ',
      modalTimings: 'సమయం',
      modalVenue: 'వేదిక',
      modalParticipate: 'సేవలో పాల్గొనండి / విరాళం',

      // Footer
      quickLinks: 'త్వరిత లింకులు',
      darshanTimings: 'దర్శన సమయాలు',
      contactUs: 'మమ్మల్ని సంప్రదించండి',
      footerAbout: 'కోలార శృంగేరి శ్రీశంకర మఠం జగద్గురు శ్రీ ఆది శంకరాచార్యుల అద్వైత వేదాంత పరంపరను పరిరక్షించే పవిత్ర సంస్థ. సనాతన ధర్మం, వేద విద్య మరియు సమాజ సేవకు అంకితమైనది.',
      installApp: 'మొబైల్ యాప్ ఇన్‌స్టాల్ చేయండి',
      installAppShort: 'యాప్ డౌన్‌లోడ్',
      installAppSub: 'త్వరిత దర్శనం, పంచాంగం & సేవల కోసం హోమ్ స్క్రీన్‌కు జోడించండి.',
      installBtn: 'ఇన్‌స్టాల్'
    }
  };

  const t = (key) => {
    if (translations[currentLanguage] && translations[currentLanguage][key]) {
      return translations[currentLanguage][key];
    }
    if (translations.kn && translations.kn[key]) {
      return translations.kn[key];
    }
    if (translations.en && translations.en[key]) {
      return translations.en[key];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ currentLanguage, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export default LanguageContext;
