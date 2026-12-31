import 'dart:math' as math;

class PanchangamCity {
  final String id;
  final String name;
  final String kn;
  final String sa;
  final double lat;
  final double lon;
  final int tzOffsetMin;

  const PanchangamCity({
    required this.id,
    required this.name,
    required this.kn,
    required this.sa,
    required this.lat,
    required this.lon,
    this.tzOffsetMin = 330,
  });

  String labelFor(String lang) {
    if (lang == 'kn') return kn;
    if (lang == 'sa') return sa;
    return name;
  }
}

class PanchangamData {
  final String date;
  final String istTime;
  final String vara;
  final String tithi;
  final String nakshatra;
  final String sunrise;
  final String sunset;
  final String rahuKala;
  final String yamagandaKala;
  final String gulikaKala;
  final String pratahSandhya;
  final String madhyahnikaSandhya;
  final String sayamSandhya;
  final String chandramana;
  final String souramana;

  const PanchangamData({
    required this.date,
    required this.istTime,
    required this.vara,
    required this.tithi,
    required this.nakshatra,
    required this.sunrise,
    required this.sunset,
    required this.rahuKala,
    required this.yamagandaKala,
    required this.gulikaKala,
    required this.pratahSandhya,
    required this.madhyahnikaSandhya,
    required this.sayamSandhya,
    required this.chandramana,
    required this.souramana,
  });
}

class KolarPanchangam {
  static const double _kolarLat = 13.1362;
  static const double _kolarLon = 78.1291;
  static const int _istOffsetMin = 330;
  static const double _deg2Rad = math.pi / 180.0;
  static const double _rad2Deg = 180.0 / math.pi;

  static const List<PanchangamCity> cities = [
    PanchangamCity(id: 'kolar', name: 'Kolar, India', kn: 'ಕೋಲಾರ, ಭಾರತ', sa: 'कोलारनगरम्', lat: 13.1362, lon: 78.1291),
    PanchangamCity(id: 'sringeri', name: 'Sringeri, India', kn: 'ಶೃಂಗೇರಿ, ಭಾರತ', sa: 'शृङ्गेरी', lat: 13.4150, lon: 75.2547),
    PanchangamCity(id: 'bengaluru', name: 'Bengaluru, India', kn: 'ಬೆಂಗಳೂರು, ಭಾರತ', sa: 'बेङ्गलूरु', lat: 12.9716, lon: 77.5946),
    PanchangamCity(id: 'mysuru', name: 'Mysuru, India', kn: 'ಮೈಸೂರು, ಭಾರತ', sa: 'मैसूरु', lat: 12.2958, lon: 76.6394),
    PanchangamCity(id: 'mangaluru', name: 'Mangaluru, India', kn: 'ಮಂಗಳೂರು, ಭಾರತ', sa: 'मङ्गलूरु', lat: 12.9141, lon: 74.8560),
    PanchangamCity(id: 'shivamogga', name: 'Shivamogga, India', kn: 'ಶಿವಮೊಗ್ಗ, ಭಾರತ', sa: 'शिवमोग्गा', lat: 13.9299, lon: 75.5681),
    PanchangamCity(id: 'tumakuru', name: 'Tumakuru, India', kn: 'ತುಮಕೂರು, ಭಾರತ', sa: 'तुमकूरु', lat: 13.3379, lon: 77.1173),
    PanchangamCity(id: 'hubballi', name: 'Hubballi, India', kn: 'ಹುಬ್ಬಳ್ಳಿ, ಭಾರತ', sa: 'हुब्बळ्ळी', lat: 15.3647, lon: 75.1240),
    PanchangamCity(id: 'tirupati', name: 'Tirupati, India', kn: 'ತಿರುಪತಿ, ಭಾರತ', sa: 'तिरुपतिः', lat: 13.6288, lon: 79.4192),
    PanchangamCity(id: 'chennai', name: 'Chennai, India', kn: 'ಚೆನ್ನೈ, ಭಾರತ', sa: 'चेन्नई', lat: 13.0827, lon: 80.2707),
    PanchangamCity(id: 'kanchipuram', name: 'Kanchipuram, India', kn: 'ಕಾಂಚೀಪುರಂ, ಭಾರತ', sa: 'काञ्चीपुरम्', lat: 12.8342, lon: 79.7036),
    PanchangamCity(id: 'kalady', name: 'Kalady, India', kn: 'ಕಾಲಡಿ, ಭಾರತ', sa: 'कालडी', lat: 10.1682, lon: 76.4388),
    PanchangamCity(id: 'hyderabad', name: 'Hyderabad, India', kn: 'ಹೈದರಾಬಾದ್, ಭಾರತ', sa: 'हैदराबाद', lat: 17.3850, lon: 78.4867),
    PanchangamCity(id: 'mumbai', name: 'Mumbai, India', kn: 'ಮುಂಬೈ, ಭಾರತ', sa: 'मुम्बई', lat: 19.0760, lon: 72.8777),
    PanchangamCity(id: 'delhi', name: 'New Delhi, India', kn: 'ನವದೆಹಲಿ, ಭಾರತ', sa: 'नवदेहली', lat: 28.6139, lon: 77.2090),
    PanchangamCity(id: 'varanasi', name: 'Varanasi, India', kn: 'ವಾರಣಾಸಿ, ಭಾರತ', sa: 'वाराणसी', lat: 25.3176, lon: 82.9739),
    PanchangamCity(id: 'kolkata', name: 'Kolkata, India', kn: 'ಕೋಲ್ಕತ್ತಾ, ಭಾರತ', sa: 'कोलकाता', lat: 22.5726, lon: 88.3639),
    PanchangamCity(id: 'newyork', name: 'New York, USA', kn: 'ನ್ಯೂಯಾರ್ಕ್, USA', sa: 'न्यूयॉर्क', lat: 40.7128, lon: -74.0060, tzOffsetMin: -300),
    PanchangamCity(id: 'chicago', name: 'Chicago, USA', kn: 'ಚಿಕಾಗೋ, USA', sa: 'शिकागो', lat: 41.8781, lon: -87.6298, tzOffsetMin: -360),
    PanchangamCity(id: 'dallas', name: 'Dallas, USA', kn: 'ಡಲ್ಲಾಸ್, USA', sa: 'डल्लास', lat: 32.7767, lon: -96.7970, tzOffsetMin: -360),
    PanchangamCity(id: 'sanfrancisco', name: 'San Francisco, USA', kn: 'ಸ್ಯಾನ್ ಫ್ರಾನ್ಸಿಸ್ಕೋ, USA', sa: 'सान् फ्रान्सिस्को', lat: 37.7749, lon: -122.4194, tzOffsetMin: -480),
    PanchangamCity(id: 'seattle', name: 'Seattle, USA', kn: 'ಸಿಯಾಟಲ್, USA', sa: 'सियाटल', lat: 47.6062, lon: -122.3321, tzOffsetMin: -480),
    PanchangamCity(id: 'toronto', name: 'Toronto, Canada', kn: 'ಟೊರೊಂಟೊ, ಕೆನಡಾ', sa: 'टोरोण्टो', lat: 43.6532, lon: -79.3832, tzOffsetMin: -300),
    PanchangamCity(id: 'london', name: 'London, UK', kn: 'ಲಂಡನ್, UK', sa: 'लण्डन्', lat: 51.5072, lon: -0.1276, tzOffsetMin: 0),
    PanchangamCity(id: 'paris', name: 'Paris, France', kn: 'ಪ್ಯಾರಿಸ್, ಫ್ರಾನ್ಸ್', sa: 'पेरिस्', lat: 48.8566, lon: 2.3522, tzOffsetMin: 60),
    PanchangamCity(id: 'frankfurt', name: 'Frankfurt, Germany', kn: 'ಫ್ರಾಂಕ್‌ಫರ್ಟ್, ಜರ್ಮನಿ', sa: 'फ्रैङ्कफर्ट', lat: 50.1109, lon: 8.6821, tzOffsetMin: 60),
    PanchangamCity(id: 'zurich', name: 'Zurich, Switzerland', kn: 'ಜ್ಯೂರಿಚ್, ಸ್ವಿಟ್ಜರ್ಲೆಂಡ್', sa: 'ज्यूरिख', lat: 47.3769, lon: 8.5417, tzOffsetMin: 60),
    PanchangamCity(id: 'dubai', name: 'Dubai, UAE', kn: 'ದುಬೈ, UAE', sa: 'दुबई', lat: 25.2048, lon: 55.2708, tzOffsetMin: 240),
    PanchangamCity(id: 'muscat', name: 'Muscat, Oman', kn: 'ಮಸ್ಕತ್, ಒಮಾನ್', sa: 'मस्कट', lat: 23.5880, lon: 58.3829, tzOffsetMin: 240),
    PanchangamCity(id: 'doha', name: 'Doha, Qatar', kn: 'ದೋಹಾ, ಕತಾರ್', sa: 'दोहा', lat: 25.2854, lon: 51.5310, tzOffsetMin: 180),
    PanchangamCity(id: 'singapore', name: 'Singapore', kn: 'ಸಿಂಗಾಪುರ', sa: 'सिङ्गापुरम्', lat: 1.3521, lon: 103.8198, tzOffsetMin: 480),
    PanchangamCity(id: 'kualalumpur', name: 'Kuala Lumpur, Malaysia', kn: 'ಕೌಲಾಲಂಪುರ್, ಮಲೇಷ್ಯಾ', sa: 'क्वालालम्पुर', lat: 3.1390, lon: 101.6869, tzOffsetMin: 480),
    PanchangamCity(id: 'colombo', name: 'Colombo, Sri Lanka', kn: 'ಕೊಲಂಬೋ, ಶ್ರೀಲಂಕಾ', sa: 'कोलम्बो', lat: 6.9271, lon: 79.8612, tzOffsetMin: 330),
    PanchangamCity(id: 'kathmandu', name: 'Kathmandu, Nepal', kn: 'ಕಾಠ್ಮಂಡು, ನೇಪಾಳ', sa: 'काष्ठमण्डपम्', lat: 27.7172, lon: 85.3240, tzOffsetMin: 345),
    PanchangamCity(id: 'tokyo', name: 'Tokyo, Japan', kn: 'ಟೋಕಿಯೋ, ಜಪಾನ್', sa: 'टोक्यो', lat: 35.6762, lon: 139.6503, tzOffsetMin: 540),
    PanchangamCity(id: 'sydney', name: 'Sydney, Australia', kn: 'ಸಿಡ್ನಿ, ಆಸ್ಟ್ರೇಲಿಯಾ', sa: 'सिडनी', lat: -33.8688, lon: 151.2093, tzOffsetMin: 600),
    PanchangamCity(id: 'melbourne', name: 'Melbourne, Australia', kn: 'ಮೆಲ್ಬೋರ್ನ್, ಆಸ್ಟ್ರೇಲಿಯಾ', sa: 'मेलबोर्न', lat: -37.8136, lon: 144.9631, tzOffsetMin: 600),
    PanchangamCity(id: 'auckland', name: 'Auckland, New Zealand', kn: 'ಆಕ್ಲೆಂಡ್, ನ್ಯೂಜಿಲೆಂಡ್', sa: 'ऑकलैण्ड', lat: -36.8485, lon: 174.7633, tzOffsetMin: 720),
    PanchangamCity(id: 'nairobi', name: 'Nairobi, Kenya', kn: 'ನೈರೋಬಿ, ಕೀನ್ಯಾ', sa: 'नैरोबी', lat: -1.2921, lon: 36.8219, tzOffsetMin: 180),
    PanchangamCity(id: 'johannesburg', name: 'Johannesburg, South Africa', kn: 'ಜೋಹಾನ್ಸ್‌ಬರ್ಗ್', sa: 'जोहान्सबर्ग', lat: -26.2041, lon: 28.0473, tzOffsetMin: 120),
  ];

  static double _normDeg(double deg) => ((deg % 360.0) + 360.0) % 360.0;

  static const _varaNames = {
    'en': ['Ravivara (Sun)', 'Somavara (Mon)', 'Mangalavara (Tue)', 'Budhavara (Wed)', 'Guruvara (Thu)', 'Shukravara (Fri)', 'Shanivara (Sat)'],
    'kn': ['ಭಾನುವಾರ', 'ಸೋಮವಾರ', 'ಮಂಗಳವಾರ', 'ಬುಧವಾರ', 'ಗುರುವಾರ', 'ಶುಕ್ರವಾರ', 'ಶನಿವಾರ'],
    'sa': ['रविवासरः', 'सोमवासरः', 'मङ्गलवासरः', 'बुधवासरः', 'गुरुवासरः', 'शुक्रवासरः', 'शनिवासरः'],
  };

  static const _pakshaNames = {
    'en': ['Shukla Paksha', 'Krishna Paksha'],
    'kn': ['ಶುಕ್ಲ ಪಕ್ಷ', 'ಕೃಷ್ಣ ಪಕ್ಷ'],
    'sa': ['शुक्लपक्षः', 'कृष्णपक्षः'],
  };

  static const _tithiBase = {
    'en': ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'],
    'kn': ['ಪ್ರತಿಪದ', 'ದ್ವಿತೀಯಾ', 'ತೃತೀಯಾ', 'ಚತುರ್ಥಿ', 'ಪಂಚಮಿ', 'ಷಷ್ಠಿ', 'ಸಪ್ತಮಿ', 'ಅಷ್ಟಮಿ', 'ನವಮಿ', 'ದಶಮಿ', 'ಏಕಾದಶಿ', 'ದ್ವಾದಶಿ', 'ತ್ರಯೋದಶಿ', 'ಚತುರ್ದಶಿ'],
    'sa': ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी'],
  };

  static const _tithi15 = {
    'en': ['Pournami', 'Amavasya'],
    'kn': ['ಹುಣ್ಣಿಮೆ', 'ಅಮಾವಾಸ್ಯೆ'],
    'sa': ['पूर्णिमा', 'अमावास्या'],
  };

  static const _nakshatras = {
    'en': [
      'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
      'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
      'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
    ],
    'kn': [
      'ಅಶ್ವಿನಿ', 'ಭರಣಿ', 'ಕೃತ್ತಿಕಾ', 'ರೋಹಿಣಿ', 'ಮೃಗಶಿರಾ', 'ಆರ್ದ್ರಾ', 'ಪುನರ್ವಸು', 'ಪುಷ್ಯ', 'ಆಶ್ಲೇಷ',
      'ಮಘಾ', 'ಪೂರ್ವ ಫಲ್ಗುಣಿ', 'ಉತ್ತರ ಫಲ್ಗುಣಿ', 'ಹಸ್ತ', 'ಚಿತ್ರಾ', 'ಸ್ವಾತಿ', 'ವಿಶಾಖ', 'ಅನುರಾಧ', 'ಜ್ಯೇಷ್ಠ',
      'ಮೂಲ', 'ಪೂರ್ವಾಷಾಢ', 'ಉತ್ತರಾಷಾಢ', 'ಶ್ರವಣ', 'ಧನಿಷ್ಠ', 'ಶತಭಿಷ', 'ಪೂರ್ವಾಭಾದ್ರ', 'ಉತ್ತರಾಭಾದ್ರ', 'ರೇವತಿ',
    ],
    'sa': [
      'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिराः', 'आर्द्रा', 'पुनर्वसुः', 'पुष्यः', 'आश्लेषा',
      'मघा', 'पूर्वफल्गुनी', 'उत्तरफल्गुनी', 'हस्तः', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
      'मूलम्', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवणः', 'धनिष्ठा', 'शतभिषा', 'पूर्वभाद्रपदा', 'उत्तरभाद्रपदा', 'रेवती',
    ],
  };

  static const _rahuSlot = [8, 2, 7, 5, 6, 4, 3];
  static const _yamaSlot = [5, 4, 3, 2, 1, 7, 6];
  static const _gulikaSlot = [7, 6, 5, 4, 3, 2, 1];

  static const _chandraMasas = {
    'en': ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwayuja', 'Kartika', 'Margashirsha', 'Pushya', 'Magha', 'Phalguna'],
    'kn': ['ಚೈತ್ರ', 'ವೈಶಾಖ', 'ಜ್ಯೇಷ್ಠ', 'ಆಷಾಢ', 'ಶ್ರಾವಣ', 'ಭಾದ್ರಪದ', 'ಆಶ್ವಯುಜ', 'ಕಾರ್ತಿಕ', 'ಮಾರ್ಗಶಿರ', 'ಪುಷ್ಯ', 'ಮಾಘ', 'ಫಾಲ್ಗುಣ'],
    'sa': ['चैत्रः', 'वैशाखः', 'ज्येष्ठः', 'आषाढः', 'श्रावणः', 'भाद्रपदः', 'आश्वयुजः', 'कार्तिकः', 'मार्गशीर्षः', 'पौषः', 'माघः', 'फाल्गुनः'],
  };

  static const _souraMasas = {
    'en': ['Mesha', 'Vrishabha', 'Mithuna', 'Karkataka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'],
    'kn': ['ಮೇಷ', 'ವೃಷಭ', 'ಮಿಥುನ', 'ಕರ್ಕಾಟಕ', 'ಸಿಂಹ', 'ಕನ್ಯಾ', 'ತುಲಾ', 'ವೃಶ್ಚಿಕ', 'ಧನು', 'ಮಕರ', 'ಕುಂಭ', 'ಮೀನ'],
    'sa': ['मेषः', 'वृषभः', 'मिथुनम्', 'कर्कटः', 'सिंहः', 'कन्या', 'तुला', 'वृश्चिकः', 'धनुः', 'मकरः', 'कुम्भः', 'मीनः'],
  };

  static const _samvatsaras = {
    'en': [
      'Prabhava', 'Vibhava', 'Shukla', 'Pramodoota', 'Prajothpatti', 'Angirasa', 'Shrimukha', 'Bhava', 'Yuva', 'Dhatu',
      'Ishwara', 'Bahudhanya', 'Pramathi', 'Vikrama', 'Vrisha', 'Chitrabhanu', 'Swabhanu', 'Tarana', 'Parthiva', 'Vyaya',
      'Sarvajit', 'Sarvadhari', 'Virodhi', 'Vikriti', 'Khara', 'Nandana', 'Vijaya', 'Jaya', 'Manmatha', 'Durmukhi',
      'Hevilambi', 'Vilambi', 'Vikari', 'Sharvari', 'Plava', 'Shubhakrit', 'Shobhakrit', 'Krodhi', 'Vishwavasu', 'Parabhava',
      'Plavanga', 'Kilaka', 'Saumya', 'Sadharana', 'Virodhikrit', 'Paridhavi', 'Pramadicha', 'Ananda', 'Rakshasa', 'Nala',
      'Pingala', 'Kalayukti', 'Siddharthi', 'Raudra', 'Durmati', 'Dundubhi', 'Rudhirodgari', 'Raktakshi', 'Krodhana', 'Akshaya',
    ],
    'kn': [
      'ಪ್ರಭವ', 'ವಿಭವ', 'ಶುಕ್ಲ', 'ಪ್ರಮೋದೂತ', 'ಪ್ರಜೋತ್ಪತ್ತಿ', 'ಆಂಗೀರಸ', 'ಶ್ರೀಮುಖ', 'ಭಾವ', 'ಯುವ', 'ಧಾತು',
      'ಈಶ್ವರ', 'ಬಹುಧಾನ್ಯ', 'ಪ್ರಮಾಥಿ', 'ವಿಕ್ರಮ', 'ವೃಷ', 'ಚಿತ್ರಭಾನು', 'ಸ್ವಭಾನು', 'ತಾರಣ', 'ಪಾರ್ಥಿವ', 'ವ್ಯಯ',
      'ಸರ್ವಜಿತ್', 'ಸರ್ವಧಾರಿ', 'ವಿರೋಧಿ', 'ವಿಕೃತಿ', 'ಖರ', 'ನಂದನ', 'ವಿಜಯ', 'ಜಯ', 'ಮನ್ಮಥ', 'ದುರ್ಮುಖಿ',
      'ಹೇವಿಳಂಬಿ', 'ವಿಳಂಬಿ', 'ವಿಕಾರಿ', 'ಶಾರ್ವರಿ', 'ಪ್ಲವ', 'ಶುಭಕೃತ್', 'ಶೋಭಕೃತ್', 'ಕ್ರೋಧಿ', 'ವಿಶ್ವಾವಸು', 'ಪರಾಭವ',
      'ಪ್ಲವಂಗ', 'ಕೀಲಕ', 'ಸೌಮ್ಯ', 'ಸಾಧಾರಣ', 'ವಿರೋಧಿಕೃತ್', 'ಪರಿಧಾವಿ', 'ಪ್ರಮಾದೀಚ', 'ಆನಂದ', 'ರಾಕ್ಷಸ', 'ನಳ',
      'ಪಿಂಗಳ', 'ಕಾಳಯುಕ್ತಿ', 'ಸಿದ್ಧಾರ್ಥಿ', 'ರೌದ್ರ', 'ದುರ್ಮತಿ', 'ದುಂದುಭಿ', 'ರುಧಿರೋದ್ಗಾರಿ', 'ರಕ್ತಾಕ್ಷಿ', 'ಕ್ರೋಧನ', 'ಅಕ್ಷಯ',
    ],
    'sa': [
      'प्रभवः', 'विभवः', 'शुक्लः', 'प्रमोदूतः', 'प्रजोत्पत्तिः', 'आङ्गिरसः', 'श्रीमुखः', 'भावः', 'युवा', 'धातुः',
      'ईश्वरः', 'बहुधान्यः', 'प्रमाथी', 'विक्रमः', 'वृषः', 'चित्रभानुः', 'स्वभानुः', 'तारणः', 'पार्थिवः', 'व्ययः',
      'सर्वजित्', 'सर्वधारी', 'विरोधी', 'विकृतिः', 'खरः', 'नन्दनः', 'विजयः', 'जयः', 'मन्मथः', 'दुर्मुखी',
      'हेविलम्बी', 'विलम्बी', 'विकारी', 'शार्वरी', 'प्लवः', 'शुभकृत्', 'शोभकृत्', 'क्रोधी', 'विश्वावसुः', 'पराभवः',
      'प्लवङ्गः', 'कीलकः', 'सौम्यः', 'साधारणः', 'विरोधिकृत्', 'परिधावी', 'प्रमादीचः', 'आनन्दः', 'राक्षसः', 'नलः',
      'पिङ्गलः', 'कालयुक्तिः', 'सिद्धार्थी', 'रौद्रः', 'दुर्मतिः', 'दुन्दुभिः', 'रुधिरोद्गारी', 'रक्ताक्षी', 'क्रोधनः', 'अक्षयः',
    ],
  };

  static double _toJd(DateTime dt) => dt.toUtc().millisecondsSinceEpoch / 86400000.0 + 2440587.5;

  static ({double appLon, double decl, double eotMin}) _sunPos(double t) {
    final l0 = _normDeg(280.46646 + 36000.76983 * t + 0.0003032 * t * t);
    final m = _normDeg(357.52911 + 35999.05029 * t - 0.0001537 * t * t);
    final mRad = m * _deg2Rad;
    final e = 0.016708634 - 0.000042037 * t - 0.0000001267 * t * t;
    final c = (1.914602 - 0.004817 * t - 0.000014 * t * t) * math.sin(mRad) +
        (0.019993 - 0.000101 * t) * math.sin(2 * mRad) +
        0.000289 * math.sin(3 * mRad);
    final trueLon = l0 + c;
    final omega = 125.04 - 1934.136 * t;
    final appLon = _normDeg(trueLon - 0.00569 - 0.00478 * math.sin(omega * _deg2Rad));
    final eps0 = 23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60;
    final eps = eps0 + 0.00256 * math.cos(omega * _deg2Rad);
    final decl = math.asin(math.sin(eps * _deg2Rad) * math.sin(appLon * _deg2Rad));
    final y = math.pow(math.tan((eps / 2) * _deg2Rad), 2).toDouble();
    final l0Rad = l0 * _deg2Rad;
    final eotRad = y * math.sin(2 * l0Rad) -
        2 * e * math.sin(mRad) +
        4 * e * y * math.sin(mRad) * math.cos(2 * l0Rad) -
        0.5 * y * y * math.sin(4 * l0Rad) -
        1.25 * e * e * math.sin(2 * mRad);
    return (appLon: appLon, decl: decl, eotMin: 4 * eotRad * _rad2Deg);
  }

  static double _moonLon(double t) {
    final lp = _normDeg(218.3164477 + 481267.88123421 * t - 0.0015786 * t * t);
    final d = _normDeg(297.8501921 + 445267.1114034 * t - 0.0018819 * t * t) * _deg2Rad;
    final m = _normDeg(357.5291092 + 35999.0502909 * t - 0.0001536 * t * t) * _deg2Rad;
    final mp = _normDeg(134.9633964 + 477198.8675055 * t + 0.0087414 * t * t) * _deg2Rad;
    final f = _normDeg(93.2720950 + 483202.0175233 * t - 0.0036539 * t * t) * _deg2Rad;
    final e = 1 - 0.002516 * t - 0.0000074 * t * t;

    final sigmaL = 6288774 * math.sin(mp) +
        1274027 * math.sin(2 * d - mp) +
        658314 * math.sin(2 * d) +
        213618 * math.sin(2 * mp) -
        185116 * e * math.sin(m) -
        114332 * math.sin(2 * f) +
        58793 * math.sin(2 * d - 2 * mp) +
        57066 * e * math.sin(2 * d - m - mp) +
        53322 * math.sin(2 * d + mp) +
        45758 * e * math.sin(2 * d - m) -
        40923 * e * math.sin(m - mp) -
        34720 * math.sin(d) -
        30383 * e * math.sin(m + mp) +
        15327 * math.sin(2 * d - 2 * f) -
        12528 * math.sin(mp + 2 * f) +
        10980 * math.sin(mp - 2 * f) +
        10675 * math.sin(4 * d - mp) +
        10034 * math.sin(3 * mp) +
        8548 * math.sin(4 * d - 2 * mp) -
        7888 * e * math.sin(2 * d + m - mp);
    return _normDeg(lp + sigmaL / 1000000.0);
  }

  static PanchangamCity findNearestCity(double lat, double lon) {
    var best = cities.first;
    var bestDist = double.infinity;
    for (final city in cities) {
      final dLat = (city.lat - lat) * _deg2Rad;
      final dLon = (city.lon - lon) * _deg2Rad;
      final a = math.sin(dLat / 2) * math.sin(dLat / 2) +
          math.cos(lat * _deg2Rad) * math.cos(city.lat * _deg2Rad) * math.sin(dLon / 2) * math.sin(dLon / 2);
      final dist = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a));
      if (dist < bestDist) {
        bestDist = dist;
        best = city;
      }
    }
    return best;
  }

  static String formatCoords(double lat, double lon) {
    final ns = lat >= 0 ? 'N' : 'S';
    final ew = lon >= 0 ? 'E' : 'W';
    return '${lat.abs().toStringAsFixed(2)}°$ns, ${lon.abs().toStringAsFixed(2)}°$ew';
  }

  static String _fmtMin(double totalMinutes) {
    final mins = ((totalMinutes.round() % 1440) + 1440) % 1440;
    final h24 = mins ~/ 60;
    final m = mins % 60;
    final ampm = h24 >= 12 ? 'PM' : 'AM';
    final h12 = h24 % 12 == 0 ? 12 : h24 % 12;
    return '${h12.toString().padLeft(2, '0')}:${m.toString().padLeft(2, '0')} $ampm';
  }

  static String _range(double startMin, double endMin) {
    return '${_fmtMin(startMin)} – ${_fmtMin(endMin)}';
  }

  static String _slotRange(double sunriseMin, double segLen, int slot) {
    return _range(sunriseMin + (slot - 1) * segLen, sunriseMin + slot * segLen);
  }

  static PanchangamData calculate(
    DateTime now,
    String lang, {
    double lat = _kolarLat,
    double lon = _kolarLon,
    int tzOffsetMin = _istOffsetMin,
  }) {
    final key = ['en', 'kn', 'sa'].contains(lang) ? lang : 'en';
    final local = now.toUtc().add(Duration(minutes: tzOffsetMin));
    final weekday = local.weekday % 7; // Sun=0..Sat=6

    final noonUtc = DateTime.utc(local.year, local.month, local.day, 12, 0).subtract(Duration(minutes: tzOffsetMin));
    final tNoon = (_toJd(noonUtc) - 2451545.0) / 36525.0;
    final solarNoon = _sunPos(tNoon);

    final latRad = lat * _deg2Rad;
    final cosHa = (math.cos(90.833 * _deg2Rad) - math.sin(latRad) * math.sin(solarNoon.decl)) /
        (math.cos(latRad) * math.cos(solarNoon.decl));
    final haDeg = math.acos(cosHa.clamp(-1.0, 1.0)) * _rad2Deg;

    final solarNoonMin = 720 - 4 * lon - solarNoon.eotMin + tzOffsetMin;
    final sunriseMin = solarNoonMin - 4 * haDeg;
    final sunsetMin = solarNoonMin + 4 * haDeg;
    final segLen = (sunsetMin - sunriseMin) / 8.0;

    final pratahSandhya = _range(sunriseMin - 48, sunriseMin + 24);
    final madhyahnikaSandhya = _range(solarNoonMin - 24, solarNoonMin + 24);
    final sayamSandhya = _range(sunsetMin - 24, sunsetMin + 24);

    final tNow = (_toJd(now) - 2451545.0) / 36525.0;
    final sunLon = _sunPos(tNow).appLon;
    final moonLon = _moonLon(tNow);
    final ayanamsha = 23.85483 + tNow * 1.396042;

    final tithiAngle = _normDeg(moonLon - sunLon);
    final tithiIdx = (tithiAngle / 12.0).floor();
    final isShukla = tithiIdx < 15;
    final paksha = _pakshaNames[key]![isShukla ? 0 : 1];
    final dayInPaksha = tithiIdx % 15;
    final tithiName = dayInPaksha == 14
        ? _tithi15[key]![isShukla ? 0 : 1]
        : _tithiBase[key]![dayInPaksha];

    final nakIdx = (_normDeg(moonLon - ayanamsha) / (360.0 / 27.0)).floor();

    // Souramana
    final siderealSun = _normDeg(sunLon - ayanamsha);
    final solarSignIdx = (siderealSun / 30.0).floor();
    final solarDayApprox = (siderealSun % 30.0).floor() + 1;
    final ayana = (solarSignIdx >= 9 || solarSignIdx <= 2)
        ? (key == 'kn' ? 'ಉತ್ತರಾಯಣ' : key == 'sa' ? 'उत्तरायणम्' : 'Uttarayana')
        : (key == 'kn' ? 'ದಕ್ಷಿಣಾಯಣ' : key == 'sa' ? 'दक्षिणायनम्' : 'Dakshinayana');
    final souramana = '${_souraMasas[key]![solarSignIdx]} · $solarDayApprox ($ayana)';

    // Chandramana (Amanta)
    const synodicRate = 12.190749;
    final jdNow = _toJd(now);
    final tNew = (jdNow - tithiAngle / synodicRate - 2451545.0) / 36525.0;
    final newSign = (_normDeg(_sunPos(tNew).appLon - (23.85483 + tNew * 1.396042)) / 30.0).floor();
    final tNextNew = (jdNow + (360.0 - tithiAngle) / synodicRate - 2451545.0) / 36525.0;
    final nextSign = (_normDeg(_sunPos(tNextNew).appLon - (23.85483 + tNextNew * 1.396042)) / 30.0).floor();
    final isAdhika = newSign == nextSign;
    final chandraMasaIdx = (newSign + 1) % 12;
    final adhikaPrefix = isAdhika ? (key == 'kn' ? 'ಅಧಿಕ ' : key == 'sa' ? 'अधिक ' : 'Adhika ') : '';
    final chandraMasa = '$adhikaPrefix${_chandraMasas[key]![chandraMasaIdx]}';

    var shakaYear = local.year - 78;
    if (local.month <= 3 && chandraMasaIdx >= 9) shakaYear = local.year - 79;
    final samvatsaraIdx = ((shakaYear + 11) % 60 + 60) % 60;
    final chandramana = '${_samvatsaras[key]![samvatsaraIdx]} · $chandraMasa';
    final months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    final dateStr = '${local.day.toString().padLeft(2, '0')} ${months[local.month - 1]} ${local.year}';
    final h12 = local.hour % 12 == 0 ? 12 : local.hour % 12;
    final ampm = local.hour >= 12 ? 'PM' : 'AM';
    final tzLabel = tzOffsetMin == _istOffsetMin ? 'IST' : 'Local';
    final istTimeStr = '${h12.toString().padLeft(2, '0')}:${local.minute.toString().padLeft(2, '0')}:${local.second.toString().padLeft(2, '0')} $ampm $tzLabel';

    return PanchangamData(
      date: dateStr,
      istTime: istTimeStr,
      vara: _varaNames[key]![weekday],
      tithi: '$tithiName ($paksha)',
      nakshatra: _nakshatras[key]![nakIdx],
      sunrise: _fmtMin(sunriseMin),
      sunset: _fmtMin(sunsetMin),
      rahuKala: _slotRange(sunriseMin, segLen, _rahuSlot[weekday]),
      yamagandaKala: _slotRange(sunriseMin, segLen, _yamaSlot[weekday]),
      gulikaKala: _slotRange(sunriseMin, segLen, _gulikaSlot[weekday]),
      pratahSandhya: pratahSandhya,
      madhyahnikaSandhya: madhyahnikaSandhya,
      sayamSandhya: sayamSandhya,
      chandramana: chandramana,
      souramana: souramana,
    );
  }
}
