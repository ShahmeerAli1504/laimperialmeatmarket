"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  poster: string;
  label: string;
  className?: string;
};

/**
 * Downloads nothing but the poster until the video is about to scroll into view,
 * then plays muted while visible and pauses when it leaves the screen.
 */
export function LazyVideo({ src, poster, label, className }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const visibleRef = useRef(false);
  const reduceMotionRef = useRef(false);

  // Once the source is attached, start playing if it's already on screen.
  useEffect(() => {
    const v = ref.current;
    if (load && v && visibleRef.current && !reduceMotionRef.current) v.play().catch(() => {});
  }, [load]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reduceMotionRef.current = reduceMotion;

    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true);
          near.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    const visible = new IntersectionObserver(
      ([e]) => {
        visibleRef.current = e.isIntersecting;
        if (e.isIntersecting && !reduceMotion && v.getAttribute("src")) v.play().catch(() => {});
        else if (!e.isIntersecting) v.pause();
      },
      { threshold: 0.35 },
    );
    near.observe(v);
    visible.observe(v);
    return () => {
      near.disconnect();
      visible.disconnect();
    };
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      src={load ? src : undefined}
      poster={poster}
      muted
      loop
      playsInline
      controls
      preload="none"
      aria-label={label}
    />
  );
}
