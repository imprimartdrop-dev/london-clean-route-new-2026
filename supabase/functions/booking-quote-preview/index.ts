// Read-only server quotation for GoodSpotless's existing booking preview.
const url = Deno.env.get("SUPABASE_URL") ?? "";
const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const anon = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const origins = new Set(["https://goodspotless.uk","https://www.goodspotless.uk"]);
const extrasMinutes: Record<string,number> = {ironing:30,laundry:30,windows:30,fridge:30,oven:60};
const rates = { recurring:1990, once:2250, products:600 }; // once/products are proposals only
const todayLondon = () => new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/London",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  const headers: Record<string,string> = {"Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"apikey, authorization, content-type"};
  if(origin && origins.has(origin)) headers["Access-Control-Allow-Origin"]=origin;
  const reply=(status:number,body:unknown)=>new Response(JSON.stringify(body),{status,headers});
  if(origin&&!origins.has(origin)) return reply(403,{error:"origin_not_allowed"});
  if(req.method==="OPTIONS") return new Response(null,{status:204,headers});
  if(req.method!=="POST") return reply(405,{error:"method_not_allowed"});
  try {
    const bearer=req.headers.get("Authorization") ?? "";
    if(!/^Bearer [^ ]+$/.test(bearer))return reply(401,{error:"authentication_required"});
    if(!url||!anon||!secret)return reply(503,{error:"unavailable"});
    const auth=await fetch(url+"/auth/v1/user",{headers:{apikey:anon,Authorization:bearer}});
    if(!auth.ok)return reply(401,{error:"authentication_required"});
    const user=await auth.json();
    if(!user.email_confirmed_at||user.is_anonymous===true)return reply(403,{error:"verified_email_required"});
    const raw=await req.text();
    if(raw.length>4096)return reply(413,{error:"request_too_large"});
    const x=JSON.parse(raw);
    if(!x||typeof x!=="object"||Array.isArray(x))return reply(400,{error:"invalid_quote"});
    const {bedrooms,bathrooms,durationMinutes,frequency,bringProducts,extras,outwardCode,date,arrivalWindow}=x;
    const validRooms=(n:unknown)=>typeof n==="number"&&Number.isInteger(n)&&n>=0&&n<=10;
    if(!validRooms(bedrooms)||!validRooms(bathrooms)||!Number.isInteger(durationMinutes)||durationMinutes<180||durationMinutes>480||durationMinutes%30!==0||
       !["once","weekly","fortnightly","multiple"].includes(frequency)||typeof bringProducts!=="boolean"||
       !Array.isArray(extras)||extras.length>5||new Set(extras).size!==extras.length||
       !extras.every((e:unknown)=>typeof e==="string"&&Object.hasOwn(extrasMinutes,e)))return reply(400,{error:"invalid_quote"});
    const extraMinutes=extras.reduce((sum:number,e:string)=>sum+extrasMinutes[e],0);
    const suggestedMinutes=Math.max(180,Math.ceil((90+bedrooms*30+bathrooms*30+extraMinutes)/30)*30);
    const rate=frequency==="once"?rates.once:rates.recurring;
    const subtotal=Math.round(durationMinutes*rate/60);
    const productFee=bringProducts?rates.products:0;
    let availability="not_checked";
    if(date!==undefined||outwardCode!==undefined||arrivalWindow!==undefined){
      if(typeof outwardCode!=="string"||!/^[A-Z]{1,2}[0-9][A-Z0-9]?$/.test(outwardCode)||
        typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date)||
        Number.isNaN(Date.parse(date+"T00:00:00Z"))||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date||
        date<todayLondon()||!["morning","afternoon","flexible"].includes(arrivalWindow))return reply(400,{error:"invalid_preference"});
      if(!url||!secret)return reply(503,{error:"unavailable"});
      const get=async(path:string,query:URLSearchParams)=>{
        const r=await fetch(url+"/rest/v1/"+path+"?"+query.toString(),{headers:{apikey:secret,Authorization:"Bearer "+secret}});
        if(!r.ok)throw new Error("database");
        return await r.json();
      };
      const area=await get("service_areas",new URLSearchParams({select:"id",outward_code:"eq."+outwardCode,active:"eq.true",limit:"1"}));
      const staff=await get("cleaning_staff",new URLSearchParams({select:"id",active:"eq.true",archived_at:"is.null",limit:"1"}));
      const slots=new URLSearchParams({select:"id",day:"eq."+date,capacity:"gt.0",or:"(outward_code.eq."+outwardCode+",outward_code.is.null)",limit:"1"});
      if(arrivalWindow!=="flexible")slots.set("time_window","eq."+arrivalWindow);
      const matches=await get("availability",slots);
      // This does NOT reserve a slot or calculate remaining capacity.
      availability=area.length&&staff.length&&matches.length?"manual_confirmation_required":"no_configured_availability";
    }
    return reply(200,{currency:"GBP",quoteVersion:"preview-v1",durationMinutes,suggestedMinutes,ratePence:rate,subtotalPence:subtotal,productsPence:productFee,totalPence:subtotal+productFee,requiresTailoredQuote:suggestedMinutes>480||durationMinutes<suggestedMinutes,availability,provisional:true,bookingCreated:false,paymentCreated:false});
  }catch{return reply(503,{error:"quote_unavailable"});}
});
