/* ============================================================
   BRIEF · Mockups — Helper partagé : animations, haptiques,
   nav active, modals, toasts, count-up, démos earn-credits.
   Tous les écrans incluent <script src="Brief_Mockup_shared.js" defer>.
   ============================================================ */
(function(){
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* haptique légère (mobile) — coupée si reduced-motion */
  function haptic(ms){ if(!RM && navigator.vibrate){ try{ navigator.vibrate(ms||12); }catch(e){} } }
  window.briefHaptic = haptic;

  /* toast global */
  let toastEl;
  function toast(msg){
    if(!toastEl){ toastEl=document.createElement('div'); toastEl.className='toast'; document.body.appendChild(toastEl); }
    toastEl.textContent=msg; toastEl.classList.add('show');
    clearTimeout(toastEl._t); toastEl._t=setTimeout(()=>toastEl.classList.remove('show'),1900);
  }
  window.briefToast = toast;

  /* count-up : <span data-countup="1240"> ; one-shot, format fr-FR */
  function countUp(el){
    const target = parseFloat(el.dataset.countup); if(isNaN(target)) return;
    if(RM){ el.textContent = target.toLocaleString('fr-FR'); return; }
    const dur=1100, t0=performance.now();
    (function step(t){
      const k=Math.min((t-t0)/dur,1); const e=1-Math.pow(1-k,3); // easeOutCubic
      el.textContent = Math.round(target*e).toLocaleString('fr-FR');
      if(k<1) requestAnimationFrame(step); else el.textContent=target.toLocaleString('fr-FR');
    })(t0);
  }

  /* incrémente la pill crédits (count-up + pop + glow) */
  function addCredits(n){
    const _r=document.querySelector('[data-net-ring]'); if(_r) briefRingPulse(_r,Math.max(1,Math.round(n/20)));
    const pill=document.querySelector('.credits-pill'); if(!pill) return;
    const amt=pill.querySelector('.amt');
    const cur=parseInt(((amt?amt.textContent:pill.textContent)||'').replace(/\D/g,''),10)||0;
    const end=cur+n; let v=cur;
    pill.classList.remove('pop1'); void pill.offsetWidth; pill.classList.add('pop1');
    pill.classList.add('earned'); setTimeout(()=>pill.classList.remove('earned'),700);
    const id=setInterval(()=>{ v++; if(amt) amt.textContent=v; if(v>=end) clearInterval(id); },36);
  }

  /* volée de pièces dorées qui flippent du centre vers le compteur (haut-droite) */
  function coinBurst(n){
    const pill=document.querySelector('.credits-pill');
    if(RM || !pill || !window.Element || !Element.prototype.animate){ addCredits(n); toast('+'+n+' crédits gagnés ✨'); haptic(22); return; }
    const pr=pill.getBoundingClientRect();
    const cx=innerWidth/2, cy=innerHeight/2;
    const dxE=(pr.left+pr.width/2)-cx, dyE=(pr.top+pr.height/2)-cy;
    const layer=document.createElement('div'); layer.className='coin-layer'; document.body.appendChild(layer);
    const N=Math.max(5,Math.min(12,Math.round(n/3)||5));
    const spread=Math.min(innerWidth*0.55,500);
    let last=null;
    for(let i=0;i<N;i++){
      const t=N>1?i/(N-1):.5;
      const dxS=(t-0.5)*spread, dyS=-30-Math.sin(t*Math.PI)*46;
      const coin=document.createElement('div'); coin.className='coin'; coin.innerHTML='<span class="cf"></span>';
      layer.appendChild(coin);
      last=coin.animate([
        {transform:'translate(0,0) scale(.2) rotateY(0deg)',opacity:0,offset:0},
        {transform:'translate('+dxS+'px,'+dyS+'px) scale(1.5) rotateY(180deg)',opacity:1,offset:.22},
        {transform:'translate('+(dxS*.9)+'px,'+(dyS-14)+'px) scale(1.75) rotateY(560deg)',opacity:1,offset:.50},
        {transform:'translate('+dxE+'px,'+dyE+'px) scale(.32) rotateY(1100deg)',opacity:1,offset:.94},
        {transform:'translate('+dxE+'px,'+dyE+'px) scale(.08) rotateY(1160deg)',opacity:0,offset:1}
      ],{duration:1300,delay:i*28,easing:'cubic-bezier(.45,0,.25,1)',fill:'forwards'});
    }
    setTimeout(()=>{ addCredits(n); haptic(18); },980);
    setTimeout(()=> toast('+'+n+' crédits gagnés ✨'),1040);
    if(last) last.onfinish=()=>layer.remove(); else setTimeout(()=>layer.remove(),1500);
  }
  window.briefCoinBurst=coinBurst;

  /* célébration de jalon débloqué : médaille qui surgit + flash + étincelles dorées */
  function briefCelebrate(src,title){
    haptic(30);
    if(RM || !document.body){ toast('🎉 '+(title||'Jalon débloqué')); return; }
    let sparks='';
    for(let i=0;i<14;i++){ const a=(i/14)*6.283, d=72+Math.random()*62;
      sparks+='<i style="--tx:'+Math.round(Math.cos(a)*d)+'px;--ty:'+Math.round(Math.sin(a)*d)+'px;--de:'+Math.round(Math.random()*150)+'ms"></i>'; }
    const ov=document.createElement('div'); ov.className='celebrate-ov';
    ov.innerHTML='<div class="celebrate-card"><div class="celebrate-medal">'+(src?'<img src="'+src+'" alt="">':'')+'<div class="celebrate-sparks">'+sparks+'</div></div>'
      +'<div class="celebrate-kicker">Jalon débloqué</div><div class="celebrate-title">'+(title||'')+'</div></div>';
    document.body.appendChild(ov);
    requestAnimationFrame(()=>ov.classList.add('show'));
    const close=()=>{ ov.classList.remove('show'); setTimeout(()=>ov.remove(),320); };
    ov.addEventListener('click',close); setTimeout(close,2800);
  }
  window.briefCelebrate=briefCelebrate;

  /* montée de palier métal (Bronze→Argent→Or→Platine) */
  function briefTierUp(name){
    haptic(30);
    if(RM || !document.body){ toast('🎉 Nouveau palier : '+name); return; }
    let s=''; for(let i=0;i<14;i++){ const a=(i/14)*6.283,d=72+Math.random()*62; s+='<i style="--tx:'+Math.round(Math.cos(a)*d)+'px;--ty:'+Math.round(Math.sin(a)*d)+'px;--de:'+Math.round(Math.random()*150)+'ms"></i>'; }
    const ov=document.createElement('div'); ov.className='celebrate-ov';
    const tc=/bronze/i.test(name)?'t-bronze':/argent/i.test(name)?'t-argent':/platine/i.test(name)?'t-platine':'t-or';
    ov.innerHTML='<div class="celebrate-card"><div class="celebrate-medal"><span class="tier-emblem '+tc+'">'+(name||'').charAt(0)+'</span><div class="celebrate-sparks">'+s+'</div></div><div class="celebrate-kicker">Nouveau palier</div><div class="celebrate-title">'+(name||'')+'</div></div>';
    document.body.appendChild(ov); requestAnimationFrame(()=>ov.classList.add('show'));
    const close=()=>{ ov.classList.remove('show'); setTimeout(()=>ov.remove(),320); }; ov.addEventListener('click',close); setTimeout(close,2800);
  }
  window.briefTierUp=briefTierUp;

  /* pulse + remplissage de l'anneau de netteté */
  function briefRingPulse(ring,add){
    if(!ring) return; add=add||2;
    if(!RM){ ring.classList.remove('ring-pulse'); void ring.offsetWidth; ring.classList.add('ring-pulse'); setTimeout(()=>ring.classList.remove('ring-pulse'),900); }
    const hasP=ring.style&&ring.style.getPropertyValue('--p')!=='';
    const pctEl=ring.querySelector('.pct')||ring.querySelector('b');
    if(pctEl){ const m=(pctEl.textContent||'').match(/(\d+)/); if(m){ const cur=parseInt(m[1],10),end=Math.min(100,cur+add); let v=cur;
      const id=setInterval(()=>{ v++; pctEl.textContent=pctEl.textContent.replace(/\d+/,v); if(hasP) ring.style.setProperty('--p',v); if(v>=end) clearInterval(id); },45);
    } }
    haptic(16);
  }
  window.briefRingPulse=briefRingPulse;

  /* réponse reçue à une candidature */
  function briefRespond(card){
    if(!card) return;
    card.classList.add('responded');
    if(!RM){ card.classList.remove('pop1'); void card.offsetWidth; card.classList.add('pop1'); }
    haptic(22); toast('🎉 Réponse reçue !');
  }
  window.briefRespond=briefRespond;

  /* ===== drawer (panneau latéral de détail, glisse depuis la droite) ===== */
  let drawerEls=null, drawerLastFocus=null;
  function buildDrawer(){
    if(drawerEls) return drawerEls;
    const bg=document.createElement('div'); bg.className='drawer-bg';
    const panel=document.createElement('aside'); panel.className='drawer';
    panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true'); panel.setAttribute('tabindex','-1');
    const titleId='drawer-title-'+Math.random().toString(36).slice(2,8);
    panel.innerHTML='<header class="drawer-head"><h3 class="drawer-title" id="'+titleId+'"></h3>'
      +'<button class="drawer-x" type="button" aria-label="Fermer"><i class="ph ph-x"></i></button></header>'
      +'<div class="drawer-body"></div><footer class="drawer-foot" hidden></footer>';
    panel.setAttribute('aria-labelledby',titleId);
    document.body.appendChild(bg); document.body.appendChild(panel);
    drawerEls={ bg, panel,
      title:panel.querySelector('.drawer-title'),
      body:panel.querySelector('.drawer-body'),
      foot:panel.querySelector('.drawer-foot'),
      close:panel.querySelector('.drawer-x') };
    bg.addEventListener('click',closeDrawer);
    drawerEls.close.addEventListener('click',closeDrawer);
    return drawerEls;
  }
  function openDrawer(opts){
    opts=opts||{};
    const d=buildDrawer();
    drawerLastFocus=document.activeElement;
    d.title.innerHTML=opts.title||'';
    d.body.innerHTML=opts.html||'';
    d.body.scrollTop=0;
    if(opts.footer){ d.foot.innerHTML=opts.footer; d.foot.hidden=false; }
    else{ d.foot.innerHTML=''; d.foot.hidden=true; }
    document.body.style.overflow='hidden';
    requestAnimationFrame(()=>{ d.bg.classList.add('show'); d.panel.classList.add('show'); });
    setTimeout(()=>{ try{ d.panel.focus(); }catch(e){} },RM?0:60);
    haptic(12);
  }
  window.briefDrawer=openDrawer;
  function closeDrawer(){
    if(!drawerEls||!drawerEls.panel.classList.contains('show')) return;
    drawerEls.bg.classList.remove('show'); drawerEls.panel.classList.remove('show');
    document.body.style.overflow='';
    const f=drawerLastFocus; drawerLastFocus=null;
    if(f&&f.focus){ try{ f.focus(); }catch(e){} }
    haptic(10);
  }
  window.briefCloseDrawer=closeDrawer;

  document.addEventListener('DOMContentLoaded', function(){
    /* nav active : body[data-page="01"] ↔ a[data-nav="01"] */
    const pg = document.body.dataset.page;
    if(pg) document.querySelectorAll('[data-nav]').forEach(a=>{ if(a.dataset.nav===pg) a.classList.add('active'); });

    /* count-up au load */
    document.querySelectorAll('[data-countup]').forEach(countUp);

    /* reveal au scroll */
    if(RM){ document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in')); }
    else{
      const io=new IntersectionObserver((es)=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }),{threshold:.12});
      document.querySelectorAll('.reveal').forEach(e=>io.observe(e));
    }

    /* haptique sur tout [data-haptic] + boutons primaires */
    document.addEventListener('click',e=>{ if(e.target.closest('[data-haptic],.btn-primary')) haptic(14); });

    /* menu mobile : [data-menu] toggle .side.open */
    document.querySelectorAll('[data-menu]').forEach(b=>b.addEventListener('click',()=>{ const s=document.querySelector('.side'); if(s) s.classList.toggle('open'); }));

    /* modals : [data-open="#id"] / [data-close] / clic backdrop */
    document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>{ const m=document.querySelector(b.dataset.open); if(m){ m.classList.add('show'); haptic(12);} }));
    document.querySelectorAll('.modal-bg').forEach(m=>m.addEventListener('click',e=>{ if(e.target===m||e.target.closest('[data-close]')) m.classList.remove('show'); }));

    /* drawer : un seul listener délégué — clic sur [data-drawer] ouvre le panneau.
       Contenu : élément ciblé par data-drawer="#id" (<template>/<div hidden>) OU data-drawer-body. */
    document.addEventListener('click',function(e){
      const trig=e.target.closest('[data-drawer]'); if(!trig) return;
      e.preventDefault();
      let html='';
      const sel=trig.getAttribute('data-drawer');
      if(sel&&sel.charAt(0)==='#'){
        const src=document.querySelector(sel);
        if(src){
          if(src.content){ const t=document.createElement('div'); t.appendChild(src.content.cloneNode(true)); html=t.innerHTML; } /* <template> */
          else html=src.innerHTML; /* <div hidden> */
        }
      }
      if(!html) html=trig.getAttribute('data-drawer-body')||'';
      openDrawer({ title:trig.getAttribute('data-drawer-title')||'', html:html, footer:trig.getAttribute('data-drawer-footer')||'' });
    });

    /* Échap ferme le drawer */
    document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeDrawer(); });

    /* tabs : [data-tab="x"] active ; [data-panel="x"] affiché */
    document.querySelectorAll('[data-tab]').forEach(t=>t.addEventListener('click',()=>{
      const g=t.dataset.tabgroup||''; const v=t.dataset.tab;
      document.querySelectorAll(`[data-tab]${g?`[data-tabgroup="${g}"]`:''}`).forEach(x=>x.classList.toggle('on',x===t));
      document.querySelectorAll(`[data-panel]${g?`[data-panelgroup="${g}"]`:''}`).forEach(p=>p.style.display = (p.dataset.panel===v?'':'none'));
      haptic(10);
    }));

    /* copier : [data-copy="texte"] */
    document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',()=>{
      const v=b.dataset.copy; (navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).catch(()=>{});
      toast('Lien copié'); haptic(14);
    }));

    /* earn-credits : [data-earn="20"] -> volée de pièces dorées vers le compteur */
    document.querySelectorAll('[data-earn]').forEach(b=>b.addEventListener('click',()=>{
      coinBurst(parseInt(b.dataset.earn,10)||0); haptic(22);
    }));

    /* célébrer un jalon : [data-celebrate] → médaille qui surgit + étincelles */
    document.querySelectorAll('[data-celebrate]').forEach(b=>b.addEventListener('click',()=>{
      const img=b.querySelector('img'), t=b.querySelector('.bt');
      briefCelebrate(img?img.getAttribute('src'):'', t?t.textContent.trim():'Jalon débloqué');
    }));

    /* GAGNER un jalon (simulation) : clic sur un jalon verrouillé → célébration + déblocage */
    document.querySelectorAll('[data-unlock]').forEach(b=>b.addEventListener('click',()=>{
      if(!b.classList.contains('locked')) return;
      const img=b.querySelector('img'), t=b.querySelector('.bt');
      briefCelebrate(img?img.getAttribute('src'):'', t?t.textContent.trim():'Jalon débloqué');
      setTimeout(()=>{ b.classList.remove('locked'); b.classList.add('unlocked');
        if(!b.querySelector('.ribbon')){ const r=document.createElement('span'); r.className='ribbon'; r.textContent='Débloqué'; b.prepend(r); }
        const c=b.querySelector('.cond'); if(c) c.remove();
        const bd=b.querySelector('.bd'); if(bd) bd.textContent='Débloqué à l’instant 🎉';
        b.classList.add('halo-burst'); setTimeout(function(){ b.classList.remove('halo-burst'); },2700);
      },520);
    }));

    /* montée de palier : [data-tierup="Limpide"] */
    document.querySelectorAll('[data-tierup]').forEach(b=>b.addEventListener('click',()=>briefTierUp(b.dataset.tierup)));

    /* réponse reçue : [data-respond="#id"] (sinon la carte ciblée elle-même) */
    document.querySelectorAll('[data-respond]').forEach(b=>b.addEventListener('click',()=>{ const s=b.getAttribute('data-respond'); briefRespond((s&&document.querySelector(s))||b); }));

    /* statut d'une candidature passé à « Réponse reçue » → mini-célébration */
    document.querySelectorAll('.cand .mover select').forEach(sel=>sel.addEventListener('change',()=>{
      if(sel.value==='reponse'){ const c=sel.closest('.cand'); if(c) briefRespond(c); }
    }));

    /* menu compte sur l'avatar (cercle CL) : Mon profil · Préférences · Se déconnecter */
    var av=document.querySelector('.avatar');
    if(av){
      av.style.cursor='pointer'; av.setAttribute('title','Ton compte');
      var menu=document.createElement('div'); menu.className='acct-menu';
      menu.innerHTML='<div class="acct-head"><span class="am-av">CL</span><span class="am-id"><b>Camille Laurent</b><i>camille@email.com</i></span></div>'
        +'<a href="Brief_Mockup_03_Profil.html"><i class="ph ph-user"></i>Mon profil</a>'
        +'<a href="Brief_Mockup_12_Preferences.html"><i class="ph ph-sliders-horizontal"></i>Préférences</a>'
        +'<div class="acct-sep"></div>'
        +'<a class="am-out" href="#" data-logout><i class="ph ph-sign-out"></i>Se déconnecter</a>';
      document.body.appendChild(menu);
      function place(){ var r=av.getBoundingClientRect(); menu.style.top=(r.bottom+10)+'px'; menu.style.right=Math.max(12,(window.innerWidth-r.right))+'px'; }
      av.addEventListener('click',function(e){ e.stopPropagation(); place(); menu.classList.toggle('show'); haptic(10); });
      document.addEventListener('click',function(){ menu.classList.remove('show'); });
      menu.addEventListener('click',function(e){ e.stopPropagation(); });
      menu.querySelector('[data-logout]').addEventListener('click',function(e){ e.preventDefault(); menu.classList.remove('show'); toast('Déconnexion…'); haptic(14); setTimeout(function(){ location.href='Brief_Mockup_07_LeadMagnet_Saisie.html'; },650); });
    }
  });
})();
