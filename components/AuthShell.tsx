import Image from "next/image";
import { canResize } from "@/lib/img";
import { getProducts } from "@/lib/store";
import ProductArt from "./ProductArt";

/** Sign-in and sign-up pages: a quiet photo on one side, the form on the other. */
export default async function AuthShell({ eyebrow, title, intro, photo, children }: {
  eyebrow: string; title: string; intro: string; photo?: string; children: React.ReactNode;
}) {
  const piece = photo ? null : (await getProducts()).find((p) => p.featured && p.image_url) ?? (await getProducts()).find((p) => p.image_url);
  const src = photo || piece?.image_url || "";
  return (
    <div className="mx-auto grid min-h-[calc(100vh-140px)] max-w-[1280px] md:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-cream md:block">
        {src
          ? <Image src={src} alt="" fill priority sizes="50vw" unoptimized={!canResize(src)} className="auth-photo object-cover" />
          : <div className="auth-photo absolute inset-0 p-[22%]"><ProductArt category="rings" metal="silver" id="auth-art" /></div>}
      </div>
      <div className="flex items-center px-6 py-16 md:px-16 lg:px-24">
        <div className="w-full max-w-md">
          <p className="eyebrow fade-up opacity-60">{eyebrow}</p>
          <h1 className="fade-up mt-4 text-5xl tracking-[-0.045em] [animation-delay:80ms] md:text-6xl">{title}</h1>
          <p className="fade-up mt-4 text-sm leading-relaxed opacity-70 [animation-delay:160ms]">{intro}</p>
          <div className="fade-up mt-10 [animation-delay:240ms]">{children}</div>
        </div>
      </div>
    </div>
  );
}
