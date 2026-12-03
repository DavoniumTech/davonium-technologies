
(() => {
  const cfg=window.DAVONIUM_BACKEND;if(!cfg)return;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const launch=el("button","support-launch");launch.type="button";launch.innerHTML='<span class="pulse"></span> Chat with support';
  const panel=el("section","support-panel");panel.setAttribute("aria-label","Davonium visitor support");panel.setAttribute("aria-live","polite");
  const head=el("header","support-head");const title=el("div");title.append(el("b","","Davonium Support"),el("small","","DVNM Bot · Company assistance only"));
  const close=el("button","support-close","×");close.type="button";close.setAttribute("aria-label","Close support chat");head.append(title,close);
  const privacy=el("div","support-privacy","Privacy: messages are not saved as chat history. Closing this panel clears the visible conversation.");
  const messages=el("div","support-messages");messages.setAttribute("role","log");messages.setAttribute("aria-live","polite");
  const form=el("form","support-form");const input=el("input");input.type="text";input.maxLength=1500;input.placeholder="Ask about Davonium…";input.setAttribute("aria-label","Your question");
  const send=el("button","","Send");send.type="submit";form.append(input,send);
  const foot=el("div","support-foot","For personal assistance: support@davoniumtech.com");
  panel.append(head,privacy,messages,form,foot);document.body.append(launch,panel);
  let busy=false;
  const bubble=(kind,text)=>{const n=el("div","support-msg "+kind);n.textContent=text;messages.append(n);messages.scrollTop=messages.scrollHeight;return n};
  const welcome=()=>bubble("bot","Hello! I’m DVNM Bot, Davonium Technologies’ company-support assistant. Ask me about our company, products, services, industry showcases or project enquiries.");
  welcome();
  const clear=()=>{messages.replaceChildren();welcome()};
  const open=()=>{panel.classList.add("open");launch.hidden=true;input.focus()};
  const shut=()=>{panel.classList.remove("open");launch.hidden=false;clear()};
  launch.addEventListener("click",open);close.addEventListener("click",shut);
  form.addEventListener("submit",async e=>{
    e.preventDefault();const question=input.value.trim();if(!question||busy)return;
    bubble("user",question);input.value="";busy=true;send.disabled=true;input.disabled=true;
    const typing=el("div","support-typing","DVNM Bot is preparing an answer…");messages.append(typing);messages.scrollTop=messages.scrollHeight;
    try{
      const response=await fetch(cfg.functionsBaseUrl+"/dvnm-bot",{method:"POST",headers:{"Content-Type":"application/json","apikey":cfg.publishableKey,"Authorization":"Bearer "+cfg.publishableKey},body:JSON.stringify({message:question})});
      const data=await response.json();typing.remove();
      if(!response.ok)throw new Error(data.error||"The support assistant is temporarily unavailable.");
      bubble("bot",data.answer||"I could not prepare an answer. Please email support@davoniumtech.com.");
    }catch(error){typing.remove();bubble("bot",(error.message||"The assistant is unavailable.")+" You can contact support@davoniumtech.com.");}
    finally{busy=false;send.disabled=false;input.disabled=false;input.focus()}
  });
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&panel.classList.contains("open"))shut()});
})();
