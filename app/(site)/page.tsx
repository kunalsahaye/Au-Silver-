import Link from "next/link";
import { parseFaq, plainAnswer } from "@/lib/faq";
import Media from "@/components/Media";
import Photo from "@/components/Photo";
import ProductCard from "@/components/ProductCard";
import ProductArt from "@/components/ProductArt";
import Slider from "@/components/Slider";
import Reels from "@/components/Reels";
import SignupForm from "@/components/plugins/SignupForm";
import { getProducts, getReviews } from "@/lib/store";
import { siteContent } from "@/lib/site";
import type { SectionKey } from "@/lib/types";
import JsonLd from "@/components/JsonLd";
import { baseUrl, meta, storeLd } from "@/lib/seo";
import { words } from "@/lib/words";

export async function generateMetadata() {
  const c = await siteContent();
  const s = c.site;
  return meta(s, { title: s.seoTitle || `${s.brand} | ${s.tagline}`, fullTitle: true, description: s.seoDescription || s.heroSub, path: "/" });
}

function Scroller({ children }: { children: React.ReactNode }) {
  return <div className="no-scrollbar -mx-6 flex snap-x gap-4 overflow-x-auto scroll-px-6 px-6 pb-2 md:-mx-10 md:gap-6 md:scroll-px-10 md:px-10">{children}</div>;
}

/** Centred section heading in the Maison style: small label, light serif title, a line of text and a quiet link. */
function Head({ eyebrow, title, text, href, link, as: H = "h2" }: { eyebrow?: string; title: React.ReactNode; text?: string; href?: string; link?: string; as?: "h1" | "h2" }) {
  return (
    <div className="sec-head">
      {eyebrow && <p className="eyebrow mb-4 opacity-60">{eyebrow}</p>}
      <H className="text-[34px] md:text-[46px]">{title}</H>
      {text && <p>{text}</p>}
      {href && link && <Link href={href} className="cta-link mt-6">{link}</Link>}
    </div>
  );
}
const WRAP = "mx-auto max-w-[1440px] px-6 md:px-10";
const card = "w-[62vw] shrink-0 snap-start sm:w-[38vw] md:w-[calc((100%-72px)/4)]";

export default async function Home() {
  const [c, all, approved] = await Promise.all([siteContent(), getProducts(), getReviews({ status: "approved" })]);
  const s = c.site;
  const w = words(c.words);
  const base = await baseUrl(s);
  const ph = s.productPlaceholder;
  const picks = [...all.filter((p) => p.bestseller), ...all.filter((p) => !p.bestseller)];
  const first = picks.slice(0, 8);
  const second = [...all.filter((p) => p.featured), ...all.filter((p) => !p.featured)].slice(0, 8);
  const fresh = [...all].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 8);
  const h = c.home;
  const homeReels = c.reels.filter((r) => r.where !== "product");
  const ig = s.instagram ? (/^https?:/.test(s.instagram) ? s.instagram : `https://www.instagram.com/${s.instagram.replace(/^@/, "")}`) : "";
  const igName = s.instagram && !/^https?:/.test(s.instagram) ? `@${s.instagram.replace(/^@/, "")}` : "Instagram";
  // Testimonials picked in Admin come first; until there are any, the newest approved product reviews fill in.
  const quotes = c.reviews.length ? c.reviews : approved.filter((r) => r.text).slice(0, 9).map((r) => ({ id: r.id, name: r.name, place: r.place, rating: r.rating, text: r.text, product: r.product, source: "" as const }));
  // While previewing, empty sections show where to add their content instead of vanishing.
  const hint = (title: string, where: string, href: string) => c.preview ? (
    <section className="mx-auto max-w-[1440px] px-6 py-10 md:px-10"><Link href={href} className="block rounded-box border-2 border-dashed border-ink/20 p-8 text-center text-sm opacity-70"><b>{title}</b> is switched on but empty. Add some in Admin › {where} <span aria-hidden className="arrow">→</span></Link></section>
  ) : null;
  const coll = c.categories.find((x) => x.slug === h.collection.category);
  const collItems = coll ? all.filter((p) => p.category === coll.slug || c.categories.some((x) => x.slug === p.category && x.parent === coll.slug)).slice(0, 8) : [];
  const faqPage = c.pages.find((p) => p.slug === "faq");
  // One question from each topic first, so the homepage shows a spread (orders, shipping, returns …).
  const faqGroups = parseFaq(faqPage?.body ?? "");
  const faqs = [...faqGroups.map((g) => g.items[0]), ...faqGroups.flatMap((g) => g.items.slice(1))].slice(0, 5).map((f) => ({ q: f.q, a: plainAnswer(f.a) }));
  const place = [s.address, s.city, s.region, s.postalCode].filter((x) => x && !/^Add your/i.test(x)).join(", ");
  const mapQ = s.latitude && s.longitude ? `${s.latitude},${s.longitude}` : place;
  const count = (slug: string) => all.filter((p) => p.category === slug).length;
  const mapSrc = s.mapEmbed || (mapQ ? `https://www.google.com/maps?q=${encodeURIComponent(mapQ)}&output=embed` : "");
  const directions = s.mapsLink || (mapQ ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQ)}` : "");
  // Gift tiles without their own picture borrow one from a piece in that price band (a different piece each).
  const usedGift = new Set<string>();
  const giftPiece = (href: string) => {
    const q = new URL(href || "/shop", "http://x").searchParams;
    const lo = Number(q.get("min")) || 0, hi = Number(q.get("max")) || Infinity;
    const inBand = picks.filter((p) => p.price >= lo && p.price <= hi && !usedGift.has(p.id));
    const pool = inBand.length ? inBand : picks.filter((x) => !usedGift.has(x.id));
    const p = pool.find((x) => x.image_url) ?? pool[0];
    if (p) usedGift.add(p.id);
    return p;
  };

  const sections: Record<SectionKey, React.ReactNode> = {
    slides: c.slides.length ? <Slider slides={c.slides} /> : (
      <section className="relative h-[78svh] min-h-[520px] overflow-hidden md:h-[calc(100svh-150px)] md:min-h-[620px] md:max-h-[900px]">
        <Media src={s.img1} tone="warm" alt={s.brand} eager className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
        <div className="slide-on absolute inset-x-0 bottom-20 px-6 text-center text-white md:bottom-24">
          <div className="slide-txt">
            <p className="text-[44px] leading-[1.02] md:text-[76px]" style={{ fontFamily: "var(--font-head)" }}>{s.brand}</p>
            {s.heroSub && <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed opacity-90">{s.heroSub}</p>}
            <Link href="/shop" className="cta-link mt-7">{w.shopNow}</Link>
          </div>
        </div>
      </section>
    ),

    bestsellers: (
      <section className={`${WRAP} py-16 md:py-24`}>
        <Head as="h1" eyebrow={w.bestsellersEyebrow} title={s.heroTitle} text={s.tagline} href="/shop" link={w.shopNow} />
        <Scroller>{first.map((p) => <div key={p.id} className={card}><ProductCard p={p} cur={s.currency} placeholder={ph} soldOut={w.soldOut} /></div>)}</Scroller>
      </section>
    ),

    categories: c.categories.length > 0 && (
      <section className={`${WRAP} py-16 md:py-24`}>
        <Head title={w.categoriesTitle} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {c.categories.filter((x) => !x.parent).map((x) => (
            <Link key={x.slug} href={`/shop/${x.slug}`} className="group block text-center">
              <div className="aspect-square overflow-hidden bg-cream">
                {x.image ? <Photo src={x.image} alt={x.name} sizes="(min-width:768px) 25vw, 50vw" className="h-full w-full transition duration-[1600ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]" />
                  : <div className="h-full w-full p-[22%] transition duration-[1600ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"><ProductArt category={x.slug} metal="silver" id={`cat-${x.slug}`} /></div>}
              </div>
              <p className="mt-5 text-[11px] font-medium tracking-[0.18em] uppercase"><span className="u-line">{x.name}</span></p>
              <span className="sr-only">{count(x.slug)} pieces</span>
            </Link>
          ))}
        </div>
      </section>
    ),

    story: (
      <section className="grid bg-cream md:grid-cols-2">
        <Photo src={s.img2} tone="warm" className="zoom-slow aspect-[4/5] h-full w-full md:aspect-auto md:min-h-[640px]" />
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center md:px-16 md:py-24">
          <h2 className="max-w-md text-[38px] md:text-[52px]">{s.storyTitle}</h2>
          <p className="mt-6 max-w-md text-[14px] leading-[1.8] opacity-70">{s.storyBody}</p>
          <div className="mt-10 grid w-full max-w-md grid-cols-4 gap-2">{[s.img3, s.img4, s.img5, s.img6].map((u, i) => <Photo key={i} src={u} tone="warm" sizes="110px" className="aspect-square w-full" />)}</div>
          <Link href="/about" className="cta-link mt-10">{w.aboutLink}</Link>
        </div>
      </section>
    ),

    more: (
      <section className={`${WRAP} py-16 md:py-24`}>
        <Head title={w.featuredTitle} href="/shop" link={w.shopNow} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
          {second.map((p) => <ProductCard key={p.id} p={p} cur={s.currency} placeholder={ph} soldOut={w.soldOut} />)}
        </div>
      </section>
    ),

    customers: !c.customers.length ? hint("Happy customers", "Happy customers", "/admin/homepage/customers") : (
      <section className="bg-cream py-16 md:py-24">
        <div className={WRAP}>
          <Head eyebrow={w.customersEyebrow} title={w.customersTitle} />
          <Scroller>
            {c.customers.map((x) => (
              <figure key={x.id} className="w-[70vw] shrink-0 snap-start bg-ivory sm:w-[40vw] md:w-[calc((100%-72px)/4)]">
                {x.media && <Media src={x.media} kind={x.kind} tone="light" alt={x.name} className="aspect-[4/5] w-full" />}
                <figcaption className="p-6 text-center">
                  <p className="text-[13px] tracking-[0.2em] text-gold" aria-label={`${x.rating} out of 5 stars`}>{"★".repeat(x.rating)}<span className="opacity-25">{"★".repeat(5 - x.rating)}</span></p>
                  {x.note && <blockquote className="serif mt-3 text-[20px] leading-snug">“{x.note}”</blockquote>}
                  {x.name && <p className="mt-4 text-[11px] font-medium tracking-[0.18em] uppercase opacity-70">{x.name}</p>}
                </figcaption>
              </figure>
            ))}
          </Scroller>
        </div>
      </section>
    ),

    process: (
      <section className="grid md:grid-cols-2">
        <div className="order-2 flex flex-col items-center justify-center bg-blush px-6 py-16 text-center md:order-1 md:px-16 md:py-24">
          <div className="h-24 w-24">{s.img9 ? <Photo src={s.img9} alt="" sizes="96px" className="h-full w-full rounded-full" /> : <ProductArt category="rings" metal="silver" id="proc" />}</div>
          <h2 className="mt-8 max-w-md text-[38px] md:text-[52px]">{s.processTitle}</h2>
          <p className="mt-6 max-w-md text-[14px] leading-[1.8] whitespace-pre-line opacity-70">{s.aboutBody.split("\n\n")[0]}</p>
          <Link href="/about" className="cta-link mt-10">{w.aboutLink}</Link>
        </div>
        <Photo src={s.img7} tone="light" className="zoom-slow order-1 aspect-[4/5] h-full w-full md:order-2 md:aspect-auto md:min-h-[640px]" />
      </section>
    ),

    reels: homeReels.length ? <Reels reels={homeReels} title={w.reelsTitle} eyebrow={w.reelsEyebrow} follow={ig ? { href: ig, label: igName } : undefined} /> : (
      <section className={`${WRAP} py-20 md:py-24`}>
        <Head eyebrow={w.reelsEyebrow} title={w.reelsTitle} text="New pieces, styling and the studio, as we share them." />
        <div className="-mt-4 text-center">
          {c.preview ? (
            <Link href="/admin/reels" className="inline-block border border-dashed border-ink/30 px-5 py-3 text-[12px] opacity-70">Add your reels in Admin › Reels <span aria-hidden className="arrow">→</span></Link>
          ) : ig && (
            <a href={ig} target="_blank" rel="noopener" className="cta-link">Follow {igName}</a>
          )}
        </div>
      </section>
    ),

    reviews: !quotes.length ? (
      <section className={`${WRAP} border-t border-[var(--line)] py-16 md:py-24`}>
        <Head eyebrow={w.reviewsEyebrow} title={w.reviewsTitle} text="Bought from us? We would love to hear how you wear it. Your words appear here once we have read them." />
        <div className="-mt-2 flex flex-wrap justify-center gap-x-10 gap-y-4">
          <Link href={c.preview ? "/admin/reviews" : "/shop"} className="cta-link">{c.preview ? "Add testimonials in Admin › Reviews" : "Write a review"}</Link>
          {s.mapsLink && <a href={s.mapsLink} target="_blank" rel="noopener" className="cta-link opacity-70">Our reviews on Google</a>}
        </div>
      </section>
    ) : (
      <section className={`${WRAP} border-t border-[var(--line)] py-16 md:py-24`}>
        <div className="sec-head">
          <p className="eyebrow mb-4 opacity-60">{w.reviewsEyebrow}</p>
          <h2 className="text-[34px] md:text-[46px]">{w.reviewsTitle}</h2>
          <p><span className="tracking-[0.2em] text-gold">{"★".repeat(Math.round(quotes.reduce((a, r) => a + r.rating, 0) / quotes.length))}</span> {(quotes.reduce((a, r) => a + r.rating, 0) / quotes.length).toFixed(1)} from {quotes.length} customer{quotes.length === 1 ? "" : "s"}</p>
          {s.mapsLink && <a href={s.mapsLink} target="_blank" rel="noopener" className="cta-link mt-5">Read all reviews on Google</a>}
        </div>
        <Scroller>
          {quotes.slice(0, 12).map((r) => {
            const prod = r.product ? all.find((p) => p.slug === r.product) : undefined;
            return (
              <figure key={r.id} className="flex w-[82vw] shrink-0 snap-start flex-col items-center border border-[var(--line)] px-8 py-10 text-center sm:w-[46vw] md:w-[calc((100%-48px)/3)]">
                <span className="text-[12px] tracking-[0.2em] text-gold" aria-label={`${r.rating} out of 5 stars`}>{"★".repeat(r.rating)}</span>
                <blockquote className="serif mt-5 text-[22px] leading-snug md:text-[24px]">“{r.text}”</blockquote>
                <figcaption className="mt-auto pt-8 text-[11px]">
                  <span className="block font-medium tracking-[0.18em] uppercase">{r.name}{r.place && <span className="font-normal opacity-50"> · {r.place}</span>}</span>
                  {prod && <Link href={`/product/${prod.slug}`} className="u-line mt-2 inline-block opacity-60">{prod.name}</Link>}
                  {r.source === "google" && <span className="mt-1 block opacity-45">Review on Google</span>}
                </figcaption>
              </figure>
            );
          })}
        </Scroller>
      </section>
    ),

    newArrivals: (
      <section className={`${WRAP} py-16 md:py-24`}>
        <Head title={w.newArrivalsTitle} href="/shop?sort=new" link={w.shopNow} />
        <Scroller>{fresh.map((p) => <div key={p.id} className={card}><ProductCard p={p} cur={s.currency} placeholder={ph} soldOut={w.soldOut} /></div>)}</Scroller>
      </section>
    ),

    gifts: h.gifts.length > 0 && (
      <section className="bg-cream py-16 md:py-24">
        <div className={WRAP}>
          <Head title={h.giftsTitle} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
            {h.gifts.map((t) => (
              <Link key={t.id} href={t.href || "/shop"} className="group flex flex-col items-center text-center">
                {(() => {
                  const piece = t.image ? undefined : giftPiece(t.href);
                  const src = t.image || piece?.image_url;
                  return src ? <Photo src={src} alt={t.title} sizes="(min-width:768px) 22vw, 45vw" className="zoom-slow mb-6 aspect-[4/5] w-full bg-ivory" />
                    : piece ? <span className="mb-6 block aspect-[4/5] w-full overflow-hidden bg-ivory p-[18%]"><span className="block h-full w-full transition duration-[1600ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]"><ProductArt category={piece.category} metal={piece.metal} id={`g-${t.id}`} /></span></span> : null;
                })()}
                <span className="serif text-[26px] leading-tight md:text-[30px]">{t.title}</span>
                {t.text && <span className="mt-1 text-[13px] opacity-60">{t.text}</span>}
                <span className="cta-link mt-4">{w.shopNow}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    ),

    badges: h.badges.length > 0 && (
      <section className={`${WRAP} py-20 md:py-24`}>
        {h.badgesTitle && <Head title={h.badgesTitle} />}
        <ul className={`grid grid-cols-1 gap-12 sm:grid-cols-2 ${h.badges.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4"}`}>
          {h.badges.map((b) => (
            <li key={b.id} className="mx-auto max-w-[280px] text-center">
              <h3 className="text-[24px] leading-tight">{b.title}</h3>
              {b.text && <p className="mt-3 text-[13px] leading-relaxed opacity-60">{b.text}</p>}
            </li>
          ))}
        </ul>
      </section>
    ),

    promo: (
      <section className="relative overflow-hidden bg-wine text-[var(--dark-text)]">
        {h.promo.image && <><Media src={h.promo.image} alt={h.promo.title} className="absolute inset-0 h-full w-full" /><div className="absolute inset-0 bg-black/30" /></>}
        <div className={`relative mx-auto flex max-w-[1440px] flex-col items-center px-6 py-28 text-center md:py-40 ${h.promo.image ? "text-white" : ""}`}>
          {h.promo.eyebrow && <p className="eyebrow opacity-80">{h.promo.eyebrow}</p>}
          <h2 className="mt-5 max-w-3xl text-[44px] md:text-[68px]">{h.promo.title}</h2>
          {h.promo.text && <p className="mt-5 max-w-md text-[14px] leading-relaxed opacity-85">{h.promo.text}</p>}
          {h.promo.cta && <Link href={h.promo.href || "/shop"} className="cta-link mt-9">{h.promo.cta}</Link>}
        </div>
      </section>
    ),

    collection: coll && collItems.length > 0 && (
      <section className={`${WRAP} py-16 md:py-24`}>
        <Head title={h.collection.title || coll.name} text={coll.description || undefined} href={`/shop/${coll.slug}`} link={w.shopNow} />
        <Scroller>{collItems.map((p) => <div key={p.id} className={card}><ProductCard p={p} cur={s.currency} placeholder={ph} soldOut={w.soldOut} /></div>)}</Scroller>
      </section>
    ),

    faq: faqs.length > 0 && (
      <section className={`${WRAP} py-16 md:py-24`}>
        <Head title={h.faqTitle} text="Orders, delivery, returns and caring for your silver." />
        <div className="mx-auto max-w-3xl divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {faqs.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[15px] leading-snug hover:opacity-70 [&::-webkit-details-marker]:hidden">{f.q}
                <span aria-hidden className="relative h-3 w-3 shrink-0"><span className="absolute top-1/2 left-0 h-px w-3 bg-current" /><span className="absolute top-0 left-1/2 h-3 w-px bg-current transition group-open:rotate-90 group-open:opacity-0" /></span>
              </summary>
              <p className="max-w-2xl pb-6 text-[14px] leading-relaxed opacity-70">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-10 text-center"><Link href="/faq" className="cta-link">All questions</Link></p>
      </section>
    ),

    newsletter: (
      <section className="bg-blush py-20 md:py-24">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center px-6 text-center">
          <h2 className="text-[34px] md:text-[44px]">{h.newsletterTitle}</h2>
          {h.newsletterText && <p className="mt-3 mb-8 text-[14px] opacity-70">{h.newsletterText}</p>}
          <SignupForm source="homepage" button={w.subscribeButton} placeholder={w.emailPlaceholder} />
        </div>
      </section>
    ),

    visit: (place || mapSrc || directions) ? (
      <section className={h.showMap && mapSrc ? "grid md:grid-cols-2" : "bg-cream"}>
        <div className={`flex flex-col items-center justify-center bg-cream text-center ${h.showMap && mapSrc ? "px-6 py-16 md:p-16" : "mx-auto max-w-[1440px] px-6 py-20 md:py-24"}`}>
          <h2 className="text-[34px] md:text-[46px]">{h.visitTitle}</h2>
          {h.visitText && <p className="mt-4 max-w-sm text-[14px] leading-relaxed opacity-70">{h.visitText}</p>}
          <address className="mt-6 space-y-1 text-[14px] not-italic">{place && <p>{place}</p>}{s.openingHours && <p className="opacity-70">{s.openingHours}</p>}{s.phone && !/0000/.test(s.phone) && <p><a href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></p>}</address>
          {directions && <a href={directions} target="_blank" rel="noopener" className="btn btn-dark mt-8">Get directions</a>}
          {c.preview && !mapSrc && <Link href="/admin/seo" className="mt-4 text-[12px] underline opacity-60">Add your address or Google map code in Admin › Google and SEO to show the map <span aria-hidden className="arrow">→</span></Link>}
        </div>
        {h.showMap && mapSrc && <iframe title={`Map: ${s.brand}`} src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[360px] w-full border-0 md:h-full md:min-h-[460px]" />}
      </section>
    ) : hint("Visit us", "Google and SEO (shop address)", "/admin/seo"),
  };

  return (
    <>
      <JsonLd data={storeLd(c, base)} />
      {!c.sections.some((x) => x.key === "bestsellers" && x.on) && <h1 className="sr-only">{s.heroTitle || `${s.brand}: ${s.tagline}`}</h1>}
      {c.sections.filter((x) => x.on).map((x) => <div key={x.key}>{sections[x.key]}</div>)}
    </>
  );
}
