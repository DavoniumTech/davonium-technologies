(() => {
  "use strict";
  const cfg=window.DAVONIUM_BACKEND;
  if(!cfg||document.getElementById("dvnm-chat"))return;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const button=(label,cls)=>{const b=el("button",cls,label);b.type="button";return b};
  const launcher=button("","support-launch");
  launcher.setAttribute("aria-label","Open Davonium company support chat");
  launcher.innerHTML='<span class="support-launch-mark" aria-hidden="true">D</span><span>Chat with support</span><span class="support-launch-arrow" aria-hidden="true">↗</span>';
  const panel=el("section","support-panel");
  panel.id="dvnm-chat";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");
  panel.setAttribute("aria-labelledby","dvnm-chat-title");panel.setAttribute("aria-hidden","true");
  const head=el("header","support-head");
  const identity=el("div","support-identity");
  const mark=el("span","support-brand-mark");mark.setAttribute("aria-hidden","true");mark.textContent="D";
  const heading=el("div","support-heading");heading.append(el("b","","Davonium Support"),el("small","","DVNM Bot · Company assistance"));
  identity.append(mark,heading);
  const headActions=el("div","support-head-actions");
  const clear=button("New chat","support-clear");clear.setAttribute("aria-label","Start a new chat");
  const close=button("×","support-close");close.setAttribute("aria-label","Close chat");
  headActions.append(clear,close);head.append(identity,headActions);
  const intro=el("div","support-intro");
  intro.innerHTML='<span class="support-intro-kicker">HOW CAN WE HELP?</span><h2 id="dvnm-chat-title">A clearer answer starts here.</h2><p>Ask about Davonium, our products, services or starting a project. This assistant is dedicated to company support.</p>';
  const messages=el("div","support-messages");messages.setAttribute("role","log");messages.setAttribute("aria-live","polite");messages.setAttribute("aria-relevant","additions text");
  const suggestions=el("div","support-suggestions");
  ["What does Davonium do?","Tell me about your products","What services do you offer?","How do I start a project?"].forEach(q=>{const b=button(q,"support-suggestion");b.addEventListener("click",()=>sendQuestion(q));suggestions.append(b)});
  const form=el("form","support-form");
  const input=el("textarea","");input.rows=1;input.maxLength=1500;input.placeholder="Message Davonium Support…";input.setAttribute("aria-label","Write your message");input.autocomplete="off";
  const controls=el("div","support-input-actions");
  const hint=el("span","support-input-hint","Enter to send · Shift + Enter for a new line");
  const send=el("button","support-send","Send ↑");send.type="submit";controls.append(hint,send);form.append(input,controls);
  const foot=el("div","support-foot");
  foot.append(el("span","","Messages are not saved as chat history."),el("a","","Email the team ↗"));
  foot.querySelector("a").href="mailto:support@davoniumtech.com";
  panel.append(head,intro,messages,suggestions,form,foot);
  document.body.append(launcher,panel);
  let busy=false,controller=null,previousFocus=null;
  const scroll=()=>{messages.scrollTop=messages.scrollHeight};
  function bubble(kind,text){const wrap=el("article","support-message "+kind);const label=el("span","support-message-label",kind==="user"?"You":"DVNM BOT");const body=el("p","support-message-body",text);wrap.append(label,body);messages.append(wrap);scroll();return wrap}
  function welcome(){messages.replaceChildren();bubble("bot","Hello. I’m DVNM Bot, the Davonium Technologies company-support assistant. I can help you understand our products and services, find the right page, or prepare a project enquiry.");}
  function open(){previousFocus=document.activeElement;panel.classList.add("open");panel.setAttribute("aria-hidden","false");document.body.classList.add("chat-open");launcher.hidden=true;input.focus()}
  function shut(){if(busy&&controller)controller.abort();busy=false;panel.classList.remove("open");panel.setAttribute("aria-hidden","true");document.body.classList.remove("chat-open");launcher.hidden=false;welcome();if(previousFocus&&previousFocus.focus)previousFocus.focus();else launcher.focus()}
  function setBusy(v){busy=v;send.disabled=v;input.disabled=v;clear.disabled=v;panel.classList.toggle("is-thinking",v)}
  async function sendQuestion(raw){
    const question=String(raw||"").trim();if(!question||busy)return;
    suggestions.hidden=true;bubble("user",question);input.value="";input.style.height="auto";setBusy(true);
    const typing=el("article","support-message bot support-thinking");
    typing.innerHTML='<span class="support-message-label">DVNM BOT</span><span class="thinking-orb" aria-hidden="true"><i></i><i></i><i></i></span><span class="thinking-copy">Thinking through your question</span><span class="thinking-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
    messages.append(typing);scroll();
    controller=new AbortController();
    try{
      const response=await fetch(cfg.functionsBaseUrl+"/dvnm-bot",{method:"POST",signal:controller.signal,headers:{"Content-Type":"application/json","apikey":cfg.publishableKey,"Authorization":"Bearer "+cfg.publishableKey},body:JSON.stringify({message:question})});
      let data={};try{data=await response.json()}catch{}
      typing.remove();
      if(!response.ok){const err=new Error(data.error||"The assistant could not complete that request.");err.status=response.status;throw err}
      bubble("bot",data.answer||"I couldn't prepare a reliable answer. Please email support@davoniumtech.com.");
    }catch(error){
      typing.remove();
      if(error.name==="AbortError"){bubble("bot","I stopped that response. You can send another question whenever you're ready.");}
      else if(error.status===429){bubble("bot",(error.message||"The assistant is receiving too many requests.")+" You can continue by emailing support@davoniumtech.com.");}
      else if(!navigator.onLine){bubble("bot","You appear to be offline. The chat needs an internet connection to reach Davonium's support service. Your message has not been saved. Please reconnect and try again, or email support@davoniumtech.com.");}
      else{bubble("bot",(error.message||"The assistant is temporarily unavailable.")+" Please try again later or email support@davoniumtech.com.");}
    }finally{controller=null;setBusy(false);input.focus()}
  }
  launcher.addEventListener("click",open);close.addEventListener("click",shut);clear.addEventListener("click",()=>{if(!busy)welcome()});
  form.addEventListener("submit",e=>{e.preventDefault();sendQuestion(input.value)});
  input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit()}});
  input.addEventListener("input",()=>{input.style.height="auto";input.style.height=Math.min(input.scrollHeight,132)+"px"});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&panel.classList.contains("open"))shut();if(e.key==="Tab"&&panel.classList.contains("open")){const items=[...panel.querySelectorAll("button:not(:disabled),textarea,a[href]")].filter(x=>!x.hidden);if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}}});
  welcome();
})();