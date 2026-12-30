import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRightIcon } from '../components/Icons';

export default function About() {
  const { currentLanguage, t } = useLanguage();

  return (
    <div className="page-wrapper">
      <Header />
      <main id="main-content" className="main-content">
        <div className="container">
          <section className="page-header-editorial">
            <h1 className="page-title">{t('heritageTitle')}</h1>
            <p className="page-subtitle">{t('heritageSubtitle')}</p>
          </section>

          <section className="section section-heritage editorial-section" aria-labelledby="about-heritage-heading">
            <h2 id="about-heritage-heading" className="sr-only">{t('heritageTitle')}</h2>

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

            {/* Activities at the Srimath */}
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

            {/* 4 Sacred Pillars */}
            <div className="editorial-pillars-strip" style={{ marginTop: 28 }}>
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

            {/* Quick Links */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
              <Link to="/media" className="btn btn-primary">
                <span>{t('mediaNav') || 'Media'}</span>
                <ArrowRightIcon size={15} />
              </Link>
              <Link to="/donation" className="btn btn-secondary">
                <span>{t('donationNav')}</span>
              </Link>
              <Link to="/contact" className="btn btn-secondary">
                <span>{t('contact')}</span>
              </Link>
            </div>

            {/* Darshan Timings Summary */}
            <div className="editorial-darshan-row" style={{ marginTop: 28, paddingTop: 16, borderTop: '1px solid rgba(197, 155, 39, 0.35)' }}>
              <strong>{t('darshanSchedule')}:</strong>{' '}
              <span>{t('morningDarshan')} ({t('morningDarshanTime')}) &bull; {t('mahamangalarathi')} ({t('mahamangalarathiTime')}) &bull; {t('eveningDarshan')} ({t('eveningDarshanTime')})</span>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
