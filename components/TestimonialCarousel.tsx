'use client';

import type { ReactNode } from 'react';
import { useLanguage } from './LanguageProvider';

const GOOGLE_REVIEW_URL =
  process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL?.trim() ||
  'https://www.google.com/search?q=Dr.+Divya+Singh+Sudha+Surgical+Multispeciality+Hospital+Varanasi+reviews';

export default function TestimonialCarousel({ children }: { children: ReactNode }) {
  const { t } = useLanguage();

  return (
    <>
      <div
        className="testimonials-track"
        role="region"
        aria-label={t('Patient reviews', 'मरीज़ों के अनुभव')}
        tabIndex={0}
      >
        {children}
      </div>
      <div className="testimonials-controls">
        <a
          href={GOOGLE_REVIEW_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="testimonials-google-btn"
        >
          <i className="fab fa-google" aria-hidden="true" />
          <span>{t('Google Review', 'गूगल रिव्यू देखें')}</span>
          <i className="fas fa-arrow-right" aria-hidden="true" />
        </a>
      </div>
    </>
  );
}
