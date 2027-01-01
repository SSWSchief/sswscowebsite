/* eslint-disable @next/next/no-img-element -- Approved, locally hosted WebP photos; native sizing preserves the review crops. */
"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { dumpsters, PRICING } from "@/lib/dumpsters";
import QuoteForm from "@/components/ui/QuoteForm";
import {RedesignHeader, RedesignFooter, RedesignMobile} from "./RedesignChrome";
import "./redesign.css";

const photos = {
  f1: { title: "Las Vegas F1 project", files: ["f1-01.webp", "f1-02.webp", "f1-03.webp", "f1-04.webp"] },
  "20": { title: "20-yard dumpster rentals", files: ["20-yard.webp", "20-yard-side.webp"] },
  truck: { title: "Our equipment", files: ["truck.webp"] },
  "40": { title: "40-yard dumpster rentals", files: ["40-yard.webp"] },
};
type Gallery = keyof typeof photos;
export default function RedesignHome() {
  const [estimateSize, setEstimateSize] = useState<"20"|"40">("40");
  const [estimateType, setEstimateType] = useState<"commercial"|"residential">("commercial");
  const [gallery, setGallery] = useState<Gallery>("f1");
  const [photoIndex, setPhotoIndex] = useState(0);
  const [quoteType, setQuoteType] = useState<"quote"|"contractor">("quote");
  const [quoteKey, setQuoteKey] = useState(0);
  const galleryDialog = useRef<HTMLDialogElement>(null);
  const quoteDialog = useRef<HTMLDialogElement>(null);
  const selected = dumpsters[estimateSize === "20" ? 0 : 1];
  const total = new Intl.NumberFormat("en-US", { style:"currency", currency:"USD" }).format(selected.price * (1 + PRICING.fuelEnvironmentalPercent / 100));
  function openGallery(key: Gallery) { setGallery(key); setPhotoIndex(0); galleryDialog.current?.showModal(); }
  function openQuote(kind: "quote"|"contractor") { setQuoteType(kind); setQuoteKey(k=>k+1); quoteDialog.current?.showModal(); }
  const project = photos[gallery];
  return <div className="ssws-demo">
<RedesignHeader onQuote={()=>openQuote("quote")}/>
<main>
<section className="hero">
 <div className="hero-photo"><img src="/images/redesign/f1-03.webp" alt="Silver State Waste Solutions white roll-off truck carrying dumpster 40001 at the Las Vegas F1 project" /><span className="photo-caption">On site at the Las Vegas F1 project</span></div>
 <div className="shell hero-content"><div className="hero-copy"><p className="eyebrow">SOUTHERN NEVADA ROLL-OFF RENTALS</p><h1>BUILT FOR JOBS<br />THAT DON&apos;T STOP.</h1><p>Roll-off dumpster rentals built around your jobsite and schedule. Local service for contractors, builders and homeowners.</p><div className="actions"><button className="btn primary" type="button" onClick={() => openQuote("quote")}>Request a Quote</button><button className="btn outline" type="button" onClick={() => openQuote("contractor")}>Contractor Accounts</button></div></div></div>
</section>
<section className="service-strip" aria-label="Request service"><div className="shell quick-actions">
 <Link href="/request-service?kind=delivery"><span className="service-icon" aria-hidden="true">▰</span><span>Schedule Delivery<small>Start your next job</small></span></Link>
 <Link href="/request-service?kind=swap"><span className="service-icon rotate" aria-hidden="true">⟳</span><span>Request a Swap<small>Keep your project moving</small></span></Link>
 <Link href="/request-service?kind=pickup"><span className="service-icon" aria-hidden="true">▣</span><span>Request Pickup<small>Finish your rental</small></span></Link>
</div></section>
<section id="rentals" className="section rentals"><div className="shell">
 <div className="section-heading"><div><p className="eyebrow blue">DUMPSTER RENTALS</p><h2>The right dumpster for your project.</h2><p>Choose the size that fits your work, then request service from our local dispatch team.</p></div><button className="btn secondary" type="button" onClick={() => openQuote("quote")}>Help Me Choose</button></div>
 <div className="rental-grid">
  <article className="rental-card"><div className="rental-photo"><img src="/images/redesign/20-yard-side.webp" alt="Actual SSWS 20-yard white roll-off dumpster 20002" /></div><div className="rental-info"><h3>20 YARD</h3><div className="price">{`$${dumpsters[0].price}`} <span>base rental</span></div><p>Smaller construction, remodeling and cleanouts.</p><ul><li>{dumpsters[0].includedTons} tons included</li><li>{dumpsters[0].rentalDays.residential} days residential / {dumpsters[0].rentalDays.commercial} days commercial</li><li>Delivery and pickup included</li></ul><Link className="btn primary full" href="/request-service?kind=delivery&amp;size=20">Request 20 Yard</Link></div></article>
  <article className="rental-card"><div className="rental-photo"><img src="/images/redesign/40-yard.webp" alt="Actual SSWS 40-yard white roll-off dumpster 40002 at a jobsite" /></div><div className="rental-info"><h3>40 YARD</h3><div className="price">{`$${dumpsters[1].price}`} <span>base rental</span></div><p>Large construction, demolition and commercial projects.</p><ul><li>{dumpsters[1].includedTons} tons included</li><li>{dumpsters[1].rentalDays.residential} days residential / {dumpsters[1].rentalDays.commercial} days commercial</li><li>Delivery and pickup included</li></ul><Link className="btn primary full" href="/request-service?kind=delivery&amp;size=40">Request 40 Yard</Link></div></article>
 </div><p className="terms">Base prices exclude the {PRICING.fuelEnvironmentalPercent}% fuel/environmental surcharge and applicable tax. Additional rental days and overweight charges may apply. Confirm materials, terms and availability with dispatch.</p>
 <div className="estimate" aria-label="Estimated rental cost"><div><p className="eyebrow blue">PLAN YOUR RENTAL</p><h3>Know your starting cost.</h3><p>Preview your standard rental with the fuel surcharge included.</p></div><div className="estimate-options"><label htmlFor="estimateSize">Dumpster size</label><select id="estimateSize" value={estimateSize} onChange={e => setEstimateSize(e.target.value === "20" ? "20" : "40")}><option value="20">20 yard</option><option value="40">40 yard</option></select><label htmlFor="estimateType">Rental type</label><select id="estimateType" value={estimateType} onChange={e => setEstimateType(e.target.value === "residential" ? "residential" : "commercial")}><option value="commercial">Commercial</option><option value="residential">Residential</option></select></div><div className="estimate-total"><small>Estimated starting total</small><strong id="estimateTotal">{total}</strong><span id="estimateTerms">{selected.rentalDays[estimateType]} days • {selected.includedTons} tons included</span><span className="subtle">Before applicable tax and extra charges</span><Link id="estQuote" className="btn primary" href={`/request-service?kind=delivery&size=${estimateSize}`}>Request This Rental</Link></div></div>
</div></section>
<section id="contractors" className="contractors"><div className="shell contract-grid">
 <div className="contract-copy"><p className="eyebrow silver">COMMERCIAL & CONSTRUCTION</p><h2>A better partner for your next project.</h2><p>From one jobsite to a recurring construction schedule, Silver State is here to coordinate dumpster service with your team.</p><div className="benefits"><div><b>Contractor pricing</b><span>Request project-specific rates for your upcoming work.</span></div><div><b>Multi-jobsite coordination</b><span>Plan deliveries, pickups and swaps across your projects.</span></div><div><b>Vendor onboarding</b><span>Request the documents your team needs for approval.</span></div><div><b>Direct dispatch</b><span>Work with a local Southern Nevada team.</span></div></div><div className="actions"><button className="btn primary" type="button" onClick={() => openQuote("contractor")}>Request Contractor Pricing</button><a className="btn outline" href="mailto:growth@sswsco.com?subject=SSWS%20vendor%20packet%20request">Request Vendor Packet</a></div></div>
 <div className="contract-photo"><img src="/images/redesign/f1-04.webp" alt="SSWS white dumpster on a roll-off truck during an F1 project service call" /><div className="photo-caption">Actual SSWS equipment in operation</div></div>
</div></section>
<section id="work" className="section work"><div className="shell"><div className="section-heading"><div><p className="eyebrow blue">OUR WORK</p><h2>Real equipment. Real jobsites.</h2><p>See Silver State Waste Solutions in action across Southern Nevada.</p></div></div>
 <article className="featured"><button className="featured-photo gallery-trigger" onClick={() => openGallery("f1")} aria-label="View F1 project photos"><img loading="lazy" src="/images/redesign/f1-01.webp" alt="SSWS truck and white 40-yard dumpster on the Las Vegas F1 project" /><span className="photo-count">View 4 project photos</span></button><div className="featured-copy"><p className="eyebrow blue">FEATURED PROJECT · LAS VEGAS</p><h3>Las Vegas F1 project</h3><p>Our roll-off truck and 40-yard dumpster on site at the Las Vegas F1 project. These photos show our actual equipment and jobsite service.</p><button className="btn secondary gallery-trigger" onClick={() => openGallery("f1")}>Explore Project Photos</button></div></article>
 <div className="gallery-grid"><button className="gallery-card gallery-trigger" onClick={() => openGallery("20")}><img loading="lazy" src="/images/redesign/20-yard.webp" alt="White SSWS 20-yard roll-off on a residential jobsite" /><span>20-yard dumpster rentals<small>2 photos</small></span></button><button className="gallery-card gallery-trigger" onClick={() => openGallery("truck")}><img loading="lazy" src="/images/redesign/truck.webp" alt="Actual SSWS roll-off truck and hoist" /><span>Our Equipment<small>1 photo</small></span></button><button className="gallery-card gallery-trigger" onClick={() => openGallery("40")}><img loading="lazy" src="/images/redesign/40-yard.webp" alt="SSWS 40-yard dumpster on a jobsite" /><span>40-yard dumpster rentals<small>1 photo</small></span></button></div>
</div></section>
<section className="section process"><div className="shell"><div className="section-heading"><div><p className="eyebrow blue">HOW IT WORKS</p><h2>From drop-off to pickup.</h2></div></div><div className="process-grid"><article><span>01</span><h3>Choose your size</h3><p>Tell us what you&apos;re working on. We&apos;ll help you match your dumpster to the job.</p></article><article><span>02</span><h3>Coordinate delivery</h3><p>Request a delivery date and jobsite address. Dispatch confirms availability and placement.</p></article><article><span>03</span><h3>Keep the job moving</h3><p>Request a swap when you need an empty container, or schedule your final pickup.</p></article></div><div className="actions"><Link className="btn primary" href="/request-service?kind=delivery">Request Delivery</Link><Link className="btn secondary" href="/request-service?kind=swap">Request a Swap</Link></div></div></section>
<section id="about" className="section about"><div className="shell about-grid"><div><p className="eyebrow blue">SILVER STATE WASTE SOLUTIONS</p><h2>Local service. Built around your work.</h2><p>Silver State Waste Solutions provides roll-off dumpster rentals for construction, trades, remodeling and commercial jobs in Southern Nevada. We work with contractors and homeowners across Las Vegas, North Las Vegas and Henderson.</p><div className="trust"><span>Locally owned</span><span>Licensed & insured</span><span>20- and 40-yard rentals</span></div><a className="btn secondary" href="#work">See Our Work</a></div><div className="service-area"><h3>Serving Southern Nevada</h3><p>Las Vegas · North Las Vegas · Henderson</p><div className="contact-row"><b>Dispatch</b><a href="tel:+17027882727">(702) 788-2727</a></div><div className="contact-row"><b>General inquiries</b><a href="mailto:info@sswsco.com">info@sswsco.com</a></div><div className="contact-row"><b>Commercial partnerships</b><a href="mailto:growth@sswsco.com">growth@sswsco.com</a></div></div></div></section>
<section className="section faq"><div className="shell faq-grid"><div><p className="eyebrow blue">COMMON QUESTIONS</p><h2>Before you book.</h2><p>Still have a question? Our dispatch team can help.</p><button className="btn primary" type="button" onClick={() => openQuote("quote")}>Ask About Your Project</button></div><div className="questions"><details><summary>What is included in the rental?</summary><p>Standard pricing includes delivery, pickup and the listed tonnage and rental period. Fuel/environmental surcharge, applicable tax, and extra days or overweight charges are separate.</p></details><details><summary>What happens when my dumpster is full?</summary><p>Request a swap for an empty dumpster or a final pickup. Dispatch will confirm service availability and applicable pricing.</p></details><details><summary>Can I place a dumpster at a construction site?</summary><p>Yes, subject to safe truck access, suitable placement, materials and availability. Provide the jobsite address and any access instructions when requesting a quote.</p></details><details><summary>Can I load concrete, dirt or other heavy material?</summary><p>Contact dispatch before loading heavy material or restricted items. Container type, weight limits and disposal rules depend on your material.</p></details><details><summary>Do you offer recurring contractor pricing?</summary><p>Yes, request contractor pricing for your project or multiple jobsites. Rates and terms are confirmed with your account contact.</p></details></div></div></section>
<section className="final-cta"><div className="shell"><div><h2>Ready for the next job?</h2><p>Request service for dispatch confirmation.</p></div><button className="btn primary" type="button" onClick={() => openQuote("quote")}>Request a Quote</button></div></section>
</main>
<RedesignFooter/>
<RedesignMobile onQuote={()=>openQuote("quote")}/>

<dialog ref={quoteDialog} aria-labelledby="requestTitle">
  <div className="dialog-head"><div><p className="eyebrow blue">SILVER STATE WASTE SOLUTIONS</p><h2 id="requestTitle">{quoteType === "contractor" ? "Request Contractor Pricing" : "Request a Quote"}</h2></div><button type="button" className="close" aria-label="Close quote" onClick={() => quoteDialog.current?.close()}>×</button></div>
  <div className="dialog-body"><QuoteForm key={quoteKey} variant="full" formType={quoteType === "contractor" ? "commercial" : "general"}/></div>
</dialog>
<dialog ref={galleryDialog} className="gallery-dialog" aria-labelledby="galleryTitle">
 <div className="dialog-head"><div><p className="eyebrow blue">OUR WORK</p><h2 id="galleryTitle">{project.title}</h2></div><button type="button" className="close" aria-label="Close gallery" onClick={() => galleryDialog.current?.close()}>×</button></div>
 <div className="gallery-view"><img src={"/images/redesign/"+project.files[photoIndex]} alt={project.title+" — photo "+(photoIndex+1)} /><button id="galleryPrev" aria-label="Previous photo" disabled={photoIndex===0} onClick={()=>setPhotoIndex(i=>i-1)}>‹</button><button id="galleryNext" aria-label="Next photo" disabled={photoIndex===project.files.length-1} onClick={()=>setPhotoIndex(i=>i+1)}>›</button></div>
 <div className="gallery-bottom"><span>{project.title}</span><span>{photoIndex+1} / {project.files.length}</span></div>
 <div className="gallery-thumbs">{project.files.map((file,i)=><button type="button" key={file} aria-label={"View photo "+(i+1)} aria-current={i===photoIndex} onClick={()=>setPhotoIndex(i)}><img src={"/images/redesign/"+file} alt="" /></button>)}</div>
</dialog>
</div>;
}
