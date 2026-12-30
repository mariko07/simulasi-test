import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Smooth scrolling (Lenis) and scroll-driven effects (GSAP) for the public pages.
 * Entrance animations stay with Motion; GSAP only touches elements that Motion does not animate.
 * Everything is torn down on leaving the page, and skipped for users who prefer reduced motion.
 *
 * Each effect is opt-in through a marker inside the returned root:
 * - data-progress: scroll progress bar (see ScrollProgress)
 * - data-hero with data-hero-copy, data-hero-photo, data-hero-glow: parallax while the hero leaves
 * - data-parallax: image drifting inside its parent, which must clip its overflow
 * - data-count: number counting up when it enters the screen
 * - data-cta: box growing into place as it is scrolled into view
 */
export function useScrollEffects<T extends HTMLElement>() {
  const rootRef = useRef<T>(null);

  // Layout effect: it is also cleaned up when Suspense hides the page before unmounting it.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const media = gsap.matchMedia();
    const find = (marker: string) => Array.from(root.querySelectorAll<HTMLElement>(`[${marker}]`));

    media.add('(prefers-reduced-motion: no-preference)', () => {
      // Dialogs and other nested scroll areas keep their native scrolling.
      const lenis = new Lenis({
        allowNestedScroll: true,
        prevent: (node) => node.getAttribute('role') === 'dialog',
      });
      const raf = (time: number) => lenis.raf(time * 1000);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      find('data-progress').forEach((bar) => {
        gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
      });

      // Hero parallax: text, photo and glows move at different speeds while the hero leaves the screen.
      find('data-hero').forEach((section) => {
        const scrollTrigger = { trigger: section, start: 'top top', end: 'bottom top', scrub: true };
        find('data-hero-copy').forEach((copy) => {
          gsap.to(copy, { y: -40, opacity: 0.35, ease: 'none', scrollTrigger });
        });
        find('data-hero-photo').forEach((photo) => {
          gsap.fromTo(photo, { scale: 1.12, yPercent: 0 }, { yPercent: 6, ease: 'none', scrollTrigger });
        });
        find('data-hero-glow').forEach((glow, index) => {
          gsap.to(glow, { y: 60 + index * 40, ease: 'none', scrollTrigger });
        });
      });

      // The scale leaves room for the drift, so the frame never shows a gap.
      find('data-parallax').forEach((image) => {
        gsap.fromTo(image, { scale: 1.12, yPercent: -5 }, {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: { trigger: image.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });

      find('data-count').forEach((element) => {
        gsap.from(element, {
          textContent: 0,
          duration: 1.2,
          ease: 'power1.out',
          snap: { textContent: 1 },
          scrollTrigger: { trigger: element, start: 'top 90%', once: true },
        });
      });

      find('data-cta').forEach((box) => {
        gsap.from(box, {
          scale: 0.9,
          opacity: 0.5,
          ease: 'none',
          scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom bottom', scrub: true },
        });
      });

      // The page height changes with tabs, accordions and late images; recalculate trigger positions.
      let timer = 0;
      const observer = new ResizeObserver(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
      });
      observer.observe(root);

      return () => {
        window.clearTimeout(timer);
        observer.disconnect();
        gsap.ticker.remove(raf);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
      };
    });

    return () => media.revert();
  }, []);

  return rootRef;
}
