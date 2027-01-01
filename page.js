// Pages articles, rayons et kits : prix à jour, panier commun avec la boutique, provenance du client
(function(){
  const fmt = n => Number(n).toLocaleString('fr-FR');
  const catalogue = new Map((window.CATALOGUE||[]).map(p=>[String(p.id),p]));
  // Le prix affiché suit toujours produits.js, même si la page a été fabriquée avant un changement
  document.querySelectorAll('[data-prix]').forEach(e=>{ const p=catalogue.get(e.dataset.prix); if(p && p.prix>0) e.textContent=fmt(p.prix); });
  document.querySelectorAll('[data-lot]').forEach(e=>{ const p=catalogue.get(e.dataset.lot); if(p && p.lotPrix>0) e.textContent=fmt(p.lotPrix); });

  // Panier : même mémoire que la boutique (smed_cart)
  function lire(){ try{ const c=JSON.parse(localStorage.getItem('smed_cart')); return c && typeof c==='object' ? c : {}; }catch(e){ return {}; } }
  function compter(){
    const n = Object.values(lire()).reduce((s,q)=>s+(parseInt(q)||0),0), b = document.getElementById('nb-panier');
    if(b){ b.textContent=n; b.hidden=!n; }
  }
  compter();
  window.addEventListener('pageshow', compter);
  document.querySelectorAll('[data-ajouter]').forEach(b=>b.addEventListener('click',()=>{
    if(b.dataset.fait){ location.href = document.querySelector('.lien-panier').href; return; }
    const c = lire(), id = b.dataset.ajouter;
    c[id] = (parseInt(c[id])||0)+1;
    try{ localStorage.setItem('smed_cart', JSON.stringify(c)); }catch(e){ location.href = document.querySelector('.lien-panier').href+'&ajouter='+encodeURIComponent(id); return; }
    compter();
    b.dataset.fait = '1'; b.textContent = 'Ajouté. Voir mon panier';
  }));

  // Provenance (?src=tiktok) rappelée dans les messages WhatsApp pendant toute la visite
  const SOURCES = {tiktok:'TikTok', facebook:'Facebook', instagram:'Instagram'};
  let source = SOURCES[new URLSearchParams(location.search).get('src')] || '';
  try{ if(source) sessionStorage.setItem('smed_src', source); else source = sessionStorage.getItem('smed_src')||''; }catch(e){}
  if(source) document.querySelectorAll('a[href^="https://wa.me/22394432150"]').forEach(a=>{
    const u = new URL(a.href);
    a.href = 'https://wa.me/22394432150?text='+encodeURIComponent('['+source+'] '+(u.searchParams.get('text')||'Bonjour Smedicalis, '));
  });
})();
