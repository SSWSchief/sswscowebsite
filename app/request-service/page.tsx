import { redirect } from "next/navigation";
import { DISPATCH } from "@/lib/site";
import ServiceRequestForm from "@/components/ui/ServiceRequestForm";
export const dynamic="force-dynamic";
export default function ServiceRequestPage(){
  if(process.env.WEBSITE_INTAKE_ENABLED!=="true"||process.env.VERCEL_ENV!=="production")redirect("/contact");
  return <main className="bg-ssws-mist min-h-screen px-4 py-12"><section className="mx-auto max-w-2xl bg-white p-6 sm:p-8 shadow">
    <h1 className="font-heading text-3xl font-bold text-ssws-navy">Request dumpster service</h1>
    <p className="my-3 text-ssws-steel">Request a delivery, swap or pickup. Dispatch will verify your details and confirm service, pricing and scheduling separately. This is not a booking or payment.</p>
    <ServiceRequestForm/>
    <p className="mt-6 text-sm">Need help? Call dispatch at <a className="font-semibold text-ssws-blue underline" href={DISPATCH.tel}>{DISPATCH.display}</a>.</p>
  </section></main>;
}
