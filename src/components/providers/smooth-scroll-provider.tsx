'use client';

import type { LenisOptions } from 'lenis';
import 'lenis/dist/lenis.css';
import { ReactLenis, useLenis } from 'lenis/react';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';

const LENIS_OPTIONS: LenisOptions = {
  autoRaf: true,
  lerp: 0.1,
  smoothWheel: true,
  anchors: false,
  allowNestedScroll: true,
  autoToggle: true,
  stopInertiaOnNavigate: true,
  respectReducedMotion: true,
};

function LenisRouteSync() {
  const pathname = usePathname();
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    lenis.reset();
    lenis.resize();
  }, [pathname, lenis]);

  useEffect(() => {
    if (!lenis) return;

    const handleSamePageAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== '_self') return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      const currentUrl = new URL(window.location.href);
      if (url.origin !== currentUrl.origin || url.pathname !== currentUrl.pathname || !url.hash) {
        return;
      }

      const rawId = url.hash.slice(1);
      const element =
        document.getElementById(rawId) ??
        (() => {
          try {
            return document.getElementById(decodeURIComponent(rawId));
          } catch {
            return null;
          }
        })();

      if (!element) return;

      event.preventDefault();
      event.stopPropagation();
      if (currentUrl.hash !== url.hash) {
        window.history.pushState(null, '', url.hash);
      }
      lenis.scrollTo(element);
    };

    document.addEventListener('click', handleSamePageAnchorClick, true);
    return () => {
      document.removeEventListener('click', handleSamePageAnchorClick, true);
    };
  }, [lenis]);

  return null;
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const disableLenis = pathname?.startsWith('/projects/');

  if (disableLenis) {
    return <>{children}</>;
  }

  return (
    <ReactLenis root options={LENIS_OPTIONS}>
      <LenisRouteSync />
      {children}
    </ReactLenis>
  );
}
