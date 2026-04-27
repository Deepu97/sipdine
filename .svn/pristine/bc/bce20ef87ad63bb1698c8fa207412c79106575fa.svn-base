'use client';

import { useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { reservationHandlers, reservationGuestHandlers } from '../src/sync/handlers';

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    const publicPaths = ['/login', '/logout'];
    const isPublicPath = publicPaths.includes(pathname);

    if (!isAuthenticated && !isPublicPath) {
      router.replace('/login');
    } else if (isAuthenticated && pathname === '/login') {
      router.replace('/');
    }
  }, [pathname, router]);

  return <>{children}</>;
}

export function getHandlersForQueueItem(queueItem: any) {
  const url = queueItem.url;

  // Routes will be added as each module is integrated:
  if (url.includes('/reservation-guests')) return reservationGuestHandlers.create;
  if (url.includes('/reservations')) return reservationHandlers.create;
  // if (url.includes('/rooms')) return roomHandlers.updateStatus;
  // ... etc
  return {}; // No handler found — sync will replay without semantic handling
}
