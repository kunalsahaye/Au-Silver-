import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/account-actions";
import { DetailsForm, PasswordForm } from "@/components/AccountForms";
import { getCustomer } from "@/lib/customers";
import { getCustomerOrders } from "@/lib/store";
import { siteContent } from "@/lib/site";
import { money, orderRef } from "@/lib/format";
import type { Order } from "@/lib/types";

export const metadata = { title: "My account", robots: { index: false } };
export const dynamic = "force-dynamic";

const STEPS = ["new", "confirmed", "shipped", "delivered"] as const;
const LABEL: Record<Order["status"], string> = { new: "Order placed", confirmed: "Confirmed", shipped: "On its way", delivered: "Delivered", cancelled: "Cancelled" };
const date = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default async function Account() {
  const me = await getCustomer();
  if (!me) redirect("/account/login");
  const [orders, c] = await Promise.all([getCustomerOrders(me.id), siteContent()]);
  const cur = c.site.currency;
  const first = me.name.split(" ")[0] || "there";
  return (
    <div className="mx-auto max-w-[1280px] px-6 py-14 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-ink/10 pb-10">
        <div>
          <p className="eyebrow fade-up opacity-60">My account</p>
          <h1 className="fade-up mt-3 text-5xl tracking-[-0.045em] [animation-delay:80ms] md:text-6xl">Hello, {first}</h1>
          <p className="fade-up mt-3 text-sm opacity-60 [animation-delay:160ms]">{me.email} · with us since {date(me.created_at)}</p>
        </div>
        <form action={signOut}><button className="btn btn-line !px-6 !py-2.5">Sign out</button></form>
      </div>

      <div className="grid gap-12 pt-10 md:grid-cols-[200px_1fr] md:gap-20">
        <nav aria-label="Account" className="flex gap-6 text-[11px] tracking-[0.16em] uppercase md:sticky md:top-28 md:flex-col md:self-start md:gap-4">
          <a href="#orders" className="u-line w-fit">Orders</a>
          <a href="#details" className="u-line w-fit">Details</a>
          <a href="#password" className="u-line w-fit">Password</a>
          <Link href="/wishlist" className="u-line w-fit">Wishlist</Link>
        </nav>

        <div className="space-y-20">
          <section id="orders" className="scroll-mt-28">
            <h2 className="text-3xl tracking-[-0.04em]">Your orders</h2>
            {!orders.length ? (
              <div className="mt-6 border-t border-ink/10 pt-6">
                <p className="text-sm opacity-70">No orders yet. Pieces you order while signed in will appear here, with their order number and progress.</p>
                <Link href="/shop" className="btn btn-dark mt-6">Explore the collection <span aria-hidden className="arrow">→</span></Link>
              </div>
            ) : (
              <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
                {orders.map((o) => {
                  const step = STEPS.indexOf(o.status as (typeof STEPS)[number]);
                  return (
                    <li key={o.id}>
                      <details className="group py-6">
                        <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 md:grid-cols-[180px_1fr_auto_16px]">
                          <span className="font-mono text-sm">{orderRef(o.id)}</span>
                          <span className="order-3 col-span-2 text-xs opacity-60 md:order-none md:col-span-1">{date(o.created_at)} · {o.items.reduce((a, b) => a + b.qty, 0)} {o.items.length === 1 && o.items[0].qty === 1 ? "piece" : "pieces"}</span>
                          <span className="text-right text-sm tabular-nums">{money(cur, Number(o.total))}</span>
                          <span aria-hidden className="hidden text-right transition-transform duration-500 group-open:rotate-45 md:block">+</span>
                        </summary>
                        <div className="mt-5">
                          {o.status === "cancelled"
                            ? <p className="text-xs tracking-[0.14em] text-[#9a3b2f] uppercase">Cancelled</p>
                            : (
                              <ol className="grid grid-cols-4 gap-2 text-[10px] tracking-[0.12em] uppercase" aria-label={`Status: ${LABEL[o.status]}`}>
                                {STEPS.map((s, k) => (
                                  <li key={s} className={k <= step ? "" : "opacity-35"}>
                                    <span className="mb-2 block h-px overflow-hidden bg-ink/15"><span className="track block h-full bg-ink" style={{ width: k <= step ? "100%" : "0%", animationDelay: `${k * 180}ms` }} /></span>
                                    {LABEL[s]}
                                  </li>
                                ))}
                              </ol>
                            )}
                          <ul className="mt-5 space-y-2 text-sm">
                            {o.items.map((i) => (
                              <li key={i.slug} className="flex justify-between gap-4"><Link href={`/product/${i.slug}`} className="u-line">{i.name} <span className="opacity-50">× {i.qty}</span></Link><span className="tabular-nums opacity-70">{money(cur, i.price * i.qty)}</span></li>
                            ))}
                            {Number(o.discount) > 0 && <li className="flex justify-between opacity-70"><span>Code {o.coupon}</span><span>−{money(cur, Number(o.discount))}</span></li>}
                          </ul>
                          <p className="mt-4 text-xs whitespace-pre-line opacity-60">{o.address}</p>
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section id="details" className="scroll-mt-28">
            <h2 className="text-3xl tracking-[-0.04em]">Your details</h2>
            <p className="mt-2 mb-6 text-sm opacity-60">Saved here, they fill in checkout for you.</p>
            {!me.phone && <p role="status" className="mb-6 border-l-2 border-ink pl-4 text-sm">Please add your mobile number, so we can send you delivery updates.</p>}
            <DetailsForm me={me} />
          </section>

          <section id="password" className="scroll-mt-28">
            <h2 className="mb-6 text-3xl tracking-[-0.04em]">Password</h2>
            <PasswordForm />
          </section>
        </div>
      </div>
    </div>
  );
}
