import React, { useEffect, useState, useMemo } from 'react';
import { DEFAULT_CITY, PANCHANGAM_CITIES, findNearestCity, getPanchangam } from '../utils/panchangam';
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
    chandramana: 'Chandramana',
    souramana: 'Souramana',
    dateSelectLabel: 'Panchangam Date',
    todayBtn: 'Today',
    prevDay: 'Previous Day',
    nextDay: 'Next Day',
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
    customLatLon: 'Custom Lat / Lon...',
    nearCity: 'Near',
    applyCoords: 'Apply Coordinates',
    latLabel: 'Latitude',
    lonLabel: 'Longitude',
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
    chandramana: 'ಚಾಂದ್ರಮಾನ',
    souramana: 'ಸೌರಮಾನ',
    dateSelectLabel: 'ಪಂಚಾಂಗ ದಿನಾಂಕ',
    todayBtn: 'ಇಂದು',
    prevDay: 'ಹಿಂದಿನ ದಿನ',
    nextDay: 'ಮುಂದಿನ ದಿನ',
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
    customLatLon: 'ಕಸ್ಟಮ್ ಅಕ್ಷಾಂಶ / ರೇಖಾಂಶ...',
    nearCity: 'ಹತ್ತಿರ',
    applyCoords: 'ಅನ್ವಯಿಸಿ',
    latLabel: 'ಅಕ್ಷಾಂಶ',
    lonLabel: 'ರೇಖಾಂಶ',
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
    chandramana: 'चान्द्रमानम्',
    souramana: 'सौरमानम्',
    dateSelectLabel: 'पञ्चाङ्गदिनाङ्कः',
    todayBtn: 'अद्य',
    prevDay: 'पूर्वदिनम्',
    nextDay: 'अग्रिमदिनम्',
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
    customLatLon: 'अक्षांश-देशान्तरम्...',
    nearCity: 'समीपे',
    applyCoords: 'प्रयोजयतु',
    latLabel: 'अक्षांशः',
    lonLabel: 'देशान्तरम्',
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
    chandramana: 'చాంద్రమానం',
    souramana: 'సౌరమానం',
    dateSelectLabel: 'పంచాంగం తేదీ',
    todayBtn: 'ఈ రోజు',
    prevDay: 'మునుపటి రోజు',
    nextDay: 'తరువాతి రోజు',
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
    customLatLon: 'కస్టమ్ లాట్ / లాంగ్...',
    nearCity: 'సమీపంలో',
    applyCoords: 'వర్తించు',
    latLabel: 'అక్షాంశం',
    lonLabel: 'రేఖాంశం',
  },
};

function formatCoords(lat, lon) {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${ns}, ${Math.abs(lon).toFixed(2)}°${ew}`;
}

const CITY_REGIONS = ['India', 'North America', 'Europe & UK', 'Middle East', 'Asia-Pacific', 'Africa'];

function loadSavedLocation() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { mode: 'city', cityId: DEFAULT_CITY.id };
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.mode === 'gps' || parsed.mode === 'custom') && Number.isFinite(parsed.lat) && Number.isFinite(parsed.lon)) {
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

function toDateInputValue(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function PanchangamBar() {
  const { currentLanguage } = useLanguage();
  const [now, setNow] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(() => toDateInputValue(new Date()));
  const [locState, setLocState] = useState(loadSavedLocation);
  const [showPermPrompt, setShowPermPrompt] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customLat, setCustomLat] = useState(() => String(loadSavedLocation().lat ?? DEFAULT_CITY.lat));
  const [customLon, setCustomLon] = useState(() => String(loadSavedLocation().lon ?? DEFAULT_CITY.lon));
  const [detecting, setDetecting] = useState(false);
  const [locError, setLocError] = useState('');

  const todayStr = toDateInputValue(now);
  const isTodaySelected = selectedDateStr === todayStr;

  const shiftSelectedDate = (deltaDays) => {
    const [y, m, d] = selectedDateStr.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
    setSelectedDateStr(toDateInputValue(dt));
  };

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
    if ((locState.mode === 'gps' || locState.mode === 'custom') && Number.isFinite(locState.lat) && Number.isFinite(locState.lon)) {
      const nearest = findNearestCity(locState.lat, locState.lon);
      return {
        lat: locState.lat,
        lon: locState.lon,
        tzOffsetMin: Number.isFinite(locState.tzOffsetMin) ? locState.tzOffsetMin : nearest.tzOffsetMin,
        timeZone: locState.mode === 'gps' ? undefined : nearest.timeZone,
        nearestCity: nearest,
      };
    }
    const city = PANCHANGAM_CITIES.find((c) => c.id === locState.cityId) || DEFAULT_CITY;
    return {
      lat: city.lat,
      lon: city.lon,
      tzOffsetMin: city.tzOffsetMin,
      timeZone: city.timeZone,
      nearestCity: city,
    };
  }, [locState]);

  const effectiveDate = useMemo(() => {
    if (isTodaySelected) return now;
    const [y, m, d] = selectedDateStr.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1, 6, 30, 0);
  }, [isTodaySelected, now, selectedDateStr]);

  const panchangam = useMemo(
    () => getPanchangam(effectiveDate, currentLanguage, activeLocation),
    [effectiveDate, currentLanguage, activeLocation]
  );

  const selectedCityObj = PANCHANGAM_CITIES.find((c) => c.id === locState.cityId) || DEFAULT_CITY;
  const coordsText = formatCoords(activeLocation.lat, activeLocation.lon);
  const locationDisplay =
    locState.mode === 'gps' || locState.mode === 'custom'
      ? `${l.nearCity} ${activeLocation.nearestCity[currentLanguage] || activeLocation.nearestCity.name} (${coordsText})`
      : `${selectedCityObj[currentLanguage] || selectedCityObj.name} (${coordsText})`;

  const handleCityChange = (e) => {
    const val = e.target.value;
    setLocError('');
    setShowPermPrompt(false);
    if (val === '__gps__') {
      setShowCustomForm(false);
      setShowPermPrompt(true);
      return;
    }
    if (val === '__custom__') {
      setCustomLat(String(activeLocation.lat.toFixed(4)));
      setCustomLon(String(activeLocation.lon.toFixed(4)));
      setShowCustomForm(true);
      return;
    }
    setShowCustomForm(false);
    setLocState({ mode: 'city', cityId: val });
  };

  const applyCustomCoords = (e) => {
    e.preventDefault();
    const latNum = parseFloat(customLat);
    const lonNum = parseFloat(customLon);
    if (!Number.isFinite(latNum) || latNum < -90 || latNum > 90 || !Number.isFinite(lonNum) || lonNum < -180 || lonNum > 180) {
      setLocError('Please enter valid Latitude (-90 to 90) and Longitude (-180 to 180).');
      return;
    }
    const nearest = findNearestCity(latNum, lonNum);
    setLocError('');
    setShowCustomForm(false);
    setLocState({
      mode: 'custom',
      lat: latNum,
      lon: lonNum,
      tzOffsetMin: nearest.tzOffsetMin,
    });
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
          <div className="panchangam-date-nav" role="group" aria-label={l.dateSelectLabel}>
            <button
              type="button"
              className="panchangam-day-btn"
              onClick={() => shiftSelectedDate(-1)}
              aria-label={l.prevDay}
              title={l.prevDay}
            >
              &#9664;
            </button>
            <label htmlFor="panchangam-date-input" className="sr-only">
              {l.dateSelectLabel}
            </label>
            <input
              id="panchangam-date-input"
              type="date"
              className="panchangam-date-input"
              value={selectedDateStr}
              onChange={(e) => {
                if (e.target.value) setSelectedDateStr(e.target.value);
              }}
              aria-label={l.dateSelectLabel}
            />
            <button
              type="button"
              className="panchangam-day-btn"
              onClick={() => shiftSelectedDate(1)}
              aria-label={l.nextDay}
              title={l.nextDay}
            >
              &#9654;
            </button>
            {!isTodaySelected && (
              <button
                type="button"
                className="panchangam-today-btn"
                onClick={() => setSelectedDateStr(todayStr)}
              >
                {l.todayBtn}
              </button>
            )}
          </div>

          <label htmlFor="panchangam-city-select" className="sr-only">
            {l.cityLabel}
          </label>
          <select
            id="panchangam-city-select"
            className="panchangam-city-select"
            value={
              locState.mode === 'gps'
                ? '__gps__'
                : locState.mode === 'custom'
                  ? '__custom__'
                  : selectedCityObj.id
            }
            onChange={handleCityChange}
            aria-label={l.cityLabel}
          >
            {CITY_REGIONS.map((region) => (
              <optgroup key={region} label={region}>
                {PANCHANGAM_CITIES.filter((c) => c.region === region).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c[currentLanguage] || c.name} ({formatCoords(c.lat, c.lon)})
                  </option>
                ))}
              </optgroup>
            ))}
            <option value="__custom__">{l.customLatLon}</option>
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

      {showCustomForm && (
        <form className="panchangam-perm-banner" onSubmit={applyCustomCoords}>
          <div className="panchangam-custom-coords">
            <label>
              <span>{l.latLabel}</span>
              <input
                type="number"
                step="0.0001"
                min="-90"
                max="90"
                value={customLat}
                onChange={(e) => setCustomLat(e.target.value)}
                required
              />
            </label>
            <label>
              <span>{l.lonLabel}</span>
              <input
                type="number"
                step="0.0001"
                min="-180"
                max="180"
                value={customLon}
                onChange={(e) => setCustomLon(e.target.value)}
                required
              />
            </label>
          </div>
          <div className="panchangam-perm-actions">
            <button type="submit" className="panchangam-perm-allow">{l.applyCoords}</button>
            <button type="button" className="panchangam-perm-cancel" onClick={() => setShowCustomForm(false)}>{l.permCancel}</button>
          </div>
        </form>
      )}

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
        <div className="panchangam-cell">
          <dt>{l.chandramana}</dt>
          <dd>{panchangam.chandramana}</dd>
        </div>
        <div className="panchangam-cell is-wide">
          <dt>{l.souramana}</dt>
          <dd>{panchangam.souramana}</dd>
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
