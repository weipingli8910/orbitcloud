'use client';

import { useEffect, useState } from 'react';

export function MockProvider({ children }: { children: React.ReactNode }) {
  const [mswReady, setMswReady] = useState(false);

  useEffect(() => {
    async function initMocks() {
      if (typeof window === 'undefined') {
        return;
      }

      // Only enable mocking in development
      if (process.env.NODE_ENV !== 'development') {
        setMswReady(true);
        return;
      }

      // Check if mocking is enabled via environment variable
      if (process.env.NEXT_PUBLIC_ENABLE_MOCKING !== 'true') {
        setMswReady(true);
        return;
      }

      try {
        const { worker } = await import('@/mocks/browser');
        
        // Check if worker is already started
        if (worker.listening) {
          console.log('✅ MSW: Already initialized');
          setMswReady(true);
          return;
        }
        
        await worker.start({
          onUnhandledRequest: 'bypass',
          serviceWorker: {
            url: '/mockServiceWorker.js',
            options: {
              scope: '/',
            },
          },
        });
        console.log('✅ MSW: Mocking enabled - API requests will be intercepted');
        setMswReady(true);
      } catch (error) {
        console.error('Failed to initialize MSW:', error);
        // Continue anyway - app will work but without mocking
        setMswReady(true);
      }
    }

    initMocks();
  }, []);

  // Don't render children until MSW is ready
  if (!mswReady) {
    return null;
  }

  return <>{children}</>;
}

