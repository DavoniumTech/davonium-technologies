(() => {
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const nav=$("#primary-nav"), toggle=$(".mobile-toggle");
  toggle?.addEventListener("click",()=>{const opened=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(opened));toggle.setAttribute("aria-label",opened?"Close navigation":"Open navigation");});
  $$(".primary-nav a").forEach(a=>a.addEventListener("click",()=>{nav?.classList.remove("open");toggle?.setAttribute("aria-expanded","false");}));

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
    if(choice==="custom")preferences.functional=!!$("#cookie-functional")?.checked;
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
