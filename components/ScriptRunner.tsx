'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function ScriptRunner() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Small timeout ensures the DOM has updated
      setTimeout(() => {
        if ((window as any).initDrDivyaScripts) {
          (window as any).initDrDivyaScripts();
        }
        if ((window as any).initGoogleTranslate) {
          (window as any).initGoogleTranslate();
        }
      }, 100);
    }
  }, [pathname]);

  return null;
}
