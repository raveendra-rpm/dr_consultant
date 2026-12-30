'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useLanguage } from './LanguageProvider';

type ExpertiseItem = {
  id: string;
  modifier: string;
  icon: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  portrait?: string;
};

const EXPERTISE_ITEMS: ExpertiseItem[] = [
  {
    id: 'pregnancy',
    modifier: 'expertise-card--pregnancy',
    icon: 'fa-baby',
    titleEn: 'High Risk Pregnancy',
    titleHi: 'हाई-रिस्क प्रेग्नेंसी',
    descriptionEn: 'Expert care for complex pregnancies to ensure the safety of both mother and child.',
    descriptionHi: 'माँ और शिशु दोनों की पूरी सुरक्षा के लिए जटिल गर्भावस्था में विशेष निगरानी और इलाज।',
  },
  {
    id: 'endoscopy',
    modifier: 'expertise-card--endoscopy',
    icon: 'fa-x-ray',
    titleEn: 'Gynae Endoscopy',
    titleHi: 'गायनी एंडोस्कोपी (दूरबीन सर्जरी)',
    descriptionEn: 'Advanced minimally invasive surgical procedures for faster recovery.',
    descriptionHi: 'कम दर्द, छोटे चीरे और तेज़ रिकवरी के लिए आधुनिक दूरबीन विधि द्वारा स्त्री रोग सर्जरी।',
  },
  {
    id: 'adolescent',
    modifier: 'expertise-card--adolescent',
    icon: 'fa-child',
    titleEn: 'Adolescent Health',
    titleHi: 'किशोरी स्वास्थ्य सलाह',
    descriptionEn: 'Comprehensive care and counseling for health issues during adolescence.',
    descriptionHi: 'किशोरावस्था में हार्मोनल बदलाव और पीरियड्स से जुड़ी समस्याओं के लिए सही परामर्श व देखभाल।',
    portrait: '/images/health.jpg',
  },
  {
    id: 'hormonal',
    modifier: 'expertise-card--hormonal',
    icon: 'fa-female',
    titleEn: 'PCOS Care & Menopause',
    titleHi: 'PCOS एवं मेनोपॉज़ देखभाल',
    descriptionEn: 'Specialized management of PCOS, hormonal imbalances, and menopausal transitions.',
    descriptionHi: 'PCOS, हार्मोनल असंतुलन और मेनोपॉज़ के लक्षणों का प्रभावी एवं संतुलित उपचार।',
  },
  {
    id: 'fertility',
    modifier: 'expertise-card--fertility',
    icon: 'fa-seedling',
    titleEn: 'Fertility & Reproductive Health',
    titleHi: 'फर्टिलिटी एवं संतान प्राप्ति परामर्श',
    descriptionEn: 'Expert guidance for fertility concerns, conception and reproductive wellness.',
    descriptionHi: 'गर्भधारण में आ रही कठिनाइयों और प्रजनन स्वास्थ्य के लिए सही जांच व विशेषज्ञ मार्गदर्शन।',
  },
  {
    id: 'postpartum',
    modifier: 'expertise-card--postpartum',
    icon: 'fa-hand-holding-heart',
    titleEn: 'Postpartum & Maternal Care',
    titleHi: 'डिलीवरी के बाद माँ की देखभाल',
    descriptionEn: 'Medical guidance for recovery and maternal well-being after childbirth.',
    descriptionHi: 'प्रसव के बाद माँ की तेज़ रिकवरी और संपूर्ण स्वास्थ्य के लिए समर्पित चिकित्सा सलाह।',
  },
];

export default function ExpertiseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [introVisible, setIntroVisible] = useState(false);
  const [visibleCards, setVisibleCards] = useState<Record<string, boolean>>({});
  const [touchedCard, setTouchedCard] = useState<string | null>(null);
  const touchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setIntroVisible(true);
      const all: Record<string, boolean> = {};
      EXPERTISE_ITEMS.forEach((item) => {
        all[item.id] = true;
      });
      setVisibleCards(all);
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    const elements = section.querySelectorAll<HTMLElement>('[data-expertise-reveal]');

    const observer = new IntersectionObserver(
      (entries) => {
        const newlyIntersecting = entries.filter((entry) => entry.isIntersecting);
        newlyIntersecting.forEach((entry, batchIndex) => {
          const el = entry.target as HTMLElement;
          const key = el.dataset.expertiseReveal;
          if (!key) return;

          observer.unobserve(el);
          const delay = batchIndex * 90;
          const timer = setTimeout(() => {
            if (key === 'intro') {
              setIntroVisible(true);
            } else {
              setVisibleCards((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
            }
          }, delay);
          timers.push(timer);
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -36px 0px' },
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      timers.forEach((timerItem) => clearTimeout(timerItem));
    };
  }, []);

  useEffect(() => {
    return () => {
      if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
    };
  }, []);

  function handlePointerDown(id: string, e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
    if (touchTimerRef.current) clearTimeout(touchTimerRef.current);

    setTouchedCard((current) => (current === id ? null : id));
    touchTimerRef.current = setTimeout(() => {
      setTouchedCard((current) => (current === id ? null : current));
    }, 1800);
  }

  return (
    <section
      ref={sectionRef}
      className="expertise"
      id="expertise"
      aria-labelledby="expertise-title"
    >
      <div className="expertise-grid">
        <div
          data-expertise-reveal="intro"
          className={`expertise-intro expertise-reveal-intro${introVisible ? ' is-visible' : ''}`}
        >
          <span className="eyebrow-label">{t('Specializations', 'विशेष सेवाएं')}</span>
          <h2 id="expertise-title">{t('Area of Interest', 'प्रमुख विशेषज्ञताएं')}</h2>
          <p>
            {t(
              "Specialized treatments and compassionate care in various fields of women's health.",
              'महिलाओं के स्वास्थ्य से जुड़ी विभिन्न समस्याओं के लिए आधुनिक उपचार और संवेदनशील देखभाल।',
            )}
          </p>
        </div>

        {EXPERTISE_ITEMS.map((item) => {
          const isVisible = Boolean(visibleCards[item.id]);
          const isTouched = touchedCard === item.id;
          return (
            <article
              key={item.id}
              tabIndex={0}
              data-expertise-reveal={item.id}
              onPointerDown={(e) => handlePointerDown(item.id, e)}
              className={`expertise-card ${item.modifier} expertise-reveal${isVisible ? ' is-visible' : ''}${isTouched ? ' is-touched' : ''}`}
            >
              {item.portrait && (
                <Image
                  className="expertise-portrait"
                  src={item.portrait}
                  alt=""
                  fill
                  sizes="(max-width: 580px) 90vw, (max-width: 960px) 45vw, 280px"
                />
              )}
              <span className="expertise-shine" aria-hidden="true" />
              <span className="expertise-icon" aria-hidden="true">
                <i className={`fas ${item.icon}`} />
              </span>
              <div className="expertise-copy">
                <h3>{t(item.titleEn, item.titleHi)}</h3>
                <p>{t(item.descriptionEn, item.descriptionHi)}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
