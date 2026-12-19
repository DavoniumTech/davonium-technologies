/* Lightweight interaction layer for the Davonium signature homepage */
(()=>{"use strict";
const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const stage=document.querySelector(".dvnm-orbit-stage");
if(stage&&!reduce){
  stage.addEventListener("pointermove",e=>{
    const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    const orb=stage.querySelector(".dvnm-orb");
    if(orb)orb.style.transform="rotateX("+(13-y*16)+"deg) rotateY("+(-19+x*24)+"deg) translate3d("+(x*8)+"px,"+(y*8)+"px,18px)";
  });
  stage.addEventListener("pointerleave",()=>{const orb=stage.querySelector(".dvnm-orb");if(orb)orb.style.transform=""});
}
const hero=document.querySelector(".hero-visual");
if(hero&&!reduce&&window.matchMedia("(hover:hover) and (pointer:fine)").matches){
 hero.addEventListener("pointermove",e=>{const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;hero.style.transform="perspective(1100px) rotateY("+(x*3)+"deg) rotateX("+(-y*3)+"deg)"});
 hero.addEventListener("pointerleave",()=>hero.style.transform="");
}
document.querySelectorAll(".dvnm-capability").forEach((card,i)=>{card.style.setProperty("--card-index",i)});
const year=document.getElementById("year");if(year)year.textContent=new Date().getFullYear();
})();