'use client';
import { useEffect, useState, useCallback } from 'react';

// Global cached content — shared across all hooks so we fetch only once per page load.
let cache = null;
let listeners = new Set();
let inflight = null;

function notify() { listeners.forEach(l => l(cache)); }

export function useSiteContent() {
  const [c, setC] = useState(cache);

  useEffect(() => {
    listeners.add(setC);
    if (cache) setC(cache);
    else if (!inflight) {
      inflight = fetch('/api/site-content').then(r => r.json()).then(d => {
        cache = d.content || null; inflight = null; notify();
      }).catch(() => { inflight = null; });
    }
    return () => listeners.delete(setC);
  }, []);

  const refresh = useCallback(async () => {
    const d = await (await fetch('/api/site-content')).json();
    cache = d.content || null; notify();
  }, []);

  return { content: c, refresh };
}
