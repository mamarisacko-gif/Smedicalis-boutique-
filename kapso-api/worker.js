const SOURCE = "https://raw.githubusercontent.com/mamarisacko-gif/Smedicalis-boutique-/main/produits.js";
const norm = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const json = (data,status=200) => Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  if(url.pathname !== "/products/search") return json({error:"not_found"},404);
  if(request.method !== "POST") return json({error:"method_not_allowed"},405);
  if(!env.KAPSO_API_KEY) return json({error:"not_configured"},503);
  if(request.headers.get("Authorization") !== "Bearer "+env.KAPSO_API_KEY) return json({error:"unauthorized"},401);
  let body;
  try { const raw=await request.text(); if(raw.length>4096) return json({error:"body_too_large"},413); body=JSON.parse(raw); } catch { return json({error:"invalid_json"},400); }
  if(typeof body?.query !== "string" || body.query.length>200 || !norm(body.query)) return json({error:"invalid_query"},400);
  try {
   const res=await fetch(SOURCE,{cf:{cacheTtl:60,cacheEverything:true}});
   if(!res.ok) throw Error("source");
   const raw=await res.text();
   const match=raw.match(/^\s*window\.CATALOGUE\s*=\s*(\[[\s\S]*\])\s*;?\s*$/);
   if(!match) throw Error("format");
   const catalog=JSON.parse(match[1]);
   if(!Array.isArray(catalog)) throw Error("format");
   const q=norm(body.query), terms=q.split(" ");
   const products=catalog.filter(p=>p && typeof p.nom==="string" && Number.isFinite(p.prix) && p.prix>=0).map(p=>{
    const name=norm(p.nom), all=norm([p.nom,p.cat,p.desc].join(" "));
    const score=name===q?100:name.includes(q)?80:terms.every(t=>name.includes(t))?60:terms.every(t=>all.includes(t))?30:0;
    return {p,score};
   }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,10).map(({p})=>({
    id:p.id,nom:p.nom,prix_fcfa:p.prix,categorie:p.cat??null,description:p.desc??null,
    photo:typeof p.photo==="string" && /^images\/[a-zA-Z0-9._/-]+$/.test(p.photo) ? new URL(p.photo,"https://smedicalis.com/").href:null,
    disponibilite:"a_confirmer",site:"https://smedicalis.com/"
   }));
   return json({products,source:SOURCE,stock_temps_reel:false});
  } catch {return json({error:"catalogue_indisponible"},502);}
 }
};