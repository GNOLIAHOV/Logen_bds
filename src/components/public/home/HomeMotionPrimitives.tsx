"use client";

import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";

/**
 * Observes when a section enters the viewport once, defaulting to visible on reduced motion.
 */
export function useInViewOnce(ref: RefObject<HTMLElement | null>, immediate = false): boolean {
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate || visible) return;
    if (typeof window === "undefined") return;

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    document.documentElement.setAttribute("data-js", "true");

    const checkRect = () => {
      const node = ref.current;
      if (!node) return false;
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return false;
      if (rect.top < window.innerHeight * 0.98 && rect.bottom > 0) {
        setVisible(true);
        return true;
      }
      return false;
    };

    if (checkRect()) return;

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.04 },
    );

    const onScroll = () => {
      if (checkRect()) {
        observer.disconnect();
        window.removeEventListener("scroll", onScroll);
      }
    };

    observer.observe(node);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [immediate, ref, visible]);

  return visible;
}

interface RevealWordsProps {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  accentWordCount?: number;
  accentClassName?: string;
  immediate?: boolean;
}

/**
 * Renders an editorial heading with masked word-by-word vertical entrance on view.
 */
export function RevealWords({
  text,
  as: Tag = "h2",
  className = "",
  accentWordCount = 0,
  accentClassName = "text-[var(--gold-600)]",
  immediate = false,
}: RevealWordsProps) {
  const hostRef = useRef<HTMLHeadingElement | null>(null);
  const visible = useInViewOnce(hostRef, immediate);
  const words = text.trim().split(/\s+/).filter(Boolean);
  const accentStart = Math.max(0, words.length - accentWordCount);

  return (
    <Tag ref={hostRef} aria-label={text} className={className}>
      {words.map((word, index) => {
        const isAccent = accentWordCount > 0 && index >= accentStart;
        return (
          <span
            key={`${word}-${index}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom pt-[0.06em] -mt-[0.06em] pb-[0.14em] -mb-[0.14em] mr-[0.26em] last:mr-0"
          >
            <span
              data-visible={visible}
              style={{ transitionDelay: `${Math.min(index, 10) * 40}ms` }}
              className={`lgn-reveal-word inline-block ${isAccent ? accentClassName : ""}`}
            >
              {word}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}

interface RevealOnScrollProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  immediate?: boolean;
}

/**
 * Fades and slides a content block upward when scrolled into view.
 */
export function RevealOnScroll({
  children,
  className = "",
  delayMs = 0,
  immediate = false,
}: RevealOnScrollProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const visible = useInViewOnce(hostRef, immediate);

  return (
    <div ref={hostRef} className={className}>
      <div
        data-visible={visible}
        style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
        className="lgn-reveal-up"
      >
        {children}
      </div>
    </div>
  );
}

interface ImageCurtainProps {
  children: ReactNode;
  className?: string;
  immediate?: boolean;
}

/**
 * Unmasks a media frame cleanly from bottom to top using clip-path.
 */
export function ImageCurtain({
  children,
  className = "",
  immediate = false,
}: ImageCurtainProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const visible = useInViewOnce(hostRef, immediate);

  return (
    <div ref={hostRef} className={className}>
      <div data-visible={visible} className="lgn-curtain h-full w-full">
        {children}
      </div>
    </div>
  );
}
