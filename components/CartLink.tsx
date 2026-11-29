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
    <Link href="/cart" onClick={(e) => { if (drawer && path !== "/cart") { e.preventDefault(); setOpen(true); } }} className="icon-hover eyebrow flex items-center gap-2">
      Bag <span key={bump} className={`${bump ? "bump " : ""}grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] text-ivory`}>{count}</span>
    </Link>
  );
}
