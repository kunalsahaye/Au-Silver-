import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col items-center px-6 py-28 text-center md:py-40">
      <p className="eyebrow mb-5 opacity-55">Page not found</p>
      <h1 className="max-w-2xl text-[44px] md:text-[68px]">This page has slipped off the chain.</h1>
      <p className="mt-6 max-w-md text-sm opacity-65">The link may be old or mistyped. Everything we make is still here.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-x-10 gap-y-4">
        <Link href="/shop" className="cta-link">All jewellery</Link>
        <Link href="/" className="cta-link opacity-70">Home</Link>
        <Link href="/contact" className="cta-link opacity-70">Contact us</Link>
      </div>
    </div>
  );
}
