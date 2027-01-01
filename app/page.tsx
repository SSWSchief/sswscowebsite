import type { Metadata } from "next";
import RedesignHome from "@/components/redesign/RedesignHome";
import { localBusinessSchema } from "@/lib/schema";
export const metadata: Metadata = {
  title: "Dumpster Rental Las Vegas | Silver State Waste Solutions",
  description: "Reliable 20-yard and 40-yard roll-off dumpster rentals in Las Vegas, North Las Vegas and Henderson. Call (702) 788-2727 for a quote.",
};
export default function HomePage() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(localBusinessSchema)}}/><RedesignHome/></>;
}
