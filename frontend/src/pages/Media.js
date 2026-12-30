import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import API_BASE from '../config/api';
import { MEDIA_CATEGORIES } from '../config/mediaCategories';
import { getImageUrl } from '../utils/imageUtils';
import { useLanguage } from '../context/LanguageContext';
import { CalendarIcon, ArrowRightIcon } from '../components/Icons';

const UI_TEXT = {
  en: {
    pageTitle: 'Media Gallery',
    pageSub: 'Event-wise photographs & YouTube video archives of Kolar Sringeri Sri Shankara Math',
    allCategories: 'All Categories',
    searchPlaceholder: 'Search event albums, festivals, discourses...',
    photosLabel: 'Photos',
    videosLabel: 'Videos',
    openAlbum: 'Open Album',
    backToAlbums: 'Back to All Albums',
    albumPhotos: 'Event Photographs',
    albumVideos: 'Event Videos',
    empty: 'No media albums match your selection yet.',
    loading: 'Loading media albums...',
    previous: 'Previous',
    next: 'Next',
    close: 'Close',
    playVideo: 'Play Video',
  },
  kn: {
    pageTitle: 'ಮಾಧ್ಯಮ ಗ್ಯಾಲರಿ',
    pageSub: 'ಕೋಲಾರ ಶೃಂಗೇರಿ ಶ್ರೀ ಶಂಕರ ಮಠದ ಕಾರ್ಯಕ್ರಮಗಳ ಛಾಯಾಚಿತ್ರ ಮತ್ತು ಯೂಟ್ಯೂಬ್ ವೀಡಿಯೊ ಸಂಗ್ರಹ',
    allCategories: 'ಎಲ್ಲಾ ವಿಭಾಗಗಳು',
    searchPlaceholder: 'ಕಾರ್ಯಕ್ರಮ ಆಲ್ಬಮ್‌ಗಳನ್ನು ಹುಡುಕಿ...',
    photosLabel: 'ಚಿತ್ರಗಳು',
    videosLabel: 'ವೀಡಿಯೊಗಳು',
    openAlbum: 'ಆಲ್ಬಮ್ ತೆರೆಯಿರಿ',
    backToAlbums: 'ಎಲ್ಲಾ ಆಲ್ಬಮ್‌ಗಳಿಗೆ ಹಿಂತಿರುಗಿ',
    albumPhotos: 'ಕಾರ್ಯಕ್ರಮದ ಛಾಯಾಚಿತ್ರಗಳು',
    albumVideos: 'ಕಾರ್ಯಕ್ರಮದ ವೀಡಿಯೊಗಳು',
    empty: 'ಆಯ್ಕೆಗೆ ಹೊಂದುವ ಮಾಧ್ಯಮ ಆಲ್ಬಮ್‌ಗಳು ಲಭ್ಯವಿಲ್ಲ.',
    loading: 'ಮಾಧ್ಯಮ ಆಲ್ಬಮ್‌ಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
    previous: 'ಹಿಂದಿನದು',
    next: 'ಮುಂದಿನದು',
    close: 'ಮುಚ್ಚಿ',
    playVideo: 'ವೀಡಿಯೊ ಪ್ಲೇ ಮಾಡಿ',
  },
  sa: {
    pageTitle: 'माध्यम-वीथिका',
    pageSub: 'कोलार शृङ्गेरी श्रीशङ्करमठस्य कार्यक्रमाणां चित्राणि चलचित्राणि च',
    allCategories: 'सर्वे विभागाः',
    searchPlaceholder: 'कार्यक्रमान् अन्विष्यताम्...',
    photosLabel: 'चित्राणि',
    videosLabel: 'चलचित्राणि',
    openAlbum: 'संग्रहं पश्यतु',
    backToAlbums: 'सर्वेषु संग्रहेषु प्रतिगच्छतु',
    albumPhotos: 'कार्यक्रमचित्राणि',
    albumVideos: 'कार्यक्रमचलचित्राणि',
    empty: 'माध्यमसंग्रहाः न लब्धाः।',
    loading: 'संग्रहाः लोड् भवन्ति...',
    previous: 'पूर्वम्',
    next: 'अग्रिमम्',
    close: 'पिदधातु',
    playVideo: 'चालयतु',
  },
  te: {
    pageTitle: 'మీడియా గ్యాలరీ',
    pageSub: 'కోలార్ శృంగేరి శ్రీ శంకర మఠం కార్యక్రమాల ఫోటోలు మరియు యూట్యూబ్ వీడియోలు',
    allCategories: 'అన్ని వర్గాలు',
    searchPlaceholder: 'కార్యక్రమ ఆల్బమ్‌లను వెతకండి...',
    photosLabel: 'ఫోటోలు',
    videosLabel: 'వీడియోలు',
    openAlbum: 'ఆల్బమ్ తెరవండి',
    backToAlbums: 'అన్ని ఆల్బమ్‌లకు తిరిగి వెళ్ళండి',
    albumPhotos: 'కార్యక్రమ ఫోటోలు',
    albumVideos: 'కార్యక్రమ వీడియోలు',
    empty: 'మీడియా ఆల్బమ్‌లు కనుగొనబడలేదు.',
    loading: 'మీడియా ఆల్బమ్‌లు లోడ్ అవుతున్నాయి...',
    previous: 'మునుపటి',
    next: 'తరువాతి',
    close: 'మూసివేయండి',
    playVideo: 'వీడియో ప్లే చేయండి',
  },
};

export default function Media() {
  const { currentLanguage } = useLanguage();
  const l = UI_TEXT[currentLanguage] || UI_TEXT.en;

  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeAlbum, setActiveAlbum] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [playingVideoId, setPlayingVideoId] = useState(null);

  useEffect(() => {
    let active = true;
    const loadAlbums = async () => {
      try {
        const res = await fetch(`${API_BASE}/media`);
        if (res.ok) {
          const data = await res.json();
          if (active && Array.isArray(data)) {
            setAlbums(data);
          }
        }
      } catch (e) {
        console.error('Failed to load media albums:', e);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAlbums();
    return () => {
      active = false;
    };
  }, []);

  const filteredAlbums = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return albums.filter((album) => {
      if (selectedCategory !== 'All' && album.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        (album.title || '').toLowerCase().includes(q) ||
        (album.description || '').toLowerCase().includes(q) ||
        (album.category || '').toLowerCase().includes(q)
      );
    });
  }, [albums, selectedCategory, searchQuery]);

  const activePhotos = useMemo(() => {
    if (!activeAlbum || !Array.isArray(activeAlbum.photos)) return [];
    return activeAlbum.photos.map((p) =>
      typeof p === 'string' ? { url: p, caption: '' } : { url: p.url || '', caption: p.caption || '' }
    ).filter((p) => p.url);
  }, [activeAlbum]);

  const activeVideos = useMemo(() => {
    if (!activeAlbum || !Array.isArray(activeAlbum.youtubeVideos)) return [];
    return activeAlbum.youtubeVideos.filter((v) => v && v.videoId);
  }, [activeAlbum]);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const prevPhoto = useCallback(() => {
    setLightboxIndex((idx) => (idx === null ? null : (idx === 0 ? activePhotos.length - 1 : idx - 1)));
  }, [activePhotos.length]);
  const nextPhoto = useCallback(() => {
    setLightboxIndex((idx) => (idx === null ? null : (idx === activePhotos.length - 1 ? 0 : idx + 1)));
  }, [activePhotos.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prevPhoto();
      if (e.key === 'ArrowRight') nextPhoto();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, closeLightbox, prevPhoto, nextPhoto]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const openAlbum = (album) => {
    setActiveAlbum(album);
    setPlayingVideoId(null);
    setLightboxIndex(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="page-wrapper">
      <Header />
      <main id="main-content" className="main-content">
        <div className="container">
          <section className="page-header-editorial">
            <h1 className="page-title">{l.pageTitle}</h1>
            <p className="page-subtitle">{l.pageSub}</p>
          </section>

          {!activeAlbum ? (
            <>
              <div className="media-toolbar">
                <div className="media-category-pills" role="tablist" aria-label="Media categories">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === 'All'}
                    className={`media-cat-pill ${selectedCategory === 'All' ? 'active' : ''}`}
                    onClick={() => setSelectedCategory('All')}
                  >
                    {l.allCategories}
                  </button>
                  {MEDIA_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={selectedCategory === cat}
                      className={`media-cat-pill ${selectedCategory === cat ? 'active' : ''}`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <input
                  type="search"
                  className="media-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={l.searchPlaceholder}
                  aria-label={l.searchPlaceholder}
                />
              </div>

              {loading ? (
                <div className="media-empty-state">{l.loading}</div>
              ) : filteredAlbums.length === 0 ? (
                <div className="media-empty-state">{l.empty}</div>
              ) : (
                <div className="media-albums-grid">
                  {filteredAlbums.map((album) => {
                    const photoCount = Array.isArray(album.photos) ? album.photos.length : 0;
                    const videoCount = Array.isArray(album.youtubeVideos) ? album.youtubeVideos.length : 0;
                    const coverSrc = album.coverImage
                      ? (album.coverImage.startsWith('http') ? album.coverImage : getImageUrl(album.coverImage))
                      : '';
                    return (
                      <article key={album.id} className="media-album-card">
                        <button
                          type="button"
                          className="media-album-cover-btn"
                          onClick={() => openAlbum(album)}
                          aria-label={`${l.openAlbum}: ${album.title}`}
                        >
                          {coverSrc ? (
                            <img src={coverSrc} alt={album.title} loading="lazy" decoding="async" />
                          ) : (
                            <div className="media-album-cover-placeholder">॥ ಶ್ರೀ ಶಂಕರ ಮಠ ॥</div>
                          )}
                          <span className="media-album-cat-badge">{album.category}</span>
                        </button>

                        <div className="media-album-card-body">
                          <h2 className="media-album-card-title">
                            <button type="button" onClick={() => openAlbum(album)}>
                              {album.title}
                            </button>
                          </h2>
                          {album.eventDate && (
                            <div className="media-album-card-date">
                              <CalendarIcon size={13} />
                              <span>{formatDate(album.eventDate)}</span>
                            </div>
                          )}
                          {album.description && (
                            <p className="media-album-card-desc">{album.description}</p>
                          )}
                          <div className="media-album-card-footer">
                            <span className="media-album-counts">
                              {photoCount} {l.photosLabel} &bull; {videoCount} {l.videosLabel}
                            </span>
                            <button
                              type="button"
                              className="yt-visit-link"
                              onClick={() => openAlbum(album)}
                            >
                              <span>{l.openAlbum}</span>
                              <ArrowRightIcon size={13} />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <section className="media-album-detail" aria-label={activeAlbum.title}>
              <div className="media-album-detail-top">
                <button
                  type="button"
                  className="yt-visit-link"
                  onClick={() => setActiveAlbum(null)}
                >
                  &larr; {l.backToAlbums}
                </button>
                <span className="media-album-cat-pill-inline">{activeAlbum.category}</span>
              </div>

              <div className="media-album-detail-header">
                <h2>{activeAlbum.title}</h2>
                {activeAlbum.eventDate && (
                  <p className="media-album-card-date">
                    <CalendarIcon size={14} />
                    <span>{formatDate(activeAlbum.eventDate)}</span>
                  </p>
                )}
                {activeAlbum.description && (
                  <p className="media-album-detail-desc">{activeAlbum.description}</p>
                )}
              </div>

              {activePhotos.length > 0 && (
                <div className="media-detail-section">
                  <h3 className="media-detail-section-title">
                    {l.albumPhotos} ({activePhotos.length})
                  </h3>
                  <div className="media-photos-grid">
                    {activePhotos.map((photo, idx) => (
                      <figure key={`${photo.url}-${idx}`} className="media-photo-tile">
                        <button
                          type="button"
                          className="media-photo-frame-btn"
                          onClick={() => setLightboxIndex(idx)}
                          aria-label={photo.caption || `${activeAlbum.title} photo ${idx + 1}`}
                        >
                          <img
                            src={getImageUrl(photo.url)}
                            alt={photo.caption || `${activeAlbum.title} ${idx + 1}`}
                            loading="lazy"
                            decoding="async"
                          />
                        </button>
                        {photo.caption && (
                          <figcaption className="media-photo-caption">{photo.caption}</figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                </div>
              )}

              {activeVideos.length > 0 && (
                <div className="media-detail-section">
                  <h3 className="media-detail-section-title">
                    {l.albumVideos} ({activeVideos.length})
                  </h3>
                  <div className="media-videos-grid">
                    {activeVideos.map((vid, idx) => {
                      const isPlaying = playingVideoId === vid.videoId;
                      return (
                        <article key={`${vid.videoId}-${idx}`} className="media-video-card">
                          <div className="media-video-stage">
                            {isPlaying ? (
                              <iframe
                                src={`${vid.embedUrl}?autoplay=1&rel=0`}
                                title={vid.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            ) : (
                              <button
                                type="button"
                                className="media-video-thumb-btn"
                                onClick={() => setPlayingVideoId(vid.videoId)}
                                aria-label={`${l.playVideo}: ${vid.title}`}
                              >
                                <img src={vid.thumbnail} alt={vid.title} loading="lazy" />
                                <span className="yt-play-badge" aria-hidden="true">&#9654;</span>
                              </button>
                            )}
                          </div>
                          <div className="media-video-info">
                            <h4>{vid.title}</h4>
                            {vid.caption && <p>{vid.caption}</p>}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {lightboxIndex !== null && activePhotos[lightboxIndex] && (
        <div
          className="media-lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={activeAlbum?.title || 'Photo Lightbox'}
          onClick={closeLightbox}
        >
          <div className="media-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <div className="media-lightbox-topbar">
              <span>
                {lightboxIndex + 1} / {activePhotos.length}
              </span>
              <button
                type="button"
                className="media-lightbox-close"
                onClick={closeLightbox}
                aria-label={l.close}
              >
                &times;
              </button>
            </div>

            <div className="media-lightbox-stage">
              {activePhotos.length > 1 && (
                <button
                  type="button"
                  className="media-lightbox-nav prev"
                  onClick={prevPhoto}
                  aria-label={l.previous}
                >
                  &#10094;
                </button>
              )}

              <img
                src={getImageUrl(activePhotos[lightboxIndex].url)}
                alt={activePhotos[lightboxIndex].caption || activeAlbum?.title || 'Gallery photo'}
              />

              {activePhotos.length > 1 && (
                <button
                  type="button"
                  className="media-lightbox-nav next"
                  onClick={nextPhoto}
                  aria-label={l.next}
                >
                  &#10095;
                </button>
              )}
            </div>

            {activePhotos[lightboxIndex].caption && (
              <p className="media-lightbox-caption">{activePhotos[lightboxIndex].caption}</p>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
