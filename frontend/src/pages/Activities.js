import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MediaModal from '../components/MediaModal';
import EventDetailModal from '../components/EventDetailModal';
import { getImageUrl, isPdfFile } from '../utils/imageUtils';
import API_BASE from '../config/api';
import { useLanguage } from '../context/LanguageContext';

function Activities() {
  const navigate = useNavigate();
  const { currentLanguage, t } = useLanguage();
  const [activities, setActivities] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [activeMedia, setActiveMedia] = useState(null);

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE}/activities`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setActivities(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching activities:', err);
      setError('Failed to load activities. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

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

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  // Filtered activities based on search
  const filteredActivities = useMemo(() => {
    if (!searchTerm.trim()) return activities;
    const term = searchTerm.toLowerCase();
    return activities.filter(act => 
      (act.title && act.title.toLowerCase().includes(term)) ||
      (act.description && act.description.toLowerCase().includes(term))
    );
  }, [activities, searchTerm]);

  const renderActivity = (activity) => (
    <article 
      key={activity.id} 
      className="card activity-card"
      onClick={() => setSelectedActivity(activity)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedActivity(activity); } }}
      tabIndex="0"
      role="button"
      aria-label={`View details of ${activity.title}`}
      style={{ cursor: 'pointer' }}
    >
      {activity.images && activity.images.length > 0 && (
        <div className="card-images-top">
          {activity.images.slice(0, 3).map((img, idx) => {
            const isPdf = isPdfFile(img);
            return (
              <div 
                key={idx}
                className="card-media-item"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMedia({ media: img, title: activity.title });
                }}
                title={isPdf ? "Click to view PDF" : "Click to view full image"}
                style={{ cursor: 'pointer', flex: 1 }}
              >
                {isPdf ? (
                  <div className="card-pdf-placeholder">
                    <span className="badge badge-primary" style={{ fontSize: '0.85rem' }}>PDF</span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Document</span>
                  </div>
                ) : (
                  <img 
                    src={getImageUrl(img)} 
                    alt={`Activity ${idx + 1}`}
                    className="card-image-main"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                )}
              </div>
            );
          })}
          {activity.images.length > 3 && (
            <div 
              className="image-overlay-main"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedActivity(activity);
              }}
            >
              <span>+{activity.images.length - 3}</span>
            </div>
          )}
        </div>
      )}
      
      <header className="card-header">
        <h3 className="card-title">{activity.title}</h3>
        {(activity.date || activity.fromDate) && (
          <time dateTime={activity.fromDate || activity.date} className="date" style={{ color: 'var(--text-muted)' }}>
            {formatDate(activity.date || activity.fromDate)}
          </time>
        )}
      </header>
      
      <div className="card-content">
        <p>{activity.description}</p>
        
        {activity.fromDate && activity.toDate && (
          <div className="activity-dates" style={{ marginTop: 'var(--spacing-sm)', padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-xs)', fontSize: '0.85rem' }}>
            <p style={{ margin: '2px 0' }}><strong>From:</strong> {formatDate(activity.fromDate)}</p>
            <p style={{ margin: '2px 0' }}><strong>To:</strong> {formatDate(activity.toDate)}</p>
          </div>
        )}
      </div>

      <footer className="card-footer">
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
          View Details &rarr;
        </span>
      </footer>
    </article>
  );

  return (
    <div className="page-wrapper">
      <Header />
      
      <main id="main-content" className="container" role="main">
        <section className="section" aria-labelledby="page-title">
          <div className="section-header">
            <div>
              <h1 id="page-title" className="section-title">{t('activitiesTitle')}</h1>
              <p className="section-subtitle">{t('activitiesSub')}</p>
            </div>
            
            {/* Search Input Filter */}
            <div style={{ minWidth: 'min(240px, 100%)', flex: '1 1 240px', maxWidth: '340px' }}>
              <label htmlFor="search-activities" className="sr-only">Search Activities</label>
              <input 
                id="search-activities"
                type="text" 
                placeholder="Search activities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
                aria-label="Search activities by title or description"
              />
            </div>
          </div>

          {loading && (
            <div className="card" aria-busy="true">
              <div className="card-content" style={{ textAlign: 'center', padding: 'var(--spacing-xl)' }}>
                <div className="loading-spinner"></div>
                <p style={{ marginTop: 'var(--spacing-sm)' }}>Loading activities...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="card" role="alert">
              <div className="card-content" style={{ textAlign: 'center', padding: 'var(--spacing-lg)' }}>
                <div className="message error">
                  <span>{error}</span>
                </div>
                <button type="button" onClick={fetchActivities} className="btn btn-primary" style={{ marginTop: 'var(--spacing-sm)' }}>
                  Retry
                </button>
              </div>
            </div>
          )}

          {!loading && !error && filteredActivities.length > 0 && (
            <div className="grid grid-2">
              {filteredActivities.map(renderActivity)}
            </div>
          )}

          {!loading && !error && filteredActivities.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: 'var(--spacing-xxl)' }}>
              <div className="card-content">
                <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>
                  {searchTerm ? `No activities match "${searchTerm}".` : 'No activities available at the moment. Please check back later.'}
                </p>
                {searchTerm && (
                  <button type="button" onClick={() => setSearchTerm('')} className="btn btn-secondary" style={{ marginTop: 'var(--spacing-sm)' }}>
                    Clear Search Filter
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Activity Details Modal */}
      {selectedActivity && (
        <EventDetailModal
          key={selectedActivity.id || selectedActivity.title}
          item={{ ...selectedActivity, type: 'activity' }}
          onClose={() => setSelectedActivity(null)}
          onSelectMedia={setActiveMedia}
          isMediaOpen={Boolean(activeMedia)}
          onParticipate={() => {
            setSelectedActivity(null);
            navigate('/donation');
          }}
          formatDate={formatDate}
          t={t}
        />
      )}

      {/* Lightbox Media Viewer */}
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

export default Activities;
