import { chromium } from "/tmp/ssws-browser-check/node_modules/playwright/index.mjs";
import assert from "node:assert/strict";
const browser = await chromium.launch({headless:true});
const base="http://localhost:3000";
const context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:"block"});
const page=await context.newPage();
page.setDefaultTimeout(12000);
const errors=[];page.on("pageerror",e=>errors.push(e.message));
let available=true, submitted=[];
await context.route("**/*",async route=>{
 const url=new URL(route.request().url());
 if(url.origin!==base) return route.abort();
 if(url.pathname==="/api/service-request"){
  if(route.request().method()==="GET") return route.fulfill({json:{delivery20:available,delivery40:true,serviceRequests:true}});
  submitted.push(route.request().postDataJSON());
  return route.fulfill({status:202,json:{status:"pending",reference:"isolated-fixture"}});
 }
 if(url.pathname==="/api/quote"){submitted.push(route.request().postDataJSON());return route.fulfill({json:{success:true,reference:"isolated-quote-fixture"}});}
 return route.continue();
});
try{
 await page.goto(base);
 await page.getByRole("heading",{name:"BUILT FOR JOBS THAT DON'T STOP."}).waitFor();
 await page.locator(".hero-photo img").evaluate(img=>img.decode());
 assert.equal(await page.locator(".ssws-demo .hero-photo img").evaluate(img=>img.naturalWidth>0),true);
 assert.equal(await page.locator("#estimateTotal").textContent(),"$551.25");
 await page.locator("#estimateSize").selectOption("20");
 await page.locator("#estimateType").selectOption("residential");
 assert.equal(await page.locator("#estimateTotal").textContent(),"$446.25");
 assert.match(await page.locator("#estimateTerms").textContent(),/7 days.*4 tons/);
 await page.locator(".hero").getByRole("button",{name:"Request a Quote"}).click();
 await page.getByRole("dialog",{name:"Request a Quote"}).waitFor();
 await page.getByLabel("Full Name").fill("Isolated test");
 await page.getByLabel("Phone Number").fill("7025550100");
 await page.getByRole("button",{name:"Get My Quote"}).click();
 await page.getByText("Quote Request Received!").waitFor();
 assert.equal(submitted[0].formType,"general");
 await page.getByRole("button",{name:"Close quote"}).click();
 await page.getByRole("button",{name:"Explore Project Photos"}).click();
 await page.getByRole("dialog",{name:"Las Vegas F1 project"}).waitFor();
 await page.getByRole("button",{name:"Next photo"}).click();
 assert.match(await page.locator(".gallery-bottom").textContent(),/2 \/ 4/);
 await page.keyboard.press("Escape");
 assert.equal(await page.locator(".gallery-dialog").evaluate(el=>el.open),false);
 await page.screenshot({path:"/tmp/ssws-desktop.png",fullPage:true});
 console.log("Homepage, quote, pricing and gallery passed.");
 for(const [kind,name] of [["delivery","Schedule Delivery"],["swap","Request a Swap"],["pickup","Request Pickup"]]){
  await page.goto(base);
  await page.locator(".quick-actions").getByRole("link",{name:new RegExp(name)}).click();
  await page.getByRole("heading",{name:"Request dumpster service"}).waitFor();
  assert.equal(await page.getByLabel("Service",{exact:true}).inputValue(),kind);
  await page.getByLabel("Requested service date").fill("2027-01-05");
  await page.getByText("Requests accepted for review").waitFor();
  if(kind!=="delivery")await page.getByLabel("Existing job or invoice reference").fill("isolated");
  await page.getByLabel("Contact name").fill("Isolated test");
  await page.getByLabel("Phone",{exact:true}).fill("7025550100");
  await page.getByLabel("Service address").fill("Isolated fixture");
  await page.getByRole("button",{name:"Submit request for dispatch review"}).click();
  await page.getByText("Request received",{exact:true}).waitFor();
  assert.equal(submitted.at(-1).kind,kind);
  console.log("Isolated "+kind+" request passed.");
 }
 available=false;
 await page.goto(base+"/request-service?kind=delivery&size=20");
 await page.getByLabel("Requested service date").fill("2027-01-05");
 await page.getByText("Online service unavailable").waitFor();
 assert.equal(await page.getByRole("button",{name:"Submit request for dispatch review"}).isDisabled(),true);
 await page.goto(base+"/request-service?kind=delivery&size=40");
 assert.equal(await page.getByLabel("Dumpster size").inputValue(),"40 Yard");
 for(const path of ["/dumpster-sizes","/residential","/commercial","/about","/contact"]){
  const r=await page.goto(base+path);assert.equal(r.status(),200,path);
  await page.locator("h1").first().waitFor();
  assert.equal(await page.locator(".ssws-inner .brand").count(),1,path);
  assert.equal(await page.locator(".ssws-inner .quick-actions a").count(),3,path);
  assert.equal(await page.locator(".ssws-inner footer").count(),1,path);
  for(const width of [390,1440]){await page.setViewportSize({width,height:900}); assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"overflow "+path+" "+width);}
  await page.screenshot({path:"/tmp/ssws-"+path.slice(1)+".png",fullPage:true});
 }
 for(const width of [390,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  await page.goto(base);
  await page.locator(".hero h1").waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"horizontal overflow at "+width);
  if(width<=900){
   await page.getByRole("button",{name:"Open navigation"}).click();
   await page.locator("#navLinks").getByRole("link",{name:"Contact"}).waitFor();
   await page.getByRole("button",{name:"Close navigation"}).click();
  }
  if(width===390)await page.screenshot({path:"/tmp/ssws-mobile.png",fullPage:true});
 }
 assert.deepEqual(errors,[]);
 assert.equal(submitted.length,4);
 console.log("Responsive layout, images, pricing, gallery, quote, all three service types, unavailable capacity, existing routes passed using isolated fixtures.");
} finally {await browser.close();}
