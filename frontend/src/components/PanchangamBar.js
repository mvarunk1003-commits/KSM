import React, { useEffect, useState, useMemo } from 'react';
import { getKolarPanchangam } from '../utils/panchangam';
import { useLanguage } from '../context/LanguageContext';

const LABELS = {
  en: {
    heading: "॥ Today's Panchangam ॥",
    location: 'Kolar, Karnataka (13.14°N, 78.13°E)',
    date: 'Date',
    istTime: 'IST Time',
    vara: 'Vara',
    tithi: 'Tithi & Paksha',
    nakshatra: 'Nakshatra',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    rahu: 'Rahu Kala',
    yamaganda: 'Yamaganda Kala',
    gulika: 'Gulika Kala',
  },
  kn: {
    heading: '॥ ಇಂದಿನ ಪಂಚಾಂಗ ॥',
    location: 'ಕೋಲಾರ, ಕರ್ನಾಟಕ (13.14°N, 78.13°E)',
    date: 'ದಿನಾಂಕ',
    istTime: 'ಸಮಯ (IST)',
    vara: 'ವಾರ',
    tithi: 'ತಿಥಿ ಮತ್ತು ಪಕ್ಷ',
    nakshatra: 'ನಕ್ಷತ್ರ',
    sunrise: 'ಸೂರ್ಯೋದಯ',
    sunset: 'ಸೂರ್ಯಾಸ್ತ',
    rahu: 'ರಾಹು ಕಾಲ',
    yamaganda: 'ಯಮಗಂಡ ಕಾಲ',
    gulika: 'ಗುಳಿಕ ಕಾಲ',
  },
  sa: {
    heading: '॥ अद्यतनं पञ्चाङ्गम् ॥',
    location: 'कोलारनगरम्, कर्णाटकम् (13.14°N, 78.13°E)',
    date: 'दिनाङ्कः',
    istTime: 'समयः (IST)',
    vara: 'वासरः',
    tithi: 'तिथिः पक्षश्च',
    nakshatra: 'नक्षत्रम्',
    sunrise: 'सूर्योदयः',
    sunset: 'सूर्यास्तः',
    rahu: 'राहुकालः',
    yamaganda: 'यमगण्डकालः',
    gulika: 'गुलिककालः',
  },
  te: {
    heading: '॥ నేటి పంచాంగం ॥',
    location: 'కోలార్, కర్ణాటక (13.14°N, 78.13°E)',
    date: 'తేదీ',
    istTime: 'సమయం (IST)',
    vara: 'వారం',
    tithi: 'తిథి & పక్షం',
    nakshatra: 'నక్షత్రం',
    sunrise: 'సూర్యోదయం',
    sunset: 'సూర్యాస్తమయం',
    rahu: 'రాహుకాలం',
    yamaganda: 'యమగండం',
    gulika: 'గుళిక కాలం',
  },
};

export default function PanchangamBar() {
  const { currentLanguage } = useLanguage();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const panchangam = useMemo(
    () => getKolarPanchangam(now, currentLanguage),
    [now, currentLanguage]
  );

  const l = LABELS[currentLanguage] || LABELS.en;

  return (
    <section className="panchangam-strip" aria-labelledby="panchangam-heading">
      <div className="panchangam-header-row">
        <h2 id="panchangam-heading" className="panchangam-heading">
          {l.heading}
        </h2>
        <span className="panchangam-location">{l.location}</span>
      </div>

      <dl className="panchangam-grid">
        <div className="panchangam-cell">
          <dt>{l.date}</dt>
          <dd>{panchangam.date}</dd>
        </div>
        <div className="panchangam-cell">
          <dt>{l.istTime}</dt>
          <dd>{panchangam.istTime}</dd>
        </div>
        <div className="panchangam-cell">
          <dt>{l.vara}</dt>
          <dd>{panchangam.vara}</dd>
        </div>
        <div className="panchangam-cell">
          <dt>{l.tithi}</dt>
          <dd>{panchangam.tithi}</dd>
        </div>
        <div className="panchangam-cell">
          <dt>{l.nakshatra}</dt>
          <dd>{panchangam.nakshatra}</dd>
        </div>
        <div className="panchangam-cell">
          <dt>{l.sunrise} / {l.sunset}</dt>
          <dd>{panchangam.sunrise} / {panchangam.sunset}</dd>
        </div>
        <div className="panchangam-cell is-inauspicious">
          <dt>{l.rahu}</dt>
          <dd>{panchangam.rahuKala}</dd>
        </div>
        <div className="panchangam-cell">
          <dt>{l.yamaganda}</dt>
          <dd>{panchangam.yamagandaKala}</dd>
        </div>
        <div className="panchangam-cell">
          <dt>{l.gulika}</dt>
          <dd>{panchangam.gulikaKala}</dd>
        </div>
      </dl>
    </section>
  );
}
