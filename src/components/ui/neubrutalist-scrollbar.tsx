'use client';

import { useLenis } from 'lenis/react';
import { usePathname } from 'next/navigation';
import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { cn } from '@/src/lib/utils/cn';

const MIN_THUMB_HEIGHT = 44;
const MAX_THUMB_HEIGHT = 220;
const RAIL_MEDIA_QUERY = '(min-width: 768px)';

/**
 * Custom interactive Modern Neubrutalist viewport scrollbar rendered on md+ screens.
 * Updates the thumb position and height directly via DOM refs to avoid React re-render
 * loops during scrolling, while syncing with Lenis and active theme/accent CSS variables.
 */
export function NeubrutalistScrollbar() {
  const pathname = usePathname();
  const lenis = useLenis();
  const disabled = Boolean(pathname?.startsWith('/projects/'));

  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef({
    scrollable: false,
    thumbHeight: MIN_THUMB_HEIGHT,
    maxScroll: 0,
    trackHeight: 0,
  });
  const draggingRef = useRef<{ pointerId: number; startY: number; startScroll: number } | null>(
    null
  );
  const [scrollable, setScrollable] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const syncDom = useCallback(() => {
    const html = document.documentElement;
    const isDesktop = window.matchMedia(RAIL_MEDIA_QUERY).matches;
    const shouldDisable = disabled || !isDesktop;

    if (shouldDisable) {
      if (html.classList.contains('bs-has-custom-scrollbar')) {
        html.classList.remove('bs-has-custom-scrollbar');
      }
      if (metricsRef.current.scrollable) {
        metricsRef.current = {
          scrollable: false,
          thumbHeight: MIN_THUMB_HEIGHT,
          maxScroll: 0,
          trackHeight: 0,
        };
        setScrollable(false);
      }
      return;
    }

    const viewportHeight = window.innerHeight;
    const scrollHeight = Math.max(html.scrollHeight, document.body.scrollHeight);
    const maxScroll = Math.max(0, scrollHeight - viewportHeight);

    if (maxScroll <= 4) {
      if (html.classList.contains('bs-has-custom-scrollbar')) {
        html.classList.remove('bs-has-custom-scrollbar');
      }
      if (metricsRef.current.scrollable) {
        metricsRef.current = {
          scrollable: false,
          thumbHeight: MIN_THUMB_HEIGHT,
          maxScroll: 0,
          trackHeight: 0,
        };
        setScrollable(false);
      }
      return;
    }

    if (!html.classList.contains('bs-has-custom-scrollbar')) {
      html.classList.add('bs-has-custom-scrollbar');
    }

    const trackHeight = trackRef.current?.clientHeight || viewportHeight;
    const rawThumbHeight = (viewportHeight / scrollHeight) * trackHeight;
    const thumbHeight = Math.min(
      Math.max(rawThumbHeight, MIN_THUMB_HEIGHT),
      Math.min(MAX_THUMB_HEIGHT, trackHeight * 0.65)
    );
    const availableTrack = Math.max(0, trackHeight - thumbHeight);
    const currentScroll = Math.min(Math.max(window.scrollY, 0), maxScroll);
    const progress = maxScroll > 0 ? currentScroll / maxScroll : 0;
    const thumbTop = progress * availableTrack;

    const wasScrollable = metricsRef.current.scrollable;
    metricsRef.current = {
      scrollable: true,
      thumbHeight,
      maxScroll,
      trackHeight,
    };

    const thumbEl = thumbRef.current;
    if (thumbEl) {
      thumbEl.style.height = `${thumbHeight}px`;
      thumbEl.style.transform = `translate3d(0, ${thumbTop}px, 0)`;
    }

    if (!wasScrollable) {
      setScrollable(true);
    }
  }, [disabled]);

  // Keep thumb synced on resize, content growth, native scroll, and route changes
  useEffect(() => {
    syncDom();

    const html = document.documentElement;
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncDom) : null;
    observer?.observe(html);

    const mediaQuery = window.matchMedia(RAIL_MEDIA_QUERY);
    mediaQuery.addEventListener('change', syncDom);
    window.addEventListener('resize', syncDom);
    window.addEventListener('scroll', syncDom, { passive: true });

    return () => {
      observer?.disconnect();
      mediaQuery.removeEventListener('change', syncDom);
      window.removeEventListener('resize', syncDom);
      window.removeEventListener('scroll', syncDom);
      html.classList.remove('bs-has-custom-scrollbar');
    };
  }, [syncDom, pathname]);

  // Direct Lenis frame sync with zero React state churn
  useLenis(
    () => {
      if (!disabled) {
        syncDom();
      }
    },
    [syncDom, disabled]
  );

  const scrollToY = useCallback(
    (targetY: number, immediate: boolean) => {
      const { maxScroll } = metricsRef.current;
      const clamped = Math.min(Math.max(targetY, 0), maxScroll);
      if (lenis) {
        lenis.scrollTo(clamped, immediate ? { immediate: true, force: true } : { duration: 0.45 });
      } else {
        window.scrollTo({ top: clamped, behavior: immediate ? 'auto' : 'smooth' });
      }
    },
    [lenis]
  );

  const handleTrackPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const { scrollable: canScroll, thumbHeight, trackHeight, maxScroll } = metricsRef.current;
    if (event.target !== trackRef.current || !canScroll) return;
    event.preventDefault();
    const rect = trackRef.current.getBoundingClientRect();
    const clickY = event.clientY - rect.top - thumbHeight / 2;
    const availableTrack = Math.max(1, trackHeight - thumbHeight);
    const progress = Math.min(Math.max(clickY / availableTrack, 0), 1);
    scrollToY(progress * maxScroll, false);
  };

  const handleThumbPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    draggingRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startScroll: window.scrollY,
    };
    setIsDragging(true);
  };

  const handleThumbPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = draggingRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const { trackHeight, thumbHeight, maxScroll } = metricsRef.current;
    const deltaY = event.clientY - drag.startY;
    const availableTrack = Math.max(1, trackHeight - thumbHeight);
    const deltaScroll = (deltaY / availableTrack) * maxScroll;
    scrollToY(drag.startScroll + deltaScroll, true);
  };

  const handleThumbPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = draggingRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    draggingRef.current = null;
    setIsDragging(false);
  };

  if (disabled) return null;

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      onPointerDown={handleTrackPointerDown}
      data-neubrutalist-scrollbar="true"
      className={cn(
        'fixed inset-y-0 right-0 z-[45] hidden md:block w-[16px] select-none border-l-2 border-bs-border bg-bs-surface-muted transition-opacity duration-150',
        scrollable ? 'opacity-100' : 'pointer-events-none opacity-0'
      )}
    >
      <div
        ref={thumbRef}
        role="presentation"
        onPointerDown={handleThumbPointerDown}
        onPointerMove={handleThumbPointerMove}
        onPointerUp={handleThumbPointerUp}
        onPointerCancel={handleThumbPointerUp}
        className={cn(
          'group absolute inset-x-0 flex flex-col items-center justify-center gap-[3px] border-y-2 border-bs-border cursor-grab active:cursor-grabbing touch-none will-change-transform transition-colors duration-100',
          isDragging ? 'bg-bs-ink' : 'bg-bs-accent hover:bg-bs-accent-hover'
        )}
      >
        <span
          className={cn(
            'block h-[2px] w-[7px] rounded-none transition-colors duration-100',
            isDragging ? 'bg-bs-canvas' : 'bg-bs-accent-ink'
          )}
        />
        <span
          className={cn(
            'block h-[2px] w-[7px] rounded-none transition-colors duration-100',
            isDragging ? 'bg-bs-canvas' : 'bg-bs-accent-ink'
          )}
        />
        <span
          className={cn(
            'block h-[2px] w-[7px] rounded-none transition-colors duration-100',
            isDragging ? 'bg-bs-canvas' : 'bg-bs-accent-ink'
          )}
        />
      </div>
    </div>
  );
}
