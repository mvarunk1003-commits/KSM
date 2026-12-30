import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { usePWA } from '../context/PWAContext';
import { TEMPLE_INFO } from '../config/templeConfig';
import { SearchIcon, DownloadIcon } from './Icons';
import ThemeToggle from './ThemeToggle';

const LANGUAGES = [
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'en', label: 'English' },
  { code: 'sa', label: 'संस्कृतम्' },
  { code: 'te', label: 'తెలుగు' },
];

export default function Header() {
  const navigate = useNavigate();
  const { currentLanguage, changeLanguage, t } = useLanguage();
  const pwa = usePWA();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (q) {
      navigate(`/activities?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/activities');
    }
  };

  return (
    <header role="banner" className="site-header site-header-sticky sringeri-header">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="sringeri-header-inner">
        {/* Left: Emblem + Two-Line Stacked Traditional Masthead */}
        <Link to="/" className="sringeri-brand" aria-label={t('heroTitle')} onClick={closeMobileMenu}>
          <img
            src={TEMPLE_INFO.sealImage}
            alt="Kolar Sringeri Sri Shankara Math Emblem"
            className="sringeri-seal"
          />
          <div className="sringeri-brand-text">
            <span className="sringeri-brand-lineage">{t('topBarWelcome')}</span>
            <span className="sringeri-brand-title">{t('heroTitle')}</span>
          </div>
        </Link>

        {/* Right: Single-Row Navigation + Search + Language & Theme Controls */}
        <div className="sringeri-right-cluster">
          <nav role="navigation" aria-label="Main Navigation" className="sringeri-nav">
            <ul className={`sringeri-nav-list ${mobileMenuOpen ? 'open' : ''}`}>
              <li>
                <NavLink to="/" end className={({ isActive }) => `sringeri-nav-link ${isActive ? 'active' : ''}`} onClick={closeMobileMenu}>
                  {t('home')}
                </NavLink>
              </li>
              <li>
                <NavLink to="/about" className={({ isActive }) => `sringeri-nav-link ${isActive ? 'active' : ''}`} onClick={closeMobileMenu}>
                  {t('aboutNav') || 'About Srimath'}
                </NavLink>
              </li>
              <li>
                <NavLink to="/activities" className={({ isActive }) => `sringeri-nav-link ${isActive ? 'active' : ''}`} onClick={closeMobileMenu}>
                  {t('activitiesAndAnnouncements')}
                </NavLink>
              </li>
              <li>
                <NavLink to="/media" className={({ isActive }) => `sringeri-nav-link ${isActive ? 'active' : ''}`} onClick={closeMobileMenu}>
                  {t('mediaNav') || 'Media'}
                </NavLink>
              </li>
              <li>
                <NavLink to="/donation" className={({ isActive }) => `sringeri-nav-link ${isActive ? 'active' : ''}`} onClick={closeMobileMenu}>
                  {t('donationNav')}
                </NavLink>
              </li>
              <li>
                <NavLink to="/contact" className={({ isActive }) => `sringeri-nav-link ${isActive ? 'active' : ''}`} onClick={closeMobileMenu}>
                  {t('contact')}
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin" className={({ isActive }) => `sringeri-nav-link ${isActive ? 'active' : ''}`} onClick={closeMobileMenu}>
                  {t('adminPanel')}
                </NavLink>
              </li>
              {pwa && !pwa.isInstalled && (
                <li className="sringeri-nav-install-item">
                  <button
                    type="button"
                    className="sringeri-nav-link sringeri-nav-install-btn"
                    onClick={() => {
                      closeMobileMenu();
                      pwa.triggerInstall();
                    }}
                  >
                    <DownloadIcon size={15} />
                    <span>{t('installAppShort') || 'Get App'}</span>
                  </button>
                </li>
              )}
            </ul>
          </nav>

          <div className="sringeri-utility-controls">
            {pwa && !pwa.isInstalled && (
              <button
                type="button"
                className="sringeri-search-btn sringeri-install-icon-btn"
                onClick={pwa.triggerInstall}
                aria-label={t('installApp') || 'Install Mobile App'}
                title={t('installApp') || 'Install Mobile App'}
              >
                <DownloadIcon size={17} />
              </button>
            )}
            <button
              type="button"
              className="sringeri-search-btn"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-expanded={searchOpen}
              aria-label={t('searchLabel') || 'Search'}
              title={t('searchLabel') || 'Search'}
            >
              <SearchIcon size={17} />
            </button>

            <label htmlFor="header-lang-select" className="sr-only">Select Language</label>
            <select
              id="header-lang-select"
              className="sringeri-lang-select"
              value={currentLanguage}
              onChange={(e) => changeLanguage(e.target.value)}
              aria-label="Select language"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>

            <ThemeToggle />

            <button
              type="button"
              className="sringeri-mobile-toggle"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Compact Expandable Search Popover */}
        {searchOpen && (
          <form className="sringeri-search-popover" onSubmit={handleSearchSubmit} role="search">
            <label htmlFor="header-search-input" className="sr-only">{t('searchLabel') || 'Search'}</label>
            <input
              id="header-search-input"
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder') || 'Search activities & notices...'}
              className="form-input sringeri-search-input"
            />
            <button type="submit" className="btn btn-primary btn-sm">
              {t('searchLabel') || 'Search'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
            >
              ✕
            </button>
          </form>
        )}
      </div>
    </header>
  );
}
