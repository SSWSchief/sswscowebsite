import { DISPATCH } from "@/lib/site";
import { forwardWebsiteQuote } from "../../../lib/quote-intake";

type QuotePayload = {
  name: string;
  company?: string;
  phone: string;
  email?: string;
  address?: string;
  projectType?: string;
  dumpsterSize?: string;
  deliveryDate?: string;
  details?: string;
  formType?: string;
};

const escapeHtml=(value:string)=>value.replace(/[&<>"\']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","\'":"&#39;"}[ch]??ch));

function formatConfirmation(data: Pick<QuotePayload, "name" | "phone" | "projectType" | "dumpsterSize">): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/></head>
<body style="font-family:Arial,sans-serif;background:#f4f7fa;margin:0;padding:32px;">
  <div style="max-width:520px;margin:0 auto;background:#fff;border-top:4px solid #105499;">
    <div style="background:#052F66;padding:20px 24px;">
      <p style="color:#B1C7DA;font-size:11px;text-transform:uppercase;letter-spacing:2px;margin:0 0 4px;">Silver State Waste Solutions</p>
      <h1 style="color:#fff;font-size:20px;margin:0;">We got your quote request!</h1>
    </div>
    <div style="padding:24px;">
      <p style="font-size:14px;color:#1E2328;margin:0 0 16px;">Hi ${escapeHtml(data.name)},</p>
      <p style="font-size:14px;color:#626367;line-height:1.6;margin:0 0 16px;">
        Thanks for reaching out to Silver State Waste Solutions. We've received your quote request and will get back to you shortly.
      </p>
      ${data.dumpsterSize || data.projectType ? `
      <div style="background:#f4f7fa;border-left:4px solid #105499;padding:12px 16px;margin:0 0 16px;">
        ${data.dumpsterSize ? `<p style="font-size:13px;color:#1E2328;margin:0 0 4px;"><strong>Dumpster Size:</strong> ${escapeHtml(data.dumpsterSize)}</p>` : ""}
        ${data.projectType ? `<p style="font-size:13px;color:#1E2328;margin:0;"><strong>Project Type:</strong> ${escapeHtml(data.projectType)}</p>` : ""}
      </div>` : ""}
      <p style="font-size:14px;color:#626367;line-height:1.6;margin:0 0 16px;">
        For a faster response, contact dispatch directly:
      </p>
      <a href="${DISPATCH.e164 ? DISPATCH.tel : "https://sswsco.com/contact"}" style="display:inline-block;background:#105499;color:#fff;padding:12px 24px;font-size:14px;font-weight:600;text-decoration:none;letter-spacing:0.05em;">${DISPATCH.display}</a>
    </div>
    <div style="padding:16px 24px;background:#f4f7fa;border-top:1px solid #e5e7eb;">
      <p style="font-size:12px;color:#95989D;margin:0;">Silver State Waste Solutions — Serving Las Vegas, North Las Vegas &amp; Henderson</p>
    </div>
  </div>
</body>
</html>`;
}

function formatBody(data: QuotePayload): string {
  const rows = [
    ["Name", data.name],
    data.company ? ["Company", data.company] : null,
    ["Phone", data.phone],
    data.email ? ["Email", data.email] : null,
    data.address ? ["Address", data.address] : null,
    data.projectType ? ["Project Type", data.projectType] : null,
    data.dumpsterSize ? ["Dumpster Size", data.dumpsterSize] : null,
    data.deliveryDate ? ["Preferred Delivery", data.deliveryDate] : null,
    data.details ? ["Details", data.details] : null,
    ["Form Source", data.formType ?? "General"],
    ["Submitted", new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })],
  ].filter(Boolean) as [string, string][];

  const tableRows = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 16px;background:#f4f7fa;font-weight:600;font-size:13px;color:#1E2328;white-space:nowrap;border-bottom:1px solid #e5e7eb;">${label}</td><td style="padding:8px 16px;font-size:13px;color:#626367;border-bottom:1px solid #e5e7eb;">${escapeHtml(value)}</td></tr>`
    )
    .join("");

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/></head>
<body style="font-family:Arial,sans-serif;background:#f4f7fa;margin:0;padding:32px;">
  <div style="max-width:520px;margin:0 auto;background:#fff;border-top:4px solid #105499;">
    <div style="background:#052F66;padding:20px 24px;">
      <p style="color:#B1C7DA;font-size:11px;text-transform:uppercase;letter-spacing:2px;margin:0 0 4px;">Silver State Waste Solutions</p>
      <h1 style="color:#fff;font-size:20px;margin:0;">New Quote Request</h1>
    </div>
    <div style="padding:0;">
      <table style="width:100%;border-collapse:collapse;">${tableRows}</table>
    </div>
    <div style="padding:16px 24px;background:#f4f7fa;border-top:1px solid #e5e7eb;">
      <p style="font-size:12px;color:#95989D;margin:0;">Reply directly to this email or call the customer at the number above.</p>
    </div>
  </div>
</body>
</html>`;
}

export async function POST(request: Request) {
  const result=await forwardWebsiteQuote(request);
  if(!result.ok)return result.response;
  const {data,reference,created}=result;
  // Durable intake is authoritative. Preserve the existing email notifications
  // on first acceptance, but never report a saved quote as lost because email failed.
  if(created && process.env.RESEND_API_KEY){
    try{
      const {Resend}=await import("resend");
      const resend=new Resend(process.env.RESEND_API_KEY);
      const fromAddress=process.env.QUOTE_EMAIL_FROM??"quotes@sswsco.com";
      const to=process.env.QUOTE_EMAIL_TO??"info@sswsco.com";
      const staff=await resend.emails.send({from:fromAddress,to,replyTo:data.email||undefined,
       subject:"New Quote Request — "+data.formType+" — "+data.name.replace(/[\r\n]/g," "),
       html:formatBody(data)});
      if(staff.error)console.warn("Saved website quote: staff email delivery unavailable");
      if(data.email){
       const confirmation=await resend.emails.send({from:fromAddress,to:data.email,replyTo:to,subject:"We received your quote request — Silver State Waste Solutions",html:formatConfirmation(data)});
       if(confirmation.error)console.warn("Saved website quote: confirmation email unavailable");
      }
    }catch{console.warn("Saved website quote: email delivery unavailable")}
  }
  return Response.json({success:true,reference},{headers:{"Cache-Control":"no-store"}});
}
