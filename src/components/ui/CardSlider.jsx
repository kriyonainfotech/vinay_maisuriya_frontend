import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Button } from './Button';
import './CardSlider.css';

export function CardSlider({
  name,
  count,
  children,
  paused = false,
  loopTail,
  showControls = true,
}) {
  const trackRef = useRef(null);
  const [canScroll, setCanScroll] = useState(false);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [touching, setTouching] = useState(false);
  const trackId = `${name}-track`;
  const slideshowLabel = name === 'testimonials' ? 'testimonial slideshow' : 'service slideshow';

  useEffect(() => {
    const track = trackRef.current;
    if (count < 2) {
      setCanScroll(false);
      return undefined;
    }

    const measure = () => {
      const first = track.firstElementChild;
      const last = track.children[count - 1];
      const originalWidth = last.offsetLeft - first.offsetLeft + last.offsetWidth;
      setCanScroll(originalWidth > track.clientWidth - 2 * first.offsetLeft + 1);
    };
    const wrap = () => {
      const firstCopy = track.children[count];
      if (!firstCopy) return;

      const loopStart = firstCopy.offsetLeft - track.firstElementChild.offsetLeft;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll > 1 && track.scrollLeft >= Math.min(loopStart, maxScroll) - 1) {
        // The leading cards are already on screen, so reposition to the matching originals.
        track.scrollTo({ left: Math.max(0, track.scrollLeft - loopStart), behavior: 'instant' });
      }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.25);
    }, { threshold: 0.25 });
    visibilityObserver.observe(track);
    track.addEventListener('scroll', wrap, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      visibilityObserver.disconnect();
      track.removeEventListener('scroll', wrap);
    };
  }, [count]);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (event) => {
      if (event.matches) setPlaying(false);
    };
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  const advance = useCallback(() => {
    const track = trackRef.current;
    const [first, second] = track.children;
    if (!second) return;
    track.scrollBy({
      left: second.offsetLeft - first.offsetLeft,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }, []);

  useEffect(() => {
    if (!playing || !canScroll || !visible || focused || hovering || touching || paused) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden) advance();
    }, 2600);
    return () => window.clearInterval(timer);
  }, [advance, canScroll, focused, hovering, paused, playing, touching, visible]);

  return (
    <div
      className="vm-card-slider"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div
        className={`vm-card-slider-track vm-${name}-track`}
        id={trackId}
        ref={trackRef}
        role="region"
        aria-labelledby={`${name}-heading`}
        tabIndex={canScroll ? 0 : undefined}
        style={{ '--slider-count': count }}
        onPointerDown={(event) => { if (event.pointerType === 'touch') setTouching(true); }}
        onPointerUp={() => setTouching(false)}
        onPointerCancel={() => setTouching(false)}
      >
        {children}
        {canScroll && loopTail}
      </div>
      {showControls && canScroll && (
        <div className="vm-card-slider-controls">
          <Button
            variant="secondary"
            size="sm"
            aria-label={`${playing ? 'Pause' : 'Play'} ${slideshowLabel}`}
            aria-controls={trackId}
            onClick={() => {
              setPlaying((current) => !current);
              setFocused(false);
            }}
          >
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          </Button>
        </div>
      )}
    </div>
  );
}
