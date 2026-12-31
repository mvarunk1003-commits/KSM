import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config/api_config.dart';
import '../services/api_service.dart';
import '../state/app_state.dart';
import '../theme/app_theme.dart';
import '../utils/panchangam.dart';
import '../widgets/event_detail_sheet.dart';

class HomeScreen extends StatefulWidget {
  final AppState appState;
  final VoidCallback onOpenSevas;
  final VoidCallback onOpenUpdates;

  const HomeScreen({
    super.key,
    required this.appState,
    required this.onOpenSevas,
    required this.onOpenUpdates,
  });

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  static const String _panchangamLocKey = 'ksm_panchangam_location';
  late Timer _clockTimer;
  DateTime _now = DateTime.now();
  DateTime? _selectedDate; // null = live today
  List<Map<String, dynamic>> _notices = [];
  List<Map<String, dynamic>> _activities = [];
  Map<String, dynamic>? _youtubeData;
  int _showcaseIndex = 0;
  bool _loading = true;
  String _selectedCityId = 'kolar';
  bool _useGpsLocation = false;
  double? _gpsLat;
  double? _gpsLon;
  int? _gpsTzOffsetMin;
  bool _detectingLoc = false;

  @override
  void initState() {
    super.initState();
    _clockTimer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() => _now = DateTime.now());
    });
    _loadSavedLocation();
    _loadNotices();
  }

  Future<void> _loadSavedLocation() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_panchangamLocKey);
      if (raw == null) return;
      final data = jsonDecode(raw) as Map<String, dynamic>;
      if (!mounted) return;
      setState(() {
        if (data['mode'] == 'gps' && data['lat'] is num && data['lon'] is num) {
          _useGpsLocation = true;
          _gpsLat = (data['lat'] as num).toDouble();
          _gpsLon = (data['lon'] as num).toDouble();
          _gpsTzOffsetMin = (data['tzOffsetMin'] as num?)?.toInt();
        } else if (data['cityId'] is String) {
          _useGpsLocation = false;
          _selectedCityId = data['cityId'] as String;
        }
      });
    } catch (_) {}
  }

  Future<void> _saveLocation() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final payload = _useGpsLocation
          ? {'mode': 'gps', 'lat': _gpsLat, 'lon': _gpsLon, 'tzOffsetMin': _gpsTzOffsetMin}
          : {'mode': 'city', 'cityId': _selectedCityId};
      await prefs.setString(_panchangamLocKey, jsonEncode(payload));
    } catch (_) {}
  }

  Future<void> _promptAndDetectLocation() async {
    final allow = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Allow Location Access?'),
        content: const Text(
          'Share your device location to calculate exact local Sunrise, Sunset, Sandhya Kalam, and Panchangam timings for your place.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: const Text('Use City List'),
          ),
          FilledButton(
            onPressed: () => Navigator.of(ctx).pop(true),
            child: const Text('Allow & Detect'),
          ),
        ],
      ),
    );
    if (allow != true || !mounted) return;

    setState(() => _detectingLoc = true);
    try {
      var perm = await Geolocator.checkPermission();
      if (perm == LocationPermission.denied) {
        perm = await Geolocator.requestPermission();
      }
      if (perm == LocationPermission.denied || perm == LocationPermission.deniedForever) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Location permission denied. Using selected city.')),
          );
        }
        return;
      }
      final pos = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(accuracy: LocationAccuracy.low, timeLimit: Duration(seconds: 10)),
      );
      if (!mounted) return;
      setState(() {
        _useGpsLocation = true;
        _gpsLat = pos.latitude;
        _gpsLon = pos.longitude;
        _gpsTzOffsetMin = DateTime.now().timeZoneOffset.inMinutes;
      });
      await _saveLocation();
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Unable to detect GPS location. Using selected city.')),
        );
      }
    } finally {
      if (mounted) setState(() => _detectingLoc = false);
    }
  }

  @override
  void dispose() {
    _clockTimer.cancel();
    super.dispose();
  }

  Future<void> _loadNotices() async {
    try {
      final results = await Future.wait([
        ApiService.fetchAnnouncements(),
        ApiService.fetchActivities(),
        ApiService.fetchYoutubeLatest(),
      ]);
      final list = results[0] as List<Map<String, dynamic>>;
      final acts = results[1] as List<Map<String, dynamic>>;
      final yt = results[2] as Map<String, dynamic>?;
      list.sort((a, b) {
        final pinA = a['isPinned'] == true ? 0 : 1;
        final pinB = b['isPinned'] == true ? 0 : 1;
        if (pinA != pinB) return pinA - pinB;
        const rank = {'Urgent': 0, 'Important': 1, 'General': 2};
        final pA = rank[a['priority']] ?? 2;
        final pB = rank[b['priority']] ?? 2;
        return pA - pB;
      });
      if (mounted) {
        setState(() {
          _notices = list;
          _activities = acts;
          _youtubeData = yt;
          _loading = false;
        });
      }
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final appState = widget.appState;
    final selectedCity = KolarPanchangam.cities.firstWhere(
      (c) => c.id == _selectedCityId,
      orElse: () => KolarPanchangam.cities.first,
    );
    final activeLat = (_useGpsLocation && _gpsLat != null) ? _gpsLat! : selectedCity.lat;
    final activeLon = (_useGpsLocation && _gpsLon != null) ? _gpsLon! : selectedCity.lon;
    final activeTz = (_useGpsLocation && _gpsTzOffsetMin != null) ? _gpsTzOffsetMin! : selectedCity.tzOffsetMin;
    final effectiveDate = _selectedDate ?? _now;
    final p = KolarPanchangam.calculate(
      effectiveDate,
      appState.language,
      lat: activeLat,
      lon: activeLon,
      tzOffsetMin: activeTz,
    );

    return RefreshIndicator(
      onRefresh: _loadNotices,
      child: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          // 1. Today's Panchangam & Sandhya Kalam Card
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          appState.t('panchangamHeading'),
                          style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w700,
                            color: Theme.of(context).colorScheme.primary,
                          ),
                        ),
                      ),
                      Text(
                        _useGpsLocation
                            ? 'Near ${KolarPanchangam.findNearestCity(activeLat, activeLon).labelFor(appState.language)} (${KolarPanchangam.formatCoords(activeLat, activeLon)})'
                            : '${selectedCity.labelFor(appState.language)} (${KolarPanchangam.formatCoords(activeLat, activeLon)})',
                        style: const TextStyle(fontSize: 11),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      IconButton(
                        tooltip: 'Previous Day',
                        onPressed: () {
                          final base = _selectedDate ?? _now;
                          setState(() => _selectedDate = DateTime(base.year, base.month, base.day - 1, 6, 30));
                        },
                        icon: const Icon(Icons.chevron_left),
                      ),
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: () async {
                            final picked = await showDatePicker(
                              context: context,
                              initialDate: _selectedDate ?? _now,
                              firstDate: DateTime(1900),
                              lastDate: DateTime(2100),
                            );
                            if (picked != null && mounted) {
                              setState(() => _selectedDate = DateTime(picked.year, picked.month, picked.day, 6, 30));
                            }
                          },
                          icon: const Icon(Icons.calendar_month_outlined, size: 16),
                          label: Text(p.date, overflow: TextOverflow.ellipsis),
                        ),
                      ),
                      IconButton(
                        tooltip: 'Next Day',
                        onPressed: () {
                          final base = _selectedDate ?? _now;
                          setState(() => _selectedDate = DateTime(base.year, base.month, base.day + 1, 6, 30));
                        },
                        icon: const Icon(Icons.chevron_right),
                      ),
                      if (_selectedDate != null)
                        TextButton(
                          onPressed: () => setState(() => _selectedDate = null),
                          child: const Text('Today'),
                        ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Expanded(
                        child: DropdownButtonFormField<String>(
                          value: _useGpsLocation ? '__gps__' : selectedCity.id,
                          isDense: true,
                          decoration: const InputDecoration(
                            labelText: 'City',
                            border: OutlineInputBorder(),
                            contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                          ),
                          items: [
                            ...KolarPanchangam.cities.map(
                              (c) => DropdownMenuItem(
                                value: c.id,
                                child: Text(
                                  '${c.labelFor(appState.language)} (${KolarPanchangam.formatCoords(c.lat, c.lon)})',
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                            ),
                            if (_useGpsLocation)
                              const DropdownMenuItem(
                                value: '__gps__',
                                child: Text('My Current Location (GPS)'),
                              ),
                          ],
                          onChanged: (val) {
                            if (val == null) return;
                            if (val == '__gps__') {
                              _promptAndDetectLocation();
                              return;
                            }
                            setState(() {
                              _useGpsLocation = false;
                              _selectedCityId = val;
                            });
                            _saveLocation();
                          },
                        ),
                      ),
                      const SizedBox(width: 8),
                      OutlinedButton.icon(
                        onPressed: _detectingLoc ? null : _promptAndDetectLocation,
                        icon: Icon(_detectingLoc ? Icons.gps_fixed : Icons.my_location, size: 16),
                        label: Text(_detectingLoc ? 'Detecting...' : 'Location'),
                      ),
                    ],
                  ),
                  const Divider(height: 16),
                  Wrap(
                    spacing: 10,
                    runSpacing: 8,
                    children: [
                      _PanchChip(label: 'Date', value: p.date),
                      _PanchChip(label: 'Time', value: p.istTime),
                      _PanchChip(label: 'Vara', value: p.vara),
                      _PanchChip(label: 'Tithi', value: p.tithi),
                      _PanchChip(label: 'Nakshatra', value: p.nakshatra),
                      _PanchChip(label: 'Sun', value: '${p.sunrise} / ${p.sunset}'),
                      _PanchChip(label: 'Rahu', value: p.rahuKala),
                      _PanchChip(label: 'Yamaganda', value: p.yamagandaKala),
                      _PanchChip(label: 'Gulika', value: p.gulikaKala),
                      _PanchChip(label: 'Chandramana', value: p.chandramana),
                      _PanchChip(label: 'Souramana', value: p.souramana),
                    ],
                  ),
                  const Divider(height: 18),
                  Text(
                    'Sandhya Kalam',
                    style: TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w700,
                      color: Theme.of(context).colorScheme.primary,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 10,
                    runSpacing: 8,
                    children: [
                      _PanchChip(label: 'Pratah Sandhya', value: p.pratahSandhya),
                      _PanchChip(label: 'Madhyahnika Sandhya', value: p.madhyahnikaSandhya),
                      _PanchChip(label: 'Sayam Sandhya', value: p.sayamSandhya),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),

          // 1B. Pinned & Latest Event Highlights (Images, Videos, PDFs)
          _buildEventMediaShowcase(context),
          const SizedBox(height: 12),

          // 2. Official Math YouTube Channel & Latest Video
          _buildYoutubeCard(context),
          const SizedBox(height: 16),

          // 3. Important Notices Panel
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                appState.t('importantNotices'),
                style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700),
              ),
              TextButton(onPressed: widget.onOpenUpdates, child: const Text('View All')),
            ],
          ),
          if (_loading)
            const Center(child: Padding(padding: EdgeInsets.all(16), child: CircularProgressIndicator()))
          else if (_notices.isEmpty)
            Padding(padding: const EdgeInsets.all(12), child: Text(appState.t('noItems')))
          else
            ..._notices.take(4).map((n) => Card(
                  margin: const EdgeInsets.only(bottom: 8),
                  child: ListTile(
                    onTap: () => showEventDetailSheet(
                      context,
                      item: n,
                      type: 'announcement',
                      onParticipate: widget.onOpenSevas,
                    ),
                    title: Text((n['title'] ?? '').toString(), style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
                    subtitle: Text(
                      (n['description'] ?? '').toString(),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontSize: 12.5),
                    ),
                    trailing: Chip(
                      label: Text((n['priority'] ?? 'General').toString(), style: const TextStyle(fontSize: 11)),
                      visualDensity: VisualDensity.compact,
                    ),
                  ),
                )),

          const SizedBox(height: 16),

          // 4. Minimal Sacred Heritage Timeline
          Text(
            appState.t('heritageTitle'),
            style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 6),
          Text(appState.t('heritageIntro'), style: const TextStyle(fontSize: 13, height: 1.45)),
          const SizedBox(height: 10),
          const _TimelineRow(year: '1928', title: 'Sri Sri Chandrashekhara Bharati Mahaswamiji Visit'),
          const _TimelineRow(year: '1930', title: 'Foundation & Consecration of Kolar Math'),
          const _TimelineRow(year: '1965', title: 'Sri Sri Abhinava Vidyatirtha Mahaswamiji Visit'),
          const _TimelineRow(year: '2019', title: 'Punar Pratishtha by Jagadguru Mahasannidhanam'),
          const _TimelineRow(year: 'Present', title: 'Dharmadhikari Sri Ramakrishna J. N.'),

          const SizedBox(height: 16),

          // 5. Darshan Timings at bottom
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    appState.t('darshanTitle'),
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: Theme.of(context).colorScheme.primary,
                    ),
                  ),
                  const Divider(height: 14),
                  _TimingRow(label: appState.t('morningDarshan'), time: TempleInfo.morningDarshan),
                  _TimingRow(label: appState.t('mahamangalarathi'), time: TempleInfo.mahamangalarathi),
                  _TimingRow(label: appState.t('eveningDarshan'), time: TempleInfo.eveningDarshan),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  bool _isPdf(String path) => path.toLowerCase().split('?').first.endsWith('.pdf');

  bool _isVideo(String path) {
    final clean = path.toLowerCase().split('?').first;
    return ['.mp4', '.webm', '.mov', '.m4v', '.ogg', '.ogv'].any(clean.endsWith);
  }

  List<Map<String, dynamic>> _buildShowcaseSlides() {
    final combined = [
      ..._notices.map((a) => {...a, '_type': 'announcement'}),
      ..._activities.map((a) => {...a, '_type': 'activity'}),
    ];
    combined.sort((a, b) {
      final pinA = a['isPinned'] == true ? 0 : 1;
      final pinB = b['isPinned'] == true ? 0 : 1;
      if (pinA != pinB) return pinA - pinB;
      final dA = (a['fromDate'] ?? a['date'] ?? '').toString();
      final dB = (b['fromDate'] ?? b['date'] ?? '').toString();
      return dB.compareTo(dA);
    });

    final slides = <Map<String, dynamic>>[];
    for (final item in combined) {
      final media = (item['images'] as List?)?.whereType<String>().where((p) => p.isNotEmpty).toList() ?? [];
      if (media.isNotEmpty) {
        slides.add({'item': item, 'media': media.first, 'type': item['_type']});
      }
      if (slides.length >= 6) break;
    }
    return slides;
  }

  Widget _buildEventMediaShowcase(BuildContext context) {
    final slides = _buildShowcaseSlides();
    if (slides.isEmpty) return const SizedBox.shrink();

    final safeIdx = _showcaseIndex < slides.length ? _showcaseIndex : 0;
    final current = slides[safeIdx];
    final item = current['item'] as Map<String, dynamic>;
    final media = current['media'] as String;
    final type = current['type'] as String;
    final isPinned = item['isPinned'] == true;
    final isPdf = _isPdf(media);
    final isVideo = _isVideo(media);

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    'Pinned & Latest Event Highlights',
                    style: TextStyle(
                      fontWeight: FontWeight.w700,
                      fontSize: 13.5,
                      color: Theme.of(context).colorScheme.primary,
                    ),
                  ),
                ),
                TextButton(
                  onPressed: widget.onOpenUpdates,
                  child: const Text('View All'),
                ),
              ],
            ),
            InkWell(
              onTap: () {
                if (isPdf || isVideo) {
                  launchUrl(Uri.parse(ApiConfig.resolveAssetUrl(media)), mode: LaunchMode.externalApplication);
                } else {
                  showEventDetailSheet(context, item: item, type: type, onParticipate: widget.onOpenSevas);
                }
              },
              child: ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: AspectRatio(
                  aspectRatio: 16 / 9,
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      if (!isPdf && !isVideo)
                        Container(
                          color: const Color(0xFF1B110B),
                          child: Image.network(
                            ApiConfig.resolveAssetUrl(media),
                            fit: BoxFit.contain,
                            errorBuilder: (_, __, ___) => const Center(
                              child: Icon(Icons.image_not_supported_outlined, color: Colors.white54),
                            ),
                          ),
                        )
                      else
                        Container(
                          color: isPdf ? const Color(0xFFF6EFE6) : const Color(0xFF1B110B),
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(
                                isPdf ? Icons.picture_as_pdf_outlined : Icons.play_circle_filled,
                                size: 44,
                                color: isPdf ? AppTheme.primaryMaroon : const Color(0xFFE6C667),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                isPdf ? 'Tap to Open PDF Document' : 'Tap to Play Event Video',
                                style: TextStyle(
                                  fontWeight: FontWeight.w700,
                                  fontSize: 13,
                                  color: isPdf ? const Color(0xFF23140B) : Colors.white,
                                ),
                              ),
                            ],
                          ),
                        ),
                      Positioned(
                        top: 8,
                        left: 8,
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
                          decoration: BoxDecoration(
                            color: isPinned ? AppTheme.goldAccent : AppTheme.primaryMaroon.withOpacity(0.92),
                            borderRadius: BorderRadius.circular(999),
                          ),
                          child: Text(
                            isPinned ? 'PINNED EVENT' : 'LATEST EVENT',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w700,
                              color: isPinned ? const Color(0xFF23140B) : Colors.white,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
            const SizedBox(height: 8),
            InkWell(
              onTap: () => showEventDetailSheet(context, item: item, type: type, onParticipate: widget.onOpenSevas),
              child: Text(
                (item['title'] ?? '').toString(),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
              ),
            ),
            if (slides.length > 1) ...[
              const SizedBox(height: 8),
              SizedBox(
                height: 34,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: slides.length,
                  separatorBuilder: (_, __) => const SizedBox(width: 6),
                  itemBuilder: (_, idx) {
                    final s = slides[idx];
                    final sMedia = s['media'] as String;
                    final active = idx == safeIdx;
                    return InkWell(
                      onTap: () => setState(() => _showcaseIndex = idx),
                      child: Container(
                        width: 44,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(6),
                          border: Border.all(
                            color: active ? AppTheme.primaryMaroon : Colors.grey.withOpacity(0.4),
                            width: active ? 2 : 1,
                          ),
                          color: Theme.of(context).colorScheme.surface,
                        ),
                        clipBehavior: Clip.antiAlias,
                        alignment: Alignment.center,
                        child: !_isPdf(sMedia) && !_isVideo(sMedia)
                            ? Image.network(ApiConfig.resolveAssetUrl(sMedia), fit: BoxFit.cover, width: 44, height: 34)
                            : Text(
                                _isPdf(sMedia) ? 'PDF' : 'VID',
                                style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w800),
                              ),
                      ),
                    );
                  },
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildYoutubeCard(BuildContext context) {
    final latest = _youtubeData?['latest'] as Map<String, dynamic>?;
    final channelUrl = (_youtubeData?['channelUrl'] ?? 'https://www.youtube.com/@Kolarshankaramata').toString();
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Row(
                  children: [
                    Icon(Icons.play_circle_fill, color: Color(0xFFCC0000), size: 20),
                    SizedBox(width: 6),
                    Text('@Kolarshankaramata', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5)),
                  ],
                ),
                TextButton(
                  onPressed: () => launchUrl(Uri.parse(channelUrl), mode: LaunchMode.externalApplication),
                  child: const Text('Visit Channel'),
                ),
              ],
            ),
            if (latest != null) ...[
              InkWell(
                onTap: () => launchUrl(Uri.parse((latest['url'] ?? channelUrl).toString()), mode: LaunchMode.externalApplication),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if ((latest['thumbnail'] ?? '').toString().isNotEmpty)
                      ClipRRect(
                        borderRadius: BorderRadius.circular(8),
                        child: AspectRatio(
                          aspectRatio: 16 / 9,
                          child: Container(
                            color: const Color(0xFF140D08),
                            child: Image.network(
                              latest['thumbnail'].toString(),
                              width: double.infinity,
                              fit: BoxFit.contain,
                            ),
                          ),
                        ),
                      ),
                    const SizedBox(height: 8),
                    Text((latest['title'] ?? '').toString(), maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _PanchChip extends StatelessWidget {
  final String label;
  final String value;
  const _PanchChip({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.primary.withOpacity(0.06),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(label.toUpperCase(), style: const TextStyle(fontSize: 9.5, fontWeight: FontWeight.w700)),
          Text(value, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }
}

class _TimelineRow extends StatelessWidget {
  final String year;
  final String title;
  const _TimelineRow({required this.year, required this.title});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 68,
            padding: const EdgeInsets.symmetric(vertical: 3, horizontal: 6),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: AppTheme.goldAccent),
            ),
            alignment: Alignment.center,
            child: Text(year, style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700)),
          ),
          const SizedBox(width: 10),
          Expanded(child: Padding(padding: const EdgeInsets.only(top: 3), child: Text(title, style: const TextStyle(fontSize: 13)))),
        ],
      ),
    );
  }
}

class _TimingRow extends StatelessWidget {
  final String label;
  final String time;
  const _TimingRow({required this.label, required this.time});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 13)),
          Text(time, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
        ],
      ),
    );
  }
}
