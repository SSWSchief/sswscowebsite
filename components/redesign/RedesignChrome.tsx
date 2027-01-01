/* eslint-disable @next/next/no-img-element -- Existing approved SSWS WebP brand mark. */
"use client";
import Link from "next/link";
import {useState} from "react";
import {DISPATCH} from "@/lib/site";
import "./redesign.css";
export function RedesignHeader({onQuote}:{onQuote?:()=>void}) {
 const [menuOpen,setMenuOpen]=useState(false);
 return <header id="top">
 <div className="utility"><div className="shell"><span>LAS VEGAS <b>•</b> HENDERSON <b>•</b> NORTH LAS VEGAS</span><a href={DISPATCH.tel}>☎ &nbsp; {DISPATCH.display}</a></div></div>
 <div className="navigation"><div className="shell nav-inner">
  <Link href="/" className="brand" aria-label="Silver State Waste Solutions home"><span className="brand-mark"><img src="/images/redesign/logo.webp" alt="" /></span><span className="brand-type"><strong>SILVER <em>STATE</em></strong><span>WASTE SOLUTIONS</span></span></Link>
  <button className="menu" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="navLinks" aria-label={menuOpen ? "Close navigation" : "Open navigation"}>☰</button>
  <nav id="navLinks" className={menuOpen ? "open" : ""} aria-label="Main" onClick={() => setMenuOpen(false)}><Link href="/#rentals">Dumpster Rentals</Link><Link href="/#contractors">For Contractors</Link><Link href="/#work">Our Work</Link><Link href="/#about">About</Link><Link href="/contact">Contact</Link>{onQuote?<button className="btn primary" type="button" onClick={onQuote}>Get a Quote</button>:<Link className="btn primary" href="/contact">Get a Quote</Link>}</nav>
 </div></div>
</header>;
}
export function RedesignFooter(){return <footer><div className="shell footer-inner"><div className="footer-brand"><strong>SILVER <em>STATE</em></strong><span>WASTE SOLUTIONS</span><p>Built for jobs that don&apos;t stop.</p></div><div><h4>Explore</h4><Link href="/#rentals">Dumpster Rentals</Link><Link href="/#contractors">Contractor Accounts</Link><Link href="/#work">Our Work</Link><Link href="/dumpster-sizes">Dumpster Sizes</Link><Link href="/residential">Residential</Link><Link href="/commercial">Commercial</Link><Link href="/about">About Us</Link><Link href="/contact">Contact</Link></div><div><h4>Get service</h4><Link href="/request-service?kind=delivery">Schedule Delivery</Link><Link href="/request-service?kind=swap">Request a Swap</Link><Link href="/request-service?kind=pickup">Request Pickup</Link></div><div><h4>Contact</h4><a href="tel:+17027882727">(702) 788-2727</a><a href="mailto:info@sswsco.com">info@sswsco.com</a><a href="https://www.facebook.com/SSWSCO" target="_blank" rel="noopener">Facebook</a><a href="https://www.instagram.com/silverstatewastesolutions/" target="_blank" rel="noopener">Instagram</a></div></div><div className="shell footer-bottom"><span>© {new Date().getFullYear()} Silver State Waste Solutions</span><span>Licensed &amp; insured • Southern Nevada</span></div></footer>;}
export function RedesignMobile({onQuote}:{onQuote?:()=>void}) {return <div className="mobile-bar"><a href="tel:+17027882727">Call Dispatch</a>{onQuote?<button type="button" onClick={onQuote}>Get a Quote</button>:<Link className="mobile-quote" href="/contact">Get a Quote</Link>}</div>;}
export function ServiceLinks(){return <section className="service-strip" aria-label="Request service"><div className="shell quick-actions"><Link href="/request-service?kind=delivery"><span className="service-icon" aria-hidden="true">▰</span><span>Schedule Delivery<small>Start your next job</small></span></Link><Link href="/request-service?kind=swap"><span className="service-icon" aria-hidden="true">⟳</span><span>Request a Swap<small>Keep your project moving</small></span></Link><Link href="/request-service?kind=pickup"><span className="service-icon" aria-hidden="true">▣</span><span>Request Pickup<small>Finish your rental</small></span></Link></div></section>;}
