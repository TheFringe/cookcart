import { useEffect } from 'react';

/**
 * Håller skärmen tänd så länge `active` är true.
 * Webbläsaren släpper låset när fliken döljs, så det begärs igen när fliken blir synlig.
 */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    // Webbläsaren kan neka låset (t.ex. vid låg batterinivå). Då får skärmen slockna som vanligt.
    const requestWakeLock = () => navigator.wakeLock?.request('screen').catch(() => undefined);
    let wakeLock = requestWakeLock();
    const handleVisibilityChange = () => {
      wakeLock = requestWakeLock();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      wakeLock?.then((sentinel) => sentinel?.release());
    };
  }, [active]);
}
