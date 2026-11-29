import { useEffect, useRef } from 'react';

const CLIENT = 'ca-pub-3034853094495311'; // AdSense publisher ID (the loader script is in index.html)

// One responsive AdSense display unit. `slot` is the ad unit ID from AdSense.
// Add more by dropping <AdSlot slot="..." /> anywhere; each unit is filled once.
export default function AdSlot({ slot, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.adsbygoogleStatus) return; // already filled (e.g. React StrictMode in dev)
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blocker or script not loaded: leave the space empty */
    }
  }, []);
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
