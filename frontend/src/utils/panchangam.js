/**
 * Validated Astronomical Panchangam & Sandhya Kalam Calculator
 * Supports Kolar (default), preset cities, or device GPS coordinates.
 * Based on Jean Meeus solar/lunar algorithms + Lahiri Chitrapaksha Ayanamsha.
 */

export const DEFAULT_CITY = {
  id: 'kolar',
  name: 'Kolar, Karnataka',
  kn: 'ಕೋಲಾರ, ಕರ್ನಾಟಕ',
  sa: 'कोलारनगरम्, कर्णाटकम्',
  te: 'కోలార్, కర్ణాటక',
  lat: 13.1362,
  lon: 78.1291,
  tzOffsetMin: 330,
};

export const PANCHANGAM_CITIES = [
  DEFAULT_CITY,
  { id: 'sringeri', name: 'Sringeri, Karnataka', kn: 'ಶೃಂಗೇರಿ, ಕರ್ನಾಟಕ', sa: 'शृङ्गेरी, कर्णाटकम्', te: 'శృంగేరి, కర్ణాటక', lat: 13.4150, lon: 75.2547, tzOffsetMin: 330 },
  { id: 'bengaluru', name: 'Bengaluru, Karnataka', kn: 'ಬೆಂಗಳೂರು, ಕರ್ನಾಟಕ', sa: 'बेङ्गलूरु, कर्णाटकम्', te: 'బెంగళూరు, కర్ణాటక', lat: 12.9716, lon: 77.5946, tzOffsetMin: 330 },
  { id: 'mysuru', name: 'Mysuru, Karnataka', kn: 'ಮೈಸೂರು, ಕರ್ನಾಟಕ', sa: 'मैसूरु, कर्णाटकम्', te: 'మైసూరు, కర్ణాటక', lat: 12.2958, lon: 76.6394, tzOffsetMin: 330 },
  { id: 'mangaluru', name: 'Mangaluru, Karnataka', kn: 'ಮಂಗಳೂರು, ಕರ್ನಾಟಕ', sa: 'मङ्गलूरु, कर्णाटकम्', te: 'మంగళూరు, కర్ణాటక', lat: 12.9141, lon: 74.8560, tzOffsetMin: 330 },
  { id: 'shivamogga', name: 'Shivamogga, Karnataka', kn: 'ಶಿವಮೊಗ್ಗ, ಕರ್ನಾಟಕ', sa: 'शिवमोग्गा, कर्णाटकम्', te: 'శివమొగ్గ, కర్ణాటక', lat: 13.9299, lon: 75.5681, tzOffsetMin: 330 },
  { id: 'tumakuru', name: 'Tumakuru, Karnataka', kn: 'ತುಮಕೂರು, ಕರ್ನಾಟಕ', sa: 'तुमकूरु, कर्णाटकम्', te: 'తుమకూరు, కర్ణాటక', lat: 13.3379, lon: 77.1173, tzOffsetMin: 330 },
  { id: 'hubballi', name: 'Hubballi-Dharwad, KA', kn: 'ಹುಬ್ಬಳ್ಳಿ-ಧಾರವಾಡ, ಕರ್ನಾಟಕ', sa: 'हुब्बळ्ळी-धारवाड, कर्णाटकम्', te: 'హుబ్బళ్లి-ధార్వాడ్, కర్ణాటక', lat: 15.3647, lon: 75.1240, tzOffsetMin: 330 },
  { id: 'tirupati', name: 'Tirupati, Andhra Pradesh', kn: 'ತಿರುಪತಿ, ಆಂಧ್ರಪ್ರದೇಶ', sa: 'तिरुपतिः, आन्ध्रप्रदेशः', te: 'తిరుపతి, ఆంధ్రప్రదేశ్', lat: 13.6288, lon: 79.4192, tzOffsetMin: 330 },
  { id: 'chennai', name: 'Chennai, Tamil Nadu', kn: 'ಚೆನ್ನೈ, ತಮಿಳುನಾಡು', sa: 'चेन्नई, तमिऴ्नाडु', te: 'చెన్నై, తమిళనాడు', lat: 13.0827, lon: 80.2707, tzOffsetMin: 330 },
  { id: 'kanchipuram', name: 'Kanchipuram, Tamil Nadu', kn: 'ಕಾಂಚೀಪುರಂ, ತಮಿಳುನಾಡು', sa: 'काञ्चीपुरम्, तमिऴ्नाडु', te: 'కాంచీపురం, తమిళనాడు', lat: 12.8342, lon: 79.7036, tzOffsetMin: 330 },
  { id: 'kalady', name: 'Kalady, Kerala', kn: 'ಕಾಲಡಿ, ಕೇರಳ', sa: 'कालडी, केरलम्', te: 'కాలడి, కేరళ', lat: 10.1682, lon: 76.4388, tzOffsetMin: 330 },
  { id: 'hyderabad', name: 'Hyderabad, Telangana', kn: 'ಹೈದರಾಬಾದ್, ತೆಲಂಗಾಣ', sa: 'हैदराबाद, तेलङ्गाणा', te: 'హైదరాబాద్, తెలంగాణ', lat: 17.3850, lon: 78.4867, tzOffsetMin: 330 },
  { id: 'mumbai', name: 'Mumbai, Maharashtra', kn: 'ಮುಂಬೈ, ಮಹಾರಾಷ್ಟ್ರ', sa: 'मुम्बई, महाराष्ट्रम्', te: 'ముంబై, మహారాష్ట్ర', lat: 19.0760, lon: 72.8777, tzOffsetMin: 330 },
  { id: 'delhi', name: 'New Delhi', kn: 'ನವದೆಹಲಿ', sa: 'नवदेहली', te: 'న్యూఢిల్లీ', lat: 28.6139, lon: 77.2090, tzOffsetMin: 330 },
  { id: 'varanasi', name: 'Varanasi, Uttar Pradesh', kn: 'ವಾರಣಾಸಿ, ಉತ್ತರ ಪ್ರದೇಶ', sa: 'वाराणसी, उत्तरप्रदेशः', te: 'వారణాసి, ఉత్తర ప్రదేశ్', lat: 25.3176, lon: 82.9739, tzOffsetMin: 330 },
];

const IST_OFFSET_MIN = 330; // +05:30
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

const normDeg = (deg) => ((deg % 360) + 360) % 360;

const VARA_NAMES = {
  en: ['Ravivara (Sunday)', 'Somavara (Monday)', 'Mangalavara (Tuesday)', 'Budhavara (Wednesday)', 'Guruvara (Thursday)', 'Shukravara (Friday)', 'Shanivara (Saturday)'],
  kn: ['ಭಾನುವಾರ (ರವಿ)', 'ಸೋಮವಾರ (ಸೋಮ)', 'ಮಂಗಳವಾರ (ಮಂಗಳ)', 'ಬುಧವಾರ (ಬುಧ)', 'ಗುರುವಾರ (ಗುರು)', 'ಶುಕ್ರವಾರ (ಶುಕ್ರ)', 'ಶನಿವಾರ (ಶನಿ)'],
  sa: ['रविवासरः', 'सोमवासरः', 'मङ्गलवासरः', 'बुधवासरः', 'गुरुवासरः', 'शुक्रवासरः', 'शनिवासरः'],
  te: ['ఆదివారం (రవి)', 'సోమవారం (సోమ)', 'మంగళవారం (మంగళ)', 'బుధవారం (బుధ)', 'గురువారం (గురు)', 'శುక్రవారం (శుక్ర)', 'శనివారం (శని)'],
};

const PAKSHA_NAMES = {
  en: { shukla: 'Shukla Paksha', krishna: 'Krishna Paksha' },
  kn: { shukla: 'ಶುಕ್ಲ ಪಕ್ಷ', krishna: 'ಕೃಷ್ಣ ಪಕ್ಷ' },
  sa: { shukla: 'शुक्लपक्षः', krishna: 'कृष्णपक्षः' },
  te: { shukla: 'శుక్ల పక్షం', krishna: 'కృష్ణ పక్షం' },
};

const TITHI_BASE = {
  en: ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'],
  kn: ['ಪ್ರತಿಪದ', 'ದ್ವಿತೀಯಾ', 'ತೃತೀಯಾ', 'ಚತುರ್ಥಿ', 'ಪಂಚಮಿ', 'ಷಷ್ಠಿ', 'ಸಪ್ತಮಿ', 'ಅಷ್ಟಮಿ', 'ನವಮಿ', 'ದಶಮಿ', 'ಏಕಾದಶಿ', 'ದ್ವಾದಶಿ', 'ತ್ರಯೋದಶಿ', 'ಚತುರ್ದಶಿ'],
  sa: ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी'],
  te: ['పాడ్యమి', 'విదియ', 'తదియ', 'చవితి', 'పంచమి', 'షష్ఠి', 'సప్తమి', 'అష్టమి', 'నవమి', 'దశమి', 'ఏకాదశి', 'ద్వాదశి', 'త్రయోదశి', 'చతుర్దశి'],
};

const TITHI_15 = {
  en: { purnima: 'Pournami', amavasya: 'Amavasya' },
  kn: { purnima: 'ಹುಣ್ಣಿಮೆ', amavasya: 'ಅಮಾವಾಸ್ಯೆ' },
  sa: { purnima: 'पूर्णिमा', amavasya: 'अमावास्या' },
  te: { purnima: 'పౌర్ణమి', amavasya: 'అమావాస్య' },
};

const NAKSHATRA_NAMES = {
  en: [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
    'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
  ],
  kn: [
    'ಅಶ್ವಿನಿ', 'ಭರಣಿ', 'ಕೃತ್ತಿಕಾ', 'ರೋಹಿಣಿ', 'ಮೃಗಶಿರಾ', 'ಆರ್ದ್ರಾ', 'ಪುನರ್ವಸು', 'ಪುಷ್ಯ', 'ಆಶ್ಲೇಷ',
    'ಮಘಾ', 'ಪೂರ್ವ ಫಲ್ಗುಣಿ', 'ಉತ್ತರ ಫಲ್ಗುಣಿ', 'ಹಸ್ತ', 'ಚಿತ್ರಾ', 'ಸ್ವಾತಿ', 'ವಿಶಾಖ', 'ಅನುರಾಧ', 'ಜ್ಯೇಷ್ಠ',
    'ಮೂಲ', 'ಪೂರ್ವಾಷಾಢ', 'ಉತ್ತರಾಷಾಢ', 'ಶ್ರವಣ', 'ಧನಿಷ್ಠ', 'ಶತಭಿಷ', 'ಪೂರ್ವಾಭಾದ್ರ', 'ಉತ್ತರಾಭಾದ್ರ', 'ರೇವತಿ',
  ],
  sa: [
    'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिराः', 'आर्द्रा', 'पुनर्वसुः', 'पुष्यः', 'आश्लेषा',
    'मघा', 'पूर्वफल्गुनी', 'उत्तरफल्गुनी', 'हस्तः', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
    'मूलम्', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवणः', 'धनिष्ठा', 'शतभिषा', 'पूर्वभाद्रपदा', 'उत्तरभाद्रपदा', 'रेवती',
  ],
  te: [
    'అశ్విని', 'భరణి', 'కృత్తిక', 'రోహిణి', 'మృగశిర', 'ఆర్ద్ర', 'పునర్వసు', 'పుష్యమి', 'ఆశ్లేష',
    'మఖ', 'పుబ్బ', 'ఉత్తర', 'హస్త', 'చిత్త', 'స్వాతి', 'విశాఖ', 'అనూరాధ', 'జ్యేష్ఠ',
    'మూల', 'పూర్వాషాఢ', 'ఉత్తరాషాఢ', 'శ్రవణం', 'ధనిష్ఠ', 'శతభిషం', 'పూర్వాభాద్ర', 'ఉత్తరాభాద్ర', 'రేవతి',
  ],
};

// 1-indexed eighth-of-day slots (Sun=0 .. Sat=6)
const RAHU_SLOT = [8, 2, 7, 5, 6, 4, 3];
const YAMAGANDA_SLOT = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_SLOT = [7, 6, 5, 4, 3, 2, 1];

export function toJulianDay(date) {
  return date.getTime() / 86400000 + 2440587.5;
}

function sunPosition(T) {
  const L0 = normDeg(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = normDeg(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const Mrad = M * DEG2RAD;
  const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);
  const trueLon = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const appLon = normDeg(trueLon - 0.00569 - 0.00478 * Math.sin(omega * DEG2RAD));
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(omega * DEG2RAD);
  const decl = Math.asin(mathSinDeg(eps) * mathSinDeg(appLon));
  const y = Math.tan((eps / 2) * DEG2RAD) ** 2;
  const L0rad = L0 * DEG2RAD;
  const eotRad =
    y * Math.sin(2 * L0rad) -
    2 * e * Math.sin(Mrad) +
    4 * e * y * Math.sin(Mrad) * Math.cos(2 * L0rad) -
    0.5 * y * y * Math.sin(4 * L0rad) -
    1.25 * e * e * Math.sin(2 * Mrad);
  const eotMin = 4 * eotRad * RAD2DEG;
  return { appLon, decl, eotMin };
}

function mathSinDeg(deg) {
  return Math.sin(deg * DEG2RAD);
}

function moonLongitude(T) {
  const Lp = normDeg(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
  const D = normDeg(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * DEG2RAD;
  const M = normDeg(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * DEG2RAD;
  const Mp = normDeg(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * DEG2RAD;
  const F = normDeg(93.2720950 + 483202.0175233 * T - 0.0036539 * T * T) * DEG2RAD;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;

  const sigmaL =
    6288774 * Math.sin(Mp) +
    1274027 * Math.sin(2 * D - mpSafe(Mp)) +
    658314 * Math.sin(2 * D) +
    213618 * Math.sin(2 * Mp) -
    185116 * E * Math.sin(M) -
    114332 * Math.sin(2 * F) +
    58793 * Math.sin(2 * D - 2 * Mp) +
    57066 * E * Math.sin(2 * D - M - Mp) +
    53322 * Math.sin(2 * D + Mp) +
    45758 * E * Math.sin(2 * D - M) -
    40923 * E * Math.sin(M - Mp) -
    34720 * Math.sin(D) -
    30383 * E * Math.sin(M + Mp) +
    15327 * Math.sin(2 * D - 2 * F) -
    12528 * Math.sin(Mp + 2 * F) +
    10980 * Math.sin(Mp - 2 * F) +
    10675 * Math.sin(4 * D - Mp) +
    10034 * Math.sin(3 * Mp) +
    8548 * Math.sin(4 * D - 2 * Mp) -
    7888 * E * Math.sin(2 * D + M - Mp);

  return normDeg(Lp + sigmaL / 1000000);
}

function mpSafe(v) {
  return v;
}

function formatMinutes(totalMinutes) {
  const mins = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
}

function formatRange(startMin, endMin) {
  return `${formatMinutes(startMin)} – ${formatMinutes(endMin)}`;
}

function formatSlotRange(sunriseMin, segLen, slotOneBased) {
  const start = sunriseMin + (slotOneBased - 1) * segLen;
  const end = sunriseMin + slotOneBased * segLen;
  return formatRange(start, end);
}

export function getPanchangam(now = new Date(), lang = 'en', location = {}) {
  const localeKey = ['kn', 'en', 'sa', 'te'].includes(lang) ? lang : 'en';
  const lat = Number.isFinite(Number(location.lat)) ? Number(location.lat) : DEFAULT_CITY.lat;
  const lon = Number.isFinite(Number(location.lon)) ? Number(location.lon) : DEFAULT_CITY.lon;
  const tzOffsetMin = Number.isFinite(Number(location.tzOffsetMin))
    ? Number(location.tzOffsetMin)
    : IST_OFFSET_MIN;

  const localMs = now.getTime() + tzOffsetMin * 60000;
  const localDate = new Date(localMs);

  const year = localDate.getUTCFullYear();
  const month = localDate.getUTCMonth();
  const day = localDate.getUTCDate();
  const weekday = localDate.getUTCDay(); // 0=Sun..6=Sat

  // Local solar noon UTC approximation for sunrise/sunset
  const noonUtcMs = Date.UTC(year, month, day, 12, 0, 0) - tzOffsetMin * 60000;
  const Tnoon = (toJulianDay(new Date(noonUtcMs)) - 2451545.0) / 36525.0;
  const solarNoon = sunPosition(Tnoon);

  const latRad = lat * DEG2RAD;
  const zenithRad = 90.833 * DEG2RAD;
  const cosHA =
    (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(solarNoon.decl)) /
    (Math.cos(latRad) * Math.cos(solarNoon.decl));
  const clampedCosHA = Math.max(-1, Math.min(1, cosHA));
  const haDeg = Math.acos(clampedCosHA) * RAD2DEG;

  const solarNoonMin = 720 - 4 * lon - solarNoon.eotMin + tzOffsetMin;
  const sunriseMin = solarNoonMin - 4 * haDeg;
  const sunsetMin = solarNoonMin + 4 * haDeg;
  const segLen = (sunsetMin - sunriseMin) / 8;

  // Traditional Sandhya Kalam windows:
  // Pratah Sandhya: 48 min before sunrise to 24 min after sunrise
  // Madhyahnika Sandhya: 24 min before local solar noon to 24 min after local solar noon
  // Sayam Sandhya: 24 min before sunset to 24 min after sunset
  const pratahSandhya = formatRange(sunriseMin - 48, sunriseMin + 24);
  const madhyahnikaSandhya = formatRange(solarNoonMin - 24, solarNoonMin + 24);
  const sayamSandhya = formatRange(sunsetMin - 24, sunsetMin + 24);

  // Instantaneous Tithi & Nakshatra at `now`
  const jdNow = toJulianDay(now);
  const Tnow = (jdNow - 2451545.0) / 36525.0;
  const sunLon = sunPosition(Tnow).appLon;
  const moonLon = moonLongitude(Tnow);
  const lahiriAyanamsha = 23.85483 + Tnow * 1.396042;

  const tithiAngle = normDeg(moonLon - sunLon);
  const tithiIdx = Math.floor(tithiAngle / 12); // 0..29
  const isShukla = tithiIdx < 15;
  const pakshaName = isShukla ? PAKSHA_NAMES[localeKey].shukla : PAKSHA_NAMES[localeKey].krishna;
  const dayInPaksha = tithiIdx % 15;
  const tithiName =
    dayInPaksha === 14
      ? isShukla
        ? TITHI_15[localeKey].purnima
        : TITHI_15[localeKey].amavasya
      : TITHI_BASE[localeKey][dayInPaksha];

  const siderealMoon = normDeg(moonLon - lahiriAyanamsha);
  const nakshatraIdx = Math.floor(siderealMoon / (360 / 27));
  const nakshatraName = NAKSHATRA_NAMES[localeKey][nakshatraIdx];

  const localeMap = { kn: 'kn-IN', te: 'te-IN', sa: 'hi-IN', en: 'en-IN' };
  const dateFormatted = new Intl.DateTimeFormat(localeMap[localeKey], {
    timeZone: tzOffsetMin === IST_OFFSET_MIN ? 'Asia/Kolkata' : undefined,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(now);

  const timeFormatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: tzOffsetMin === IST_OFFSET_MIN ? 'Asia/Kolkata' : undefined,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(now);

  const tzLabel = tzOffsetMin === IST_OFFSET_MIN ? 'IST' : 'Local';

  return {
    date: dateFormatted,
    istTime: `${timeFormatted} ${tzLabel}`,
    vara: VARA_NAMES[localeKey][weekday],
    paksha: pakshaName,
    tithi: `${tithiName} (${pakshaName})`,
    nakshatra: nakshatraName,
    sunrise: formatMinutes(sunriseMin),
    sunset: formatMinutes(sunsetMin),
    rahuKala: formatSlotRange(sunriseMin, segLen, RAHU_SLOT[weekday]),
    yamagandaKala: formatSlotRange(sunriseMin, segLen, YAMAGANDA_SLOT[weekday]),
    gulikaKala: formatSlotRange(sunriseMin, segLen, GULIKA_SLOT[weekday]),
    pratahSandhya,
    madhyahnikaSandhya,
    sayamSandhya,
    lat,
    lon,
  };
}

export function getKolarPanchangam(now = new Date(), lang = 'en') {
  return getPanchangam(now, lang, DEFAULT_CITY);
}
