import {test} from "node:test";
import assert from "node:assert/strict";
import {forwardWebsiteQuote} from "../lib/quote-intake.ts";
const id="43f387e3-b254-4cff-80d2-cf3208309270",body={id,name:"Fixture",phone:"7025550100",company:"Fixture Contractor",formType:"commercial"};
const req=(value=body,origin="https://www.sswsco.com")=>new Request("https://www.sswsco.com/api/quote",{method:"POST",headers:{origin,"Content-Type":"application/json"},body:JSON.stringify(value)});
test("quote uses only the canonical durable intake and never reaches live from previews",async()=>{
 const oldFetch=globalThis.fetch;const old={...process.env};
 try{
 process.env.WEBSITE_INTAKE_TOKEN="a".repeat(64);process.env.WEBSITE_INTAKE_ENABLED="true";process.env.VERCEL_ENV="preview";
 globalThis.fetch=()=>{throw Error("must not call")};
 assert.equal((await forwardWebsiteQuote(req())).response.status,503);
 process.env.VERCEL_ENV="production";
 assert.equal((await forwardWebsiteQuote(req(body,"https://other.example"))).response.status,403);
 globalThis.fetch=async(url,options)=>{assert.equal(url,"https://app.sswsco.com/api/public-website-quotes");assert.equal(options.headers.Authorization,"Bearer "+"a".repeat(64));assert.equal(JSON.parse(options.body).id,id);return Response.json({status:"pending",reference:id,created:true},{status:202})};
 const accepted=await forwardWebsiteQuote(req());assert.equal(accepted.ok,true);assert.equal(accepted.reference,id);
 globalThis.fetch=async()=>Response.json({success:true});
 assert.equal((await forwardWebsiteQuote(req())).response.status,503);
 }finally{globalThis.fetch=oldFetch;for(const k of ["WEBSITE_INTAKE_TOKEN","WEBSITE_INTAKE_ENABLED","VERCEL_ENV"]){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}}
});
