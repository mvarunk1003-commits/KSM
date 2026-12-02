import React, { useEffect, useRef } from 'react';
import { getImageUrl, isPdfFile, openMediaInNewTab } from '../utils/imageUtils';
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  PinIcon,
  DocumentIcon,
  ExternalLinkIcon,
  ArrowRightIcon
} from './Icons';

/**
 * EventDetailModal
 * Refined, accessible, internally scrollable detail modal for Spiritual Activities,
 * Important Notices, and Official Announcements.
 */
function EventDetailModal({ item, onClose, onSelectMedia, onParticipate, formatDate, t, isMediaOpen = false }) {
  const bodyRef = useRef(null);

  useEffect(() => {
    if (!item) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isMediaOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose, isMediaOpen]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [item?.id, item?.title]);

  if (!item) return null;

  const imagesList = item.images && item.images.length > 0
    ? item.images
    : (item.image ? [item.image] : []);

  const triggerMedia = (img) => {
    if (onSelectMedia) {
      onSelectMedia({ media: img, title: item.title });
    }
  };

  const hasRange = item.fromDate && item.toDate && item.fromDate !== item.toDate;
  const dateDisplay = hasRange
    ? `${formatDate(item.fromDate)} – ${formatDate(item.toDate)}`
    : formatDate(item.fromDate || item.date);

  const priority = item.priority || 'General';
  const priorityClass = `priority-badge priority-${priority.toLowerCase()}`;
  const priorityLabel = priority === 'Urgent'
    ? (t('priorityUrgent') || 'Urgent')
    : priority === 'Important'
      ? (t('priorityImportant') || 'Important')
      : (t('priorityGeneral') || 'General');

  const isAnnouncement = item.type === 'announcement';
  const typeLabel = isAnnouncement
    ? (t('filterAnnouncements') || 'Announcement')
    : (t('filterActivities') || 'Activity');

  return (
    <div
      className="modal-overlay event-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-detail-modal-title"
    >
      <div
        className="modal-content event-detail-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <header className="event-detail-header">
          <div className="event-detail-badges">
            <span className={`event-type-pill ${isAnnouncement ? 'is-announcement' : 'is-activity'}`}>
              {typeLabel}
            </span>
            {isAnnouncement && (
              <span className={priorityClass}>
                {priorityLabel}
              </span>
            )}
            {item.isPinned && (
              <span className="event-pinned-pill">
                <PinIcon size={13} />
                <span>{t('pinnedNotice') || 'Pinned'}</span>
              </span>
            )}
          </div>
          <button
            type="button"
            className="event-detail-close"
            onClick={onClose}
            aria-label={t('close') || 'Close'}
          >
            ✕
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="event-detail-body" ref={bodyRef}>
          <h2 id="event-detail-modal-title" className="event-detail-title">
            {item.title}
          </h2>

          {/* Structured Metadata Strip */}
          <dl className="event-detail-meta">
            {dateDisplay && (
              <div className="event-meta-cell">
                <dt>
                  <CalendarIcon size={15} />
                  <span>{t('modalDateRange') || 'Date'}</span>
                </dt>
                <dd>{dateDisplay}</dd>
              </div>
            )}
            {item.timings && (
              <div className="event-meta-cell">
                <dt>
                  <ClockIcon size={15} />
                  <span>{t('modalTimings') || 'Timings'}</span>
                </dt>
                <dd>{item.timings}</dd>
              </div>
            )}
            {item.venue && (
              <div className="event-meta-cell">
                <dt>
                  <MapPinIcon size={15} />
                  <span>{t('modalVenue') || 'Venue'}</span>
                </dt>
                <dd>{item.venue}</dd>
              </div>
            )}
          </dl>

          {/* Primary Featured Visual (if first attachment is an image) */}
          {imagesList.length > 0 && !isPdfFile(imagesList[0]) && (
            <div className="event-hero-figure">
              <img
                src={getImageUrl(imagesList[0])}
                alt={`${item.title} visual`}
                onClick={() => triggerMedia(imagesList[0])}
              />
            </div>
          )}

          {/* Description */}
          <div className="event-detail-description">
            {item.description}
          </div>

          {/* Attachments Gallery */}
          {imagesList.length > 0 && (
            <section className="event-attachments-section" aria-label={t('attachedMedia') || 'Attached Media'}>
              <h3 className="event-attachments-heading">
                {t('attachedMedia') || 'Attached Media & Documents'} ({imagesList.length})
              </h3>
              <div className="event-attachments-grid">
                {imagesList.map((img, idx) => {
                  const fullUrl = getImageUrl(img);
                  const isPdf = isPdfFile(img);
                  return (
                    <div key={idx} className="event-attachment-item">
                      {isPdf ? (
                        <div
                          className="event-attachment-pdf"
                          onClick={() => triggerMedia(img)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              triggerMedia(img);
                            }
                          }}
                        >
                          <DocumentIcon size={28} />
                          <span className="event-pdf-label">{t('pdfDoc') || 'PDF Document'}</span>
                          <button
                            type="button"
                            className="btn-link-subtle"
                            onClick={(e) => {
                              e.stopPropagation();
                              openMediaInNewTab(img);
                            }}
                          >
                            <ExternalLinkIcon size={14} />
                            <span>{t('openNewTab') || 'Open in New Tab'}</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="event-attachment-thumb"
                          onClick={() => triggerMedia(img)}
                          aria-label={`${item.title} attachment ${idx + 1}`}
                        >
                          <img src={fullUrl} alt={`${item.title} - ${idx + 1}`} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Modal Footer Actions */}
        <footer className="event-detail-footer">
          {onParticipate && (
            <button
              type="button"
              className="btn btn-primary event-participate-btn"
              onClick={() => onParticipate(item)}
            >
              <span>{t('modalParticipate') || 'Participate / Book Seva'}</span>
              <ArrowRightIcon size={16} />
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary event-footer-close-btn"
            onClick={onClose}
          >
            {t('close') || 'Close'}
          </button>
        </footer>
      </div>
    </div>
  );
}

export default EventDetailModal;
