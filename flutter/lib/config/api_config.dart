class ApiConfig {
  static const String serverRoot = 'http://15.206.128.103';
  static const String apiBaseUrl = '$serverRoot/api';

  static String resolveAssetUrl(String? path) {
    if (path == null || path.isEmpty) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    if (path.startsWith('/assets')) return '$serverRoot$path';
    if (path.startsWith('/uploads')) {
      final file = path.split('/').last;
      return '$serverRoot/assets/$file';
    }
    return '$serverRoot/assets/$path';
  }
}

class TempleInfo {
  static const String nameEn = 'Kolar Sringeri Sri Shankara Math';
  static const String nameKn = 'ಶ್ರೀ ಕೋಲಾರ ಶೃಂಗೇರಿ ಶಂಕರ ಮಠ';
  static const String nameSa = 'श्री कोलार शृङ्गेरी शङ्करमठः';

  static const String lineageEn = 'Branch of Dakshinamnaya Sri Sharada Peetham, Sringeri';
  static const String lineageKn = 'ದಕ್ಷಿಣಾಮ್ನಾಯ ಶೃಂಗೇರಿ ಶ್ರೀಶಾರದಾ ಪೀಠಮ್ ಶಾಖಾ ಮಠ';
  static const String lineageSa = 'दक्षिणाम्नाय शृङ्गेरी श्रीशारदापीठस्य शाखा';

  static const String address = 'Kote, Kolar, Karnataka – 563101, India';
  static const String phone = '+91 97310 40800';
  static const String email = 'info@kolarshankaramutt.org';
  static const String donationEmail = 'donations@kolarshankaramutt.org';
  static const String officeHours = '9:00 AM – 6:00 PM';
  static const String morningDarshan = '08:00 AM – 12:30 PM';
  static const String mahamangalarathi = '12:00 PM & 08:00 PM';
  static const String eveningDarshan = '06:00 PM – 08:30 PM';
}

class BankDetails {
  static const String accountName = 'ಶ್ರೀಶಂಕರ ಸೇವಾ ಟ್ರಸ್ಟ್, ಕೋಲಾರ';
  static const String accountNumber = '0539101043618';
  static const String ifsc = 'CNRB0000539';
  static const String bankName = 'Canara Bank — Kolar Branch';
  static const String acceptedModes = 'GPay · PhonePe · Paytm · BHIM · Net Banking';
}
