import { useCallback, useEffect, useState } from 'react';

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [blockedByIframe, setBlockedByIframe] = useState(false);

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  useEffect(() => {
    if (typeof Notification !== 'undefined') {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') return 'denied' as NotificationPermission;
    try {
      const res = await Notification.requestPermission();
      setPermission(res);
      if (res !== 'granted' && isInIframe) {
        setBlockedByIframe(true);
      } else {
        setBlockedByIframe(false);
      }
      return res;
    } catch {
      if (isInIframe) setBlockedByIframe(true);
      return 'denied' as NotificationPermission;
    }
  }, [isInIframe]);

  const sendNotification = useCallback(
    async (title: string, body: string, tag?: string, requireInteraction = false) => {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
        return;
      }
      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            await reg.showNotification(title, {
              body,
              icon: '/pwa-192x192.png',
              badge: '/pwa-192x192.png',
              dir: 'rtl',
              lang: 'ar',
              tag: tag || 'nahoula-alert',
              requireInteraction,
            });
            return;
          }
        }
        new Notification(title, {
          body,
          icon: '/pwa-192x192.png',
          dir: 'rtl',
          lang: 'ar',
          tag: tag || 'nahoula-alert',
        });
      } catch {
        // Ignore notification errors in restricted contexts
      }
    },
    []
  );

  return {
    supported: typeof Notification !== 'undefined',
    permission,
    isInIframe,
    blockedByIframe,
    requestPermission,
    sendNotification,
  };
}
