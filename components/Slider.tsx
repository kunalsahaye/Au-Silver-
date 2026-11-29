"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Slide } from "@/lib/types";

/** Homepage slides: photos or videos that change every 6 seconds, with dots and swipe. */
export default function Slider({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [x0, setX0] = useState<number | null>(null);
  const n = slides.length;
  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 6000);
    return () => clearInterval(t);
  }, [n, i]);
  const go = (d: number) => setI((v) => (v + d + n) % n);
  return (
    <section className="relative h-[78svh] min-h-[520px] overflow-hidden bg-wine md:h-[calc(100svh-150px)] md:min-h-[620px] md:max-h-[900px]"
      onTouchStart={(e) => setX0(e.touches[0].clientX)}
      onTouchEnd={(e) => { if (x0 !== null) { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) go(d < 0 ? 1 : -1); } setX0(null); }}>
      {slides.map((s, k) => (
        <div key={s.id} className={`absolute inset-0 transition-opacity duration-[1400ms] ease-[cubic-bezier(.22,.61,.36,1)] ${k === i ? "slide-on opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={k !== i}>
          {s.kind === "video"
            ? <video src={s.media} autoPlay muted loop playsInline className="kb h-full w-full object-cover" />
            // eslint-disable-next-line @next/next/no-img-element
            : s.media ? <img src={s.media} alt={s.title} loading={k === 0 ? "eager" : "lazy"} decoding="async" className="kb h-full w-full object-cover" /> : <div className="h-full w-full bg-cream" />}
          {(s.media || s.title) && <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-transparent" />}
          <div className={`slide-txt absolute inset-x-0 bottom-20 px-6 text-center md:bottom-24 ${s.media ? "text-white" : "text-ink"}`}>
            {s.title && <h2 className="mx-auto max-w-4xl text-[44px] leading-[1.02] md:text-[72px]">{s.title}</h2>}
            {s.sub && <p className="mx-auto mt-4 max-w-lg text-[14px] leading-relaxed opacity-90">{s.sub}</p>}
            {s.cta && <Link href={s.href || "/shop"} className="cta-link mt-7">{s.cta}</Link>}
          </div>
        </div>
      ))}
      {n > 1 && (
        <div className="absolute inset-x-0 bottom-8 flex justify-center gap-2">
          {slides.map((s, k) => <button key={s.id} aria-label={`Slide ${k + 1}`} onClick={() => setI(k)} className={`h-px bg-white transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] before:absolute before:-inset-3 before:content-[''] relative ${k === i ? "w-12" : "w-6 opacity-50"}`} />)}
        </div>
      )}
    </section>
  );
}
