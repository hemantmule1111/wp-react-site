import { useEffect, useRef, useState } from 'react';

const CLIENT = 'ca-pub-3034853094495311'; // AdSense publisher ID (the loader script is in index.html)

// One responsive AdSense display unit. `slot` is the ad unit ID from AdSense.
// Add more by dropping <AdSlot slot="..." /> anywhere; each unit is filled once.
// Rendered only in the browser, not in the pre-built HTML: AdSense edits the <ins> as soon as its script loads,
// which would no longer match what React expects when it takes over the page.
export default function AdSlot({ slot, className = '' }) {
  const ref = useRef(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.adsbygoogleStatus) return; // already filled (e.g. React StrictMode in dev)
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blocker or script not loaded: leave the space empty */
    }
  }, [mounted]);
  if (!mounted) return null;
  return (
    <div className={`overflow-hidden ${className}`} aria-label="Advertisement">
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={CLIENT}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
