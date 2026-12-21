import 'package:flutter/material.dart';
import 'config/api_config.dart';
import 'state/app_state.dart';
import 'theme/app_theme.dart';
import 'screens/home_screen.dart';
import 'screens/activities_screen.dart';
import 'screens/sevas_screen.dart';
import 'screens/contact_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const KolarMathApp());
}

class KolarMathApp extends StatefulWidget {
  const KolarMathApp({super.key});

  @override
  State<KolarMathApp> createState() => _KolarMathAppState();
}

class _KolarMathAppState extends State<KolarMathApp> {
  final AppState _appState = AppState();

  @override
  void dispose() {
    _appState.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: _appState,
      builder: (context, _) {
        return MaterialApp(
          title: TempleInfo.nameEn,
          debugShowCheckedModeBanner: false,
          theme: AppTheme.lightTheme,
          darkTheme: AppTheme.darkTheme,
          themeMode: _appState.isDarkMode ? ThemeMode.dark : ThemeMode.light,
          home: MainShell(appState: _appState),
        );
      },
    );
  }
}

class MainShell extends StatefulWidget {
  final AppState appState;
  const MainShell({super.key, required this.appState});

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _currentIndex = 0;

  void _switchTab(int index) {
    setState(() => _currentIndex = index);
  }

  @override
  Widget build(BuildContext context) {
    final appState = widget.appState;
    final isDark = appState.isDarkMode;
    final title = appState.language == 'kn'
        ? TempleInfo.nameKn
        : appState.language == 'sa'
            ? TempleInfo.nameSa
            : TempleInfo.nameEn;
    final lineage = appState.language == 'kn'
        ? TempleInfo.lineageKn
        : appState.language == 'sa'
            ? TempleInfo.lineageSa
            : TempleInfo.lineageEn;

    final screens = [
      HomeScreen(appState: appState, onOpenSevas: () => _switchTab(2), onOpenUpdates: () => _switchTab(1)),
      ActivitiesScreen(appState: appState, onBookSeva: () => _switchTab(2)),
      SevasScreen(appState: appState),
      ContactScreen(appState: appState),
    ];

    return Scaffold(
      appBar: AppBar(
        titleSpacing: 12,
        title: Row(
          children: [
            ClipOval(
              child: Image.asset(
                'assets/images/temple_seal.png',
                width: 36,
                height: 36,
                fit: BoxFit.contain,
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    lineage,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 10.5,
                      fontStyle: FontStyle.italic,
                      color: isDark ? AppTheme.darkGold : AppTheme.saffronAccent,
                    ),
                  ),
                  Text(
                    title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 14.5,
                      fontWeight: FontWeight.w700,
                      color: isDark ? AppTheme.darkGold : AppTheme.saffronAccent,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          DropdownButtonHideUnderline(
            child: DropdownButton<String>(
              value: appState.language,
              iconSize: 18,
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: Theme.of(context).colorScheme.onSurface,
              ),
              items: const [
                DropdownMenuItem(value: 'kn', child: Text('ಕನ್ನಡ')),
                DropdownMenuItem(value: 'en', child: Text('EN')),
                DropdownMenuItem(value: 'sa', child: Text('संस्कृतम्')),
              ],
              onChanged: (val) {
                if (val != null) appState.setLanguage(val);
              },
            ),
          ),
          IconButton(
            tooltip: isDark ? 'Switch to light mode' : 'Switch to dark mode',
            icon: Icon(isDark ? Icons.light_mode_outlined : Icons.dark_mode_outlined),
            onPressed: appState.toggleTheme,
          ),
        ],
      ),
      body: IndexedStack(
        index: _currentIndex,
        children: screens,
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: _switchTab,
        destinations: [
          NavigationDestination(
            icon: const Icon(Icons.temple_hindu_outlined),
            selectedIcon: const Icon(Icons.temple_hindu),
            label: appState.t('home'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.campaign_outlined),
            selectedIcon: const Icon(Icons.campaign),
            label: appState.t('updates'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.volunteer_activism_outlined),
            selectedIcon: const Icon(Icons.volunteer_activism),
            label: appState.t('sevas'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.location_on_outlined),
            selectedIcon: const Icon(Icons.location_on),
            label: appState.t('contact'),
          ),
        ],
      ),
    );
  }
}
