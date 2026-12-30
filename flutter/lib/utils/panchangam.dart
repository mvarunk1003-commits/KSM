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
  });
}

class KolarPanchangam {
  static const double _kolarLat = 13.1362;
  static const double _kolarLon = 78.1291;
  static const int _istOffsetMin = 330;
  static const double _deg2Rad = math.pi / 180.0;
  static const double _rad2Deg = 180.0 / math.pi;

  static const List<PanchangamCity> cities = [
    PanchangamCity(id: 'kolar', name: 'Kolar, KA', kn: 'ಕೋಲಾರ, ಕರ್ನಾಟಕ', sa: 'कोलारनगरम्', lat: 13.1362, lon: 78.1291),
    PanchangamCity(id: 'sringeri', name: 'Sringeri, KA', kn: 'ಶೃಂಗೇರಿ, ಕರ್ನಾಟಕ', sa: 'शृङ्गेरी', lat: 13.4150, lon: 75.2547),
    PanchangamCity(id: 'bengaluru', name: 'Bengaluru, KA', kn: 'ಬೆಂಗಳೂರು, ಕರ್ನಾಟಕ', sa: 'बेङ्गलूरु', lat: 12.9716, lon: 77.5946),
    PanchangamCity(id: 'mysuru', name: 'Mysuru, KA', kn: 'ಮೈಸೂರು, ಕರ್ನಾಟಕ', sa: 'मैसूरु', lat: 12.2958, lon: 76.6394),
    PanchangamCity(id: 'mangaluru', name: 'Mangaluru, KA', kn: 'ಮಂಗಳೂರು, ಕರ್ನಾಟಕ', sa: 'मङ्गलूरु', lat: 12.9141, lon: 74.8560),
    PanchangamCity(id: 'shivamogga', name: 'Shivamogga, KA', kn: 'ಶಿವಮೊಗ್ಗ, ಕರ್ನಾಟಕ', sa: 'शिवमोग्गा', lat: 13.9299, lon: 75.5681),
    PanchangamCity(id: 'tumakuru', name: 'Tumakuru, KA', kn: 'ತುಮಕೂರು, ಕರ್ನಾಟಕ', sa: 'तुमकूरु', lat: 13.3379, lon: 77.1173),
    PanchangamCity(id: 'hubballi', name: 'Hubballi, KA', kn: 'ಹುಬ್ಬಳ್ಳಿ, ಕರ್ನಾಟಕ', sa: 'हुब्बळ्ळी', lat: 15.3647, lon: 75.1240),
    PanchangamCity(id: 'tirupati', name: 'Tirupati, AP', kn: 'ತಿರುಪತಿ', sa: 'तिरुपतिः', lat: 13.6288, lon: 79.4192),
    PanchangamCity(id: 'chennai', name: 'Chennai, TN', kn: 'ಚೆನ್ನೈ', sa: 'चेन्नई', lat: 13.0827, lon: 80.2707),
    PanchangamCity(id: 'kanchipuram', name: 'Kanchipuram, TN', kn: 'ಕಾಂಚೀಪುರಂ', sa: 'काञ्चीपुरम्', lat: 12.8342, lon: 79.7036),
    PanchangamCity(id: 'kalady', name: 'Kalady, KL', kn: 'ಕಾಲಡಿ', sa: 'कालडी', lat: 10.1682, lon: 76.4388),
    PanchangamCity(id: 'hyderabad', name: 'Hyderabad, TS', kn: 'ಹೈದರಾಬಾದ್', sa: 'हैदराबाद', lat: 17.3850, lon: 78.4867),
    PanchangamCity(id: 'mumbai', name: 'Mumbai, MH', kn: 'ಮುಂಬೈ', sa: 'मुम्बई', lat: 19.0760, lon: 72.8777),
    PanchangamCity(id: 'delhi', name: 'New Delhi', kn: 'ನವದೆಹಲಿ', sa: 'नवदेहली', lat: 28.6139, lon: 77.2090),
    PanchangamCity(id: 'varanasi', name: 'Varanasi, UP', kn: 'ವಾರಣಾಸಿ', sa: 'वाराणसी', lat: 25.3176, lon: 82.9739),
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

    final tithiIdx = (_normDeg(moonLon - sunLon) / 12.0).floor();
    final isShukla = tithiIdx < 15;
    final paksha = _pakshaNames[key]![isShukla ? 0 : 1];
    final dayInPaksha = tithiIdx % 15;
    final tithiName = dayInPaksha == 14
        ? _tithi15[key]![isShukla ? 0 : 1]
        : _tithiBase[key]![dayInPaksha];

    final nakIdx = (_normDeg(moonLon - ayanamsha) / (360.0 / 27.0)).floor();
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
    );
  }
}
