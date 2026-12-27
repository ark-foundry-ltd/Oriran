"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  SidebarSimpleIcon,
  SquaresFourIcon,
  FolderIcon,
  UsersThreeIcon,
  GearIcon,
  SignOutIcon,
} from "@phosphor-icons/react";
import { logoutAction } from "@/app/(auth)/logout/action";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";

const nav = [
  { label: "Overview", href: "/dashboard", icon: SquaresFourIcon },
  { label: "Collections", href: "/dashboard/collections", icon: FolderIcon },
  { label: "People", href: "/dashboard/people", icon: UsersThreeIcon },
  { label: "Settings", href: "/dashboard/settings", icon: GearIcon },
];

const itemBase =
  "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sec-clr transition " +
  "hover:bg-pry-clr/10 focus-visible:outline-2 focus-visible:outline-acc-clr";

type NavItemProps = {
  label: string;
  href: string;
  icon: PhosphorIcon;
  expanded: boolean;
  active?: boolean;
}

// No hooks here, so it is safe in the static shell and as the fallback.
function NavItem({ label, href, icon: Icon, expanded, active = false }: NavItemProps) {
  return (
    <Link
      href={href}
      title={expanded ? undefined : label}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={`${itemBase} ${active ? "bg-pry-clr/10 text-pry-clr" : ""}`}
    >
      <Icon size={22} weight={active ? "fill" : "regular"} className="shrink-0" />
      {expanded && <span className="truncate">{label}</span>}
    </Link>
  );
}

function ActiveNavItem(props: Omit<NavItemProps, "active">) {
  const pathname = usePathname();
  const active =
    props.href === "/dashboard"
      ? pathname === props.href
      : pathname.startsWith(props.href);
  return <NavItem {...props} active={active} />;
}

export default function Sidebar() {
  const [expanded, setExpanded] = useState(false);
  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-sec-clr/10 bg-wht-clr font-sans-display transition-[width] duration-200 ease-out ${
        expanded ? "w-60" : "w-[68px]"
      }`}
    >
      <div className="flex h-[68px] items-center gap-2 px-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
          title={expanded ? "Collapse sidebar" : "Expand sidebar"}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-sec-clr transition hover:bg-pry-clr/10 focus-visible:outline-2 focus-visible:outline-acc-clr"
        >
          <SidebarSimpleIcon size={22} />
        </button>

        {expanded && (
          <Link href="/dashboard" aria-label="ORIRAN dashboard" className="min-w-0">
            <Image
              src="/oriran-logo-forest-transparent.png"
              alt="ORIRAN logo"
              width={110}
              height={44}
              priority
              className="h-[44px] w-auto object-contain"
            />
          </Link>
        )}
      </div>

<nav aria-label="Dashboard" className="flex flex-1 flex-col gap-1 px-3 py-2">
        {nav.map((item) => (
          <Suspense
            key={item.href}
            fallback={<NavItem {...item} expanded={expanded} />}
          >
            <ActiveNavItem {...item} expanded={expanded} />
          </Suspense>
        ))}
      </nav>

      <form action={logoutAction} className="border-t border-sec-clr/10 p-3">
        <button
          type="submit"
          title={expanded ? undefined : "Sign out"}
          aria-label="Sign out"
          className={`${itemBase} w-full`}
        >
          <SignOutIcon size={22} className="shrink-0" />
          {expanded && <span>Sign out</span>}
        </button>
      </form>
    </aside>
  );
}