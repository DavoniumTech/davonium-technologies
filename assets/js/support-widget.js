(() => {
  const cfg = window.DAVONIUM_BACKEND;
  if (!cfg) return;
  const el = (tag, cls, text) => { const n=document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=text; return n; };
  const launch=el("button","support-launch");
  launch.type="button"; launch.setAttribute("aria-haspopup","dialog"); launch.setAttribute("aria-controls","dvnm-chat");
  launch.innerHTML='<span class="brand-logo small support-launch-mark" aria-hidden="true"></span><span>Chat with support</span><span class="support-launch-arrow" aria-hidden="true">↗</span>';
  const overlay=el("div","support-overlay"); overlay.id="dvnm-chat"; overlay.setAttribute("aria-hidden","true");
  const panel=el("section","support-panel"); panel.setAttribute("role","dialog"); panel.setAttribute("aria-modal","true"); panel.setAttribute("aria-labelledby","dvnm-chat-title");
  const head=el("header","support-head"), identity=el("div","support-identity"), actions=el("div","support-head-actions");
  identity.innerHTML='<span class="brand-logo small" aria-hidden="true"></span><span><b id="dvnm-chat-title">Davonium Support</b><small>DVNM Bot · Company assistance</small></span>';
  const clear=el("button","support-clear","New chat"); clear.type="button";
  const close=el("button","support-close","×"); close.type="button"; close.setAttribute("aria-label","Close support chat");
  actions.append(clear,close); head.append(identity,actions);
  const notice=el("div","support-notice","I can help with Davonium Technologies, our products, services and project enquiries. I’m not a general-purpose assistant.");
  const messages=el("div","support-messages"); messages.setAttribute("role","log"); messages.setAttribute("aria-live","polite"); messages.setAttribute("aria-relevant","additions text");
  const form=el("form","support-form"), inputWrap=el("div","support-input-wrap");
  const input=el("textarea","support-input"); input.rows=1; input.maxLength=1500; input.placeholder="Message Davonium Support…"; input.setAttribute("aria-label","Your message");
  const send=el("button","support-send"); send.type="submit"; send.setAttribute("aria-label","Send message"); send.innerHTML='<span>Send</span><span aria-hidden="true">↑</span>';
  inputWrap.append(input,send); form.append(inputWrap,el("div","support-composer-note","Text support · Closing the chat clears this conversation"));
  const foot=el("div","support-foot"); foot.innerHTML='Need a person? <a href="mailto:support@davoniumtech.com">support@davoniumtech.com</a>';
  const suggestions=el("div","support-suggestions");
  ["What does Davonium do?","Tell me about your products","What services do you offer?","How do I start a project?"].forEach(q=>{const b=el("button","support-suggestion",q);b.type="button";b.addEventListener("click",()=>{input.value=q;form.requestSubmit()});suggestions.append(b)});
  panel.append(head,notice,suggestions,messages,form,foot); overlay.append(panel); document.body.append(launch,overlay);
  let busy=false, history=[], previousFocus=null, controller=null;
  const bubble=(kind,text)=>{
    const wrap=el("article","support-message "+kind), body=el("div","support-bubble",text);
    if(kind==="bot") wrap.append(el("span","brand-logo small support-avatar"),body); else wrap.append(body);
    messages.append(wrap); messages.scrollTop=messages.scrollHeight; return wrap;
  };
  const welcome=()=>bubble("bot","Hello! I’m DVNM Bot, the Davonium Technologies support assistant. What would you like to know about our company, products or services?");
  const reset=()=>{history=[];messages.replaceChildren();suggestions.hidden=false;welcome();};
  const open=()=>{previousFocus=document.activeElement;overlay.classList.add("open");overlay.setAttribute("aria-hidden","false");document.body.classList.add("chat-open");launch.hidden=true;input.focus();};
  const shut=()=>{if(controller)controller.abort();controller=null;setBusy(false);overlay.classList.remove("open");overlay.setAttribute("aria-hidden","true");document.body.classList.remove("chat-open");launch.hidden=false;reset();if(previousFocus&&previousFocus.focus)previousFocus.focus();};
  const setBusy=v=>{busy=v;input.disabled=v;send.disabled=v;clear.disabled=v;panel.classList.toggle("is-thinking",v);};
  const thinking=()=>{const n=el("article","support-message bot support-thinking");n.innerHTML='<span class="brand-logo small support-avatar"></span><span class="thinking-orb" aria-hidden="true"><i></i><i></i><i></i></span><span class="thinking-label">DVNM Bot is thinking</span>';messages.append(n);messages.scrollTop=messages.scrollHeight;return n;};
  welcome(); launch.addEventListener("click",open); close.addEventListener("click",shut); clear.addEventListener("click",reset);
  overlay.addEventListener("click",e=>{if(e.target===overlay)shut();});
  input.addEventListener("input",()=>{input.style.height="auto";input.style.height=Math.min(input.scrollHeight,150)+"px";});
  input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
  document.addEventListener("keydown",e=>{if(!overlay.classList.contains("open"))return;if(e.key==="Escape"){shut();return;}if(e.key==="Tab"){const items=[...panel.querySelectorAll("button:not(:disabled),textarea,a[href]")].filter(x=>!x.hidden);if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus();}}});
  form.addEventListener("submit",async e=>{
    e.preventDefault();const question=input.value.trim();if(!question||busy)return;
    suggestions.hidden=true;const priorHistory=history.slice(-8);bubble("user",question);history.push({role:"user",content:question});input.value="";input.style.height="auto";setBusy(true);const wait=thinking();
    try{
      controller=new AbortController();
      const response=await fetch(cfg.functionsBaseUrl+"/dvnm-bot",{method:"POST",signal:controller.signal,headers:{"Content-Type":"application/json","apikey":cfg.publishableKey,"Authorization":"Bearer "+cfg.publishableKey},body:JSON.stringify({message:question,history:priorHistory})});
      const data=await response.json();wait.remove();if(!response.ok)throw new Error(data.error||"The support assistant is temporarily unavailable.");
      const answer=data.answer||"I could not prepare an answer. Please email support@davoniumtech.com.";bubble("bot",answer);history.push({role:"assistant",content:answer});
    }catch(error){wait.remove();if(error.name!=="AbortError"){const message=!navigator.onLine?"You appear to be offline. Reconnect to use live support, or email support@davoniumtech.com.":(error.message||"The assistant is unavailable.")+" You can contact support@davoniumtech.com.";bubble("bot",message);history.push({role:"assistant",content:message});}}
    finally{controller=null;setBusy(false);if(overlay.classList.contains("open"))input.focus();}
  });
})();
