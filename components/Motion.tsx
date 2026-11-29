"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Quiet, house-style motion for the shop, with no animation library:
 * - sections and product tiles below the fold rise in as they scroll into view (tiles one after another),
 * - the header settles into a slimmer bar once the page scrolls.
 * Anything already on screen is left alone, so nothing flickers on load. Turned off for "reduce motion".
 */
export default function Motion() {
  const path = usePathname();

  useEffect(() => {
    const hdr = document.querySelector<HTMLElement>(".hdr");
    if (!hdr) return;
    let raf = 0;
    const set = () => { raf = 0; hdr.dataset.scrolled = String(window.scrollY > 24); };
    const on = () => { if (!raf) raf = requestAnimationFrame(set); };
    set();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const main = document.querySelector("main");
    if (!main) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    const seen = new WeakSet<Element>();
    const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
    const tag = (el: HTMLElement, i = 0) => {
      if (seen.has(el)) return;
      seen.add(el);
      if (!below(el)) return;
      el.style.setProperty("--i", String(i));
      el.classList.add("rv");
      io.observe(el);
    };
    const scan = () => {
      // Whole sections (but not ones nested inside another section).
      main.querySelectorAll<HTMLElement>("section, [data-reveal]").forEach((el) => {
        if (el.parentElement?.closest("section") && !el.hasAttribute("data-reveal")) return;
        tag(el);
      });
      // Product tiles in a row or grid, staggered left to right.
      main.querySelectorAll<HTMLElement>(".group:has(> .relative a[href^='/product/'])").forEach((el) => {
        const sibs = Array.from(el.parentElement?.children ?? []);
        const cols = Math.max(1, Math.round((el.parentElement?.clientWidth ?? 1) / Math.max(1, el.clientWidth)));
        tag(el, sibs.indexOf(el) % Math.min(cols, 5));
      });
    };
    const start = requestAnimationFrame(scan);
    // Tiles that arrive later (filters, "load more") get the same treatment.
    const mo = new MutationObserver(() => requestAnimationFrame(scan));
    mo.observe(main, { childList: true, subtree: true });
    return () => { cancelAnimationFrame(start); io.disconnect(); mo.disconnect(); };
  }, [path]);

  return null;
}
