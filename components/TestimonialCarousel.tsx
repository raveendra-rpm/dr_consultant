'use client';

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';

export default function TestimonialCarousel({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const trackId = useId();
  const [edges, setEdges] = useState({ atStart: true, atEnd: false });

  const updateEdges = useCallback(() => {
    const element = track.current;
    if (!element) return;

    const atStart = element.scrollLeft <= 2;
    const atEnd = element.scrollWidth - element.clientWidth - element.scrollLeft <= 2;
    setEdges((previous) => (
      previous.atStart === atStart && previous.atEnd === atEnd ? previous : { atStart, atEnd }
    ));
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;

    const observer = new ResizeObserver(updateEdges);
    observer.observe(element);
    updateEdges();
    return () => observer.disconnect();
  }, [updateEdges]);

  function move(direction: -1 | 1) {
    const element = track.current;
    if (!element) return;

    const [first, second] = element.querySelectorAll<HTMLElement>('.testimonial-card');
    if (!first || !second) return;
    element.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
  }

  return (
    <>
      <div
        className="testimonials-track"
        id={trackId}
        ref={track}
        role="region"
        aria-label="Patient reviews"
        tabIndex={0}
        onScroll={updateEdges}
      >
        {children}
      </div>
      <div className="testimonials-controls">
        <button type="button" aria-label="Previous review" aria-controls={trackId} disabled={edges.atStart} onClick={() => move(-1)}>
          <span aria-hidden="true">&larr;</span>
        </button>
        <button type="button" aria-label="Next review" aria-controls={trackId} disabled={edges.atEnd} onClick={() => move(1)}>
          <span aria-hidden="true">&rarr;</span>
        </button>
      </div>
    </>
  );
}
