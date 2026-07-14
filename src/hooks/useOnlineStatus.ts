import { useEffect, useState, useRef, useCallback } from 'react';

const CONNECTIVITY_CHECK_URL = 'https://www.gstatic.com/generate_204';
const CHECK_INTERVAL_MS = 5000;
const TIMEOUT_MS = 3000;

export function useOnlineStatus() {
  // null = "not checked yet" (initial load / refresh), true/false = confirmed status
  const [isOnline, setIsOnline] = useState<boolean | null>(null);
  const checkingRef = useRef(false);
  const mountedRef = useRef(true);

  const checkRealConnectivity = useCallback(async () => {
    if (!navigator.onLine) {
      if (mountedRef.current) setIsOnline(false);
      return;
    }

    if (checkingRef.current) return;
    checkingRef.current = true;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      await fetch(`${CONNECTIVITY_CHECK_URL}?_=${Date.now()}`, {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller.signal,
      });
      if (mountedRef.current) setIsOnline(true);
    } catch {
      if (mountedRef.current) setIsOnline(false);
    } finally {
      window.clearTimeout(timeoutId);
      checkingRef.current = false;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    const goOffline = () => {
      if (mountedRef.current) setIsOnline(false);
    };
    const goOnline = () => checkRealConnectivity();

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    window.addEventListener('focus', checkRealConnectivity);
    document.addEventListener('visibilitychange', checkRealConnectivity);

    // Page refresh / fresh load / back-forward cache restore
    window.addEventListener('load', checkRealConnectivity);
    window.addEventListener('pageshow', checkRealConnectivity);

    const intervalId = window.setInterval(checkRealConnectivity, CHECK_INTERVAL_MS);

    // Runs immediately on every mount — including page refresh
    checkRealConnectivity();

    return () => {
      mountedRef.current = false;
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('focus', checkRealConnectivity);
      document.removeEventListener('visibilitychange', checkRealConnectivity);
      window.removeEventListener('load', checkRealConnectivity);
      window.removeEventListener('pageshow', checkRealConnectivity);
      window.clearInterval(intervalId);
    };
  }, [checkRealConnectivity]);

  return isOnline;
}