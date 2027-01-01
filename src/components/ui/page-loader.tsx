'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BlocksyLogo } from './blocksy-logo';

const MIN_DISPLAY_MS = 550;

const PageLoaderContext = createContext<{ isLoaded: boolean }>({ isLoaded: true });

export function usePageLoader() {
  return useContext(PageLoaderContext);
}

export function PageLoader({ children }: { children?: ReactNode }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    let timeoutId: number | undefined;

    const dismiss = () => {
      const elapsed = performance.now() - start;
      const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);
      timeoutId = window.setTimeout(() => {
        setVisible(false);
      }, remaining);
    };

    if (document.readyState === 'complete') {
      dismiss();
    } else {
      window.addEventListener('load', dismiss, { once: true });
    }

    return () => {
      window.removeEventListener('load', dismiss);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  return (
    <PageLoaderContext.Provider value={{ isLoaded: !visible }}>
      <AnimatePresence>
        {visible ? (
          <motion.div
            key="page-loader"
            role="status"
            aria-live="polite"
            aria-label="Loading Blocksy"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bs-canvas px-6"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center gap-5"
            >
              <div className="flex h-20 w-20 items-center justify-center rounded-[8px] border-[3px] border-bs-border bg-bs-surface shadow-[5px_5px_0_0_var(--bs-ink)]">
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <BlocksyLogo showWordmark={false} className="h-12 w-auto" />
                </motion.div>
              </div>

              <div className="w-44 overflow-hidden rounded-[4px] border-2 border-bs-border bg-bs-surface p-0.5 shadow-[3px_3px_0_0_var(--bs-ink)]">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="h-2.5 rounded-[2px] bg-bs-accent"
                />
              </div>

              <p className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-bs-ink">
                Loading Blocksy...
              </p>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {children}
    </PageLoaderContext.Provider>
  );
}
