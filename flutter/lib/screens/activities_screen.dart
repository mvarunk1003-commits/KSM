import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../state/app_state.dart';
import '../widgets/event_detail_sheet.dart';

class ActivitiesScreen extends StatefulWidget {
  final AppState appState;
  final VoidCallback onBookSeva;

  const ActivitiesScreen({super.key, required this.appState, required this.onBookSeva});

  @override
  State<ActivitiesScreen> createState() => _ActivitiesScreenState();
}

class _ActivitiesScreenState extends State<ActivitiesScreen> {
  List<Map<String, dynamic>> _activities = [];
  List<Map<String, dynamic>> _announcements = [];
  String _filter = 'all';
  String _search = '';
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final results = await Future.wait([
        ApiService.fetchActivities(),
        ApiService.fetchAnnouncements(),
      ]);
      if (mounted) {
        setState(() {
          _activities = results[0].map((e) => {...e, '_type': 'activity'}).toList();
          _announcements = results[1].map((e) => {...e, '_type': 'announcement'}).toList();
          _loading = false;
        });
      }
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  List<Map<String, dynamic>> get _filtered {
    final combined = _filter == 'activity'
        ? _activities
        : _filter == 'announcement'
            ? _announcements
            : [..._activities, ..._announcements];
    final q = _search.trim().toLowerCase();
    final list = q.isEmpty
        ? combined
        : combined.where((i) {
            final t = (i['title'] ?? '').toString().toLowerCase();
            final d = (i['description'] ?? '').toString().toLowerCase();
            return t.contains(q) || d.contains(q);
          }).toList();
    list.sort((a, b) {
      final dA = (a['fromDate'] ?? a['date'] ?? '').toString();
      final dB = (b['fromDate'] ?? b['date'] ?? '').toString();
      return dB.compareTo(dA);
    });
    return list;
  }

  @override
  Widget build(BuildContext context) {
    final appState = widget.appState;
    final items = _filtered;

    return RefreshIndicator(
      onRefresh: _load,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 6),
            child: TextField(
              decoration: const InputDecoration(
                hintText: 'Search activities & announcements...',
                prefixIcon: Icon(Icons.search),
                border: OutlineInputBorder(),
                isDense: true,
              ),
              onChanged: (v) => setState(() => _search = v),
            ),
          ),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
            child: Row(
              children: [
                ChoiceChip(
                  label: Text('${appState.t('all')} (${_activities.length + _announcements.length})'),
                  selected: _filter == 'all',
                  onSelected: (_) => setState(() => _filter = 'all'),
                ),
                const SizedBox(width: 8),
                ChoiceChip(
                  label: Text('${appState.t('activities')} (${_activities.length})'),
                  selected: _filter == 'activity',
                  onSelected: (_) => setState(() => _filter = 'activity'),
                ),
                const SizedBox(width: 8),
                ChoiceChip(
                  label: Text('${appState.t('announcements')} (${_announcements.length})'),
                  selected: _filter == 'announcement',
                  onSelected: (_) => setState(() => _filter = 'announcement'),
                ),
              ],
            ),
          ),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : items.isEmpty
                    ? Center(child: Text(appState.t('noItems')))
                    : ListView.separated(
                        padding: const EdgeInsets.all(14),
                        itemCount: items.length,
                        separatorBuilder: (_, __) => const Divider(height: 16),
                        itemBuilder: (ctx, i) {
                          final item = items[i];
                          final type = (item['_type'] ?? 'activity').toString();
                          final date = (item['fromDate'] ?? item['date'] ?? '').toString();
                          return ListTile(
                            contentPadding: EdgeInsets.zero,
                            onTap: () => showEventDetailSheet(
                              context,
                              item: item,
                              type: type,
                              onParticipate: widget.onBookSeva,
                            ),
                            title: Row(
                              children: [
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                  decoration: BoxDecoration(
                                    color: Theme.of(context).colorScheme.primary.withOpacity(0.1),
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: Text(
                                    type == 'announcement' ? 'Notice' : 'Activity',
                                    style: TextStyle(
                                      fontSize: 10.5,
                                      fontWeight: FontWeight.w700,
                                      color: Theme.of(context).colorScheme.primary,
                                    ),
                                  ),
                                ),
                                if (date.isNotEmpty) ...[
                                  const SizedBox(width: 8),
                                  Text(date, style: const TextStyle(fontSize: 11.5)),
                                ],
                              ],
                            ),
                            subtitle: Padding(
                              padding: const EdgeInsets.only(top: 4),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    (item['title'] ?? '').toString(),
                                    style: TextStyle(
                                      fontWeight: FontWeight.w700,
                                      fontSize: 14.5,
                                      color: Theme.of(context).colorScheme.onSurface,
                                    ),
                                  ),
                                  const SizedBox(height: 3),
                                  Text(
                                    (item['description'] ?? '').toString(),
                                    maxLines: 2,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(fontSize: 12.5),
                                  ),
                                ],
                              ),
                            ),
                            trailing: const Icon(Icons.chevron_right),
                          );
                        },
                      ),
          ),
        ],
      ),
    );
  }
}
