"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import {RedesignHeader,RedesignFooter,RedesignMobile,ServiceLinks} from "@/components/redesign/RedesignChrome";
export default function SiteChrome({children}: {children:ReactNode}) {
 const path=usePathname();
 if(path==="/")return <>{children}</>;
 return <div className="ssws-demo ssws-inner"><RedesignHeader/><main className="inner-content">{children}</main><ServiceLinks/><RedesignFooter/><RedesignMobile/></div>;
}
