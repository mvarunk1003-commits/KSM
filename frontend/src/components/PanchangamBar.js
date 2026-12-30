import React, { useEffect, useState, useMemo } from 'react';
import { DEFAULT_CITY, PANCHANGAM_CITIES, getPanchangam } from '../utils/panchangam';
import { useLanguage } from '../context/LanguageContext';
import { MapPinIcon } from './Icons';

const STORAGE_KEY = 'ksm_panchangam_location';

const LABELS = {
  en: {
    heading: "॥ Today's Panchangam & Sandhya Kalam ॥",
    date: 'Date',
    istTime: 'Time',
    vara: 'Vara',
    tithi: 'Tithi & Paksha',
    nakshatra: 'Nakshatra',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    rahu: 'Rahu Kala',
    yamaganda: 'Yamaganda Kala',
    gulika: 'Gulika Kala',
    sandhyaHeading: 'Sandhya Kalam',
    pratah: 'Pratah Sandhya (Morning)',
    madhyahnika: 'Madhyahnika Sandhya (Noon)',
    sayam: 'Sayam Sandhya (Evening)',
    cityLabel: 'City',
    useLocation: 'Use My Location',
    currentLocation: 'My Current Location (GPS)',
    detecting: 'Detecting location...',
    permTitle: 'Allow Location Access?',
    permDesc: 'Share your device location to calculate exact local Sunrise, Sunset, Sandhya Kalam, and Panchangam timings for your place.',
    permAllow: 'Allow & Detect',
    permCancel: 'Use City List',
    permDenied: 'Location permission was denied or unavailable. Showing selected city timings.',
    unsupported: 'Geolocation is not supported by this browser. Please select a city.',
  },
  kn: {
    heading: '॥ ಇಂದಿನ ಪಂಚಾಂಗ ಮತ್ತು ಸಂಧ್ಯಾ ಕಾಲ ॥',
    date: 'ದಿನಾಂಕ',
    istTime: 'ಸಮಯ',
    vara: 'ವಾರ',
    tithi: 'ತಿಥಿ ಮತ್ತು ಪಕ್ಷ',
    nakshatra: 'ನಕ್ಷತ್ರ',
    sunrise: 'ಸೂರ್ಯೋದಯ',
    sunset: 'ಸೂರ್ಯಾಸ್ತ',
    rahu: 'ರಾಹು ಕಾಲ',
    yamaganda: 'ಯಮಗಂಡ ಕಾಲ',
    gulika: 'ಗುಳಿಕ ಕಾಲ',
    sandhyaHeading: 'ಸಂಧ್ಯಾ ಕಾಲ',
    pratah: 'ಪ್ರಾತಃ ಸಂಧ್ಯಾ (ಬೆಳಿಗ್ಗೆ)',
    madhyahnika: 'ಮಾಧ್ಯಾಹ್ನಿಕ ಸಂಧ್ಯಾ (ಮಧ್ಯಾಹ್ನ)',
    sayam: 'ಸಾಯಂ ಸಂಧ್ಯಾ (ಸಂಜೆ)',
    cityLabel: 'ನಗರ',
    useLocation: 'ನನ್ನ ಸ್ಥಳ ಬಳಸಿ',
    currentLocation: 'ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ (GPS)',
    detecting: 'ಸ್ಥಳವನ್ನು ಪತ್ತೆಹಚ್ಚಲಾಗುತ್ತಿದೆ...',
    permTitle: 'ಸ್ಥಳ ಅನುಮತಿ ನೀಡುವುದೇ?',
    permDesc: 'ನಿಮ್ಮ ಸ್ಥಳದ ನಿಖರ ಸೂರ್ಯೋದಯ, ಸೂರ್ಯಾಸ್ತ, ಸಂಧ್ಯಾ ಕಾಲ ಮತ್ತು ಪಂಚಾಂಗ ಸಮಯಕ್ಕಾಗಿ ಸಾಧನದ ಸ್ಥಳ ಅನುಮತಿ ನೀಡಿ.',
    permAllow: 'ಅನುಮತಿಸಿ',
    permCancel: 'ನಗರ ಆಯ್ಕೆಮಾಡಿ',
    permDenied: 'ಸ್ಥಳ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ ಅಥವಾ ಲಭ್ಯವಿಲ್ಲ. ಆಯ್ಕೆ ಮಾಡಿದ ನಗರದ ಸಮಯವನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.',
    unsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳ ಪತ್ತೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ನಗರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
  },
  sa: {
    heading: '॥ अद्यतनं पञ्चाङ्गं सन्ध्याकालश्च ॥',
    date: 'दिनाङ्कः',
    istTime: 'समयः',
    vara: 'वासरः',
    tithi: 'तिथिः पक्षश्च',
    nakshatra: 'नक्षत्रम्',
    sunrise: 'सूर्योदयः',
    sunset: 'सूर्यास्तः',
    rahu: 'राहुकालः',
    yamaganda: 'यमगण्डकालः',
    gulika: 'गुलिककालः',
    sandhyaHeading: 'सन्ध्याकालः',
    pratah: 'प्रातः सन्ध्या',
    madhyahnika: 'माध्याह्निक सन्ध्या',
    sayam: 'सायं सन्ध्या',
    cityLabel: 'नगरम्',
    useLocation: 'मम स्थानम्',
    currentLocation: 'वर्तमानस्थानम् (GPS)',
    detecting: 'स्थानं ज्ञायते...',
    permTitle: 'स्थानानुमतिः दीयताम् वा?',
    permDesc: 'भवतः स्थानस्य सूर्योदय-सूर्यास्त-सन्ध्याकाल-पञ्चाङ्गगणनाय स्थानानुमतिं ददातु।',
    permAllow: 'अनुमन्यताम्',
    permCancel: 'नगरं चिनुत',
    permDenied: 'स्थानानुमतिः न लब्धा। चितनगरस्य समयः प्रदर्श्यते।',
    unsupported: 'स्थानज्ञानम् अत्र न उपलब्धम्। नगरं चिनुत।',
  },
  te: {
    heading: '॥ నేటి పంచాంగం & సంధ్యా కాలం ॥',
    date: 'తేదీ',
    istTime: 'సమయం',
    vara: 'వారం',
    tithi: 'తిథి & పక్షం',
    nakshatra: 'నక్షత్రం',
    sunrise: 'సూర్యోదయం',
    sunset: 'సూర్యాస్తమయం',
    rahu: 'రాహుకాలం',
    yamaganda: 'యమగండం',
    gulika: 'గుళిక కాలం',
    sandhyaHeading: 'సంధ్యా కాలం',
    pratah: 'ప్రాతః సంధ్య (ఉదయం)',
    madhyahnika: 'మాధ్యాహ్నిక సంధ్య (మధ్యాహ్నం)',
    sayam: 'సాయం సంధ్య (సాయంత్రం)',
    cityLabel: 'నగరం',
    useLocation: 'నా స్థానం ఉపయోగించు',
    currentLocation: 'నా ప్రస్తుత స్థానం (GPS)',
    detecting: 'స్థానాన్ని గుర్తిస్తోంది...',
    permTitle: 'స్థాన అనుమతి ఇవ్వాలా?',
    permDesc: 'మీ ప్రాంతానికి ఖచ్చితమైన సూర్యోదయం, సూర్యాస్తమయం, సంధ్యా కాలం మరియు పంచాంగ సమయాల కోసం స్థాన అనుమతి ఇవ్వండి.',
    permAllow: 'అనుమతించు',
    permCancel: 'నగరం ఎంచుకోండి',
    permDenied: 'స్థాన అనుమతి నిరాకరించబడింది. ఎంచుకున్న నగరం సమయాలను చూపుతోంది.',
    unsupported: 'ఈ బ్రౌజర్‌లో స్థాన సదుపాయం లేదు. దయచేసి నగరాన్ని ఎంచుకోండి.',
  },
};

function loadSavedLocation() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { mode: 'city', cityId: DEFAULT_CITY.id };
    const parsed = JSON.parse(raw);
    if (parsed && parsed.mode === 'gps' && Number.isFinite(parsed.lat) && Number.isFinite(parsed.lon)) {
      return parsed;
    }
    if (parsed && parsed.cityId) {
      return { mode: 'city', cityId: parsed.cityId };
    }
  } catch {
    // ignore storage errors
  }
  return { mode: 'city', cityId: DEFAULT_CITY.id };
}

export default function PanchangamBar() {
  const { currentLanguage } = useLanguage();
  const [now, setNow] = useState(() => new Date());
  const [locState, setLocState] = useState(loadSavedLocation);
  const [showPermPrompt, setShowPermPrompt] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [locError, setLocError] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(locState));
    } catch {
      // ignore storage errors
    }
  }, [locState]);

  const l = LABELS[currentLanguage] || LABELS.en;

  const activeLocation = useMemo(() => {
    if (locState.mode === 'gps' && Number.isFinite(locState.lat) && Number.isFinite(locState.lon)) {
      return {
        lat: locState.lat,
        lon: locState.lon,
        tzOffsetMin: Number.isFinite(locState.tzOffsetMin) ? locState.tzOffsetMin : -new Date().getTimezoneOffset(),
      };
    }
    const city = PANCHANGAM_CITIES.find((c) => c.id === locState.cityId) || DEFAULT_CITY;
    return {
      lat: city.lat,
      lon: city.lon,
      tzOffsetMin: city.tzOffsetMin,
      timeZone: city.timeZone,
    };
  }, [locState]);

  const panchangam = useMemo(
    () => getPanchangam(now, currentLanguage, activeLocation),
    [now, currentLanguage, activeLocation]
  );

  const selectedCityObj = PANCHANGAM_CITIES.find((c) => c.id === locState.cityId) || DEFAULT_CITY;
  const locationDisplay =
    locState.mode === 'gps'
      ? `${l.currentLocation} (${activeLocation.lat.toFixed(2)}°N, ${activeLocation.lon.toFixed(2)}°E)`
      : `${selectedCityObj[currentLanguage] || selectedCityObj.name} (${activeLocation.lat.toFixed(2)}°N, ${activeLocation.lon.toFixed(2)}°E)`;

  const handleCityChange = (e) => {
    const val = e.target.value;
    setLocError('');
    setShowPermPrompt(false);
    if (val === '__gps__') {
      setShowPermPrompt(true);
      return;
    }
    setLocState({ mode: 'city', cityId: val });
  };

  const requestDeviceLocation = () => {
    setLocError('');
    if (!navigator.geolocation) {
      setShowPermPrompt(false);
      setLocError(l.unsupported);
      return;
    }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDetecting(false);
        setShowPermPrompt(false);
        setLocState({
          mode: 'gps',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          tzOffsetMin: -new Date().getTimezoneOffset(),
        });
      },
      () => {
        setDetecting(false);
        setShowPermPrompt(false);
        setLocError(l.permDenied);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  return (
    <section className="panchangam-strip" aria-labelledby="panchangam-heading">
      <div className="panchangam-header-row">
        <div>
          <h2 id="panchangam-heading" className="panchangam-heading">
            {l.heading}
          </h2>
          <span className="panchangam-location">{locationDisplay}</span>
        </div>

        <div className="panchangam-controls">
          <label htmlFor="panchangam-city-select" className="sr-only">
            {l.cityLabel}
          </label>
          <select
            id="panchangam-city-select"
            className="panchangam-city-select"
            value={locState.mode === 'gps' ? '__gps__' : selectedCityObj.id}
            onChange={handleCityChange}
            aria-label={l.cityLabel}
          >
            {PANCHANGAM_CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c[currentLanguage] || c.name}
              </option>
            ))}
            {locState.mode === 'gps' && (
              <option value="__gps__">{l.currentLocation}</option>
            )}
          </select>

          <button
            type="button"
            className={`panchangam-loc-btn ${locState.mode === 'gps' ? 'is-active' : ''}`}
            onClick={() => {
              setLocError('');
              setShowPermPrompt(true);
            }}
            disabled={detecting}
          >
            <MapPinIcon size={14} />
            <span>{detecting ? l.detecting : l.useLocation}</span>
          </button>
        </div>
      </div>

      {showPermPrompt && (
        <div className="panchangam-perm-banner" role="dialog" aria-label={l.permTitle}>
          <div className="panchangam-perm-text">
            <strong>{l.permTitle}</strong>
            <span>{l.permDesc}</span>
          </div>
          <div className="panchangam-perm-actions">
            <button
              type="button"
              className="panchangam-perm-allow"
              onClick={requestDeviceLocation}
              disabled={detecting}
            >
              {detecting ? l.detecting : l.permAllow}
            </button>
            <button
              type="button"
              className="panchangam-perm-cancel"
              onClick={() => setShowPermPrompt(false)}
              disabled={detecting}
            >
              {l.permCancel}
            </button>
          </div>
        </div>
      )}

      {locError && (
        <p className="panchangam-loc-error" role="status">
          {locError}
        </p>
      )}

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

      <div className="panchangam-sandhya-section" aria-label={l.sandhyaHeading}>
        <div className="panchangam-sandhya-title">{l.sandhyaHeading}</div>
        <dl className="panchangam-sandhya-grid">
          <div className="panchangam-cell is-sandhya">
            <dt>{l.pratah}</dt>
            <dd>{panchangam.pratahSandhya}</dd>
          </div>
          <div className="panchangam-cell is-sandhya">
            <dt>{l.madhyahnika}</dt>
            <dd>{panchangam.madhyahnikaSandhya}</dd>
          </div>
          <div className="panchangam-cell is-sandhya">
            <dt>{l.sayam}</dt>
            <dd>{panchangam.sayamSandhya}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
