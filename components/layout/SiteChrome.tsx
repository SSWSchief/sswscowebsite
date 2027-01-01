"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
export default function SiteChrome({children,header,footer,mobile}: {children:ReactNode;header:ReactNode;footer:ReactNode;mobile:ReactNode}) {
  const path = usePathname();
  if (path === "/") return <>{children}</>;
  return <>{header}<main className="flex-1 pb-16 lg:pb-0">{children}</main>{footer}{mobile}</>;
}
