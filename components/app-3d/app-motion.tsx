"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";

export function AppMotion({ children }: { children: React.ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const root = container.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let heroIndex = 0;
    const seen = new WeakSet<Element>();
    const ctx = gsap.context(() => {}, root);

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const el = entry.target as HTMLElement;
                observer?.unobserve(el);
                if (cancelled) continue;
                ctx.add(() => {
                  gsap.fromTo(
                    el,
                    { opacity: 0, y: 24 },
                    {
                      opacity: 1,
                      y: 0,
                      duration: 0.75,
                      ease: "power3.out",
                      overwrite: true,
                      clearProps: "transform",
                    },
                  );
                });
              }
            },
            { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
          )
        : null;

    const register = (el: HTMLElement) => {
      if (seen.has(el)) return;
      seen.add(el);
      const kind = el.dataset.appReveal;
      if (kind === "hero") {
        const delay = Math.min(heroIndex * 0.08, 0.3);
        heroIndex += 1;
        ctx.add(() => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              delay,
              ease: "power3.out",
              overwrite: true,
              clearProps: "transform",
            },
          );
        });
        return;
      }
      if (observer) {
        gsap.set(el, { opacity: 0, y: 22 });
        observer.observe(el);
      } else {
        ctx.add(() => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 22 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: "power3.out",
              overwrite: true,
              clearProps: "transform",
            },
          );
        });
      }
    };

    const scan = (scope: ParentNode) => {
      scope
        .querySelectorAll<HTMLElement>("[data-app-reveal]")
        .forEach(register);
    };

    scan(root);

    const mutation =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver((records) => {
            for (const record of records) {
              record.addedNodes.forEach((node) => {
                if (node.nodeType !== 1) return;
                const el = node as HTMLElement;
                if (el.matches("[data-app-reveal]")) register(el);
                scan(el);
              });
            }
          })
        : null;
    mutation?.observe(root, { childList: true, subtree: true });

    const failsafe = window.setTimeout(() => {
      root.querySelectorAll<HTMLElement>("[data-app-reveal]").forEach((el) => {
        gsap.set(el, { opacity: 1, y: 0, clearProps: "transform" });
      });
    }, 5000);

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
      observer?.disconnect();
      mutation?.disconnect();
      root.querySelectorAll<HTMLElement>("[data-app-reveal]").forEach((el) => {
        gsap.killTweensOf(el);
      });
      ctx.revert();
      root.querySelectorAll<HTMLElement>("[data-app-reveal]").forEach((el) => {
        gsap.set(el, { clearProps: "opacity,transform" });
      });
    };
  }, [pathname]);

  return (
    <div ref={container} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
