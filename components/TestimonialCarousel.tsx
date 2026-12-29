'use client';

import type { ReactNode } from 'react';

const GOOGLE_REVIEW_URL =
  process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL?.trim() ||
  'https://www.google.com/search?q=Dr.+Divya+Singh+Sudha+Surgical+Multispeciality+Hospital+Varanasi+reviews';

export default function TestimonialCarousel({ children }: { children: ReactNode }) {
  return (
    <>
      <div
        className="testimonials-track"
        role="region"
        aria-label="Patient reviews"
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
          <span>Google Review</span>
          <i className="fas fa-arrow-right" aria-hidden="true" />
        </a>
      </div>
    </>
  );
}
