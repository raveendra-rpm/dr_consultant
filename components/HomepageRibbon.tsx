'use client';

import { useState } from 'react';
import { useLanguage } from './LanguageProvider';

const specialtiesEn = ['Obstetrician', 'Gynaecologist', 'Fertility Specialist', 'Compassionate Care for Women'];
const specialtiesHi = [
  'प्रसूति विशेषज्ञ',
  'स्त्री रोग विशेषज्ञ',
  'फर्टिलिटी विशेषज्ञ',
  'महिलाओं के स्वास्थ्य की संवेदनशील देखभाल',
];

export default function HomepageRibbon() {
  const [paused, setPaused] = useState(false);
  const { isHindi } = useLanguage();
  const specialties = isHindi ? specialtiesHi : specialtiesEn;

  return (
    <div className="homepage-ribbon">
      <div className="homepage-ribbon-band">
        <div className="homepage-ribbon-window" aria-hidden="true">
          <div className="homepage-ribbon-track" data-paused={paused}>
            {[0, 1].map((copy) => (
              <div className="homepage-ribbon-group" key={copy}>
                {specialties.map((label) => (
                  <span className="homepage-ribbon-label" key={label}>
                    <span className="homepage-ribbon-mark">✦</span>
                    {label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <button
          className="homepage-ribbon-control"
          type="button"
          aria-label={paused ? 'Play scrolling text' : 'Pause scrolling text'}
          onClick={() => setPaused((current) => !current)}
        >
          <i className={paused ? 'fas fa-play' : 'fas fa-pause'} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
