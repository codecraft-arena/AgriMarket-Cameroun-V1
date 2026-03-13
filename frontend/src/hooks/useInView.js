import { useEffect, useRef, useState } from 'react';

/**
 * IntersectionObserver hook — triggers once when element enters viewport.
 * Used for scroll-triggered fade-in animations.
 *
 * @param {{ threshold?: number, rootMargin?: string }} options
 * @returns {[React.RefObject, boolean]}
 */
export default function useInView({ threshold = 0.15, rootMargin = '0px' } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.unobserve(el);           // fire only once
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return [ref, inView];
}
