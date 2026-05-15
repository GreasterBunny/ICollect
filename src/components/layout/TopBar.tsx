"use client";

import { UserButton } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu } from "lucide-react";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/search": "Search Cards",
  "/collection": "My Collection",
  "/binders": "Binders",
  "/analytics": "Analytics",
};

export function TopBar() {
  const pathname = usePathname();
  const title = Object.entries(PAGE_TITLES).find(([k]) =>
    pathname === k || (k !== "/dashboard" && pathname.startsWith(k))
  )?.[1] ?? "iCollect";

  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-white/[0.06] bg-[#141418]/80 backdrop-blur-sm shrink-0">
      <div className="flex items-center gap-3">
        {/* Mobile logo */}
        <Link href="/dashboard" className="md:hidden text-lg font-bold text-white">
          i<span className="text-[#7c5cfc]">Collect</span>
        </Link>
        <span className="hidden md:block text-sm font-medium text-zinc-300">{title}</span>
      </div>
      <div className="flex items-center gap-3">
        <UserButton
          appearance={{
            elements: {
              avatarBox: "w-7 h-7",
            },
          }}
        />
      </div>
    </header>
  );
}
