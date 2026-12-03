(() => {
  const cfg = window.DAVONIUM_BACKEND;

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
  const contactLinks=()=>{const card=el("div","support-contact-card");[["Email","support@davoniumtech.com","mailto:support@davoniumtech.com"],["WhatsApp","+234 802 202 7903","https://wa.me/2348022027903"],["Call","+234 707 260 4426","tel:+2347072604426"]].forEach(([label,value,href])=>{const link=el("a","support-contact-link");link.href=href;link.textContent=label+" · "+value;if(href.startsWith("https:")){link.target="_blank";link.rel="noopener noreferrer"}card.append(link)});return card;};
  const appendLinkedText=(node,text)=>{const re=/(https?:\/\/[^\s]+|support@davoniumtech\.com)/gi;let pos=0,m;while((m=re.exec(text))){if(m.index>pos)node.append(document.createTextNode(text.slice(pos,m.index)));const a=el("a");a.textContent=m[0];a.href=m[0].startsWith("http")?m[0]:"mailto:"+m[0];if(m[0].startsWith("http")){a.target="_blank";a.rel="noopener noreferrer"}node.append(a);pos=re.lastIndex;}if(pos<text.length)node.append(document.createTextNode(text.slice(pos)));};
  const bubble=(kind,text)=>{const wrap=el("article","support-message "+kind),body=el("div","support-bubble");if(kind==="bot"){wrap.append(el("span","brand-logo small support-avatar"));appendLinkedText(body,text);wrap.append(body,contactLinks());}else{body.textContent=text;wrap.append(body);}messages.append(wrap);messages.scrollTop=messages.scrollHeight;return wrap;};
  const localAnswer=question=>{const q=question.toLowerCase();
    if(/who are you|what is davonium|what does davonium|about davonium|company/.test(q))return "Davonium Technologies designs and develops useful digital products, websites, web applications, mobile applications and practical business software. Our approach starts with user needs, then moves through scope, design, engineering, testing and handover. Company overview: https://www.davoniumtech.com/docs/guides/company-overview.html.";
    if(/product|marvel|ready2go|tradeflow|lecturnex/.test(q))return "Our product family includes Marvel Chat (communication), Ready2Go Learning (student learning and exam practice), DVNM TradeFlow (wholesale and distribution workflows) and LecturNex (lecturer-focused education). Their public development stages differ. Details: https://www.davoniumtech.com/products.html.";
    if(/service|website|web app|mobile app|software|development/.test(q))return "Davonium works on business websites, digital product experiences, catalogues and ordering, booking workflows, business operations tools, custom web applications, mobile application projects, redesigns and integrations. Service details: https://www.davoniumtech.com/services.html.";
    if(/price|pricing|cost|how much|quotation|quote/.test(q))return "Davonium publishes starting prices in Nigerian naira and US dollars. Figures are scope-dependent starting points, not automatic fixed quotations. Compare the tables: https://www.davoniumtech.com/pricing.html.";
    if(/start|project|enquir|hire|work with/.test(q))return "To start a project, describe the problem, intended users, desired outcome and the features that matter first. You do not need a complete technical specification. Start here: https://www.davoniumtech.com/contact.html.";
    if(/hospitality|restaurant|industry|showcase|real estate|retail/.test(q))return "Davonium is developing five industry showcase directions: Real Estate, Education, Hospitality, Retail & Commerce, and Professional Services. Hospitality is the featured experience at present. Explore: https://www.davoniumtech.com/showcase.html.";
    if(/documentation|docs|guide|knowledge/.test(q))return "The Davonium documentation covers the company, project preparation, services and scope, product status, security and privacy, website quality, support and installation. Browse: https://www.davoniumtech.com/docs/.";
    if(/mission|purpose|values|approach/.test(q))return "Davonium's approach is to turn ideas into useful digital experiences through clear scope, thoughtful design, responsible engineering and practical delivery. We focus on useful technology built with care.";
    if(/where.*based|location|country|international|global|africa/.test(q))return "Davonium Technologies has a Nigerian operating context and a global outlook. The website describes its products and services for people and organisations worldwide. For a specific engagement, contact the team to discuss your location and requirements.";
    if(/offline|daily limit|usage limit|ai limit|bot limit/.test(q))return "When the live AI service is unavailable or its usage allowance is reached, DVNM Bot can still answer common company questions from its built-in offline guide. Questions outside that guide need the live service or a direct team response.";
    if(/general assistant|general purpose|chatgpt|what can you do/.test(q))return "DVNM Bot is designed for assistance with Davonium Technologies only. It helps visitors understand the company, products, services, pricing, project enquiries, industry showcases and documentation. It is not a general-purpose chatbot.";
    if(/privacy|data|store|save.*chat|conversation|messages/.test(q))return "The DVNM Bot website chat is designed as a support channel and does not save the visitor conversation transcript in the website interface. Do not send passwords, one-time codes, payment credentials or sensitive identity information in chat.";
    if(/payment|pay|bank|transfer|deposit|invoice/.test(q))return "Payment arrangements are confirmed in the written project quotation or invoice. Do not send card details, passwords or one-time codes through the website chat. Ask the Davonium team for approved payment instructions for your project.";
    if(/contact|email|phone|whatsapp|call|human|person|support/.test(q))return "You can reach the Davonium team through any of the three direct contact options shown below. For project enquiries, include a short description of the outcome you need.";
    return "I can answer common Davonium questions about the company, mission, products, services, pricing, project process, locations served, privacy, payments, industry showcases and documentation using this built-in offline guide. I do not have a verified offline answer to that particular question, so please use one of the direct support contacts below.";
  };
  const welcome=()=>bubble("bot","Hello! I’m DVNM Bot, the Davonium Technologies company support assistant. I can answer common questions about our company, products, services, pricing, project enquiries, industry showcases and documentation. What would you like to know?");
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
      if(!cfg?.functionsBaseUrl||!cfg?.publishableKey)throw new Error("Live support is not configured.");
      const response=await fetch(cfg.functionsBaseUrl+"/dvnm-bot",{method:"POST",signal:controller.signal,headers:{"Content-Type":"application/json","apikey":cfg.publishableKey,"Authorization":"Bearer "+cfg.publishableKey},body:JSON.stringify({message:question,history:priorHistory})});
      const data=await response.json();wait.remove();const limitHit=data.daily_limit===true||data.code==="DAILY_LIMIT"||/daily.{0,20}limit|usage.{0,20}limit/i.test(String(data.error||data.answer||""));if(!response.ok||limitHit)throw new Error(data.error||"Live AI usage limit reached.");
      const answer=data.answer||localAnswer(question);bubble("bot",answer);history.push({role:"assistant",content:answer});
    }catch(error){wait.remove();if(error.name!=="AbortError"){const message=localAnswer(question);bubble("bot",message);history.push({role:"assistant",content:message});}}
    finally{controller=null;setBusy(false);if(overlay.classList.contains("open"))input.focus();}
  });
})();
