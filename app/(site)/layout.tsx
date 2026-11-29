import Link from "next/link";
import CartProvider from "@/components/CartProvider";
import CartLink from "@/components/CartLink";
import { WishLink } from "@/components/Wishlist";
import Track from "@/components/Track";
import { siteContent } from "@/lib/site";
import { sameAs } from "@/lib/seo";
import { words } from "@/lib/words";
import { fontsHref, themeVars } from "@/lib/theme";
import Popup from "@/components/plugins/Popup";
import SignupForm from "@/components/plugins/SignupForm";
import WhatsApp from "@/components/plugins/WhatsApp";
import Countdown from "@/components/plugins/Countdown";
import CartDrawer from "@/components/CartDrawer";
import CardOptions from "@/components/CardOptions";
import Motion from "@/components/Motion";
import { getCustomer } from "@/lib/customers";

export const dynamic = "force-dynamic";

const LEGAL = ["privacy", "terms"];
/** Request time, used to decide which products count as "New". */
const serverNow = () => Date.now();
const socialName = (u: string) => {
  const host = u.replace(/^https?:\/\/(www\.)?/, "");
  const known: Record<string, string> = { "instagram.com": "Instagram", "facebook.com": "Facebook", "youtube.com": "YouTube", "pinterest.com": "Pinterest", "x.com": "X", "twitter.com": "X" };
  const k = Object.keys(known).find((d) => host.startsWith(d));
  return k ? known[k] : host.replace(/\/$/, "");
};

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [c, me] = await Promise.all([siteContent(), getCustomer()]);
  const s = c.site;
  const w = words(c.words);
  const top = c.categories.filter((x) => !x.parent);
  const subs = (slug: string) => c.categories.filter((x) => x.parent === slug);
  const menuCats = c.categories.filter((x) => x.inMenu && !x.parent);
  const menuPages = c.pages.filter((p) => p.inMenu);
  const social = sameAs(s);
  const wa = s.whatsapp.replace(/[^0-9]/g, "");
  const pl = c.plugins;
  const fonts = fontsHref(c.theme);
  const cardOpts = { now: serverNow(), addToBag: w.addToBag, added: w.addedToBag, badges: pl.badges, lowStock: pl.lowStock, quickAdd: pl.quickAdd.on };
  return (
    <CartProvider drawer={pl.cartDrawer.on}>
    <CardOptions value={cardOpts}>
      <Track />
      <Motion />
      {fonts && <><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" /><link rel="stylesheet" href={fonts} precedence="default" /></>}
      <div className="site-theme flex min-h-screen flex-col" style={themeVars(c.theme)}>
        {c.preview && (
          <div className="sticky top-0 z-50 flex flex-wrap items-center justify-center gap-4 bg-gold px-4 py-2 text-center text-xs text-black">
            <b>Preview: you are seeing your unpublished changes.</b>
            <Link href="/admin" className="underline">Back to admin to publish</Link>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a route handler, needs a full page load */}
            <a href="/admin/preview/exit" className="underline">Exit preview</a>
          </div>
        )}
        {pl.countdown.on && pl.countdown.ends && <Countdown text={pl.countdown.text} ends={pl.countdown.ends} href={pl.countdown.href} />}
        {s.announcement && <div className="bg-[var(--bar)] px-4 py-2.5 text-center text-[11px] tracking-[0.04em] text-[var(--bar-text)]">{s.announcement}</div>}
        <header className="hdr sticky top-0 z-40 border-b border-[var(--line)] bg-ivory/95 backdrop-blur">
          <div className="hdr-in mx-auto grid max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-4 pt-4 pb-3 md:px-10 md:pt-6 md:pb-4">
            <div className="flex items-center gap-1 md:gap-5">
              <details className="md:hidden">
                <summary className="list-none p-2" aria-label="Menu"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden><path d="M3 8h18M3 16h18" /></svg></summary>
                <nav aria-label="Mobile" className="absolute inset-x-0 top-full z-50 max-h-[calc(100vh-120px)] overflow-y-auto border-t border-[var(--line)] bg-ivory px-6 pt-5 pb-10 shadow-[0_30px_40px_-30px_rgba(0,0,0,.25)]">
                  <form action="/shop" role="search" className="mb-4"><input name="q" type="search" placeholder={w.searchPlaceholder} aria-label="Search jewellery" className="field" /></form>
                  <Link href="/shop" className="block border-b border-[var(--line)] py-4 text-[12px] font-medium tracking-[0.16em] uppercase">{w.shopAllTitle}</Link>
                  {top.map((x) => (
                    <div key={x.slug} className="border-b border-[var(--line)] py-4">
                      <Link href={`/shop/${x.slug}`} className="block text-[12px] font-medium tracking-[0.16em] uppercase">{x.name}</Link>
                      {subs(x.slug).map((y) => <Link key={y.slug} href={`/shop/${y.slug}`} className="mt-3 block pl-4 text-sm opacity-70">{y.name}</Link>)}
                    </div>
                  ))}
                  <div className="mt-6 space-y-3 text-sm">
                    <Link href="/account" className="block">{me ? "My account" : "Sign in or create account"}</Link>
                    <Link href="/wishlist" className="block">Wishlist</Link>
                    {c.pages.map((p) => <Link key={p.slug} href={`/${p.slug}`} className="block opacity-70">{p.title}</Link>)}
                  </div>
                </nav>
              </details>
              <details className="relative">
                <summary className="icon-hover flex list-none items-center gap-2 p-2 md:p-0" aria-label="Search">
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
                  <span className="hidden text-[11px] font-medium tracking-[0.16em] uppercase md:inline">Search</span>
                </summary>
                <form action="/shop" role="search" className="absolute top-10 left-0 z-50 flex w-[min(86vw,380px)] gap-2 border border-[var(--line)] bg-ivory p-3 shadow-[0_20px_40px_-24px_rgba(0,0,0,.3)]">
                  <input name="q" type="search" placeholder={w.searchPlaceholder} aria-label="Search jewellery" className="field !py-2.5" autoFocus />
                  <button className="btn btn-dark !min-h-0 !px-5 !py-2.5">Go</button>
                </form>
              </details>
            </div>
            <Link href="/" className="logo text-center" aria-label={`${s.brand} home`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {s.logo ? <img src={s.logo} alt={s.brand} className="mx-auto h-9 w-auto md:h-12" />
                : <span className="serif block text-[26px] leading-none tracking-[0.14em] uppercase md:text-[38px]">{s.brand}</span>}
            </Link>
            <div className="flex items-center justify-end gap-3 md:gap-6">
              <Link href="/account" aria-label={me ? `My account, ${me.name}` : "Sign in"} title={me ? "My account" : "Sign in"} className="icon-hover hidden md:inline-flex">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden><circle cx="12" cy="8.2" r="3.7" /><path d="M4.5 20.5c1.2-3.9 4.1-5.8 7.5-5.8s6.3 1.9 7.5 5.8" /></svg>
              </Link>
              <span className="hidden md:inline-flex"><WishLink /></span>
              <CartLink />
            </div>
          </div>
          <nav aria-label="Main" className="hdr-nav-pad mx-auto hidden max-w-[1440px] flex-wrap items-center justify-center gap-x-9 gap-y-2 px-10 pb-4 text-[11px] font-medium tracking-[0.16em] uppercase md:flex">
            <Link href="/shop">{w.footerShop}</Link>
            {menuCats.map((x) => (
              <div key={x.slug} className="group relative flex">
                <Link href={`/shop/${x.slug}`}>{x.name}</Link>
                {subs(x.slug).length > 0 && (
                  <div className="menu-pop invisible absolute top-full left-1/2 z-50 mt-3 min-w-52 -translate-x-1/2 space-y-3 border border-[var(--line)] bg-ivory px-6 py-5 text-center normal-case tracking-normal opacity-0 shadow-[0_20px_40px_-24px_rgba(0,0,0,.3)]">
                    {subs(x.slug).map((y) => <Link key={y.slug} href={`/shop/${y.slug}`} className="mx-auto block w-fit text-[13px] font-normal">{y.name}</Link>)}
                  </div>
                )}
              </div>
            ))}
            {menuPages.map((p) => <Link key={p.slug} href={`/${p.slug}`}>{p.title}</Link>)}
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        {pl.cartDrawer.on && <CartDrawer cur={s.currency} shipBar={pl.shipBar.on} freeOver={s.freeShippingOver === "" ? null : Number(s.freeShippingOver)}
          labels={{ title: w.bagTitle, empty: w.bagEmpty, checkout: "Check out", keep: w.keepShopping, left: w.freeShipLeft, done: w.freeShipDone }} />}
        {pl.popup.on && <Popup p={pl.popup} button={w.subscribeButton} placeholder={w.emailPlaceholder} />}
        {pl.whatsapp.on && <WhatsApp number={pl.whatsapp.number || s.whatsapp} text={pl.whatsapp.text} />}
        <footer className="bg-[var(--bar)] text-[var(--bar-text)]">
          <div className="mx-auto grid max-w-[1440px] gap-12 px-6 pt-16 pb-12 md:grid-cols-[1fr_1fr_1fr_1.5fr] md:px-10 md:pt-20">
            <nav aria-label="Shop" className="space-y-3 text-[13px]"><p className="mb-5 text-[11px] font-medium tracking-[0.18em] uppercase">{w.footerShop}</p><Link className="block w-fit opacity-75" href="/shop">{w.shopAllTitle}</Link>{top.map((x) => <Link key={x.slug} className="block w-fit opacity-75" href={`/shop/${x.slug}`}>{x.name}</Link>)}</nav>
            <nav aria-label="Help" className="space-y-3 text-[13px]"><p className="mb-5 text-[11px] font-medium tracking-[0.18em] uppercase">{w.footerHelp}</p>{c.pages.filter((p) => !LEGAL.includes(p.slug)).map((p) => <Link key={p.slug} className="block w-fit opacity-75" href={`/${p.slug}`}>{p.title}</Link>)}<Link className="block w-fit opacity-75" href="/wishlist">Wishlist</Link><Link className="block w-fit opacity-75" href="/account">{me ? "My account" : "Sign in"}</Link></nav>
            <div className="links space-y-3 text-[13px]">
              <p className="mb-5 text-[11px] font-medium tracking-[0.18em] uppercase">{w.footerContact}</p>
              {s.email && <a className="block w-fit opacity-75" href={`mailto:${s.email}`}>{s.email}</a>}
              {s.phone && <a className="block w-fit opacity-75" href={`tel:${s.phone.replace(/\s+/g, "")}`}>{s.phone}</a>}
              {wa && <a className="block w-fit opacity-75" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">WhatsApp</a>}
              {social.map((u) => <a key={u} className="block w-fit opacity-75" href={u} target="_blank" rel="noreferrer me">{socialName(u)}</a>)}
              {(s.address || s.city) && <address className="pt-2 text-[12px] leading-relaxed not-italic opacity-60">{[s.address, s.city, s.region, s.postalCode].filter(Boolean).join(", ")}</address>}
            </div>
            {pl.newsletter.on ? (
              <div className="md:pl-6">
                <h2 className="text-[30px] leading-tight">{pl.newsletter.title}</h2>
                {pl.newsletter.text && <p className="mt-2 mb-6 text-[13px] leading-relaxed opacity-70">{pl.newsletter.text}</p>}
                <SignupForm source="footer" button={w.subscribeButton} placeholder={w.emailPlaceholder} />
              </div>
            ) : <p className="text-[13px] leading-relaxed opacity-70 md:pl-6">{s.tagline}</p>}
          </div>
          <div className="mx-auto max-w-[1440px] px-6 md:px-10">
            <p className="serif border-t border-current/15 pt-10 pb-6 text-center text-[clamp(2.4rem,8vw,6.5rem)] leading-none tracking-[0.12em] uppercase opacity-90">{s.brand}</p>
          </div>
          <div className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-3 px-6 pt-2 pb-8 text-[11px] opacity-60 md:px-10">
            <span>© {new Date().getFullYear()} {s.brand} · 925 sterling silver</span>
            <span className="flex gap-6">{c.pages.filter((p) => LEGAL.includes(p.slug)).map((p) => <Link key={p.slug} href={`/${p.slug}`} className="hover:opacity-70">{p.title}</Link>)}</span>
          </div>
        </footer>
      </div>
    </CardOptions>
    </CartProvider>
  );
}
