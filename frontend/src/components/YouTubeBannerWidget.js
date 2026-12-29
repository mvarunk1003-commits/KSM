import React, { useEffect, useState } from 'react';
import API_BASE from '../config/api';
import { TEMPLE_INFO } from '../config/templeConfig';
import { useLanguage } from '../context/LanguageContext';
import { ExternalLinkIcon } from './Icons';

const LABELS = {
  en: {
    channelTitle: 'Math YouTube Channel',
    latestVideo: 'Latest Video',
    visitChannel: 'Visit Channel',
    watchOnYoutube: 'Watch on YouTube',
    playVideo: 'Play latest Math video',
    fallbackSub: 'Watch discourses, utsavas & classical concerts from Kolar Sringeri Sri Shankara Math.',
  },
  kn: {
    channelTitle: 'ಶ್ರೀ ಮಠದ ಯೂಟ್ಯೂಬ್ ವಾಹಿನಿ',
    latestVideo: 'ಇತ್ತೀಚಿನ ವೀಡಿಯೊ',
    visitChannel: 'ವಾಹಿನಿ ವೀಕ್ಷಿಸಿ',
    watchOnYoutube: 'ಯೂಟ್ಯೂಬ್‌ನಲ್ಲಿ ನೋಡಿ',
    playVideo: 'ಇತ್ತೀಚಿನ ವೀಡಿಯೊ ಪ್ಲೇ ಮಾಡಿ',
    fallbackSub: 'ಕೋಲಾರ ಶೃಂಗೇರಿ ಶ್ರೀ ಶಂಕರ ಮಠದ ಪ್ರವಚನಗಳು, ಉತ್ಸವಗಳು ಮತ್ತು ಕಾರ್ಯಕ್ರಮಗಳನ್ನು ವೀಕ್ಷಿಸಿ.',
  },
  sa: {
    channelTitle: 'श्रीमठस्य यूट्यूब-वाहिनी',
    latestVideo: 'नवीनतमं चलचित्रम्',
    visitChannel: 'वाहिनीं पश्यन्तु',
    watchOnYoutube: 'यूट्यूबमध्ये पश्यन्तु',
    playVideo: 'नवीनतमं चलचित्रं चालयन्तु',
    fallbackSub: 'कोलार शृङ्गेरी श्रीशङ्करमठस्य प्रवचनानि उत्सवांश्च पश्यन्तु।',
  },
  te: {
    channelTitle: 'శ్రీమఠం యూట్యూబ్ ఛానెల్',
    latestVideo: 'తాజా వీడియో',
    visitChannel: 'ఛానెల్ చూడండి',
    watchOnYoutube: 'యూట్యూబ్‌లో చూడండి',
    playVideo: 'తాజా వీడియో ప్లే చేయండి',
    fallbackSub: 'కోలార శృంగేరి శ్రీ శంకర మఠం ప్రవచనాలు మరియు ఉత్సవాలను వీక్షించండి.',
  },
};

export default function YouTubeBannerWidget() {
  const { currentLanguage } = useLanguage();
  const [data, setData] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/youtube/latest`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json) setData(json);
      })
      .catch(() => {
        // Fallback link to channel remains available
      });
    return () => { active = false; };
  }, []);

  const l = LABELS[currentLanguage] || LABELS.en;
  const videos = (data && Array.isArray(data.videos)) ? data.videos : [];
  const activeVideo = videos[selectedIndex] || (data && data.latest) || null;
  const channelUrl = (data && data.channelUrl) || TEMPLE_INFO.youtubeChannel;

  return (
    <aside className="yt-banner-panel" aria-label={l.channelTitle}>
      <div className="yt-banner-header">
        <div className="yt-channel-badge">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#CC0000" aria-hidden="true">
            <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z" />
          </svg>
          <div>
            <div className="yt-channel-title">{l.channelTitle}</div>
            <div className="yt-channel-handle">{TEMPLE_INFO.youtubeHandle}</div>
          </div>
        </div>
        <a
          href={channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="yt-visit-link"
        >
          <span>{l.visitChannel}</span>
          <ExternalLinkIcon size={13} />
        </a>
      </div>

      {activeVideo ? (
        <div className="yt-video-stage">
          {isPlaying ? (
            <div className="yt-player-frame-wrap">
              <iframe
                src={`${activeVideo.embedUrl}?autoplay=1&rel=0`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <button
              type="button"
              className="yt-thumb-btn"
              onClick={() => setIsPlaying(true)}
              aria-label={`${l.playVideo}: ${activeVideo.title}`}
            >
              <img src={activeVideo.thumbnail} alt={activeVideo.title} loading="lazy" />
              <span className="yt-latest-pill">{l.latestVideo}</span>
              <span className="yt-play-badge" aria-hidden="true">▶</span>
            </button>
          )}

          <div className="yt-video-meta">
            <p className="yt-video-title" title={activeVideo.title}>{activeVideo.title}</p>
            <div className="yt-video-actions">
              {videos.length > 1 && (
                <div className="yt-switcher" role="group" aria-label="Recent videos">
                  {videos.slice(0, 3).map((vid, idx) => (
                    <button
                      key={vid.videoId}
                      type="button"
                      className={`yt-dot-btn ${idx === selectedIndex ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedIndex(idx);
                        setIsPlaying(false);
                      }}
                      title={vid.title}
                    >
                      #{idx + 1}
                    </button>
                  ))}
                </div>
              )}
              <a
                href={activeVideo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="yt-watch-ext"
              >
                {l.watchOnYoutube} &rarr;
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="yt-fallback-box">
          <p>{l.fallbackSub}</p>
          <a
            href={channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
          >
            {l.visitChannel}
          </a>
        </div>
      )}
    </aside>
  );
}
