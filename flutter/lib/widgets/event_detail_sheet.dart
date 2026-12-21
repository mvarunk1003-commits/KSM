import 'package:flutter/material.dart';
import '../config/api_config.dart';
import '../theme/app_theme.dart';

void showEventDetailSheet(
  BuildContext context, {
  required Map<String, dynamic> item,
  required String type,
  VoidCallback? onParticipate,
}) {
  final images = (item['images'] as List?)?.whereType<String>().toList() ?? [];
  final firstImage = images.firstWhere(
    (p) => !p.toLowerCase().endsWith('.pdf'),
    orElse: () => '',
  );
  final fromDate = (item['fromDate'] ?? item['date'] ?? '').toString();
  final toDate = (item['toDate'] ?? '').toString();
  final timings = (item['timings'] ?? '').toString();
  final venue = (item['venue'] ?? '').toString();
  final priority = (item['priority'] ?? 'General').toString();

  showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(18)),
    ),
    builder: (ctx) {
      return DraggableScrollableSheet(
        initialChildSize: 0.75,
        minChildSize: 0.45,
        maxChildSize: 0.94,
        expand: false,
        builder: (_, scrollController) {
          return Column(
            children: [
              Container(
                margin: const EdgeInsets.only(top: 10, bottom: 6),
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.grey.withOpacity(0.4),
                  borderRadius: BorderRadius.circular(4),
                ),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                child: Row(
                  children: [
                    Chip(
                      label: Text(type == 'announcement' ? 'Announcement' : 'Activity'),
                      visualDensity: VisualDensity.compact,
                    ),
                    if (type == 'announcement') ...[
                      const SizedBox(width: 6),
                      Chip(
                        label: Text(priority),
                        visualDensity: VisualDensity.compact,
                      ),
                    ],
                    const Spacer(),
                    IconButton(
                      icon: const Icon(Icons.close),
                      onPressed: () => Navigator.of(ctx).pop(),
                    ),
                  ],
                ),
              ),
              const Divider(height: 1),
              Expanded(
                child: ListView(
                  controller: scrollController,
                  padding: const EdgeInsets.all(16),
                  children: [
                    Text(
                      (item['title'] ?? '').toString(),
                      style: Theme.of(ctx).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700),
                    ),
                    const SizedBox(height: 10),
                    if (fromDate.isNotEmpty)
                      _MetaRow(icon: Icons.calendar_today_outlined, text: toDate.isNotEmpty && toDate != fromDate ? '$fromDate – $toDate' : fromDate),
                    if (timings.isNotEmpty)
                      _MetaRow(icon: Icons.access_time_outlined, text: timings),
                    if (venue.isNotEmpty)
                      _MetaRow(icon: Icons.place_outlined, text: venue),
                    if (firstImage.isNotEmpty) ...[
                      const SizedBox(height: 12),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(10),
                        child: Image.network(
                          ApiConfig.resolveAssetUrl(firstImage),
                          height: 200,
                          width: double.infinity,
                          fit: BoxFit.cover,
                          errorBuilder: (_, __, ___) => const SizedBox.shrink(),
                        ),
                      ),
                    ],
                    const SizedBox(height: 14),
                    Text(
                      (item['description'] ?? '').toString(),
                      style: Theme.of(ctx).textTheme.bodyMedium?.copyWith(height: 1.55),
                    ),
                    const SizedBox(height: 20),
                  ],
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                child: Row(
                  children: [
                    if (onParticipate != null)
                      Expanded(
                        child: FilledButton.icon(
                          style: FilledButton.styleFrom(backgroundColor: AppTheme.primaryMaroon),
                          onPressed: () {
                            Navigator.of(ctx).pop();
                            onParticipate();
                          },
                          icon: const Icon(Icons.volunteer_activism_outlined),
                          label: const Text('Participate / Book Seva'),
                        ),
                      ),
                    if (onParticipate != null) const SizedBox(width: 10),
                    OutlinedButton(
                      onPressed: () => Navigator.of(ctx).pop(),
                      child: const Text('Close'),
                    ),
                  ],
                ),
              ),
            ],
          );
        },
      );
    },
  );
}

class _MetaRow extends StatelessWidget {
  final IconData icon;
  final String text;
  const _MetaRow({required this.icon, required this.text});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 5),
      child: Row(
        children: [
          Icon(icon, size: 15, color: Theme.of(context).colorScheme.primary),
          const SizedBox(width: 6),
          Expanded(child: Text(text, style: const TextStyle(fontSize: 13))),
        ],
      ),
    );
  }
}
