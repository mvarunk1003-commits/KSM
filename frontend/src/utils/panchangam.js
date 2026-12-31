/**
 * Validated Astronomical Panchangam & Sandhya Kalam Calculator
 * Supports Kolar (default), cities throughout the world, or device GPS coordinates.
 * Based on Jean Meeus solar/lunar algorithms + Lahiri Chitrapaksha Ayanamsha.
 */

export const DEFAULT_CITY = {
  id: 'kolar',
  region: 'India',
  name: 'Kolar, Karnataka, India',
  kn: 'ಕೋಲಾರ, ಕರ್ನಾಟಕ, ಭಾರತ',
  sa: 'कोलारनगरम्, भारतम्',
  te: 'కోలార్, కర్ణాటక, భారత్',
  lat: 13.1362,
  lon: 78.1291,
  tzOffsetMin: 330,
  timeZone: 'Asia/Kolkata',
};

export const PANCHANGAM_CITIES = [
  DEFAULT_CITY,
  // India
  { id: 'sringeri', region: 'India', name: 'Sringeri, Karnataka, India', kn: 'ಶೃಂಗೇರಿ, ಕರ್ನಾಟಕ', sa: 'शृङ्गेरी, भारतम्', te: 'శృంగేరి, కర్ణాటక', lat: 13.4150, lon: 75.2547, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'bengaluru', region: 'India', name: 'Bengaluru, India', kn: 'ಬೆಂಗಳೂರು, ಭಾರತ', sa: 'बेङ्गलूरु, भारतम्', te: 'బెంగళూరు, భారత్', lat: 12.9716, lon: 77.5946, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'mysuru', region: 'India', name: 'Mysuru, India', kn: 'ಮೈಸೂರು, ಭಾರತ', sa: 'मैसूरु, भारतम्', te: 'మైసూరు, భారత్', lat: 12.2958, lon: 76.6394, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'mangaluru', region: 'India', name: 'Mangaluru, India', kn: 'ಮಂಗಳೂರು, ಭಾರತ', sa: 'मङ्गलूरु, भारतम्', te: 'మంగళూరు, భారత్', lat: 12.9141, lon: 74.8560, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'shivamogga', region: 'India', name: 'Shivamogga, India', kn: 'ಶಿವಮೊಗ್ಗ, ಭಾರತ', sa: 'शिवमोग्गा, भारतम्', te: 'శివమొగ్గ, భారత్', lat: 13.9299, lon: 75.5681, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'tumakuru', region: 'India', name: 'Tumakuru, India', kn: 'ತುಮಕೂರು, ಭಾರತ', sa: 'तुमकूरु, भारतम्', te: 'తుమకూరు, భారత్', lat: 13.3379, lon: 77.1173, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'hubballi', region: 'India', name: 'Hubballi-Dharwad, India', kn: 'ಹುಬ್ಬಳ್ಳಿ-ಧಾರವಾಡ, ಭಾರತ', sa: 'हुब्बळ्ळी-धारवाड', te: 'హుబ్బళ్లి-ధార్వాడ్', lat: 15.3647, lon: 75.1240, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'tirupati', region: 'India', name: 'Tirupati, India', kn: 'ತಿರುಪತಿ, ಭಾರತ', sa: 'तिरुपतिः, भारतम्', te: 'తిరుపతి, భారత్', lat: 13.6288, lon: 79.4192, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'chennai', region: 'India', name: 'Chennai, India', kn: 'ಚೆನ್ನೈ, ಭಾರತ', sa: 'चेन्नई, भारतम्', te: 'చెన్నై, భారత్', lat: 13.0827, lon: 80.2707, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'kanchipuram', region: 'India', name: 'Kanchipuram, India', kn: 'ಕಾಂಚೀಪುರಂ, ಭಾರತ', sa: 'काञ्चीपुरम्, भारतम्', te: 'కాంచీపురం, భారత్', lat: 12.8342, lon: 79.7036, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'kalady', region: 'India', name: 'Kalady, Kerala, India', kn: 'ಕಾಲಡಿ, ಕೇರಳ, ಭಾರತ', sa: 'कालडी, भारतम्', te: 'కాలడి, కేరళ, భారత్', lat: 10.1682, lon: 76.4388, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'hyderabad', region: 'India', name: 'Hyderabad, India', kn: 'ಹೈದರಾಬಾದ್, ಭಾರತ', sa: 'हैदराबाद, भारतम्', te: 'హైదరాబాద్, భారత్', lat: 17.3850, lon: 78.4867, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'mumbai', region: 'India', name: 'Mumbai, India', kn: 'ಮುಂಬೈ, ಭಾರತ', sa: 'मुम्बई, भारतम्', te: 'ముంబై, భారత్', lat: 19.0760, lon: 72.8777, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'pune', region: 'India', name: 'Pune, India', kn: 'ಪುಣೆ, ಭಾರತ', sa: 'पुणे, भारतम्', te: 'పుణె, భారత్', lat: 18.5204, lon: 73.8567, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'ahmedabad', region: 'India', name: 'Ahmedabad, India', kn: 'ಅಹಮದಾಬಾದ್, ಭಾರತ', sa: 'अहमदाबाद, भारतम्', te: 'అహ్మదాబాద్, భారత్', lat: 23.0225, lon: 72.5714, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'delhi', region: 'India', name: 'New Delhi, India', kn: 'ನವದೆಹಲಿ, ಭಾರತ', sa: 'नवदेहली, भारतम्', te: 'న్యూఢిల్లీ, భారత్', lat: 28.6139, lon: 77.2090, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'varanasi', region: 'India', name: 'Varanasi, India', kn: 'ವಾರಣಾಸಿ, ಭಾರತ', sa: 'वाराणसी, भारतम्', te: 'వారణాసి, భారత్', lat: 25.3176, lon: 82.9739, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'kolkata', region: 'India', name: 'Kolkata, India', kn: 'ಕೋಲ್ಕತ್ತಾ, ಭಾರತ', sa: 'कोलकाता, भारतम्', te: 'కోల్‌కతా, భారత్', lat: 22.5726, lon: 88.3639, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },
  { id: 'rishikesh', region: 'India', name: 'Rishikesh, India', kn: 'ಋಷಿಕೇಶ, ಭಾರತ', sa: 'ऋषिकेशः, भारतम्', te: 'రిషికేశ్, భారత్', lat: 30.0869, lon: 78.2676, tzOffsetMin: 330, timeZone: 'Asia/Kolkata' },

  // North America
  { id: 'newyork', region: 'North America', name: 'New York, USA', kn: 'ನ್ಯೂಯಾರ್ಕ್, USA', sa: 'न्यूयॉर्क, अमेरिका', te: 'న్యూయార్క్, USA', lat: 40.7128, lon: -74.0060, tzOffsetMin: -300, timeZone: 'America/New_York' },
  { id: 'washington', region: 'North America', name: 'Washington D.C., USA', kn: 'ವಾಷಿಂಗ್ಟನ್ D.C., USA', sa: 'वाशिङ्ग्टन्, अमेरिका', te: 'వాషింగ్టన్ D.C., USA', lat: 38.9072, lon: -77.0369, tzOffsetMin: -300, timeZone: 'America/New_York' },
  { id: 'chicago', region: 'North America', name: 'Chicago, USA', kn: 'ಚಿಕಾಗೋ, USA', sa: 'शिकागो, अमेरिका', te: 'చికాగో, USA', lat: 41.8781, lon: -87.6298, tzOffsetMin: -360, timeZone: 'America/Chicago' },
  { id: 'dallas', region: 'North America', name: 'Dallas, USA', kn: 'ಡಲ್ಲಾಸ್, USA', sa: 'डल्लास, अमेरिका', te: 'డల్లాస్, USA', lat: 32.7767, lon: -96.7970, tzOffsetMin: -360, timeZone: 'America/Chicago' },
  { id: 'houston', region: 'North America', name: 'Houston, USA', kn: 'ಹೂಸ್ಟನ್, USA', sa: 'ह्यूस्टन, अमेरिका', te: 'హ్యూస్టన్, USA', lat: 29.7604, lon: -95.3698, tzOffsetMin: -360, timeZone: 'America/Chicago' },
  { id: 'sanfrancisco', region: 'North America', name: 'San Francisco / Bay Area, USA', kn: 'ಸ್ಯಾನ್ ಫ್ರಾನ್ಸಿಸ್ಕೋ, USA', sa: 'सान् फ्रान्सिस्को', te: 'శాన్ ఫ్రాన్సిస్కో, USA', lat: 37.7749, lon: -122.4194, tzOffsetMin: -480, timeZone: 'America/Los_Angeles' },
  { id: 'losangeles', region: 'North America', name: 'Los Angeles, USA', kn: 'ಲಾಸ್ ಏಂಜಲೀಸ್, USA', sa: 'लॉस् एञ्जेलिस, अमेरिका', te: 'లాస్ ఏంజిల్స్, USA', lat: 34.0522, lon: -118.2437, tzOffsetMin: -480, timeZone: 'America/Los_Angeles' },
  { id: 'seattle', region: 'North America', name: 'Seattle, USA', kn: 'ಸಿಯಾಟಲ್, USA', sa: 'सियाटल, अमेरिका', te: 'సియాటిల్, USA', lat: 47.6062, lon: -122.3321, tzOffsetMin: -480, timeZone: 'America/Los_Angeles' },
  { id: 'toronto', region: 'North America', name: 'Toronto, Canada', kn: 'ಟೊರೊಂಟೊ, ಕೆನಡಾ', sa: 'टोरोण्टो, केनडा', te: 'టొరంటో, కెనడా', lat: 43.6532, lon: -79.3832, tzOffsetMin: -300, timeZone: 'America/Toronto' },
  { id: 'vancouver', region: 'North America', name: 'Vancouver, Canada', kn: 'ವ್ಯಾಂಕೋವರ್, ಕೆನಡಾ', sa: 'व्याङ्कूवर, केनडा', te: 'వాంకోవర్, కెనడా', lat: 49.2827, lon: -123.1207, tzOffsetMin: -480, timeZone: 'America/Vancouver' },

  // Europe & UK
  { id: 'london', region: 'Europe & UK', name: 'London, UK', kn: 'ಲಂಡನ್, UK', sa: 'लण्डन्, ब्रिटेन', te: 'లండన్, UK', lat: 51.5072, lon: -0.1276, tzOffsetMin: 0, timeZone: 'Europe/London' },
  { id: 'manchester', region: 'Europe & UK', name: 'Manchester, UK', kn: 'ಮ್ಯಾಂಚೆಸ್ಟರ್, UK', sa: 'मेञ्चेस्टर, ब्रिटेन', te: 'మాంచెస్టర్, UK', lat: 53.4808, lon: -2.2426, tzOffsetMin: 0, timeZone: 'Europe/London' },
  { id: 'paris', region: 'Europe & UK', name: 'Paris, France', kn: 'ಪ್ಯಾರಿಸ್, ಫ್ರಾನ್ಸ್', sa: 'पेरिस्, फ्रान्स्', te: 'పారిస్, ఫ్రాన్స్', lat: 48.8566, lon: 2.3522, tzOffsetMin: 60, timeZone: 'Europe/Paris' },
  { id: 'frankfurt', region: 'Europe & UK', name: 'Frankfurt, Germany', kn: 'ಫ್ರಾಂಕ್‌ಫರ್ಟ್, ಜರ್ಮನಿ', sa: 'फ्रैङ्कफर्ट, जर्मनी', te: 'ఫ్రాంక్‌ఫర్ట్, జర్మనీ', lat: 50.1109, lon: 8.6821, tzOffsetMin: 60, timeZone: 'Europe/Berlin' },
  { id: 'zurich', region: 'Europe & UK', name: 'Zurich, Switzerland', kn: 'ಜ್ಯೂರಿಚ್, ಸ್ವಿಟ್ಜರ್ಲೆಂಡ್', sa: 'ज्यूरिख, स्विट्जरलैण्ड', te: 'జ్యూరిచ్, స్విట్జర్లాండ్', lat: 47.3769, lon: 8.5417, tzOffsetMin: 60, timeZone: 'Europe/Zurich' },
  { id: 'amsterdam', region: 'Europe & UK', name: 'Amsterdam, Netherlands', kn: 'ಆಮ್‌ಸ್ಟರ್‌ಡ್ಯಾಮ್, ನೆದರ್ಲೆಂಡ್ಸ್', sa: 'एम्स्टर्डैम्', te: 'ఆమ్‌స్టర్‌డామ్', lat: 52.3676, lon: 4.9041, tzOffsetMin: 60, timeZone: 'Europe/Amsterdam' },
  { id: 'rome', region: 'Europe & UK', name: 'Rome, Italy', kn: 'ರೋಮ್, ಇಟಲಿ', sa: 'रोम, इटली', te: 'రోమ్, ఇటలీ', lat: 41.9028, lon: 12.4964, tzOffsetMin: 60, timeZone: 'Europe/Rome' },

  // Middle East
  { id: 'dubai', region: 'Middle East', name: 'Dubai, UAE', kn: 'ದುಬೈ, UAE', sa: 'दुबई, UAE', te: 'దుబాయ్, UAE', lat: 25.2048, lon: 55.2708, tzOffsetMin: 240, timeZone: 'Asia/Dubai' },
  { id: 'abudhabi', region: 'Middle East', name: 'Abu Dhabi, UAE', kn: 'ಅಬುಧಾಬಿ, UAE', sa: 'अबूधाबी, UAE', te: 'అబుదాబి, UAE', lat: 24.4539, lon: 54.3773, tzOffsetMin: 240, timeZone: 'Asia/Dubai' },
  { id: 'muscat', region: 'Middle East', name: 'Muscat, Oman', kn: 'ಮಸ್ಕತ್, ಒಮಾನ್', sa: 'मस्कट, ओमान', te: 'మస్కట్, ఒమన్', lat: 23.5880, lon: 58.3829, tzOffsetMin: 240, timeZone: 'Asia/Muscat' },
  { id: 'doha', region: 'Middle East', name: 'Doha, Qatar', kn: 'ದೋಹಾ, ಕತಾರ್', sa: 'दोहा, कतर', te: 'దోహా, ఖతార్', lat: 25.2854, lon: 51.5310, tzOffsetMin: 180, timeZone: 'Asia/Qatar' },
  { id: 'riyadh', region: 'Middle East', name: 'Riyadh, Saudi Arabia', kn: 'ರಿಯಾದ್, ಸೌದಿ ಅರೇಬಿಯಾ', sa: 'रियाध, सऊदी अरब', te: 'రియాద్, సౌదీ అరేబియా', lat: 24.7136, lon: 46.6753, tzOffsetMin: 180, timeZone: 'Asia/Riyadh' },

  // Asia-Pacific
  { id: 'singapore', region: 'Asia-Pacific', name: 'Singapore', kn: 'ಸಿಂಗಾಪುರ', sa: 'सिङ्गापुरम्', te: 'సింగపూర్', lat: 1.3521, lon: 103.8198, tzOffsetMin: 480, timeZone: 'Asia/Singapore' },
  { id: 'kualalumpur', region: 'Asia-Pacific', name: 'Kuala Lumpur, Malaysia', kn: 'ಕೌಲಾಲಂಪುರ್, ಮಲೇಷ್ಯಾ', sa: 'क्वालालम्पुर, मलेशिया', te: 'కౌలాలంపూర్, మలేషియా', lat: 3.1390, lon: 101.6869, tzOffsetMin: 480, timeZone: 'Asia/Kuala_Lumpur' },
  { id: 'colombo', region: 'Asia-Pacific', name: 'Colombo, Sri Lanka', kn: 'ಕೊಲಂಬೋ, ಶ್ರೀಲಂಕಾ', sa: 'कोलम्बो, श्रीलङ्का', te: 'కొలంబో, శ్రీలంక', lat: 6.9271, lon: 79.8612, tzOffsetMin: 330, timeZone: 'Asia/Colombo' },
  { id: 'kathmandu', region: 'Asia-Pacific', name: 'Kathmandu, Nepal', kn: 'ಕಾಠ್ಮಂಡು, ನೇಪಾಳ', sa: 'काष्ठमण्डपम्, नेपालः', te: 'ఖాట్మండు, నేపాల్', lat: 27.7172, lon: 85.3240, tzOffsetMin: 345, timeZone: 'Asia/Kathmandu' },
  { id: 'bangkok', region: 'Asia-Pacific', name: 'Bangkok, Thailand', kn: 'ಬ್ಯಾಂಕಾಕ್, ಥೈಲ್ಯಾಂಡ್', sa: 'ब्याङ्कक्, थाइलैण्ड', te: 'బ్యాంకాక్, థాయ్‌లాండ్', lat: 13.7563, lon: 100.5018, tzOffsetMin: 420, timeZone: 'Asia/Bangkok' },
  { id: 'jakarta', region: 'Asia-Pacific', name: 'Jakarta, Indonesia', kn: 'ಜಕಾರ್ತಾ, ಇಂಡೋನೇಷ್ಯಾ', sa: 'जकार्ता, इण्डोनेशिया', te: 'జకార్తా, ఇండోనేషియా', lat: -6.2088, lon: 106.8456, tzOffsetMin: 420, timeZone: 'Asia/Jakarta' },
  { id: 'tokyo', region: 'Asia-Pacific', name: 'Tokyo, Japan', kn: 'ಟೋಕಿಯೋ, ಜಪಾನ್', sa: 'टोक्यो, जापान', te: 'టోక్యో, జపాన్', lat: 35.6762, lon: 139.6503, tzOffsetMin: 540, timeZone: 'Asia/Tokyo' },
  { id: 'hongkong', region: 'Asia-Pacific', name: 'Hong Kong', kn: 'ಹಾಂಗ್ ಕಾಂಗ್', sa: 'हाङ्गकाङ्ग', te: 'హాంకాంగ్', lat: 22.3193, lon: 114.1694, tzOffsetMin: 480, timeZone: 'Asia/Hong_Kong' },
  { id: 'sydney', region: 'Asia-Pacific', name: 'Sydney, Australia', kn: 'ಸಿಡ್ನಿ, ಆಸ್ಟ್ರೇಲಿಯಾ', sa: 'सिडनी, ऑस्ट्रेलिया', te: 'సిడ్నీ, ఆస్ట్రేలియా', lat: -33.8688, lon: 151.2093, tzOffsetMin: 600, timeZone: 'Australia/Sydney' },
  { id: 'melbourne', region: 'Asia-Pacific', name: 'Melbourne, Australia', kn: 'ಮೆಲ್ಬೋರ್ನ್, ಆಸ್ಟ್ರೇಲಿಯಾ', sa: 'मेलबोर्न, ऑस्ट्रेलिया', te: 'మెల్‌బోర్న్, ఆస్ట్రేలియా', lat: -37.8136, lon: 144.9631, tzOffsetMin: 600, timeZone: 'Australia/Melbourne' },
  { id: 'auckland', region: 'Asia-Pacific', name: 'Auckland, New Zealand', kn: 'ಆಕ್ಲೆಂಡ್, ನ್ಯೂಜಿಲೆಂಡ್', sa: 'ऑकलैण्ड, न्यूजीलैण्ड', te: 'ఆక్లాండ్, న్యూజిలాండ్', lat: -36.8485, lon: 174.7633, tzOffsetMin: 720, timeZone: 'Pacific/Auckland' },

  // Africa
  { id: 'nairobi', region: 'Africa', name: 'Nairobi, Kenya', kn: 'ನೈರೋಬಿ, ಕೀನ್ಯಾ', sa: 'नैरोबी, केन्या', te: 'నైరోబీ, కెన్యా', lat: -1.2921, lon: 36.8219, tzOffsetMin: 180, timeZone: 'Africa/Nairobi' },
  { id: 'johannesburg', region: 'Africa', name: 'Johannesburg, South Africa', kn: 'ಜೋಹಾನ್ಸ್‌ಬರ್ಗ್, ದಕ್ಷಿಣ ಆಫ್ರಿಕಾ', sa: 'जोहान्सबर्ग', te: 'జోహన్నెస్‌బర్గ్', lat: -26.2041, lon: 28.0473, tzOffsetMin: 120, timeZone: 'Africa/Johannesburg' },
  { id: 'mauritius', region: 'Africa', name: 'Port Louis, Mauritius', kn: 'ಪೋರ್ಟ್ ಲೂಯಿಸ್, ಮಾರಿಷಸ್', sa: 'मॉरीशस', te: 'పోర్ట్ లూయిస్, మారిషస్', lat: -20.1609, lon: 57.5012, tzOffsetMin: 240, timeZone: 'Indian/Mauritius' },
];

export function findNearestCity(lat, lon) {
  let best = DEFAULT_CITY;
  let bestDist = Infinity;
  for (const city of PANCHANGAM_CITIES) {
    const dLat = (city.lat - lat) * (Math.PI / 180);
    const dLon = (city.lon - lon) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat * (Math.PI / 180)) *
        Math.cos(city.lat * (Math.PI / 180)) *
        Math.sin(dLon / 2) ** 2;
    const dist = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (dist < bestDist) {
      bestDist = dist;
      best = city;
    }
  }
  return best;
}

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

const CHANDRAMANA_MASAS = {
  en: ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwayuja', 'Kartika', 'Margashirsha', 'Pushya', 'Magha', 'Phalguna'],
  kn: ['ಚೈತ್ರ', 'ವೈಶಾಖ', 'ಜ್ಯೇಷ್ಠ', 'ಆಷಾಢ', 'ಶ್ರಾವಣ', 'ಭಾದ್ರಪದ', 'ಆಶ್ವಯುಜ', 'ಕಾರ್ತಿಕ', 'ಮಾರ್ಗಶಿರ', 'ಪುಷ್ಯ', 'ಮಾಘ', 'ಫಾಲ್ಗುಣ'],
  sa: ['चैत्रः', 'वैशाखः', 'ज्येष्ठः', 'आषाढः', 'श्रावणः', 'भाद्रपदः', 'आश्वयुजः', 'कार्तिकः', 'मार्गशीर्षः', 'पौषः', 'माघः', 'फाल्गुनः'],
  te: ['చైత్రం', 'వైశాఖం', 'జ్యేష్ఠం', 'ఆషాఢం', 'శ్రావణం', 'భాద్రపదం', 'ఆశ్వయుజం', 'కార్తీకం', 'మార్గశిరం', 'పుష్యం', 'మాఘం', 'ఫాల్గుణం'],
};

const SOURAMANA_MASAS = {
  en: ['Mesha (Chithirai/Bisu)', 'Vrishabha', 'Mithuna', 'Karkataka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'],
  kn: ['ಮೇಷ', 'ವೃಷಭ', 'ಮಿಥುನ', 'ಕರ್ಕಾಟಕ', 'ಸಿಂಹ', 'ಕನ್ಯಾ', 'ತುಲಾ', 'ವೃಶ್ಚಿಕ', 'ಧನು', 'ಮಕರ', 'ಕುಂಭ', 'ಮೀನ'],
  sa: ['मेषः', 'वृषभः', 'मिथुनम्', 'कर्कटः', 'सिंहः', 'कन्या', 'तुला', 'वृश्चिकः', 'धनुः', 'मकरः', 'कुम्भः', 'मीनः'],
  te: ['మేషం', 'వృషభం', 'మిథునం', 'కర్కాటకం', 'సింహం', 'కన్య', 'తుల', 'వృశ్చికం', 'ధనుస్సు', 'మకరం', 'కుంభం', 'మీనం'],
};

const AYANA_NAMES = {
  en: { uttara: 'Uttarayana', dakshina: 'Dakshinayana' },
  kn: { uttara: 'ಉತ್ತರಾಯಣ', dakshina: 'ದಕ್ಷಿಣಾಯಣ' },
  sa: { uttara: 'उत्तरायणम्', dakshina: 'दक्षिणायनम्' },
  te: { uttara: 'ఉత్తరాయణం', dakshina: 'దక్షిణాయనం' },
};

const ADHIKA_LABEL = {
  en: 'Adhika',
  kn: 'ಅಧಿಕ',
  sa: 'अधिक',
  te: 'అధిక',
};

const SAMVATSARA_NAMES = {
  en: [
    'Prabhava', 'Vibhava', 'Shukla', 'Pramodoota', 'Prajothpatti', 'Angirasa', 'Shrimukha', 'Bhava', 'Yuva', 'Dhatu',
    'Ishwara', 'Bahudhanya', 'Pramathi', 'Vikrama', 'Vrisha', 'Chitrabhanu', 'Swabhanu', 'Tarana', 'Parthiva', 'Vyaya',
    'Sarvajit', 'Sarvadhari', 'Virodhi', 'Vikriti', 'Khara', 'Nandana', 'Vijaya', 'Jaya', 'Manmatha', 'Durmukhi',
    'Hevilambi', 'Vilambi', 'Vikari', 'Sharvari', 'Plava', 'Shubhakrit', 'Shobhakrit', 'Krodhi', 'Vishwavasu', 'Parabhava',
    'Plavanga', 'Kilaka', 'Saumya', 'Sadharana', 'Virodhikrit', 'Paridhavi', 'Pramadicha', 'Ananda', 'Rakshasa', 'Nala',
    'Pingala', 'Kalayukti', 'Siddharthi', 'Raudra', 'Durmati', 'Dundubhi', 'Rudhirodgari', 'Raktakshi', 'Krodhana', 'Akshaya',
  ],
  kn: [
    'ಪ್ರಭವ', 'ವಿಭವ', 'ಶುಕ್ಲ', 'ಪ್ರಮೋದೂತ', 'ಪ್ರಜೋತ್ಪತ್ತಿ', 'ಆಂಗೀರಸ', 'ಶ್ರೀಮುಖ', 'ಭಾವ', 'ಯುವ', 'ಧಾತು',
    'ಈಶ್ವರ', 'ಬಹುಧಾನ್ಯ', 'ಪ್ರಮಾಥಿ', 'ವಿಕ್ರಮ', 'ವೃಷ', 'ಚಿತ್ರಭಾನು', 'ಸ್ವಭಾನು', 'ತಾರಣ', 'ಪಾರ್ಥಿವ', 'ವ್ಯಯ',
    'ಸರ್ವಜಿತ್', 'ಸರ್ವಧಾರಿ', 'ವಿರೋಧಿ', 'ವಿಕೃತಿ', 'ಖರ', 'ನಂದನ', 'ವಿಜಯ', 'ಜಯ', 'ಮನ್ಮಥ', 'ದುರ್ಮುಖಿ',
    'ಹೇವಿಳಂಬಿ', 'ವಿಳಂಬಿ', 'ವಿಕಾರಿ', 'ಶಾರ್ವರಿ', 'ಪ್ಲವ', 'ಶುಭಕೃತ್', 'ಶೋಭಕೃತ್', 'ಕ್ರೋಧಿ', 'ವಿಶ್ವಾವಸು', 'ಪರಾಭವ',
    'ಪ್ಲವಂಗ', 'ಕೀಲಕ', 'ಸೌಮ್ಯ', 'ಸಾಧಾರಣ', 'ವಿರೋಧಿಕೃತ್', 'ಪರಿಧಾವಿ', 'ಪ್ರಮಾದೀಚ', 'ಆನಂದ', 'ರಾಕ್ಷಸ', 'ನಳ',
    'ಪಿಂಗಳ', 'ಕಾಳಯುಕ್ತಿ', 'ಸಿದ್ಧಾರ್ಥಿ', 'ರೌದ್ರ', 'ದುರ್ಮತಿ', 'ದುಂದುಭಿ', 'ರುಧಿರೋದ್ಗಾರಿ', 'ರಕ್ತಾಕ್ಷಿ', 'ಕ್ರೋಧನ', 'ಅಕ್ಷಯ',
  ],
  sa: [
    'प्रभवः', 'विभवः', 'शुक्लः', 'प्रमोदूतः', 'प्रजोत्पत्तिः', 'आङ्गिरसः', 'श्रीमुखः', 'भावः', 'युवा', 'धातुः',
    'ईश्वरः', 'बहुधान्यः', 'प्रमाथी', 'विक्रमः', 'वृषः', 'चित्रभानुः', 'स्वभानुः', 'तारणः', 'पार्थिवः', 'व्ययः',
    'सर्वजित्', 'सर्वधारी', 'विरोधी', 'विकृतिः', 'खरः', 'नन्दनः', 'विजयः', 'जयः', 'मन्मथः', 'दुर्मुखी',
    'हेविलम्बी', 'विलम्बी', 'विकारी', 'शार्वरी', 'प्लवः', 'शुभकृत्', 'शोभकृत्', 'क्रोधी', 'विश्वावसुः', 'पराभवः',
    'प्लवङ्गः', 'कीलकः', 'सौम्यः', 'साधारणः', 'विरोधिकृत्', 'परिधावी', 'प्रमादीचः', 'आनन्दः', 'राक्षसः', 'नलः',
    'पिङ्गलः', 'कालयुक्तिः', 'सिद्धार्थी', 'रौद्रः', 'दुर्मतिः', 'दुन्दुभिः', 'रुधिरोद्गारी', 'रक्ताक्षी', 'क्रोधनः', 'अक्षयः',
  ],
  te: [
    'ప్రభవ', 'విభవ', 'శుక్ల', 'ప్రమోదూత', 'ప్రజోత్పత్తి', 'ఆంగీరస', 'శ్రీముఖ', 'భావ', 'యువ', 'ధాతు',
    'ఈశ్వర', 'బహుధాన్య', 'ప్రమాథి', 'విక్రమ', 'వృష', 'చిత్రభాను', 'స్వభాను', 'తారణ', 'పార్థివ', 'వ్యయ',
    'సర్వజిత్', 'సర్వధారి', 'విరోధి', 'వికృతి', 'ఖర', 'నందన', 'విజయ', 'జయ', 'మన్మథ', 'దుర్ముఖి',
    'హేవిళంబి', 'విళంబి', 'వికారి', 'శార్వరి', 'ప్లవ', 'శుభకృత్', 'శోభకృత్', 'క్రోధి', 'విశ్వావసు', 'పరాభవ',
    'ప్లవంగ', 'కీలక', 'సౌమ్య', 'సాధారణ', 'విరోధికృత్', 'పరిధావి', 'ప్రమాదీచ', 'ఆనంద', 'రాక్షస', 'నళ',
    'పింగళ', 'కాళయుక్తి', 'సిద్ధార్థి', 'రౌద్ర', 'దుర్మతి', 'దుందుభి', 'రుధిరోద్గారి', 'రక్తాక్షి', 'క్రోధన', 'అక్షయ',
  ],
};

export function toJulianDay(date) {
  return date.getTime() / 86400000 + 2440587.5;
}

function getTimeZoneOffsetMin(date, timeZone, fallbackMin) {
  if (!timeZone) return fallbackMin;
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortOffset',
    }).formatToParts(date);
    const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value || '';
    const match = tzPart.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
    if (match) {
      const sign = match[1] === '-' ? -1 : 1;
      const hrs = parseInt(match[2], 10);
      const mins = parseInt(match[3] || '0', 10);
      return sign * (hrs * 60 + mins);
    }
    if (tzPart === 'GMT' || tzPart === 'UTC') return 0;
  } catch {
    // ignore invalid timeZone
  }
  return fallbackMin;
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
  const fallbackOffset = Number.isFinite(Number(location.tzOffsetMin))
    ? Number(location.tzOffsetMin)
    : IST_OFFSET_MIN;
  const tzOffsetMin = getTimeZoneOffsetMin(now, location.timeZone, fallbackOffset);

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

  // Souramana (Solar) Masa & Ayana from sidereal Sun longitude
  const siderealSun = normDeg(sunLon - lahiriAyanamsha);
  const solarSignIdx = Math.floor(siderealSun / 30); // 0=Mesha .. 11=Meena
  const solarDayApprox = Math.floor(siderealSun % 30) + 1;
  const souramanaMasa = `${SOURAMANA_MASAS[localeKey][solarSignIdx]} · ${solarDayApprox}`;
  const ayana = (solarSignIdx >= 9 || solarSignIdx <= 2) ? AYANA_NAMES[localeKey].uttara : AYANA_NAMES[localeKey].dakshina;

  // Chandramana (Lunar Amanta) Masa: find start & end New Moon solar signs
  const synodicRateDegPerDay = 12.190749;
  const estNewMoonJd = jdNow - tithiAngle / synodicRateDegPerDay;
  const tNew = (estNewMoonJd - 2451545.0) / 36525.0;
  const sunAtNew = normDeg(sunPosition(tNew).appLon - (23.85483 + tNew * 1.396042));
  const newMoonSignIdx = Math.floor(sunAtNew / 30);

  const estNextNewMoonJd = jdNow + (360 - tithiAngle) / synodicRateDegPerDay;
  const tNextNew = (estNextNewMoonJd - 2451545.0) / 36525.0;
  const sunAtNextNew = normDeg(sunPosition(tNextNew).appLon - (23.85483 + tNextNew * 1.396042));
  const nextNewMoonSignIdx = Math.floor(sunAtNextNew / 30);

  // In Amanta system, lunar month after New Moon in sign S is named for (S + 1) % 12; if both New Moons fall in same sign, it's Adhika Masa
  const isAdhika = newMoonSignIdx === nextNewMoonSignIdx;
  const chandraMasaIdx = (newMoonSignIdx + 1) % 12;
  const chandraMasaName = `${isAdhika ? `${ADHIKA_LABEL[localeKey]} ` : ''}${CHANDRAMANA_MASAS[localeKey][chandraMasaIdx]}`;

  // Chandramana Samvatsara (60-year cycle, South Indian Shaka epoch: 1948 = Parabhava)
  let shakaYear = year - 78;
  if (month < 3 && chandraMasaIdx >= 9) {
    shakaYear = year - 79;
  }
  const samvatsaraIdx = ((shakaYear + 11) % 60 + 60) % 60;
  const samvatsaraName = SAMVATSARA_NAMES[localeKey][samvatsaraIdx];

  const localeMap = { kn: 'kn-IN', te: 'te-IN', sa: 'hi-IN', en: 'en-IN' };
  const tzOpt = location.timeZone ? { timeZone: location.timeZone } : {};
  const dateFormatted = new Intl.DateTimeFormat(localeMap[localeKey], {
    ...tzOpt,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(now);

  const timeFormatted = new Intl.DateTimeFormat('en-IN', {
    ...tzOpt,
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
    chandramana: `${samvatsaraName} · ${chandraMasaName}`,
    souramana: `${souramanaMasa} (${ayana})`,
    samvatsara: samvatsaraName,
    chandraMasa: chandraMasaName,
    souramanaMasa,
    ayana,
    lat,
    lon,
  };
}

export function getKolarPanchangam(now = new Date(), lang = 'en') {
  return getPanchangam(now, lang, DEFAULT_CITY);
}
