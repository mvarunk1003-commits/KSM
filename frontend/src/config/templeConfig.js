/**
 * Centralized Temple Configuration & Constants
 * Kolar Sringeri SriShankara Mutt
 * Branch of Dakshinamnaya Sringeri Sri Sharada Peetham
 */

export const TEMPLE_INFO = {
  name: 'Kolar Sringeri SriShankara Mutt',
  nameKannada: '॥ ಕೋಲಾರ ಶೃಂಗೇರಿ ಶ್ರೀಶಂಕರ ಮಠ ॥',
  lineage: 'Dakshinamnaya Sringeri Sri Sharada Peetham Branch',
  lineageKannada: '॥ ಶೃಂಗೇರಿ ಶ್ರೀಶಾರದಾ ಪೀಠಮ್ ಶಾಖಾ ಮಠ, ಕೋಲಾರ ॥',
  address: 'Kote, Kolar, Karnataka - 563101',
  addressFull: 'Kote, Kolar, Karnataka – 563101, India',
  phone: '+91 97310 40800',
  phoneFormatted: '+91 97310 40800',
  whatsapp: '+91 97310 40800',
  email: 'info@kolarshankaramutt.org',
  donationEmail: 'donations@kolarshankaramutt.org',
  officeHours: '9:00 AM – 6:00 PM',
  website: 'www.kolarshankaramutt.org',
  youtubeChannel: 'https://www.youtube.com/@Kolarshankaramata',
  youtubeHandle: '@Kolarshankaramata',
  sealImage: '/assets/temple_seal.png',
  bannerImage: '/assets/banner.png',
};

export const BANK_DETAILS = {
  accountName: 'ಶ್ರೀಶಂಕರ ಸೇವಾ ಟ್ರಸ್ಟ್, ಕೋಲಾರ',
  accountNumber: '0539101043618',
  ifsc: 'CNRB0000539',
  bankName: 'Canara Bank',
  bankNameKannada: 'ಕೆನರಾ ಬ್ಯಾಂಕ್',
  branch: 'Kolar Branch / ಕೋಲಾರ ಶಾಖೆ',
  merchantName: 'Kolar Sringeri SriShankara Mutt',
  acceptedModes: 'GPay · PhonePe · Paytm · BHIM · Net Banking',
  qrImage: '/assets/payment_qr.png',
};

export const SEVA_CATEGORIES = [
  'Daily & Nitya Sevas',
  'Annadanam & Vidya',
  'Festivals & Temple Upkeep',
];

export const SEVA_CATALOG = [
  {
    id: 'archana-ashtottara',
    category: 'Daily & Nitya Sevas',
    name: 'Archana & Ashtottara Seva',
    nameKannada: 'ಅರ್ಚನೆ ಮತ್ತು ಅಷ್ಟೋತ್ತರ ಸೇವೆ',
    description: 'Daily Vedic chanting and personal Sankalpam performed in the devotee’s name and Gothram.',
    schedule: 'Daily · Morning & Evening',
    amount: 101,
    purpose: 'Spiritual Programs',
  },
  {
    id: 'panchamrita-abhisheka',
    category: 'Daily & Nitya Sevas',
    name: 'Panchamrita Abhisheka',
    nameKannada: 'ಪಂಚಾಮೃತ ಅಭಿಷೇಕ',
    description: 'Sacred five-nectar abhisheka offered to Sri Sharadamba and Sri Chandramoulishwara Swamy.',
    schedule: 'Daily · 08:30 AM',
    amount: 501,
    purpose: 'Spiritual Programs',
  },
  {
    id: 'friday-alankara',
    category: 'Daily & Nitya Sevas',
    name: 'Friday Special Alankara & Kumkumarchana',
    nameKannada: 'ಶುಕ್ರವಾರ ವಿಶೇಷ ಅಲಂಕಾರ ಮತ್ತು ಕುಂಕುಮಾರ್ಚನೆ',
    description: 'Traditional floral alankara, Lalita Sahasranama kumkumarchana, and evening Maha Mangalarathi.',
    schedule: 'Every Friday · 06:30 PM',
    amount: 1001,
    purpose: 'Spiritual Programs',
  },
  {
    id: 'annadanam-seva',
    category: 'Annadanam & Vidya',
    name: 'Annadanam Prasada Seva',
    nameKannada: 'ನಿತ್ಯ ಅನ್ನದಾನ ಪ್ರಸಾದ ಸೇವೆ',
    description: 'Sponsor sanctified afternoon Anna Prasadam for visiting pilgrims, devotees, and Vedic students.',
    schedule: 'Daily · 12:30 PM',
    amount: 2501,
    purpose: 'Annadanam Seva',
  },
  {
    id: 'veda-pathashala',
    category: 'Annadanam & Vidya',
    name: 'Veda Pathashala & Vidya Dana',
    nameKannada: 'ವೇದ ಪಾಠಶಾಲೆ ಹಾಗೂ ವಿದ್ಯಾದಾನ',
    description: 'Support residential Vedic scholars, Sanskrit classes, and preservation of classical Advaita traditions.',
    schedule: 'Ongoing Patronage',
    amount: 5001,
    purpose: 'Educational Activities',
  },
  {
    id: 'general-kanike',
    category: 'Annadanam & Vidya',
    name: 'Sarva Seva / General Kanike',
    nameKannada: 'ಸರ್ವ ಸೇವೆ / ಸಾಮಾನ್ಯ ಕಾಣಿಕೆ',
    description: 'Sincere voluntary offering towards daily temple worship, community welfare, and religious initiatives.',
    schedule: 'All Days',
    amount: 501,
    purpose: 'General Donation',
  },
  {
    id: 'festival-utsava',
    category: 'Festivals & Temple Upkeep',
    name: 'Shankara Jayanti & Navaratri Utsava Seva',
    nameKannada: 'ಶಂಕರ ಜಯಂತಿ ಮತ್ತು ನವರಾತ್ರಿ ಉತ್ಸವ ಸೇವೆ',
    description: 'Participate in special Rudrabhisheka, Chandi Homa, and cultural programmes during major festivals.',
    schedule: 'Festival Days',
    amount: 5001,
    purpose: 'Special Ceremonies',
  },
  {
    id: 'temple-upkeep',
    category: 'Festivals & Temple Upkeep',
    name: 'Jeernoddhara & Temple Upkeep Fund',
    nameKannada: 'ಜೀರ್ಣೋದ್ಧಾರ ಮತ್ತು ಮಠದ ನಿರ್ವಹಣಾ ನಿಧಿ',
    description: 'Contribute towards sacred shrine preservation, oil lamps, and peaceful pilgrim amenities at the Mutt.',
    schedule: 'Permanent Upkeep Fund',
    amount: 10001,
    purpose: 'Temple Maintenance',
  },
];

const templeConfig = {
  TEMPLE_INFO,
  BANK_DETAILS,
  SEVA_CATEGORIES,
  SEVA_CATALOG,
};

export default templeConfig;

