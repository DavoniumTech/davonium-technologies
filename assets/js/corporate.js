(() => {
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const nav=$("#primary-nav"), toggle=$(".mobile-toggle");
  // Keep every internal footer/navigation destination on the canonical HTTPS host.
  // This also prevents relative footer links from resolving inside nested Docs folders.
  const canonicalHost="www.davoniumtech.com";
  document.querySelectorAll(".site-footer a[href], #primary-nav a[href], .site-header a[href]").forEach(anchor=>{
    const raw=anchor.getAttribute("href");
    if(!raw||raw.startsWith("#")||/^(?:mailto:|tel:|sms:|javascript:|data:)/i.test(raw))return;
    try{
      const target=new URL(raw,window.location.href);
      const localHost=target.hostname===window.location.hostname||target.hostname==="davoniumtech.com"||target.hostname===canonicalHost;
      if(!localHost)return;
      target.protocol="https:";
      target.hostname=canonicalHost;
      target.port="";
      anchor.href=target.href;
    }catch(_){}
  });
  // Shared, crawlable entry points for the official company profile PDF and document studio.
  if(nav){
    const pdfHref="/company-profile.html";
    if(!nav.querySelector('a[href="'+pdfHref+'"]')){
      const a=document.createElement("a");a.href=pdfHref;a.textContent="Company Profile · 10 pages";a.setAttribute("aria-label","View the 10-page Davonium Technologies company profile and save it as PDF");
      const showcase=[...nav.querySelectorAll("a[href]")].find(x=>/showcase/i.test(x.textContent)||/showcase/i.test(x.getAttribute("href")||""));
      if(showcase)showcase.after(a);else nav.insertBefore(a,nav.querySelector(".nav-actions"));
    }
    if(!nav.querySelector('a[href="/pdf-solutions.html"]')){
      const a=document.createElement("a");a.href="/pdf-solutions.html";a.textContent="PDF Solutions";
      const showcase=[...nav.querySelectorAll("a[href]")].find(x=>/showcase/i.test(x.textContent)||/showcase/i.test(x.getAttribute("href")||""));
      const pdf=[...nav.querySelectorAll("a[href]")].find(x=>x.href===location.origin+pdfHref);
      if(pdf)pdf.after(a);else if(showcase)showcase.after(a);else nav.insertBefore(a,nav.querySelector(".nav-actions"));
    }
  }
  document.querySelectorAll(".site-footer .footer-grid").forEach(grid=>{
    if(!grid.querySelector(".footer-pdf-resources")){
      const col=document.createElement("div");col.className="footer-col footer-pdf-resources";
      col.innerHTML='<b>PDF & Documents</b><a href="/company-profile.html">Company Profile · 10 pages</a><a href="/pdf-solutions.html">PDF design services</a>';
      grid.append(col);
    }
  });
  const isPricingPage=/\/pricing\.html$/.test(location.pathname);
  // Decorative motion is CSS-only: no full-screen canvas or per-frame particle loop.
  
  const qr=$(".site-footer .footer-qr");if(qr){const section=document.createElement("section");section.className="qr-showcase";section.setAttribute("aria-labelledby","qr-showcase-title");section.innerHTML='<div class="wrap qr-showcase-inner"><div class="qr-showcase-copy"><span class="eyebrow">DAVONIUM · SCAN & CONNECT</span><h2 id="qr-showcase-title">One scan brings you to Davonium.</h2><p>Open your phone camera or QR scanner and point it at the code. The complete Davonium website is one scan away.</p><a class="text-link" href="https://www.davoniumtech.com/">Open the website now →</a></div><div class="qr-showcase-code"><span class="qr-scan-label">SCAN TO VISIT</span></div></div>';section.querySelector(".qr-showcase-code").append(qr);document.querySelector(".site-footer")?.before(section);}
  // Keep the official company email visible in every shared footer.
  document.querySelectorAll(".site-footer .footer-contact-lines").forEach(lines=>{
    if(!lines.querySelector('a[href="mailto:support@davoniumtech.com"]')){
      const email=document.createElement("a");email.href="mailto:support@davoniumtech.com";email.textContent="Email · support@davoniumtech.com";lines.prepend(email);
    }
  });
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

  // All page content is rendered immediately. Avoid scroll-triggered hidden sections.
  const banner=$("#cookie-banner"), prefsKey="davonium-storage-preferences";
  const readPrefs=()=>{try{return JSON.parse(localStorage.getItem(prefsKey)||"null")}catch{return null}};
  let preferences=readPrefs();
  const theme=$(".theme-toggle");
  const applyTheme=value=>{
    const next=value==="dark"?"dark":"light";
    document.documentElement.dataset.theme=next;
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
