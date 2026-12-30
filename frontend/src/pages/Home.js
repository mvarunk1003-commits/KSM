import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BannerCarousel from '../components/BannerCarousel';
import MediaModal from '../components/MediaModal';
import EventDetailModal from '../components/EventDetailModal';
import PanchangamBar from '../components/PanchangamBar';
import YouTubeBannerWidget from '../components/YouTubeBannerWidget';
import EventMediaShowcase from '../components/EventMediaShowcase';
import {
  BellIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  PinIcon,
  DocumentIcon,
  ArrowRightIcon
} from '../components/Icons';
import { getImageUrl, isPdfFile } from '../utils/imageUtils';
import API_BASE from '../config/api';
import { useLanguage } from '../context/LanguageContext';

const PRIORITY_RANK = { Urgent: 0, Important: 1, General: 2 };

function Home() {
  const navigate = useNavigate();
  const { currentLanguage, t } = useLanguage();

  const [activities, setActivities] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [bannerImages, setBannerImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [activeMedia, setActiveMedia] = useState(null);

  // Live Temple Darshan Status Calculator (Dynamic & Localized)
  const darshanStatus = useMemo(() => {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const currentMins = hours * 60 + minutes;

    // Morning: 08:00 AM (480) - 12:30 PM (750)
    // Evening: 06:00 PM (1080) - 08:30 PM (1230)
    const isMorningOpen = currentMins >= 480 && currentMins <= 750;
    const isEveningOpen = currentMins >= 1080 && currentMins <= 1230;

    if (isMorningOpen || isEveningOpen) {
      return {
        isOpen: true,
        text: t('darshanOpen'),
        subText: isMorningOpen ? t('darshanClosesAt1230') : t('darshanClosesAt830')
      };
    }

    let nextTimeStr = '08:00 AM';
    if (currentMins < 480) {
      nextTimeStr = '08:00 AM';
    } else if (currentMins < 1080) {
      nextTimeStr = '06:00 PM';
    } else {
      nextTimeStr = '08:00 AM';
    }

    return {
      isOpen: false,
      text: `${t('nextDarshanPrefix')}${nextTimeStr}`,
      subText: t('darshanClosed')
    };
  }, [t]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [activitiesRes, announcementsRes, bannerRes] = await Promise.all([
        fetch(`${API_BASE}/activities`),
        fetch(`${API_BASE}/announcements?published=true`),
        fetch(`${API_BASE}/banner-images`)
      ]);

      const activitiesData = activitiesRes.ok ? await activitiesRes.json() : [];
      const announcementsData = announcementsRes.ok ? await announcementsRes.json() : [];
      const bannerData = bannerRes.ok ? await bannerRes.json() : [];

      const allImages = bannerData.reduce((acc, banner) => {
        return banner.images ? [...acc, ...banner.images] : acc;
      }, []);

      const publishedAnnouncements = (Array.isArray(announcementsData) ? announcementsData : [])
        .filter((a) => a.isPublished !== false);

      setActivities(Array.isArray(activitiesData) ? activitiesData : []);
      setAnnouncements(publishedAnnouncements);
      setBannerImages(allImages);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(t('error'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  const handleItemClick = (item, type) => {
    setSelectedItem({ ...item, type });
  };

  const closeModal = useCallback(() => {
    setSelectedItem(null);
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const locale = currentLanguage === 'kn' ? 'kn-IN' : currentLanguage === 'te' ? 'te-IN' : currentLanguage === 'sa' ? 'hi-IN' : 'en-IN';
      return new Date(dateString).toLocaleDateString(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (err) {
      return dateString;
    }
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Sorted Important Notices for dedicated right-hand side panel
  const importantNotices = useMemo(() => {
    return [...announcements].sort((a, b) => {
      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
      const pA = PRIORITY_RANK[a.priority] ?? 2;
      const pB = PRIORITY_RANK[b.priority] ?? 2;
      if (pA !== pB) return pA - pB;
      return new Date(b.fromDate || b.date || 0) - new Date(a.fromDate || a.date || 0);
    });
  }, [announcements]);

  // Recent Math Activities (kept distinct from Important Notices on the right)
  const recentActivities = useMemo(() => {
    return activities
      .map((act) => ({ ...act, type: 'activity' }))
      .sort((a, b) => new Date(b.fromDate || b.date || 0) - new Date(a.fromDate || a.date || 0))
      .slice(0, 6);
  }, [activities]);

  const getPriorityLabel = (priority) => {
    if (priority === 'Urgent') return t('priorityUrgent') || 'Urgent';
    if (priority === 'Important') return t('priorityImportant') || 'Important';
    return t('priorityGeneral') || 'General';
  };

  return (
    <div className="page-wrapper">
      <Header />

      <main id="main-content" className="container home-compact-main" role="main">

        {/* 1. Full-Width Clear Highlights Banner Carousel */}
        <section aria-label="Highlights Banner" className="section-carousel-wrapper">
          <BannerCarousel images={bannerImages} />
        </section>

        {/* 2. Today's Panchangam & Sandhya Kalam */}
        <PanchangamBar />

        {/* 3. Top Showcase: Pinned & Latest Event Highlights (Left) + Official Math YouTube Channel (Right) */}
        <section aria-label="Latest Event Highlights and Official YouTube Channel" className="home-top-showcase-grid">
          <EventMediaShowcase
            activities={activities}
            announcements={announcements}
            onSelectItem={handleItemClick}
            onViewAll={() => navigate('/media')}
            formatDate={formatDate}
          />

          <YouTubeBannerWidget />
        </section>

        {/* Traditional Sacred Divider */}
        <div className="traditional-divider" aria-hidden="true">
          <span className="divider-line"></span>
          <span className="divider-symbol">{t('sacredShloka')}</span>
          <span className="divider-line"></span>
        </div>

        {/* 4. Workspace Split: Math Activities (Left) + Important Notices Side Panel (Right) */}
        <div className="home-workspace-grid">
          <div className="home-main-column">
            <section className="section editorial-feed-section" aria-labelledby="recent-activities-heading">
              <div className="section-header editorial-feed-header">
                <div>
                  <h2 id="recent-activities-heading" className="section-title">
                    {t('filterActivities') || 'Activities'}
                  </h2>
                  <p className="section-subtitle">{t('spiritualActivitiesSub')}</p>
                </div>

                <div className="feed-header-links">
                  <button
                    type="button"
                    onClick={() => navigate('/activities')}
                    className="btn-link-subtle"
                  >
                    <span>{t('viewAllActivities')}</span>
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="editorial-status-box" aria-busy="true">
                  <div className="loading-spinner"></div>
                  <p>{t('loading')}</p>
                </div>
              ) : error ? (
                <div className="editorial-status-box" role="alert">
                  <h3>{t('error')}</h3>
                  <button type="button" onClick={fetchData} className="btn btn-primary" style={{ marginTop: 'var(--spacing-sm)' }}>
                    {t('retry')}
                  </button>
                </div>
              ) : recentActivities.length > 0 ? (
                <ul className="editorial-feed-list">
                  {recentActivities.map((item) => {
                    const firstMedia = item.images && item.images.length > 0 ? item.images[0] : null;
                    const dateVal = item.fromDate || item.date;

                    return (
                      <li key={`activity-${item.id}`} className="editorial-feed-row">
                        {firstMedia && (
                          <div className="feed-row-media" aria-hidden="true">
                            {isPdfFile(firstMedia) ? (
                              <div className="feed-row-pdf">
                                <DocumentIcon size={22} />
                                <span>PDF</span>
                              </div>
                            ) : (
                              <img
                                src={getImageUrl(firstMedia)}
                                alt=""
                                loading="lazy"
                                onError={(e) => { e.target.style.display = 'none'; }}
                              />
                            )}
                          </div>
                        )}

                        <div className="feed-row-body">
                          <h3 className="feed-row-title">
                            <button
                              type="button"
                              className="feed-row-title-btn"
                              onClick={() => handleItemClick(item, 'activity')}
                            >
                              {item.title}
                            </button>
                          </h3>

                          {item.description && (
                            <p className="feed-row-excerpt">{item.description}</p>
                          )}

                          <div className="feed-row-meta">
                            {dateVal && (
                              <span className="feed-meta-item">
                                <CalendarIcon size={14} />
                                <time dateTime={dateVal}>{formatDate(dateVal)}</time>
                              </span>
                            )}
                            {item.timings && (
                              <span className="feed-meta-item">
                                <ClockIcon size={14} />
                                <span>{item.timings}</span>
                              </span>
                            )}
                            {item.venue && (
                              <span className="feed-meta-item">
                                <MapPinIcon size={14} />
                                <span>{item.venue}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="feed-row-action">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm feed-read-btn"
                            onClick={() => handleItemClick(item, 'activity')}
                          >
                            <span>{t('readDetails')}</span>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="editorial-empty-state">
                  <p>{t('noFeedItems')}</p>
                  <small>{t('noFeedItemsSub')}</small>
                </div>
              )}
            </section>
          </div>

          {/* Dedicated Right-Hand Side Panel: Important Notices */}
          <aside className="notices-side-panel" aria-labelledby="important-notices-heading">
            <div className="notices-panel-header">
              <div className="notices-panel-title-row">
                <BellIcon size={19} className="notices-panel-icon" />
                <h2 id="important-notices-heading" className="notices-panel-title">
                  {t('importantNoticesTitle')}
                </h2>
              </div>
              <p className="notices-panel-sub">{t('importantNoticesSub')}</p>
            </div>

            {loading ? (
              <div className="notices-panel-status" aria-busy="true">
                <div className="loading-spinner"></div>
              </div>
            ) : importantNotices.length > 0 ? (
              <div className="notices-panel-list" role="region" aria-label={t('importantNoticesTitle')}>
                {importantNotices.map((notice) => {
                  const priority = notice.priority || 'General';
                  const dateVal = notice.fromDate || notice.date;
                  return (
                    <article
                      key={notice.id}
                      className={`notice-item ${notice.isPinned ? 'is-pinned' : ''} priority-border-${priority.toLowerCase()}`}
                    >
                      <button
                        type="button"
                        className="notice-item-trigger"
                        onClick={() => handleItemClick(notice, 'announcement')}
                      >
                        <div className="notice-item-badges">
                          <span className={`priority-badge priority-${priority.toLowerCase()}`}>
                            {getPriorityLabel(priority)}
                          </span>
                          {notice.isPinned && (
                            <span className="event-pinned-pill">
                              <PinIcon size={11} />
                              <span>{t('pinnedNotice')}</span>
                            </span>
                          )}
                        </div>

                        <h3 className="notice-item-title">{notice.title}</h3>

                        {notice.description && (
                          <p className="notice-item-desc">{notice.description}</p>
                        )}

                        {dateVal && (
                          <div className="notice-item-date">
                            <CalendarIcon size={13} />
                            <time dateTime={dateVal}>{formatDate(dateVal)}</time>
                          </div>
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="notices-panel-empty">
                <p>{t('noNotices')}</p>
              </div>
            )}

            <div className="notices-panel-footer">
              <button
                type="button"
                className="notices-view-all-btn"
                onClick={() => navigate('/announcements')}
              >
                <span>{t('viewAllNotices')}</span>
                <ArrowRightIcon size={15} />
              </button>
            </div>
          </aside>
        </div>

        {/* 5. Sacred Darshan & Live Timings Bar (Positioned cleanly near bottom) */}
        <section aria-label="Darshan & Pooja Timings" className="darshan-ticker-card">
          <div className="darshan-ticker-inner">
            <div className={`darshan-status-pill ${darshanStatus.isOpen ? 'open' : 'closed'}`}>
              <span
                className="pulse-indicator"
                style={{ background: darshanStatus.isOpen ? '#2E7D32' : '#C85A17' }}
              ></span>
              <span>
                {darshanStatus.text}
                <small style={{ display: 'block', fontSize: '0.725rem', opacity: 0.85, fontWeight: 500 }}>
                  {darshanStatus.subText}
                </small>
              </span>
            </div>

            <div className="darshan-timings-grid">
              <div className="darshan-timing-col">
                <span className="darshan-label">{t('morningDarshan')}</span>
                <span className="darshan-val">{t('morningDarshanTime')}</span>
              </div>
              <div className="darshan-timing-col">
                <span className="darshan-label">{t('mahamangalarathi')}</span>
                <span className="darshan-val">{t('mahamangalarathiTime')}</span>
              </div>
              <div className="darshan-timing-col">
                <span className="darshan-label">{t('eveningDarshan')}</span>
                <span className="darshan-val">{t('eveningDarshanTime')}</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Refined Event / Notice Detail Modal */}
      {selectedItem && (
        <EventDetailModal
          key={`${selectedItem.type}-${selectedItem.id}`}
          item={selectedItem}
          onClose={closeModal}
          onSelectMedia={setActiveMedia}
          isMediaOpen={Boolean(activeMedia)}
          onParticipate={() => {
            closeModal();
            navigate('/donation');
          }}
          formatDate={formatDate}
          t={t}
        />
      )}

      {/* Media Lightbox */}
      {activeMedia && (
        <MediaModal
          media={activeMedia.media}
          title={activeMedia.title}
          onClose={() => setActiveMedia(null)}
        />
      )}

      <Footer />
    </div>
  );
}

export default Home;
