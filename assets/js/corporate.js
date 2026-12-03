
(() => {
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const nav=$("#primary-nav"), toggle=$(".mobile-toggle");
  toggle?.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Close navigation":"Open navigation")});
  const theme=$(".theme-toggle");
  const setTheme=(v)=>{document.documentElement.dataset.theme=v;try{localStorage.setItem("davonium-theme",v)}catch{};if(theme)theme.setAttribute("aria-label",v==="dark"?"Switch to light mode":"Switch to dark mode")};
  let saved="light";try{saved=localStorage.getItem("davonium-theme")||"light"}catch{};setTheme(saved);
  theme?.addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
  $$(".primary-nav a").forEach(a=>a.addEventListener("click",()=>nav?.classList.remove("open")));
  const banner=$("#cookie-banner"), key="davonium-cookie-choice";
  let choice=null;try{choice=localStorage.getItem(key)}catch{};if(banner&&!choice)banner.hidden=false;
  $$("[data-cookie-choice]").forEach(btn=>btn.addEventListener("click",()=>{const mode=btn.dataset.cookieChoice;try{localStorage.setItem(key,JSON.stringify({essential:true,analytics:mode==="accept",preferences:mode==="accept"}))}catch{};if(banner)banner.hidden=true}));
  const form=$("#enquiry-form");
  form?.addEventListener("submit",async e=>{
    e.preventDefault();const status=$("#enquiry-status");const submit=form.querySelector("button[type=submit]");
    if(!window.DAVONIUM_BACKEND){status.textContent="The enquiry service is not configured.";return}
    submit.disabled=true;status.textContent="Sending your enquiry securely…";
    const data=Object.fromEntries(new FormData(form).entries());
    data.privacy_consent=$("#privacy-consent").checked;data.marketing_opt_in=false;
    data.source_path=location.pathname;data.referrer=document.referrer||"";
    try{
      const response=await fetch(window.DAVONIUM_BACKEND.functionsBaseUrl+"/submit-enquiry",{method:"POST",headers:{"Content-Type":"application/json","apikey":window.DAVONIUM_BACKEND.publishableKey,"Authorization":"Bearer "+window.DAVONIUM_BACKEND.publishableKey},body:JSON.stringify(data)});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||"The enquiry could not be sent.");
      form.reset();status.textContent="Thank you. Your enquiry has been received. Our team will follow up using your preferred contact method.";
    }catch(err){status.textContent=err.message||"We could not send the enquiry. Please email support@davoniumtech.com."}
    finally{submit.disabled=false}
  });
})();
