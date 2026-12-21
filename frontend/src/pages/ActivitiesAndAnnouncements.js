import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MediaModal from '../components/MediaModal';
import EventDetailModal from '../components/EventDetailModal';
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  PinIcon,
  DocumentIcon,
  SearchIcon
} from '../components/Icons';
import { getImageUrl, isPdfFile } from '../utils/imageUtils';
import API_BASE from '../config/api';
import { useLanguage } from '../context/LanguageContext';

const PRIORITY_RANK = { Urgent: 0, Important: 1, General: 2 };

function ActivitiesAndAnnouncements({ initialTab = 'all' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentLanguage, t } = useLanguage();

  const [activities, setActivities] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [activeMedia, setActiveMedia] = useState(null);

  // Sync URL query params (?q=... and ?tab=...)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const qParam = params.get('q') || '';
    const tabParam = params.get('tab');
    setSearchTerm(qParam);
    if (tabParam && ['all', 'activity', 'announcement'].includes(tabParam)) {
      setActiveTab(tabParam);
    } else {
      setActiveTab(initialTab);
    }
  }, [location.search, initialTab]);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [actRes, annRes] = await Promise.all([
        fetch(`${API_BASE}/activities`),
        fetch(`${API_BASE}/announcements?published=true`)
      ]);

      if (!actRes.ok && !annRes.ok) {
        throw new Error('Failed to load content');
      }

      const actData = actRes.ok ? await actRes.json() : [];
      const annData = annRes.ok ? await annRes.json() : [];

      setActivities(Array.isArray(actData) ? actData : []);
      setAnnouncements(
        (Array.isArray(annData) ? annData : []).filter((a) => a.isPublished !== false)
      );
    } catch (err) {
      console.error('Error fetching unified feed:', err);
      setError(t('error') || 'Unable to load content. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const localeMap = { kn: 'kn-IN', te: 'te-IN', sa: 'hi-IN', en: 'en-IN' };
      return new Date(dateString).toLocaleDateString(localeMap[currentLanguage] || 'en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (err) {
      return dateString;
    }
  };

  const getPriorityLabel = (priority) => {
    if (priority === 'Urgent') return t('priorityUrgent') || 'Urgent';
    if (priority === 'Important') return t('priorityImportant') || 'Important';
    return t('priorityGeneral') || 'General';
  };

  const filteredItems = useMemo(() => {
    const actList = activities.map((a) => ({ ...a, type: 'activity' }));
    const annList = announcements.map((a) => ({ ...a, type: 'announcement' }));

    let combined = [];
    if (activeTab === 'activity') {
      combined = actList;
    } else if (activeTab === 'announcement') {
      combined = annList;
    } else {
      combined = [...actList, ...annList];
    }

    const term = searchTerm.trim().toLowerCase();
    if (term) {
      combined = combined.filter((item) =>
        (item.title && item.title.toLowerCase().includes(term)) ||
        (item.description && item.description.toLowerCase().includes(term)) ||
        (item.venue && item.venue.toLowerCase().includes(term))
      );
    }

    return combined.sort((a, b) => {
      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
      if (a.type === 'announcement' && b.type === 'announcement') {
        const pA = PRIORITY_RANK[a.priority] ?? 2;
        const pB = PRIORITY_RANK[b.priority] ?? 2;
        if (pA !== pB) return pA - pB;
      }
      return new Date(b.fromDate || b.date || 0) - new Date(a.fromDate || a.date || 0);
    });
  }, [activities, announcements, activeTab, searchTerm]);

  return (
    <div className="page-wrapper">
      <Header />

      <main id="main-content" className="container" role="main">
        <section className="section" aria-labelledby="unified-page-title">
          <div className="section-header">
            <div>
              <h1 id="unified-page-title" className="section-title">
                {t('activitiesAnnouncementsTitle')}
              </h1>
              <p className="section-subtitle">{t('activitiesAnnouncementsSub')}</p>
            </div>

            {/* Search Filter */}
            <div className="seva-search-box" style={{ minWidth: 'min(250px, 100%)', flex: '1 1 240px', maxWidth: '360px' }}>
              <SearchIcon size={17} className="seva-search-icon" />
              <label htmlFor="search-unified-feed" className="sr-only">
                {t('searchLabel') || 'Search'}
              </label>
              <input
                id="search-unified-feed"
                type="search"
                placeholder={t('searchPlaceholder') || 'Search activities & notices...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input seva-search-input"
              />
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="feed-tabs" role="tablist" aria-label={t('activitiesAnnouncementsTitle')}>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'all'}
              className={`feed-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              {t('filterAll')} ({activities.length + announcements.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'activity'}
              className={`feed-tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
              onClick={() => setActiveTab('activity')}
            >
              {t('filterActivities')} ({activities.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'announcement'}
              className={`feed-tab-btn ${activeTab === 'announcement' ? 'active' : ''}`}
              onClick={() => setActiveTab('announcement')}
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
              <p>{error}</p>
              <button type="button" onClick={fetchAll} className="btn btn-primary" style={{ marginTop: 'var(--spacing-sm)' }}>
                {t('retry')}
              </button>
            </div>
          ) : filteredItems.length > 0 ? (
            <ul className="editorial-feed-list">
              {filteredItems.map((item) => {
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

                      <h2 className="feed-row-title">
                        <button
                          type="button"
                          className="feed-row-title-btn"
                          onClick={() => setSelectedItem(item)}
                        >
                          {item.title}
                        </button>
                      </h2>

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
                        onClick={() => setSelectedItem(item)}
                      >
                        {t('readDetails')}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="editorial-empty-state">
              <p>{searchTerm ? `No items match "${searchTerm}".` : t('noFeedItems')}</p>
              <small>{t('noFeedItemsSub')}</small>
              {searchTerm && (
                <div style={{ marginTop: 'var(--spacing-sm)' }}>
                  <button type="button" onClick={() => setSearchTerm('')} className="btn btn-secondary btn-sm">
                    Clear Search Filter
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {selectedItem && (
        <EventDetailModal
          key={`${selectedItem.type}-${selectedItem.id}`}
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onSelectMedia={setActiveMedia}
          isMediaOpen={Boolean(activeMedia)}
          onParticipate={() => {
            setSelectedItem(null);
            navigate('/donation');
          }}
          formatDate={formatDate}
          t={t}
        />
      )}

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

export default ActivitiesAndAnnouncements;
