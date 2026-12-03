(() => {
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const nav=$("#primary-nav"), toggle=$(".mobile-toggle");
  const isPricingPage=/\/pricing\.html$/.test(location.pathname);
  const installParticleField=()=>{
    if(document.getElementById("dvnm-particle-field")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const canvas=document.createElement("canvas");canvas.id="dvnm-particle-field";canvas.setAttribute("aria-hidden","true");
    Object.assign(canvas.style,{position:"fixed",inset:"0",width:"100%",height:"100%",pointerEvents:"none",zIndex:"0",opacity:document.documentElement.dataset.theme==="dark"?"0.68":"0.32"});
    document.body.prepend(canvas);const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)return;
    let w=0,h=0,dpr=1,last=0,particles=[];
    const resize=()=>{dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);const n=Math.min(92,Math.max(34,Math.round(w*h/16500)));particles=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:2.65+Math.random()*2.35,vx:(Math.random()-.5)*.15,vy:-.07-Math.random()*.16,a:.26+Math.random()*.42,p:Math.random()*6.28}));};
    const draw=t=>{if(document.hidden){last=t;requestAnimationFrame(draw);return;}if(t-last<32){requestAnimationFrame(draw);return;}last=t;ctx.clearRect(0,0,w,h);const dark=document.documentElement.dataset.theme==="dark",dot=dark?"116,202,255":"37,117,201",line=dark?"85,181,255":"65,143,207";
      for(let i=0;i<particles.length;i++){const p=particles[i];p.x+=p.vx;p.y+=p.vy;if(p.y<-8){p.y=h+8;p.x=Math.random()*w;}if(p.x<-8)p.x=w+8;if(p.x>w+8)p.x=-8;p.p+=.012;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle="rgba("+dot+","+(p.a*(.72+.28*Math.sin(p.p)))+")";ctx.shadowColor="rgba("+dot+",.65)";ctx.shadowBlur=8;ctx.fill();ctx.shadowBlur=0;
      for(let j=i+1;j<particles.length;j++){const q=particles[j],d=Math.hypot(p.x-q.x,p.y-q.y);if(d<100){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle="rgba("+line+","+(1-d/100)*(dark?.12:.05)+")";ctx.lineWidth=.6;ctx.stroke();}}}requestAnimationFrame(draw);};
    resize();addEventListener("resize",resize,{passive:true});requestAnimationFrame(draw);
  };if(!isPricingPage)installParticleField();
  const qr=$(".site-footer .footer-qr");if(qr){const section=document.createElement("section");section.className="qr-showcase";section.setAttribute("aria-labelledby","qr-showcase-title");section.innerHTML='<div class="wrap qr-showcase-inner"><div class="qr-showcase-copy"><span class="eyebrow">DAVONIUM · SCAN & CONNECT</span><h2 id="qr-showcase-title">One scan brings you to Davonium.</h2><p>Open your phone camera or QR scanner and point it at the code. The complete Davonium website is one scan away.</p><a class="text-link" href="https://www.davoniumtech.com/">Open the website now →</a></div><div class="qr-showcase-code"><span class="qr-scan-label">SCAN TO VISIT</span></div></div>';section.querySelector(".qr-showcase-code").append(qr);document.querySelector(".site-footer")?.before(section);}
  const reject=$('[data-cookie-choice="reject"]'),agree=$('[data-cookie-choice="accept"]');if(reject)reject.textContent="Reject";if(agree)agree.textContent="Agree";$('[data-cookie-choice="custom"]')?.remove();
  const setMenu=open=>{if(!nav||!toggle)return;nav.classList.toggle("open",open);toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Close navigation":"Open navigation");toggle.textContent=open?"×":"☰";};
  toggle?.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();setMenu(!nav.classList.contains("open"));});
  nav?.addEventListener("click",e=>{if(e.target.closest("a"))setMenu(false);});
  document.addEventListener("click",e=>{if(nav?.classList.contains("open")&&!nav.contains(e.target)&&!toggle?.contains(e.target))setMenu(false);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav?.classList.contains("open")){setMenu(false);toggle?.focus();}});

  // Make linked service, product and industry cards behave like their primary action.
  const actionableCards=[...document.querySelectorAll(".card,.industry-card,.detail-card,[class*=\"-card\"],.pro-service,.pro-discipline-card")];
  const primaryCardLink=card=>[...card.querySelectorAll("a[href]")].find(link=>{
    const href=link.getAttribute("href");
    return href&&href!=="#"&&!href.startsWith("javascript:");
  });
  actionableCards.forEach(card=>{
    const link=primaryCardLink(card);
    if(!link)return;
    card.dataset.cardAction="true";
    card.tabIndex=0;
    const heading=card.querySelector("h2,h3,h4,b");
    if(heading&&!card.hasAttribute("aria-label"))card.setAttribute("aria-label","Open "+heading.textContent.trim());
  });
  document.addEventListener("click",event=>{
    const card=event.target.closest("[data-card-action]");
    if(!card||event.target.closest("a,button,input,select,textarea,summary,label"))return;
    primaryCardLink(card)?.click();
  });
  document.addEventListener("keydown",event=>{
    if((event.key==="Enter"||event.key===" ")&&event.target.matches("[data-card-action]")){
      event.preventDefault();primaryCardLink(event.target)?.click();
    }
  });

  // Lightweight, one-time reveal for a calmer sense of depth while scrolling.
  if(!isPricingPage&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&"IntersectionObserver" in window){
    const revealTargets=$$(".section,.page-hero,.industry-entry-panel,.cta-band,.pro-section");
    revealTargets.forEach(node=>node.classList.add("dvnm-reveal"));
    const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");revealObserver.unobserve(entry.target);}}),{threshold:.08,rootMargin:"0px 0px -35px 0px"});
    revealTargets.forEach(node=>revealObserver.observe(node));
  }
  const banner=$("#cookie-banner"), prefsKey="davonium-storage-preferences";
  const readPrefs=()=>{try{return JSON.parse(localStorage.getItem(prefsKey)||"null")}catch{return null}};
  let preferences=readPrefs();
  const theme=$(".theme-toggle");
  const applyTheme=value=>{
    const next=value==="dark"?"dark":"light";
    document.documentElement.dataset.theme=next;
    const particleCanvas=document.getElementById("dvnm-particle-field");if(particleCanvas)particleCanvas.style.opacity=next==="dark"?"0.68":"0.32";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content",next==="dark"?"#09172b":"#f7f9fd");
    if(theme){
      theme.setAttribute("aria-label",next==="dark"?"Switch to light mode":"Switch to dark mode");
      theme.setAttribute("aria-pressed",String(next==="dark"));
      theme.setAttribute("title",next==="dark"?"Switch to light mode":"Switch to dark mode");
      theme.textContent=next==="dark"?"☀":"☾";
    }
    try{localStorage.setItem("davonium-theme",next)}catch{}
  };
  let initialTheme="light";
  try{initialTheme=localStorage.getItem("davonium-theme")==="dark"?"dark":"light"}catch{}
  applyTheme(initialTheme);
  theme?.addEventListener("click",()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));

  const fillPrefs=()=>{
    const functional=$("#cookie-functional"),analytics=$("#cookie-analytics"),marketing=$("#cookie-marketing");
    if(functional)functional.checked=!!preferences?.functional;
    if(analytics)analytics.checked=false;
    if(marketing)marketing.checked=false;
  };
  const openPrefs=()=>{
    if(!banner)return;
    fillPrefs();banner.hidden=false;banner.setAttribute("aria-hidden","false");
    $("#cookie-save")?.focus();
  };
  const closePrefs=()=>{if(banner){banner.hidden=true;banner.setAttribute("aria-hidden","true")}};
  if(banner&&!preferences){openPrefs();}
  $$(".cookie-reopen,[data-open-cookie-settings]").forEach(link=>link.addEventListener("click",e=>{e.preventDefault();openPrefs()}));
  $$("[data-cookie-choice]").forEach(button=>button.addEventListener("click",()=>{
    const choice=button.dataset.cookieChoice;
    preferences={essential:true,functional:choice==="accept"||choice==="custom",analytics:false,marketing:false,updatedAt:new Date().toISOString()};
    if(choice==="accept")preferences.functional=!!$("#cookie-functional")?.checked;
    try{localStorage.setItem(prefsKey,JSON.stringify(preferences))}catch{}
    applyTheme(document.documentElement.dataset.theme);
    closePrefs();
  }));

  const form=$("#enquiry-form");
  form?.addEventListener("submit",async e=>{
    e.preventDefault();const status=$("#enquiry-status"),submit=form.querySelector("button[type=submit]");
    if(!window.DAVONIUM_BACKEND){status.textContent="The enquiry service is not configured.";return}
    submit.disabled=true;form.setAttribute("aria-busy","true");submit.dataset.originalLabel=submit.textContent;submit.textContent="Sending…";status.textContent="Sending your enquiry securely…";
    const data=Object.fromEntries(new FormData(form).entries());
    data.privacy_consent=$("#privacy-consent")?.checked||false;data.marketing_opt_in=false;
    data.source_path=location.pathname;data.referrer=document.referrer||"";
    try{
      const response=await fetch(window.DAVONIUM_BACKEND.functionsBaseUrl+"/submit-enquiry",{method:"POST",headers:{"Content-Type":"application/json","apikey":window.DAVONIUM_BACKEND.publishableKey,"Authorization":"Bearer "+window.DAVONIUM_BACKEND.publishableKey},body:JSON.stringify(data)});
      const result=await response.json();if(!response.ok)throw new Error(result.error||"The enquiry could not be sent.");
      form.reset();status.textContent="Thank you. Your enquiry has been received. Our team will follow up using your preferred contact method.";
    }catch(err){status.textContent=!navigator.onLine?"You appear to be offline. Your details are still in this form. Reconnect and send again, or email support@davoniumtech.com.":(err.message||"We could not send the enquiry. Your details remain in the form. Please email support@davoniumtech.com if the issue continues.")}
    finally{form.removeAttribute("aria-busy");submit.disabled=false;submit.textContent=submit.dataset.originalLabel||"Send enquiry →";}
  });
})();
