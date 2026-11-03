// #genai: Rolls a headline number to its value instead of dropping it in.
//
// A figure that counts up for half a second reads as "this was worked out for you" and draws the
// eye to the one number on the screen that matters. It is short on purpose: long enough to notice,
// never long enough to wait for. A later change rolls from the figure on screen to the new one, so
// an edit (a saved balance, a new limit) is visibly the cause of the new total.
//
// Off under reduced motion and in tests (assertions read the settled figure). Non-numbers pass
// through untouched, so callers can hand it a nullable value.
import { useEffect, useRef, useState } from 'react';

import { useReduceMotion } from '@/hooks/useMotionPreferences';

const ENABLED = process.env.NODE_ENV !== 'test';
const DURATION_MS = 650;

const easeOutCubic = (t) => 1 - (1 - t) ** 3;

export function useCountUp(target, { duration = DURATION_MS } = {}) {
  const reduceMotion = useReduceMotion();
  const animate = ENABLED && !reduceMotion && typeof target === 'number' && Number.isFinite(target);

  const [shown, setShown] = useState(animate ? 0 : target);
  const shownRef = useRef(animate ? 0 : target);

  useEffect(() => {
    if (!animate) {
      shownRef.current = target;
      return undefined;
    }

    const from = typeof shownRef.current === 'number' ? shownRef.current : 0;
    if (from === target) return undefined;

    const start = Date.now();
    let frame;

    const tick = () => {
      const progress = Math.min(1, (Date.now() - start) / duration);
      const value = progress === 1 ? target : from + (target - from) * easeOutCubic(progress);
      shownRef.current = value;
      setShown(value);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate, duration, target]);

  return animate ? shown : target;
}
