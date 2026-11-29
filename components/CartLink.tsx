"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";

export default function CartLink() {
  const { count, drawer, setOpen } = useCart();
  const path = usePathname();
  // The little counter gives a soft bump whenever a piece is added.
  const last = useRef(count);
  const [bump, setBump] = useState(0);
  useEffect(() => { if (count > last.current) setBump((b) => b + 1); last.current = count; }, [count]);
  return (
    <Link href="/cart" onClick={(e) => { if (drawer && path !== "/cart") { e.preventDefault(); setOpen(true); } }} aria-label={`Bag, ${count} item${count === 1 ? "" : "s"}`} className="icon-hover relative flex items-center p-2 md:p-0">
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden><path d="M5 8.5h14l-1 12H6l-1-12Z" /><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" /></svg>
      {count > 0 && <span key={bump} className={`${bump ? "bump " : ""}absolute -top-1 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[9px] text-ivory md:-top-1.5`}>{count}</span>}
    </Link>
  );
}
