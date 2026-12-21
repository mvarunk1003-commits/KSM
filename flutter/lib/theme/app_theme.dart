import 'package:flutter/material.dart';

class AppTheme {
  static const Color primaryMaroon = Color(0xFF721616);
  static const Color primaryMaroonDark = Color(0xFF480C0C);
  static const Color saffronAccent = Color(0xFFC25311);
  static const Color goldAccent = Color(0xFFC59B27);
  static const Color darkGold = Color(0xFFE6C667);

  static const Color lightBg = Color(0xFFFBF8F3);
  static const Color lightSurface = Color(0xFFFFFFFF);
  static const Color lightSecondaryBg = Color(0xFFF4EDE2);
  static const Color lightText = Color(0xFF23140B);
  static const Color lightMutedText = Color(0xFF6B5648);
  static const Color lightBorder = Color(0xFFE4D6C3);

  static const Color darkBg = Color(0xFF110A06);
  static const Color darkSurface = Color(0xFF221710);
  static const Color darkSecondaryBg = Color(0xFF1B120C);
  static const Color darkText = Color(0xFFF7EFE6);
  static const Color darkMutedText = Color(0xFFB7A596);
  static const Color darkBorder = Color(0xFF3D2B1D);

  static ThemeData lightTheme = ThemeData(
    useMaterial3: true,
    brightness: Brightness.light,
    scaffoldBackgroundColor: lightBg,
    colorScheme: const ColorScheme.light(
      primary: primaryMaroon,
      secondary: goldAccent,
      surface: lightSurface,
      onPrimary: Colors.white,
      onSurface: lightText,
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: Color(0xFFFDF9F3),
      foregroundColor: lightText,
      elevation: 1,
      surfaceTintColor: Colors.transparent,
    ),
    cardTheme: CardThemeData(
      color: lightSurface,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(color: goldAccent.withOpacity(0.32)),
      ),
    ),
    dividerColor: lightBorder,
  );

  static ThemeData darkTheme = ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    scaffoldBackgroundColor: darkBg,
    colorScheme: const ColorScheme.dark(
      primary: darkGold,
      secondary: saffronAccent,
      surface: darkSurface,
      onPrimary: Color(0xFF1D1007),
      onSurface: darkText,
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: Color(0xFF19110B),
      foregroundColor: darkText,
      elevation: 1,
      surfaceTintColor: Colors.transparent,
    ),
    cardTheme: CardThemeData(
      color: darkSurface,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(color: darkGold.withOpacity(0.26)),
      ),
    ),
    dividerColor: darkBorder,
  );
}
