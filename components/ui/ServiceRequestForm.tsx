"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
type Availability={delivery20:boolean;delivery40:boolean;serviceRequests:boolean};
const inputStyle="w-full border border-gray-300 px-3 py-2.5 text-ssws-charcoal bg-white";
export default function ServiceRequestForm({initialKind="delivery",initialSize="20 Yard"}:{initialKind?:"delivery"|"swap"|"pickup";initialSize?:"20 Yard"|"40 Yard"}){
 const [kind,setKind]=useState<string>(initialKind),[date,setDate]=useState(""),[size,setSize]=useState<string>(initialSize);
 const [availability,setAvailability]=useState<Availability|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[receipt,setReceipt]=useState("");
 const [checking,setChecking]=useState(false);
 const submission=useRef<{id:string;body:string}|null>(null);
 useEffect(()=>{
  let active=true;const c=new AbortController();
  async function check(){
   setAvailability(null);setChecking(true);
   if(!date){setChecking(false);return;}
   try{
    const r=await fetch("/api/service-request?date="+encodeURIComponent(date),{cache:"no-store",signal:c.signal});
    if(!r.ok)throw Error();
    const a=await r.json();if(active)setAvailability(a);
   }catch{if(active)setAvailability(null);}
   finally{if(active)setChecking(false);}
  }
  void check();return()=>{active=false;c.abort();};
 },[date]);
 const allowed=availability?(kind==="delivery"?(size==="20 Yard"?availability.delivery20:availability.delivery40):availability.serviceRequests):false;
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!allowed||busy)return;
  setBusy(true);setMessage("");
  const fields=Object.fromEntries(new FormData(e.currentTarget));
  const payload={...fields,kind,date,size:kind==="delivery"?size:""};
  const body=JSON.stringify(payload);
  if(submission.current?.body!==body)submission.current={id:crypto.randomUUID(),body};
  try{
   const r=await fetch("/api/service-request",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,id:submission.current.id})});
   const value=await r.json();
   if(!r.ok||value.status!=="pending"||typeof value.reference!=="string")throw Error(value.error||"Request could not be confirmed.");
   setReceipt(value.reference);
  }catch(e){setMessage(e instanceof Error?e.message:"Request could not be confirmed. Contact dispatch.");}
  finally{setBusy(false);}
 }
 if(receipt)return <div role="status" className="bg-ssws-mist p-5"><h2 className="font-bold">Request received</h2><p>Dispatch will contact you to verify and confirm service. No rental has been booked or charged.</p><p className="text-sm break-all">Request reference: {receipt}</p></div>;
 return <form onSubmit={submit} className="space-y-4">
  <label className="block">Service <select aria-label="Service" className={inputStyle} value={kind} onChange={e=>setKind(e.target.value)}><option value="delivery">New dumpster delivery</option><option value="swap">Swap / exchange</option><option value="pickup">Pickup</option></select></label>
  <label className="block">Requested service date <input type="date" className={inputStyle} value={date} onChange={e=>setDate(e.target.value)} required/></label>
  {kind==="delivery"?<label className="block">Dumpster size <select aria-label="Dumpster size" value={size} onChange={e=>setSize(e.target.value)} className={inputStyle}><option value="20 Yard">20 yard{availability&&!availability.delivery20?" — unavailable":""}</option><option value="40 Yard">40 yard{availability&&!availability.delivery40?" — unavailable":""}</option></select></label>:<label className="block">Existing job or invoice reference <input className={inputStyle} name="jobReference" maxLength={80} required/></label>}
  {date&&<p role="status" className="text-sm font-semibold">{checking?"Checking ability to accept requests…":allowed?"Requests accepted for review — not guaranteed availability.":"Online service unavailable for this date or selection. Call dispatch."}</p>}
  <div className="grid gap-3 sm:grid-cols-2">
   <label>Contact name <input className={inputStyle} name="name" maxLength={120} required/></label>
   <label>Company (optional) <input className={inputStyle} name="company" maxLength={120}/></label>
   <label>Phone <input className={inputStyle} type="tel" name="phone" maxLength={25} required/></label>
   <label>Email (optional) <input className={inputStyle} type="email" name="email" maxLength={254}/></label>
  </div>
  <label className="block">Service address <input className={inputStyle} name="address" maxLength={250} required/></label>
  <label className="block">City <select className={inputStyle} name="city"><option>Las Vegas</option><option>North Las Vegas</option><option>Henderson</option></select></label>
  <label className="block">Additional details (optional) <textarea className={inputStyle} name="details" maxLength={1200} rows={3}/></label>
  {message&&<p role="alert">{message}</p>}
  <button disabled={!allowed||busy} className="w-full bg-ssws-blue py-3 px-5 text-white font-semibold disabled:opacity-50">{busy?"Submitting…":"Submit request for dispatch review"}</button>
 </form>;
}
