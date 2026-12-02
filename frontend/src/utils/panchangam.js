/**
 * Validated Astronomical Panchangam Calculator for Kolar, Karnataka
 * Coordinates: 13.1362° N, 78.1291° E | Timezone: IST (UTC+05:30)
 * Based on Jean Meeus solar/lunar algorithms + Lahiri Chitrapaksha Ayanamsha.
 */

const KOLAR_LAT = 13.1362;
const KOLAR_LON = 78.1291;
const IST_OFFSET_MIN = 330; // +05:30
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

const normDeg = (deg) => ((deg % 360) + 360) % 360;

const VARA_NAMES = {
  en: ['Ravivara (Sunday)', 'Somavara (Monday)', 'Mangalavara (Tuesday)', 'Budhavara (Wednesday)', 'Guruvara (Thursday)', 'Shukravara (Friday)', 'Shanivara (Saturday)'],
  kn: ['ಭಾನುವಾರ (ರವಿ)', 'ಸೋಮವಾರ (ಸೋಮ)', 'ಮಂಗಳವಾರ (ಮಂಗಳ)', 'ಬುಧವಾರ (ಬುಧ)', 'ಗುರುವಾರ (ಗುರು)', 'ಶುಕ್ರವಾರ (ಶುಕ್ರ)', 'ಶನಿವಾರ (ಶನಿ)'],
  sa: ['रविवासरः', 'सोमवासरः', 'मङ्गलवासरः', 'बुधवासरः', 'गुरुवासरः', 'शुक्रवासरः', 'शनिवासरः'],
  te: ['ఆదివారం (రవి)', 'సోమవారం (సోమ)', 'మంగళవారం (మంగళ)', 'బుధవారం (బుధ)', 'గురువారం (గురు)', 'శుక్రవారం (శుక్ర)', 'శనివారం (శని)'],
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
  const decl = Math.asin(Math.sin(eps * DEG2RAD) * Math.sin(appLon * DEG2RAD));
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

function moonLongitude(T) {
  const Lp = normDeg(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
  const D = normDeg(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * DEG2RAD;
  const M = normDeg(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * DEG2RAD;
  const Mp = normDeg(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * DEG2RAD;
  const F = normDeg(93.2720950 + 483202.0175233 * T - 0.0036539 * T * T) * DEG2RAD;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;

  const sigmaL =
    6288774 * Math.sin(Mp) +
    1274027 * Math.sin(2 * D - Mp) +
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

function formatMinutesIST(totalMinutes) {
  const mins = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
}

function formatSlotRange(sunriseMin, segLen, slotOneBased) {
  const start = sunriseMin + (slotOneBased - 1) * segLen;
  const end = sunriseMin + slotOneBased * segLen;
  return `${formatMinutesIST(start)} – ${formatMinutesIST(end)}`;
}

export function getKolarPanchangam(now = new Date(), lang = 'en') {
  const localeKey = ['kn', 'en', 'sa', 'te'].includes(lang) ? lang : 'en';
  const istMs = now.getTime() + IST_OFFSET_MIN * 60000;
  const istDate = new Date(istMs);

  const year = istDate.getUTCFullYear();
  const month = istDate.getUTCMonth();
  const day = istDate.getUTCDate();
  const weekday = istDate.getUTCDay(); // 0=Sun..6=Sat

  // Noon UTC for sunrise/sunset iteration
  const noonUtc = new Date(Date.UTC(year, month, day, 6, 30, 0)); // ~12:00 PM IST
  const Tnoon = (toJulianDay(noonUtc) - 2451545.0) / 36525.0;
  const solarNoon = sunPosition(Tnoon);

  const latRad = KOLAR_LAT * DEG2RAD;
  const zenithRad = 90.833 * DEG2RAD;
  const cosHA =
    (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(solarNoon.decl)) /
    (Math.cos(latRad) * Math.cos(solarNoon.decl));
  const clampedCosHA = Math.max(-1, Math.min(1, cosHA));
  const haDeg = Math.acos(clampedCosHA) * RAD2DEG;

  const sunriseMin = 720 - 4 * (KOLAR_LON + haDeg) - solarNoon.eotMin + IST_OFFSET_MIN;
  const sunsetMin = 720 - 4 * (KOLAR_LON - haDeg) - solarNoon.eotMin + IST_OFFSET_MIN;
  const segLen = (sunsetMin - sunriseMin) / 8;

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
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(now);

  const istTimeFormatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(now);

  return {
    date: dateFormatted,
    istTime: `${istTimeFormatted} IST`,
    vara: VARA_NAMES[localeKey][weekday],
    paksha: pakshaName,
    tithi: `${tithiName} (${pakshaName})`,
    nakshatra: nakshatraName,
    sunrise: formatMinutesIST(sunriseMin),
    sunset: formatMinutesIST(sunsetMin),
    rahuKala: formatSlotRange(sunriseMin, segLen, RAHU_SLOT[weekday]),
    yamagandaKala: formatSlotRange(sunriseMin, segLen, YAMAGANDA_SLOT[weekday]),
    gulikaKala: formatSlotRange(sunriseMin, segLen, GULIKA_SLOT[weekday]),
  };
}
