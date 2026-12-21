import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

class AppState extends ChangeNotifier {
  String _language = 'kn';
  bool _isDarkMode = false;

  String get language => _language;
  bool get isDarkMode => _isDarkMode;

  AppState() {
    _loadPrefs();
  }

  Future<void> _loadPrefs() async {
    final prefs = await SharedPreferences.getInstance();
    final savedLang = prefs.getString('ksm_lang');
    if (savedLang != null && ['kn', 'en', 'sa'].contains(savedLang)) {
      _language = savedLang;
    }
    _isDarkMode = prefs.getBool('ksm_dark_mode') ?? false;
    notifyListeners();
  }

  Future<void> setLanguage(String lang) async {
    if (!['kn', 'en', 'sa'].contains(lang)) return;
    _language = lang;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('ksm_lang', lang);
  }

  Future<void> toggleTheme() async {
    _isDarkMode = !_isDarkMode;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('ksm_dark_mode', _isDarkMode);
  }

  String t(String key) {
    return _dict[_language]?[key] ?? _dict['en']?[key] ?? key;
  }

  static const Map<String, Map<String, String>> _dict = {
    'kn': {
      'home': 'ಮುಖಪುಟ',
      'updates': 'ಕಾರ್ಯಕ್ರಮ & ಪ್ರಕಟಣೆ',
      'sevas': 'ಇ-ಸೇವೆ',
      'contact': 'ಸಂಪರ್ಕ',
      'panchangamHeading': '॥ ಇಂದಿನ ಪಂಚಾಂಗ ॥',
      'sevaBannerTitle': 'ಆನ್‌ಲೈನ್ ಸೇವಾ ನೋಂದಣಿ ಮತ್ತು ಕಾಣಿಕೆ',
      'sevaBannerDesc': 'ನಿತ್ಯ ಪೂಜೆ, ಅನ್ನದಾನ ಮತ್ತು ವಿಶೇಷ ಉತ್ಸವಗಳಲ್ಲಿ ಭಾಗವಹಿಸಿ.',
      'bookSevaBtn': 'ಸೇವಾ ಬುಕಿಂಗ್ ತೆರೆಯಿರಿ',
      'importantNotices': 'ಮುಖ್ಯ ಸೂಚನೆಗಳು',
      'heritageTitle': 'ಶ್ರೀ ಮಠದ ಪರಂಪರೆ',
      'heritageIntro': 'ಜಗದ್ಗುರು ಶ್ರೀ ಆದಿ ಶಂಕರಾಚಾರ್ಯರು ಸ್ಥಾಪಿಸಿದ ದಕ್ಷಿಣಾಮ್ನಾಯ ಶೃಂಗೇರಿ ಶ್ರೀ ಶಾರದಾ ಪೀಠದ ಕೋಲಾರ ಶಾಖಾ ಮಠ.',
      'darshanTitle': 'ದರ್ಶನ ಮತ್ತು ಪೂಜಾ ಸಮಯ',
      'morningDarshan': 'ಬೆಳಗಿನ ದರ್ಶನ',
      'mahamangalarathi': 'ಮಹಾಮಂಗಳಾರತಿ',
      'eveningDarshan': 'ಸಂಜೆ ದರ್ಶನ',
      'all': 'ಎಲ್ಲಾ',
      'activities': 'ಕಾರ್ಯಕ್ರಮಗಳು',
      'announcements': 'ಪ್ರಕಟಣೆಗಳು',
      'noItems': 'ಯಾವುದೇ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.',
    },
    'en': {
      'home': 'Home',
      'updates': 'Updates',
      'sevas': 'Sevas',
      'contact': 'Contact',
      'panchangamHeading': "॥ Today's Panchangam ॥",
      'sevaBannerTitle': 'Online Seva & Devotee Offerings',
      'sevaBannerDesc': 'Participate in Nitya Pooja, Annadanam, and special Math Sevas.',
      'bookSevaBtn': 'Book a Seva',
      'importantNotices': 'Important Notices',
      'heritageTitle': 'Sacred Heritage & Timeline',
      'heritageIntro': 'A branch of Dakshinamnaya Sri Sharada Peetham, Sringeri, preserving Advaita Vedanta and Sanatana Dharma in Kolar.',
      'darshanTitle': 'Darshan & Pooja Timings',
      'morningDarshan': 'Morning Darshan',
      'mahamangalarathi': 'Mahamangalarathi',
      'eveningDarshan': 'Evening Darshan',
      'all': 'All',
      'activities': 'Activities',
      'announcements': 'Announcements',
      'noItems': 'No items available.',
    },
    'sa': {
      'home': 'गृहम्',
      'updates': 'कार्यक्रमाः',
      'sevas': 'ई-सेवा',
      'contact': 'सम्पर्कः',
      'panchangamHeading': '॥ अद्यतनं पञ्चाङ्गम् ॥',
      'sevaBannerTitle': 'ई-सेवापञ्जीकरणं भक्तसमर्पणम्',
      'sevaBannerDesc': 'नित्यपूजासु अन्नदाने च कुत्रापि स्थित्वा भागं गृह्णन्तु।',
      'bookSevaBtn': 'ई-सेवा समर्प्यताम्',
      'importantNotices': 'प्रमुखसूचनाः',
      'heritageTitle': 'श्रीमठपरम्परा',
      'heritageIntro': 'दक्षिणाम्नाय शृङ्गेरी श्रीशारदापीठस्य कोलारशाखामठः।',
      'darshanTitle': 'दर्शनसमयाः',
      'morningDarshan': 'प्रातर्दर्शनम्',
      'mahamangalarathi': 'महामङ्गलारतिः',
      'eveningDarshan': 'सायंदर्शनम्',
      'all': 'सर्वम्',
      'activities': 'कार्यक्रमाः',
      'announcements': 'घोषणाः',
      'noItems': 'किमपि न लभ्यते।',
    },
  };
}
