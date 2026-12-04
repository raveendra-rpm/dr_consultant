'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

type ExpertiseItem = {
  id: string;
  modifier: string;
  icon: string;
  title: string;
  description: string;
  portrait?: string;
};

const EXPERTISE_ITEMS: ExpertiseItem[] = [
  {
    id: 'pregnancy',
    modifier: 'expertise-card--pregnancy',
    icon: 'fa-baby',
    title: 'High Risk Pregnancy',
    description: 'Expert care for complex pregnancies to ensure the safety of both mother and child.',
  },
  {
    id: 'endoscopy',
    modifier: 'expertise-card--endoscopy',
    icon: 'fa-x-ray',
    title: 'Gynae Endoscopy',
    description: 'Advanced minimally invasive surgical procedures for faster recovery.',
  },
  {
    id: 'adolescent',
    modifier: 'expertise-card--adolescent',
    icon: 'fa-child',
    title: 'Adolescent Health',
    description: 'Comprehensive care and counseling for health issues during adolescence.',
    portrait: '/images/health.jpg',
  },
  {
    id: 'hormonal',
    modifier: 'expertise-card--hormonal',
    icon: 'fa-female',
    title: 'PCOS Care & Menopause',
    description: 'Specialized management of PCOS, hormonal imbalances, and menopausal transitions.',
  },
  {
    id: 'fertility',
    modifier: 'expertise-card--fertility',
    icon: 'fa-seedling',
    title: 'Fertility & Reproductive Health',
    description: 'Expert guidance for fertility concerns, conception and reproductive wellness.',
  },
  {
    id: 'postpartum',
    modifier: 'expertise-card--postpartum',
    icon: 'fa-hand-holding-heart',
    title: 'Postpartum & Maternal Care',
    description: 'Medical guidance for recovery and maternal well-being after childbirth.',
  },
];

export default function ExpertiseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [introVisible, setIntroVisible] = useState(false);
  const [visibleCards, setVisibleCards] = useState<Record<string, boolean>>({});
  const [touchedCard, setTouchedCard] = useState<string | null>(null);
  const touchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      timers.forEach((t) => clearTimeout(t));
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
          <span className="eyebrow-label">Specializations</span>
          <h2 id="expertise-title">Area of Interest</h2>
          <p>Specialized treatments and compassionate care in various fields of women&apos;s health.</p>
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
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
