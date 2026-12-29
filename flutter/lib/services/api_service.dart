import 'dart:convert';
import 'package:http/http.dart' as http;
import '../config/api_config.dart';

class ApiService {
  static Future<List<Map<String, dynamic>>> fetchActivities() async {
    final res = await http.get(Uri.parse('${ApiConfig.apiBaseUrl}/activities'));
    if (res.statusCode == 200) {
      final data = jsonDecode(res.body);
      if (data is List) return data.cast<Map<String, dynamic>>();
    }
    return [];
  }

  static Future<List<Map<String, dynamic>>> fetchAnnouncements() async {
    final res = await http.get(Uri.parse('${ApiConfig.apiBaseUrl}/announcements?published=true'));
    if (res.statusCode == 200) {
      final data = jsonDecode(res.body);
      if (data is List) {
        return data
            .cast<Map<String, dynamic>>()
            .where((a) => a['isPublished'] != false)
            .toList();
      }
    }
    return [];
  }

  static Future<List<Map<String, dynamic>>> fetchSevas() async {
    final res = await http.get(Uri.parse('${ApiConfig.apiBaseUrl}/sevas'));
    if (res.statusCode == 200) {
      final data = jsonDecode(res.body);
      if (data is List) return data.cast<Map<String, dynamic>>();
    }
    return [];
  }

  static Future<Map<String, dynamic>> submitDonation(Map<String, dynamic> payload) async {
    final res = await http.post(
      Uri.parse('${ApiConfig.apiBaseUrl}/donations'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(payload),
    );
    return jsonDecode(res.body) as Map<String, dynamic>;
  }

  static Future<Map<String, dynamic>?> fetchYoutubeLatest() async {
    try {
      final res = await http.get(Uri.parse('${ApiConfig.apiBaseUrl}/youtube/latest'));
      if (res.statusCode == 200) {
        return jsonDecode(res.body) as Map<String, dynamic>;
      }
    } catch (_) {}
    return null;
  }

  static Future<bool> submitContact(Map<String, String> payload) async {
    final res = await http.post(
      Uri.parse('${ApiConfig.apiBaseUrl}/contact'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(payload),
    );
    return res.statusCode >= 200 && res.statusCode < 300;
  }
}
