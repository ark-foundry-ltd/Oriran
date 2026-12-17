"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ListIcon, XIcon } from "@phosphor-icons/react";

const links = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export default function Navigation() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-tet-clr/95 backdrop-blur">
      <nav
        className="mx-auto flex h-[77px] max-w-7xl items-center justify-between px-6"
        aria-label="Main"
      >
        <Link href="/" aria-label="ORIRAN home">
          <Image
            src="/oriran-lockup-horizontal-on-ivoire.png"
            alt="ORIRAN logo"
            width={150}
            height={60}
            priority
            className="h-[60px] w-auto object-contain"
          />
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/signup"
            className="hidden bg-pry-clr px-4 py-3 text-sm font-semibold text-wht-clr transition hover:bg-pry-clr/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pry-clr sm:block font-sans-display"
          >
            Start a Collection
          </Link>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label="Toggle menu"
            className="grid h-10 w-10 place-items-center border-none shadow hover:border-acc-clr bg-tet-clr/60 text-pry-clr transition hover:bg-acc-clr cursor-pointer"
          >
            {open ? <XIcon size={18} /> : <ListIcon size={18} />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-pry-clr/10 bg-sand px-6 pb-4">
          <div className="mx-auto max-w-7xl">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block border-b border-pry-clr/10 py-3 text-sm font-semibold text-pry-clr font-sans-display"
              >
                {l.label}
              </a>
            ))}
            <Link
              href="/signup"
              onClick={() => setOpen(false)}
              className="mt-4 block bg-pry-clr px-4 py-3 text-center text-sm font-semibold text-wht-clr sm:hidden font-sans-display"
            >
              Start a Collection
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}