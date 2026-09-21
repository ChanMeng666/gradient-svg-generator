import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ScrollRowProps {
  children: ReactNode;
  className?: string;
  /** Accessible name for the scroll region. */
  label?: string;
}

/**
 * Horizontal overflow row that makes its own overflow obvious: edge fades and
 * arrow buttons appear on whichever side has more content, a thin scrollbar
 * is shown, and a vertical mouse wheel scrolls the row sideways.
 */
export default function ScrollRow({ children, className, label }: ScrollRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const update = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 1);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);

    // Translate vertical wheel into horizontal scroll, but only while the row
    // can still move in that direction so the page scroll isn't swallowed.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
      const atEnd = el.scrollLeft >= max - 1 && e.deltaY > 0;
      if (atStart || atEnd) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener('wheel', onWheel);
    };
  }, [update]);

  const scrollBy = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: 'smooth' });
  };

  const arrow =
    'absolute top-1/2 z-10 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-opacity hover:text-foreground';

  return (
    <div className={cn('relative', className)}>
      <div
        ref={scrollerRef}
        onScroll={update}
        role="region"
        aria-label={label}
        tabIndex={-1}
        className="thin-scrollbar overflow-x-auto scroll-smooth"
      >
        {children}
      </div>

      {/* Edge fades */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-y-0 left-0 w-16 bg-linear-to-r from-background to-transparent transition-opacity',
          canLeft ? 'opacity-100' : 'opacity-0',
        )}
      />
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-y-0 right-0 w-16 bg-linear-to-l from-background to-transparent transition-opacity',
          canRight ? 'opacity-100' : 'opacity-0',
        )}
      />

      <button
        type="button"
        aria-label="Scroll left"
        onClick={() => scrollBy(-1)}
        className={cn(arrow, 'left-0', canLeft ? 'opacity-100' : 'pointer-events-none opacity-0')}
        tabIndex={canLeft ? 0 : -1}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label="Scroll right"
        onClick={() => scrollBy(1)}
        className={cn(arrow, 'right-0', canRight ? 'opacity-100' : 'pointer-events-none opacity-0')}
        tabIndex={canRight ? 0 : -1}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
