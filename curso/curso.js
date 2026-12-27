{
const L="abcd";
const shuf=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
document.querySelectorAll(".frame button").forEach(b=>b.addEventListener("click",()=>{
 const f=b.parentElement, id=f.dataset.id;
 f.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${f.dataset.title}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
}));
const dataEl=document.getElementById("quiz-data");
if(dataEl){
 const Q=JSON.parse(dataEl.textContent), mod=dataEl.dataset.mod, box=document.getElementById("quiz");
 const ord=Q.map(x=>shuf(x.o.length)), ans=Q.map(()=>null);
 box.innerHTML=Q.map((x,j)=>`<article class="q" id="q${j}"><h3>${j+1}. ${x.q}</h3><div class="opts">${ord[j].map((k,p)=>`<button class="opt" type="button" data-q="${j}" data-k="${k}"><span class="let">${L[p]}</span><span>${x.o[k]}</span></button>`).join("")}</div><div class="slot"></div></article>`).join("")+`<div class="result" id="res" hidden></div>`;
 box.addEventListener("click",ev=>{
  const b=ev.target.closest(".opt"); if(!b||b.disabled) return;
  const j=+b.dataset.q, k=+b.dataset.k; ans[j]=k;
  const art=document.getElementById("q"+j);
  art.querySelectorAll(".opt").forEach(o=>{const kk=+o.dataset.k;o.disabled=true;if(kk===0)o.classList.add("right");else if(kk===k)o.classList.add("wrong");});
  art.querySelector(".slot").innerHTML=`<div class="exp ${k===0?"ok":"no"}"><strong>${k===0?"Certo!":"Não foi dessa vez."}</strong>${Q[j].e}</div>`;
  if(ans.every(a=>a!==null)){
   const ok=ans.filter(a=>a===0).length, r=document.getElementById("res");
   const pass=+(dataEl.dataset.pass||4);
   r.hidden=false; r.innerHTML=`<b>${ok} de ${Q.length}</b>${ok>=pass?(dataEl.dataset.ok||"Muito bem. Pode seguir para o próximo módulo."):(dataEl.dataset.no||"Releia as explicações e a página antes de seguir.")}`;
   try{localStorage.setItem("curso-drone-"+mod,ok+"/"+Q.length);}catch(e){}
  }
 });
}
document.querySelectorAll("[data-status]").forEach(el=>{try{const v=localStorage.getItem("curso-drone-"+el.dataset.status);if(v)el.textContent="Feito · "+v;}catch(e){}});
}
