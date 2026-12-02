import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { TEMPLE_INFO } from '../config/templeConfig';
import Navbar from './Navbar';
import ThemeToggle from './ThemeToggle';

const LANGUAGES = [
  { code: 'kn', name: 'ಕನ್ನಡ', label: 'ಕನ್ನಡ (Kannada)' },
  { code: 'en', name: 'EN', label: 'English' },
  { code: 'sa', name: 'संस्कृतम्', label: 'संस्कृतम् (Sanskrit)' },
  { code: 'te', name: 'తెలుగు', label: 'తెలుగు (Telugu)' },
];

export default function Header() {
  const { currentLanguage, changeLanguage, t } = useLanguage();

  return (
    <header role="banner" className="site-header site-header-sticky">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Compact Sticky Main Math Banner (Replaces top maroon strip + tall static banner) */}
      <div className="banner-wrapper">
        <div className="banner-container banner-compact" aria-label="Math Header Masthead">
          <Link to="/" className="banner-brand-link" aria-label={t('heroTitle')}>
            <img
              src={TEMPLE_INFO.sealImage}
              alt="Kolar Sringeri Sri Shankara Math Emblem"
              className="banner-seal-img"
            />
            <div className="banner-brand-text">
              <span className="banner-brand-title">{t('heroTitle')}</span>
              <span className="banner-brand-subtitle">{t('topBarWelcome')}</span>
            </div>
          </Link>

          <div className="banner-controls">
            <div className="language-switcher" role="group" aria-label="Select language">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  className={`lang-btn ${currentLanguage === lang.code ? 'active' : ''}`}
                  onClick={() => changeLanguage(lang.code)}
                  title={lang.label}
                  aria-label={`Switch to ${lang.label}`}
                  aria-pressed={currentLanguage === lang.code}
                >
                  {lang.name}
                </button>
              ))}
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Slim Sticky Navigation */}
      <Navbar />
    </header>
  );
}
