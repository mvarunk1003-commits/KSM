import React, { useMemo, useState } from 'react';
import { getImageUrl, isPdfFile, isVideoFile, openMediaInNewTab } from '../utils/imageUtils';
import { useLanguage } from '../context/LanguageContext';
import { CalendarIcon, PinIcon, ArrowRightIcon, DocumentIcon, ExternalLinkIcon } from './Icons';

const LABELS = {
  en: {
    heading: 'Pinned & Latest Event Highlights',
    sub: 'Recent Math programmes, celebrations & uploaded media',
    viewAll: 'View All',
    pinned: 'Pinned Event',
    latest: 'Latest Event',
    openDetails: 'View Details',
    openPdf: 'Open PDF',
    empty: 'Upcoming event photos, videos, and circulars will appear here.',
  },
  kn: {
    heading: 'ಪ್ರಮುಖ ಮತ್ತು ಇತ್ತೀಚಿನ ಕಾರ್ಯಕ್ರಮದ ಚಿತ್ರಗಳು',
    sub: 'ಶ್ರೀ ಮಠದ ಇತ್ತೀಚಿನ ಉತ್ಸವಗಳು ಮತ್ತು ಪಿನ್ ಮಾಡಿದ ಕಾರ್ಯಕ್ರಮಗಳು',
    viewAll: 'ಎಲ್ಲಾ ನೋಡಿ',
    pinned: 'ಪ್ರಮುಖ',
    latest: 'ಇತ್ತೀಚಿನ',
    openDetails: 'ವಿವರ ನೋಡಿ',
    openPdf: 'PDF ತೆರೆಯಿರಿ',
    empty: 'ಮುಂಬರುವ ಕಾರ್ಯಕ್ರಮದ ಚಿತ್ರಗಳು, ವೀಡಿಯೊ ಮತ್ತು PDF ಇಲ್ಲಿ ಪ್ರಕಟವಾಗಲಿವೆ.',
  },
  sa: {
    heading: 'प्रमुख-साम्प्रतिक-कार्यक्रमचित्राणि',
    sub: 'श्रीमठस्य उत्सवाः मुख्यकार्यक्रमाश्च',
    viewAll: 'सर्वं पश्यन्तु',
    pinned: 'स्थापितम्',
    latest: 'नूतनम्',
    openDetails: 'विवरणम्',
    openPdf: 'PDF उद्घाटयन्तु',
    empty: 'आगामिकार्यक्रमचित्राणि चलचित्राणि च अत्र प्रकाश्यन्ते।',
  },
  te: {
    heading: 'ప్రముఖ & తాజా కార్యక్రమ చిత్రాలు',
    sub: 'శ్రీమఠం తాజా ఉత్సవాలు మరియు పిన్ చేసిన కార్యక్రమాలు',
    viewAll: 'అన్నీ చూడండి',
    pinned: 'పిన్ చేసినది',
    latest: 'తాజాది',
    openDetails: 'వివరాలు',
    openPdf: 'PDF తెరవండి',
    empty: 'రాబోయే కార్యక్రమ చిత్రాలు, వీడియోలు మరియు PDF ఇక్కడ కనిపిస్తాయి.',
  },
};

function getMediaKind(filePath) {
  if (isPdfFile(filePath)) return 'pdf';
  if (isVideoFile(filePath)) return 'video';
  return 'image';
}

export default function EventMediaShowcase({
  activities = [],
  announcements = [],
  onSelectItem,
  onViewAll,
  formatDate,
}) {
  const { currentLanguage } = useLanguage();
  const l = LABELS[currentLanguage] || LABELS.en;
  const [activeIndex, setActiveIndex] = useState(0);

  // Build prioritized showcase slides: pinned items first, then latest activities & announcements with media (images, videos, PDFs)
  const slides = useMemo(() => {
    const annItems = announcements.map((a) => ({ ...a, _type: 'announcement' }));
    const actItems = activities.map((a) => ({ ...a, _type: 'activity' }));
    const combined = [...annItems, ...actItems].sort((a, b) => {
      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
      return new Date(b.fromDate || b.date || 0) - new Date(a.fromDate || a.date || 0);
    });

    const withMedia = [];
    for (const item of combined) {
      const mediaFiles = (item.images || []).filter(Boolean);
      if (mediaFiles.length > 0) {
        const firstMedia = mediaFiles[0];
        withMedia.push({
          item,
          media: firstMedia,
          mediaKind: getMediaKind(firstMedia),
          type: item._type,
        });
      }
      if (withMedia.length >= 6) break;
    }

    if (withMedia.length > 0) return withMedia;
    return combined.slice(0, 4).map((item) => ({
      item,
      media: null,
      mediaKind: 'text',
      type: item._type,
    }));
  }, [activities, announcements]);

  const safeIndex = activeIndex < slides.length ? activeIndex : 0;
  const current = slides[safeIndex] || null;

  return (
    <section className="event-showcase-panel" aria-label={l.heading}>
      <div className="event-showcase-header">
        <div>
          <h3 className="event-showcase-title">{l.heading}</h3>
          <p className="event-showcase-sub">{l.sub}</p>
        </div>
        {onViewAll && (
          <button type="button" className="yt-visit-link" onClick={onViewAll}>
            <span>{l.viewAll}</span>
            <ArrowRightIcon size={13} />
          </button>
        )}
      </div>

      {current ? (
        <div className="event-showcase-body">
          {current.media && current.mediaKind === 'image' && (
            <button
              type="button"
              className="event-showcase-media-btn"
              onClick={() => onSelectItem && onSelectItem(current.item, current.type)}
              aria-label={`${l.openDetails}: ${current.item.title}`}
            >
              <img src={getImageUrl(current.media)} alt={current.item.title} loading="lazy" />
              <span className={`event-showcase-badge ${current.item.isPinned ? 'is-pinned' : ''}`}>
                {current.item.isPinned && <PinIcon size={11} />}
                <span>{current.item.isPinned ? l.pinned : l.latest}</span>
              </span>
            </button>
          )}

          {current.media && current.mediaKind === 'video' && (
            <div className="event-showcase-media-frame">
              <video
                key={current.media}
                src={getImageUrl(current.media)}
                controls
                playsInline
                preload="metadata"
                className="event-showcase-video"
              />
              <span className={`event-showcase-badge ${current.item.isPinned ? 'is-pinned' : ''}`}>
                {current.item.isPinned && <PinIcon size={11} />}
                <span>{current.item.isPinned ? l.pinned : l.latest}</span>
              </span>
            </div>
          )}

          {current.media && current.mediaKind === 'pdf' && (
            <div className="event-showcase-media-frame is-pdf">
              <iframe
                key={current.media}
                src={`${getImageUrl(current.media)}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`}
                title={current.item.title}
                className="event-showcase-pdf-frame"
              />
              <span className={`event-showcase-badge ${current.item.isPinned ? 'is-pinned' : ''}`}>
                {current.item.isPinned && <PinIcon size={11} />}
                <span>{current.item.isPinned ? l.pinned : l.latest}</span>
              </span>
              <button
                type="button"
                className="event-showcase-pdf-open-btn"
                onClick={() => openMediaInNewTab(current.media)}
                aria-label={`${l.openPdf}: ${current.item.title}`}
              >
                <DocumentIcon size={13} />
                <span>{l.openPdf}</span>
                <ExternalLinkIcon size={12} />
              </button>
            </div>
          )}

          {!current.media && (
            <button
              type="button"
              className="event-showcase-text-card"
              onClick={() => onSelectItem && onSelectItem(current.item, current.type)}
            >
              <span className={`event-showcase-badge ${current.item.isPinned ? 'is-pinned' : ''}`}>
                {current.item.isPinned && <PinIcon size={11} />}
                <span>{current.item.isPinned ? l.pinned : l.latest}</span>
              </span>
              <h4>{current.item.title}</h4>
              <p>{current.item.description}</p>
            </button>
          )}

          <div className="event-showcase-footer">
            <div className="event-showcase-meta">
              <button
                type="button"
                className="event-showcase-item-link"
                onClick={() => onSelectItem && onSelectItem(current.item, current.type)}
              >
                {current.item.title}
              </button>
              {(current.item.fromDate || current.item.date) && (
                <span className="event-showcase-date">
                  <CalendarIcon size={13} />
                  <time dateTime={current.item.fromDate || current.item.date}>
                    {formatDate(current.item.fromDate || current.item.date)}
                  </time>
                </span>
              )}
            </div>

            {slides.length > 1 && (
              <div className="event-showcase-thumbs" role="group" aria-label="Event media switcher">
                {slides.map((s, idx) => (
                  <button
                    key={`${s.type}-${s.item.id}-${idx}`}
                    type="button"
                    className={`event-showcase-thumb-btn ${idx === safeIndex ? 'active' : ''}`}
                    onClick={() => setActiveIndex(idx)}
                    title={s.item.title}
                    aria-label={s.item.title}
                  >
                    {s.media && s.mediaKind === 'image' ? (
                      <img src={getImageUrl(s.media)} alt="" />
                    ) : s.media && s.mediaKind === 'pdf' ? (
                      <span className="event-showcase-thumb-tag">PDF</span>
                    ) : s.media && s.mediaKind === 'video' ? (
                      <span className="event-showcase-thumb-tag">VID</span>
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="yt-fallback-box">
          <p>{l.empty}</p>
        </div>
      )}
    </section>
  );
}
