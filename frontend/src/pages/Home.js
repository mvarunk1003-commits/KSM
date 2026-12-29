import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BannerCarousel from '../components/BannerCarousel';
import MediaModal from '../components/MediaModal';
import EventDetailModal from '../components/EventDetailModal';
import PanchangamBar from '../components/PanchangamBar';
import YouTubeBannerWidget from '../components/YouTubeBannerWidget';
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
  const [feedFilter, setFeedFilter] = useState('all'); // 'all' | 'activity' | 'announcement'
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

  // Unified Activities & Announcements feed filtered by selected category tab
  const unifiedFeed = useMemo(() => {
    const actItems = activities.map((act) => ({ ...act, type: 'activity' }));
    const annItems = announcements.map((ann) => ({ ...ann, type: 'announcement' }));
    let combined = [];
    if (feedFilter === 'activity') {
      combined = actItems;
    } else if (feedFilter === 'announcement') {
      combined = annItems;
    } else {
      combined = [...actItems, ...annItems];
    }
    return combined
      .sort((a, b) => new Date(b.fromDate || b.date || 0) - new Date(a.fromDate || a.date || 0))
      .slice(0, 8);
  }, [activities, announcements, feedFilter]);

  const getPriorityLabel = (priority) => {
    if (priority === 'Urgent') return t('priorityUrgent') || 'Urgent';
    if (priority === 'Important') return t('priorityImportant') || 'Important';
    return t('priorityGeneral') || 'General';
  };

  return (
    <div className="page-wrapper">
      <Header />

      <main id="main-content" className="container home-compact-main" role="main">

        {/* Today's Panchangam (Prominently below Math banner, calculated for Kolar, Karnataka) */}
        <PanchangamBar />

        {/* High Resolution Carousel Highlights + Math YouTube Channel Latest Video */}
        <section aria-label="Highlights Banner and Official YouTube Channel" className="section-carousel-wrapper">
          <div className="banner-youtube-grid">
            <BannerCarousel images={bannerImages} />
            <YouTubeBannerWidget />
          </div>
        </section>

        {/* Devotee E-Seva & Booking Callout (Positioned near top for easy access) */}
        <section aria-label="Devotee E-Seva Portal" className="seva-callout-banner seva-callout-compact">
          <div className="seva-callout-info">
            <h3>{t('sevaBannerTitle')}</h3>
            <p>{t('sevaBannerDesc')}</p>
          </div>
          <div className="seva-callout-cta">
            <button
              type="button"
              className="btn btn-gold btn-lg"
              onClick={() => navigate('/donation')}
            >
              {t('bookSevaBtn')}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              style={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.1)' }}
              onClick={() => navigate('/contact')}
            >
              {t('contactOfficeBtn')}
            </button>
          </div>
        </section>

        {/* Quick Sacred Action Links */}
        <section aria-label="Quick Action Services" className="quick-actions-bar">
          <button
            type="button"
            className="quick-action-btn primary"
            onClick={() => navigate('/donation')}
          >
            <div className="btn-text">
              <strong>{t('onlineSeva')}</strong>
              <span>{t('onlineSevaSub')}</span>
            </div>
            <span className="btn-arrow" aria-hidden="true">&rarr;</span>
          </button>

          <button
            type="button"
            className="quick-action-btn"
            onClick={() => navigate('/activities')}
          >
            <div className="btn-text">
              <strong>{t('spiritualActivities')}</strong>
              <span>{t('spiritualActivitiesSub')}</span>
            </div>
            <span className="btn-arrow" aria-hidden="true">&rarr;</span>
          </button>

          <button
            type="button"
            className="quick-action-btn"
            onClick={() => navigate('/announcements')}
          >
            <div className="btn-text">
              <strong>{t('muttAnnouncements')}</strong>
              <span>{t('muttAnnouncementsSub')}</span>
            </div>
            <span className="btn-arrow" aria-hidden="true">&rarr;</span>
          </button>

          <button
            type="button"
            className="quick-action-btn"
            onClick={() => navigate('/contact')}
          >
            <div className="btn-text">
              <strong>{t('visitContact')}</strong>
              <span>{t('visitContactSub')}</span>
            </div>
            <span className="btn-arrow" aria-hidden="true">&rarr;</span>
          </button>
        </section>

        {/* Traditional Sacred Divider */}
        <div className="traditional-divider" aria-hidden="true">
          <span className="divider-line"></span>
          <span className="divider-symbol">{t('sacredShloka')}</span>
          <span className="divider-line"></span>
        </div>

        {/* Workspace Split: Editorial Heritage & Feed (Left) + Important Notices Side Panel (Right) */}
        <div className="home-workspace-grid">
          <div className="home-main-column">
            {/* Sacred Heritage & Lineage Section (Editorial Layout) */}
            <section className="section section-heritage editorial-section" aria-labelledby="welcome-heading">
              <div className="section-header">
                <div>
                  <h2 id="welcome-heading" className="section-title">
                    {t('heritageTitle')}
                  </h2>
                  <p className="section-subtitle">
                    {t('heritageSubtitle')}
                  </p>
                </div>
              </div>

              <p className="editorial-lead-prose">
                {t('heritageIntro')}
              </p>

              {/* Distinctive Editorial Chronological Timeline */}
              <div className="editorial-timeline-block">
                <h3 className="editorial-sub-heading">
                  {t('milestonesHeading')}
                </h3>
                <ol className="editorial-timeline">
                  <li className="editorial-timeline-item">
                    <div className="timeline-marker-col">
                      <span className="timeline-year-pill">1928</span>
                    </div>
                    <div className="timeline-content-col">
                      <h4 className="timeline-entry-title">{t('m1928Title')}</h4>
                      <p className="timeline-entry-desc">{t('m1928Desc')}</p>
                    </div>
                  </li>

                  <li className="editorial-timeline-item">
                    <div className="timeline-marker-col">
                      <span className="timeline-year-pill">1930</span>
                    </div>
                    <div className="timeline-content-col">
                      <h4 className="timeline-entry-title">{t('m1930Title')}</h4>
                      <p className="timeline-entry-desc">{t('m1930Desc')}</p>
                    </div>
                  </li>

                  <li className="editorial-timeline-item">
                    <div className="timeline-marker-col">
                      <span className="timeline-year-pill">1965</span>
                    </div>
                    <div className="timeline-content-col">
                      <h4 className="timeline-entry-title">{t('m1965Title')}</h4>
                      <p className="timeline-entry-desc">{t('m1965Desc')}</p>
                    </div>
                  </li>

                  <li className="editorial-timeline-item">
                    <div className="timeline-marker-col">
                      <span className="timeline-year-pill">2019</span>
                    </div>
                    <div className="timeline-content-col">
                      <h4 className="timeline-entry-title">{t('m2019Title')}</h4>
                      <p className="timeline-entry-desc">{t('m2019Desc')}</p>
                    </div>
                  </li>

                  <li className="editorial-timeline-item is-current">
                    <div className="timeline-marker-col">
                      <span className="timeline-year-pill current">
                        {currentLanguage === 'kn' ? 'ಪ್ರಸ್ತುತ' : currentLanguage === 'sa' ? 'साम्प्रतम्' : currentLanguage === 'te' ? 'ప్రస్తుతం' : 'Present'}
                      </span>
                    </div>
                    <div className="timeline-content-col">
                      <h4 className="timeline-entry-title">{t('mPresentTitle')}</h4>
                      <p className="timeline-entry-desc">{t('mPresentDesc')}</p>
                    </div>
                  </li>
                </ol>
              </div>

              {/* Activities at the Srimath (Hairline-Divided Columns) */}
              <div className="editorial-programs-block">
                <h3 className="editorial-sub-heading">
                  {t('programsHeading')}
                </h3>
                <p className="programs-intro-text">
                  {t('programsIntro')}
                </p>
                <div className="editorial-programs-strip">
                  <div className="editorial-program-col">
                    <span className="editorial-program-schedule">{t('discoursesSchedule')}</span>
                    <h4 className="editorial-program-name">{t('discoursesTitle')}</h4>
                    <p className="editorial-program-desc">{t('discoursesDesc')}</p>
                  </div>

                  <div className="editorial-program-col">
                    <span className="editorial-program-schedule">{t('stotraSchedule')}</span>
                    <h4 className="editorial-program-name">{t('stotraTitle')}</h4>
                    <p className="editorial-program-desc">{t('stotraDesc')}</p>
                  </div>

                  <div className="editorial-program-col">
                    <span className="editorial-program-schedule">{t('sanskritSchedule')}</span>
                    <h4 className="editorial-program-name">{t('sanskritTitle')}</h4>
                    <p className="editorial-program-desc">{t('sanskritDesc')}</p>
                  </div>
                </div>
              </div>

              {/* Vision of the Srimath */}
              <div className="editorial-vision-band">
                <div className="vision-text-block">
                  <h3>{t('visionTitle')}</h3>
                  <p className="vision-lead-text">{t('visionLead')}</p>
                  <div className="vision-badges-group">
                    <span className="vision-pill">{t('vLearning')}</span>
                    <span className="vision-pill">{t('vSanskrit')}</span>
                    <span className="vision-pill">{t('vCulture')}</span>
                  </div>
                  <p className="vision-closing-text">{t('visionDesc')}</p>
                </div>
              </div>
            </section>

            {/* Unified Activities & Announcements Section */}
            <section className="section editorial-feed-section" aria-labelledby="unified-feed-heading">
              <div className="section-header editorial-feed-header">
                <div>
                  <h2 id="unified-feed-heading" className="section-title">
                    {t('activitiesAnnouncementsTitle')}
                  </h2>
                  <p className="section-subtitle">{t('activitiesAnnouncementsSub')}</p>
                </div>

                <div className="feed-header-links">
                  <button
                    type="button"
                    onClick={() => navigate(feedFilter === 'announcement' ? '/announcements' : '/activities')}
                    className="btn-link-subtle"
                  >
                    <span>{feedFilter === 'announcement' ? t('viewAllNotices') : t('viewAllActivities')}</span>
                  </button>
                </div>
              </div>

              {/* Accessible Category Filter Tabs */}
              <div className="feed-tabs" role="tablist" aria-label={t('activitiesAnnouncementsTitle')}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={feedFilter === 'all'}
                  className={`feed-tab-btn ${feedFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setFeedFilter('all')}
                >
                  {t('filterAll')} ({activities.length + announcements.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={feedFilter === 'activity'}
                  className={`feed-tab-btn ${feedFilter === 'activity' ? 'active' : ''}`}
                  onClick={() => setFeedFilter('activity')}
                >
                  {t('filterActivities')} ({activities.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={feedFilter === 'announcement'}
                  className={`feed-tab-btn ${feedFilter === 'announcement' ? 'active' : ''}`}
                  onClick={() => setFeedFilter('announcement')}
                >
                  {t('filterAnnouncements')} ({announcements.length})
                </button>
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
              ) : unifiedFeed.length > 0 ? (
                <ul className="editorial-feed-list">
                  {unifiedFeed.map((item) => {
                    const isAnn = item.type === 'announcement';
                    const firstMedia = item.images && item.images.length > 0 ? item.images[0] : null;
                    const priority = item.priority || 'General';
                    const dateVal = item.fromDate || item.date;

                    return (
                      <li key={`${item.type}-${item.id}`} className="editorial-feed-row">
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
                          <div className="feed-row-tags">
                            <span className={`event-type-pill ${isAnn ? 'is-announcement' : 'is-activity'}`}>
                              {isAnn ? t('filterAnnouncements') : t('filterActivities')}
                            </span>
                            {isAnn && (
                              <span className={`priority-badge priority-${priority.toLowerCase()}`}>
                                {getPriorityLabel(priority)}
                              </span>
                            )}
                            {item.isPinned && (
                              <span className="event-pinned-pill">
                                <PinIcon size={12} />
                                <span>{t('pinnedNotice')}</span>
                              </span>
                            )}
                          </div>

                          <h3 className="feed-row-title">
                            <button
                              type="button"
                              className="feed-row-title-btn"
                              onClick={() => handleItemClick(item, item.type)}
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
                            onClick={() => handleItemClick(item, item.type)}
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

        {/* 4 Sacred Heritage Pillars (Minimal Typographic Strip) */}
        <section aria-label="Core Pillars of the Mutt" className="section section-pillars">
          <div className="editorial-pillars-strip">
            <article className="editorial-pillar-item">
              <div className="pillar-num">01</div>
              <h3 className="pillar-title">{t('p1Title')}</h3>
              <p className="pillar-desc">{t('p1Desc')}</p>
            </article>

            <article className="editorial-pillar-item">
              <div className="pillar-num">02</div>
              <h3 className="pillar-title">{t('p2Title')}</h3>
              <p className="pillar-desc">{t('p2Desc')}</p>
            </article>

            <article className="editorial-pillar-item">
              <div className="pillar-num">03</div>
              <h3 className="pillar-title">{t('p3Title')}</h3>
              <p className="pillar-desc">{t('p3Desc')}</p>
            </article>

            <article className="editorial-pillar-item">
              <div className="pillar-num">04</div>
              <h3 className="pillar-title">{t('p4Title')}</h3>
              <p className="pillar-desc">{t('p4Desc')}</p>
            </article>
          </div>
        </section>

        {/* Sacred Darshan & Live Timings Bar (Positioned cleanly near bottom) */}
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
