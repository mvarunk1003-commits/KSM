import 'dart:async';
import 'package:flutter/material.dart';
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
  late Timer _clockTimer;
  DateTime _now = DateTime.now();
  List<Map<String, dynamic>> _notices = [];
  Map<String, dynamic>? _youtubeData;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _clockTimer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() => _now = DateTime.now());
    });
    _loadNotices();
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
        ApiService.fetchYoutubeLatest(),
      ]);
      final list = results[0] as List<Map<String, dynamic>>;
      final yt = results[1] as Map<String, dynamic>?;
      list.sort((a, b) {
        final pinA = a['isPinned'] == true ? 0 : 1;
        final pinB = b['isPinned'] == true ? 0 : 1;
        if (pinA != pinB) return pinA - pinB;
        const rank = {'Urgent': 0, 'Important': 1, 'General': 2};
        final pA = rank[a['priority']] ?? 2;
        final pB = rank[b['priority']] ?? 2;
        return pA - pB;
      });
      if (mounted) setState(() { _notices = list; _youtubeData = yt; _loading = false; });
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final appState = widget.appState;
    final p = KolarPanchangam.calculate(_now, appState.language);

    return RefreshIndicator(
      onRefresh: _loadNotices,
      child: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          // 1. Today's Panchangam Card
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        appState.t('panchangamHeading'),
                        style: TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w700,
                          color: Theme.of(context).colorScheme.primary,
                        ),
                      ),
                      const Text('Kolar, KA', style: TextStyle(fontSize: 11)),
                    ],
                  ),
                  const Divider(height: 14),
                  Wrap(
                    spacing: 10,
                    runSpacing: 8,
                    children: [
                      _PanchChip(label: 'Date', value: p.date),
                      _PanchChip(label: 'IST', value: p.istTime),
                      _PanchChip(label: 'Vara', value: p.vara),
                      _PanchChip(label: 'Tithi', value: p.tithi),
                      _PanchChip(label: 'Nakshatra', value: p.nakshatra),
                      _PanchChip(label: 'Sun', value: '${p.sunrise} / ${p.sunset}'),
                      _PanchChip(label: 'Rahu', value: p.rahuKala),
                      _PanchChip(label: 'Yamaganda', value: p.yamagandaKala),
                      _PanchChip(label: 'Gulika', value: p.gulikaKala),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),

          // 1B. Official Math YouTube Channel & Latest Video
          _buildYoutubeCard(context),
          const SizedBox(height: 12),

          // 2. Seva Booking Callout near top
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF4F0E0E), Color(0xFF7D1A1A)],
              ),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: AppTheme.goldAccent.withOpacity(0.5)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  appState.t('sevaBannerTitle'),
                  style: const TextStyle(color: Color(0xFFFCF6BA), fontSize: 16, fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 4),
                Text(
                  appState.t('sevaBannerDesc'),
                  style: const TextStyle(color: Color(0xFFF8EFE6), fontSize: 13),
                ),
                const SizedBox(height: 12),
                FilledButton(
                  style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFFE6C667),
                    foregroundColor: const Color(0xFF24140A),
                  ),
                  onPressed: widget.onOpenSevas,
                  child: Text(appState.t('bookSevaBtn')),
                ),
              ],
            ),
          ),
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
                        child: Image.network(latest['thumbnail'].toString(), height: 165, width: double.infinity, fit: BoxFit.cover),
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
