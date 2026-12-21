import 'package:flutter/material.dart';
import '../config/api_config.dart';
import '../services/api_service.dart';
import '../state/app_state.dart';
import '../theme/app_theme.dart';

class SevasScreen extends StatefulWidget {
  final AppState appState;
  const SevasScreen({super.key, required this.appState});

  @override
  State<SevasScreen> createState() => _SevasScreenState();
}

class _SevasScreenState extends State<SevasScreen> {
  List<Map<String, dynamic>> _sevas = [];
  String _selectedCategory = 'All';
  String _search = '';
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadSevas();
  }

  Future<void> _loadSevas() async {
    setState(() => _loading = true);
    try {
      final data = await ApiService.fetchSevas();
      if (mounted) setState(() { _sevas = data; _loading = false; });
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  List<String> get _categories {
    final cats = <String>{'All'};
    for (final s in _sevas) {
      final c = (s['category'] ?? '').toString();
      if (c.isNotEmpty) cats.add(c);
    }
    return cats.toList();
  }

  List<Map<String, dynamic>> get _filteredSevas {
    final q = _search.trim().toLowerCase();
    return _sevas.where((s) {
      if (_selectedCategory != 'All' && s['category'] != _selectedCategory) return false;
      if (q.isEmpty) return true;
      return (s['name'] ?? '').toString().toLowerCase().contains(q) ||
          (s['nameKannada'] ?? '').toString().toLowerCase().contains(q) ||
          (s['description'] ?? '').toString().toLowerCase().contains(q);
    }).toList();
  }

  void _openBookingDialog(Map<String, dynamic> seva) {
    final nameCtrl = TextEditingController();
    final emailCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    final amountCtrl = TextEditingController(text: (seva['amount'] ?? 501).toString());
    String paymentMethod = 'UPI Payment';
    bool submitting = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setSheetState) {
            return Padding(
              padding: EdgeInsets.fromLTRB(16, 16, 16, MediaQuery.of(ctx).viewInsets.bottom + 16),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Book Seva: ${seva['name']}',
                      style: Theme.of(ctx).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: nameCtrl,
                      decoration: const InputDecoration(labelText: 'Devotee Full Name *', border: OutlineInputBorder(), isDense: true),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: emailCtrl,
                      keyboardType: TextInputType.emailAddress,
                      decoration: const InputDecoration(labelText: 'Email Address *', border: OutlineInputBorder(), isDense: true),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: phoneCtrl,
                      keyboardType: TextInputType.phone,
                      decoration: const InputDecoration(labelText: 'Phone Number', border: OutlineInputBorder(), isDense: true),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: amountCtrl,
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(labelText: 'Amount (₹) *', border: OutlineInputBorder(), isDense: true),
                    ),
                    const SizedBox(height: 10),
                    DropdownButtonFormField<String>(
                      value: paymentMethod,
                      decoration: const InputDecoration(labelText: 'Payment Mode', border: OutlineInputBorder(), isDense: true),
                      items: const [
                        DropdownMenuItem(value: 'UPI Payment', child: Text('UPI (GPay / PhonePe / Paytm)')),
                        DropdownMenuItem(value: 'Online Transfer', child: Text('Net Banking / NEFT / IMPS')),
                        DropdownMenuItem(value: 'Cash', child: Text('Cash at Mutt Office')),
                      ],
                      onChanged: (v) {
                        if (v != null) setSheetState(() => paymentMethod = v);
                      },
                    ),
                    const SizedBox(height: 10),
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: Theme.of(ctx).colorScheme.primary.withOpacity(0.06),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: const Text(
                        'Bank: ${BankDetails.bankName} | A/C: ${BankDetails.accountNumber} | IFSC: ${BankDetails.ifsc}',
                        style: TextStyle(fontSize: 11.5),
                      ),
                    ),
                    const SizedBox(height: 14),
                    SizedBox(
                      width: double.infinity,
                      child: FilledButton(
                        style: FilledButton.styleFrom(backgroundColor: AppTheme.primaryMaroon),
                        onPressed: submitting
                            ? null
                            : () async {
                                final amt = double.tryParse(amountCtrl.text.trim()) ?? 0;
                                if (nameCtrl.text.trim().isEmpty || emailCtrl.text.trim().isEmpty || amt <= 0) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(content: Text('Please enter name, valid email, and amount.')),
                                  );
                                  return;
                                }
                                setSheetState(() => submitting = true);
                                try {
                                  final res = await ApiService.submitDonation({
                                    'donorName': nameCtrl.text.trim(),
                                    'email': emailCtrl.text.trim(),
                                    'phone': phoneCtrl.text.trim(),
                                    'amount': amt,
                                    'purpose': (seva['purpose'] ?? seva['name']).toString(),
                                    'paymentMethod': paymentMethod,
                                    'date': DateTime.now().toIso8601String().split('T').first,
                                  });
                                  if (!mounted) return;
                                  Navigator.of(ctx).pop();
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(content: Text('Seva recorded! Receipt: ${res['receiptNumber'] ?? 'Generated'}')),
                                  );
                                } catch (_) {
                                  setSheetState(() => submitting = false);
                                  if (mounted) {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      const SnackBar(content: Text('Unable to submit Seva. Please check connection.')),
                                    );
                                  }
                                }
                              },
                        child: Text(submitting ? 'Submitting...' : 'Confirm Seva Booking'),
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final sevas = _filteredSevas;
    return RefreshIndicator(
      onRefresh: _loadSevas,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 6),
            child: TextField(
              decoration: const InputDecoration(
                hintText: 'Search Sevas...',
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
              children: _categories
                  .map((c) => Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: ChoiceChip(
                          label: Text(c),
                          selected: _selectedCategory == c,
                          onSelected: (_) => setState(() => _selectedCategory = c),
                        ),
                      ))
                  .toList(),
            ),
          ),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : sevas.isEmpty
                    ? Center(child: Text(widget.appState.t('noItems')))
                    : ListView.separated(
                        padding: const EdgeInsets.all(14),
                        itemCount: sevas.length,
                        separatorBuilder: (_, __) => const Divider(height: 18),
                        itemBuilder: (ctx, i) {
                          final seva = sevas[i];
                          final available = seva['isAvailable'] != false;
                          return Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text((seva['name'] ?? '').toString(), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5)),
                                    if ((seva['nameKannada'] ?? '').toString().isNotEmpty)
                                      Text(seva['nameKannada'].toString(), style: const TextStyle(fontSize: 12)),
                                    const SizedBox(height: 4),
                                    Text((seva['description'] ?? '').toString(), style: const TextStyle(fontSize: 12.5)),
                                    if ((seva['schedule'] ?? '').toString().isNotEmpty) ...[
                                      const SizedBox(height: 4),
                                      Text(seva['schedule'].toString(), style: const TextStyle(fontSize: 11.5, fontStyle: FontStyle.italic)),
                                    ],
                                  ],
                                ),
                              ),
                              const SizedBox(width: 10),
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.end,
                                children: [
                                  Text(
                                    '₹${seva['amount']}',
                                    style: TextStyle(
                                      fontSize: 15,
                                      fontWeight: FontWeight.w800,
                                      color: Theme.of(context).colorScheme.primary,
                                    ),
                                  ),
                                  const SizedBox(height: 6),
                                  FilledButton(
                                    style: FilledButton.styleFrom(
                                      backgroundColor: AppTheme.primaryMaroon,
                                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                                    ),
                                    onPressed: available ? () => _openBookingDialog(seva) : null,
                                    child: Text(available ? 'Select' : 'Closed', style: const TextStyle(fontSize: 12)),
                                  ),
                                ],
                              ),
                            ],
                          );
                        },
                      ),
          ),
        ],
      ),
    );
  }
}
