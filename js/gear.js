"use strict";
/* =====================================================================
   GEAR
   ===================================================================== */
function renderGear(){ renderReports(); renderHeroGear(); renderWidgets(); renderCharms(); renderPets(); renderGov(); }

/* ---------- hero gear ---------- */
function hgState(r){
  const L=num(r.lvC), M=num(r.mC), nx=HG_IMB.find(x=>x[0]>L);
  if(!nx) return {cls:"s-done",tag:tagH("ok","Max imbuement ✓"),line:"Fully imbued"};
  const need=nx[1], ok=M>=need, ahead=M>need, ready=L>=nx[0]-1&&ok;
  if(!ok){ const fhc=hgFhCumulative(need)-hgFhCumulative(M), my=hgMythFromMastery(need)-hgMythFromMastery(M);
    return {cls:"s-block",req:{fh:fhc,mg:my},tag:tagH("bad",`Mastery +${need-M}`),line:`${fmt(fhc)} hammers${my?` + ${my} Mythic`:""} → ${nx[0]===100?"lets it turn red":"Lv "+nx[0]+" imbue"}`}; }
  if(ready){ const H=(state.heroGear&&state.heroGear.have)||{}, mS=Math.max(0,nx[2]-num(H.mith)), yS=Math.max(0,nx[3]-num(H.mg)); // only "ready" if you can afford the imbue
    if(mS||yS) return {cls:"s-warn",req:{mith:nx[2],mg:nx[3]},tag:tagH("warn","Need materials"),line:`Lv ${nx[0]} imbue — short ${[mS?mS+" Mithril":"",yS?yS+" Mythic":""].filter(Boolean).join(" + ")}`}; }
  if(ready) return {cls:"s-ready",req:{mith:nx[2],mg:nx[3]},tag:tagH("ok","Ready to imbue"),line:`Lv ${nx[0]}: ${nx[2]?nx[2]+" Mithril + ":""}${nx[3]} Mythic`+(ahead?" · mastery already ahead":"")};
  if(ahead) return {cls:"s-warn",tag:tagH("warn","Hold hammers"),line:`Mastery is ahead — XP to Lv ${nx[0]-1} first`};
  return {cls:"",tag:tagH("plain",`XP to Lv ${nx[0]-1}`),line:`Then Lv ${nx[0]} imbue (mastery ${need} ✓)`};
}
// what each next step needs vs what's in the bag, e.g. "Hammers 110/132 ✓ · Mythic 1/2 ✓"
const HG_MAT={fh:["Hammers","fh"],mith:["Mithril","mith"],mg:["Mythic","mg"]};
function hgReqH(req){ if(!req) return ""; const H=state.heroGear.have||{};
  return Object.entries(req).filter(([,v])=>v>0).map(([k,v])=>{ const h=num(H[HG_MAT[k][1]]), ok=h>=v; return `<span class="${ok?"ok":"warn"}">${HG_MAT[k][0]} ${fmt(h)}/${fmt(v)} ${ok?"✓":"✗"}</span>`; }).join(" · "); }
const hgAfford=st=>!!st.req&&Object.entries(st.req).every(([k,v])=>num((state.heroGear.have||{})[HG_MAT[k][1]])>=v);
// Ranking matches the optimiser's picks (kingshotoptimizer.com weighted stat gain) using simple rules:
//  1. stat order (HG_STAT_ORDER): Lethality on every troop first, then Infantry Health (front line takes the hits), then Archer, Cavalry Health
//  2. Quaad: Forgehammers only one step behind the next imbue (pieces with mastery ahead wait)
//  3. a mastery step before an imbue (mastery gives the bigger gain, e.g. +6.5% vs +1.4%)
//  4. cheaper imbue first (Lv 120 before Lv 140)
// Materials go to the top picks first; a green badge means you can afford it now.
const HG_STAT_ORDER=["Archer Lethality","Cavalry Lethality","Infantry Lethality","Infantry Health","Archer Health","Cavalry Health"];
const hgStatRank=r=>{ const i=HG_STAT_ORDER.indexOf(r.type+" "+slotStat(r.slot)); return i<0?9:i; };
const hgAct=st=>st.cls==="s-block"?0:st.req?1:2; // mastery, imbue, XP
function hgPriority(rows){
  const H=state.heroGear.have||{}, bag={fh:num(H.fh),mith:num(H.mith),mg:num(H.mg),xp:num(H.xp)};
  const L=rows.map(r=>({r,st:hgState(r)})).filter(x=>x.st.cls!=="s-done");
  L.forEach(x=>{ x.wait=x.st.cls==="s-warn"&&!x.st.req?1:0; }); // "Hold hammers": mastery already ahead — Quaad says wait
  const ord=(a,b)=>a.wait-b.wait||hgStatRank(a.r)-hgStatRank(b.r)||hgAct(a.st)-hgAct(b.st)||num(a.r.lvC)-num(b.r.lvC);
  L.sort(ord);
  L.forEach(x=>{ const req=Object.entries(x.st.req||{}), need=x.st.req?req:(x.st.cls===""?[["xp",1]]:[]);
    x.now=!x.wait&&need.length>0&&need.every(([k,v])=>bag[k]>=v);
    // a higher pick keeps its materials even when it can't go yet — so a lower pick never spends the Mythic the #1 is waiting for
    if(x.st.req&&!x.wait) req.forEach(([k,v])=>bag[k]=Math.max(0,bag[k]-v)); });
  const out=L.map(x=>x.r); out.now=new Set(L.filter(x=>x.now).map(x=>x.r));
  out.why=r=>{ const st=hgState(r); return `${r.type} ${slotStat(r.slot)} · ${st.cls==="s-block"?"mastery step":st.req?"imbue":"XP to the next imbue"}`; }; return out; }
// little pictures for each gear slot and troop type (line drawings, follow the text colour)
const SLOT_ICON={
  helm:'<path d="M4.5 14a7.5 7.5 0 0 1 15 0v4.5h-4.2V15H8.7v3.5H4.5z"/><path d="M12 6.5V3.5M8.7 12h6.6"/>',
  gloves:'<path d="M7.5 21v-7.5L5.2 10.4V6.3a1.2 1.2 0 0 1 2.4 0V9.5M7.6 9.5V4.5a1.2 1.2 0 0 1 2.4 0V9M10 9V3.7a1.2 1.2 0 0 1 2.4 0V9M12.4 9V4.9a1.2 1.2 0 0 1 2.4 0V12l1.6-1.8a1.3 1.3 0 0 1 2 1.6L15.8 16v5z"/><path d="M7.5 18h8.3"/>',
  chest:'<path d="M8.5 3.5 12 5.3l3.5-1.8L20 6.6l-2.3 4.1V21H6.3V10.7L4 6.6z"/><path d="M12 5.3V21M6.3 14h11.4"/>',
  boots:'<path d="M7.5 3.5h5.5V13l5.4 2.7a2.1 2.1 0 0 1 1.1 1.9V20H6v-3l1.5-2.4z"/><path d="M6 17h13.5M7.5 8h5.5"/>'};
const TROOP_ICON={
  Infantry:'<path d="M12 3l7 2.8v5.4c0 4.6-3 8.3-7 9.8-4-1.5-7-5.2-7-9.8V5.8z"/><path d="M12 8v8M8.5 11.5h7"/>',
  Cavalry:'<path d="M6 21v-5.5c0-2.3 1-4 2.6-5.3L8 6.5l2.6 1.6L13 4l1 3.5c3 .7 5 3.5 5 6.5l-2.4.8-2.3-1.8-1.3 2.3V21"/><circle cx="12.2" cy="9.3" r=".6"/>',
  Archer:'<path d="M6 3c7.5 2.6 7.5 15.4 0 18M6 3v18"/><path d="M3.5 12h15.5M16.5 9.4 19.2 12l-2.7 2.6"/>'};
const hgIcon=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
// hammers gained per month: every rise in the bag counts, spending doesn't
function trackHammers(){
  const hg=state.heroGear; if(!hg||!hg.have) return; const h=num(hg.have.fh);
  if(hg.fhSeen!=null&&h>num(hg.fhSeen)){ const m=gameToday().slice(0,7); hg.fhGot=hg.fhGot||{}; hg.fhGot[m]=num(hg.fhGot[m])+h-num(hg.fhSeen); }
  hg.fhSeen=h; }
function hgMonthGot(back){ const d=new Date(gameToday()+"T00:00:00Z"); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth()-back); return num((state.heroGear.fhGot||{})[d.toISOString().slice(0,7)]); }
/* ---------- optimiser plan: the upgrades kingshotoptimizer.com picked (checked with Quaad) ----------
   When a plan is saved it leads the Hero Gear tab and Home, in the optimiser's order. */
const hgPlanRow=s=>((state.heroGear&&state.heroGear.rows)||[]).find(r=>r.type===s.type&&slotName(r.slot)===s.slot);
function hgPlanLeft(){ return ((state.heroGear&&state.heroGear.plan)||[]).filter(s=>{ const r=hgPlanRow(s); return r&&((s.mTo!=null&&num(r.mC)<s.mTo)||(s.lvTo!=null&&num(r.lvC)<s.lvTo)); }); }
function hgPlanWhat(s){ const r=hgPlanRow(s); return [s.lvTo!=null&&num(r.lvC)<s.lvTo?`Lv ${num(r.lvC)} → ${s.lvTo}`:"",s.mTo!=null&&num(r.mC)<s.mTo?`Mastery ${num(r.mC)} → ${s.mTo}`:""].filter(Boolean).join(" + "); }
// a Mastery-only goal shows just the steps your bag pays for now (or the next one, if none); the goal stays in the plan
function hgPlanStep(s,bag){ const r=hgPlanRow(s); if(!r||s.lvTo!=null||s.mTo==null) return null;
  const m0=num(r.mC), c=m=>({fh:hgFhCumulative(m)-hgFhCumulative(m0),mg:hgMythFromMastery(m)-hgMythFromMastery(m0),mith:0});
  let t=m0; while(t<s.mTo){ const k=c(t+1); if(k.fh>bag.fh||k.mg>bag.mg) break; t++; }
  const to=Math.max(t,m0+1); return {from:m0,to,cost:c(to),ok:t>m0}; }
function hgPlanDo(s,st){ if(!st) return hgPlanApply(s); const H=state.heroGear.have, r=hgPlanRow(s), m=num(r.mC); if(m>=st.to) return;
  H.fh=num(H.fh)-(hgFhCumulative(st.to)-hgFhCumulative(m)); H.mg=num(H.mg)-(hgMythFromMastery(st.to)-hgMythFromMastery(m)); r.mC=st.to; }
function hgPlanApply(s){ const H=state.heroGear.have, r=hgPlanRow(s); ["fh","mg","mith"].forEach(k=>H[k]=num(H[k])-num(s[k])); if(s.mTo!=null) r.mC=Math.max(num(r.mC),s.mTo); if(s.lvTo!=null) r.lvC=Math.max(num(r.lvC),s.lvTo); }
function renderHeroGear(){
  const hg=state.heroGear; if(!hg.have) hg.have={xp:0,fh:0,mg:0,mith:0};
  if(hg.fhSeen==null) hg.fhSeen=num(hg.have.fh);
  const plan=hgPlanLeft(), prio=hgPriority(hg.rows), top=prio.slice(0,3), rank=new Map(plan.length?plan.map((x,i)=>[hgPlanRow(x),i+1]):top.map((r,i)=>[r,i+1]));
  const n3={fh:0,mith:0,mg:0};
  if(plan.length) plan.forEach(x=>["fh","mith","mg"].forEach(k=>n3[k]+=num(x[k])));
  else top.forEach(r=>{ const st=hgState(r); if(st.req) Object.entries(st.req).forEach(([k,v])=>n3[k]+=v); });
  const got=hgMonthGot(0);
  const nTile=(k,label,extra)=>{ const h=num(hg.have[k]), v=n3[k];
    return tileH({id:"hgm_"+k,label,value:fmt(h),sub:v?(v>h?`<span class="warn">${fmtK(v-h)} short</span>`:`<span class="ok">enough ✓</span>`):(extra||"not needed"),p:v?pc(h,v):null,cls:v&&h>=v?"ok":""}); };
  $("#hgMats").innerHTML=nTile("mg","Mythic Gear")+nTile("mith","Mithril")+nTile("fh","Hammers",`+${fmt(got)} this mo.`);
  $$("#hgMats .tile").forEach(t=>t.onclick=openHgMatsSheet);
  const host=$("#hgBody"); host.innerHTML="";
  const SRC={mg:"Arena Shop (Custom Mythic Gear Chest), Merchant Empire, Armament",mith:"Mystic Trials, Trial Shop, Arena Shop",fh:"VIP Shop, Trial Shop, Merchant Empire"};
  const lack=["mg","mith","fh"].find(k=>n3[k]>num(hg.have[k])), MATN={mg:"Mythic Gear",mith:"Mithril",fh:"Forgehammers"};
  const d=document.createElement("div"); d.className="info hgsum";
  const bag={fh:num(hg.have.fh),mith:num(hg.have.mith),mg:num(hg.have.mg)};
  const stat=r=>{ const st=hgState(r); if(!st.req) return `<span class="faint">XP first</span>`; // walk the bag down the list so #2 and #3 see what #1 used
    const miss=Object.entries(st.req).filter(([k,v])=>v>bag[k]).map(([k,v])=>`${fmt(v-bag[k])} ${HG_MAT[k][0]}`);
    Object.entries(st.req).forEach(([k,v])=>bag[k]-=v);
    return miss.length?`<span class="warn">short ${miss.join(" + ")}</span>`:`<span class="ok">ready ✓</span>`; };
  d.innerHTML=(prio.length?`<b>Next up</b>`+top.map((r,i)=>`<br><span class="hgnum${prio.now.has(r)?" go":""}">${i+1}</span> ${esc(r.type)} <b>${esc(slotName(r.slot))}</b> <span class="faint">${hgState(r).cls==="s-block"?"mastery":"imbue"}</span> · ${stat(r)}`).join(""):"<b>All pieces fully imbued ✓</b>")+
    (lack?`<br><span class="u-font-size-14px faint">Get ${MATN[lack]} from ${SRC[lack]}.</span>`:"");
  if(plan.length){ const pb={fh:num(hg.have.fh),mith:num(hg.have.mith),mg:num(hg.have.mg)};
    const steps=[];
    d.innerHTML=`<b>Your plan</b> <span class="faint">${hg.planDate?"· "+esc(fd(hg.planDate)):""} · all to 120, then main pieces to Mastery 15</span>`+plan.map((x,i)=>{
      const st=steps[i]=hgPlanStep(x,pb), K=st?st.cost:x, what=st?`Mastery ${st.from} → ${st.to}${st.to<x.mTo?` · goal ${x.mTo}`:""}`:hgPlanWhat(x);
      const cost=[["fh","hammers"],["mg","Mythic"],["mith","Mithril"]].filter(([k])=>num(K[k])).map(([k,l])=>{ const ok=pb[k]>=num(K[k]); pb[k]-=num(K[k]); return `<span class="${ok?"ok":"warn"}">${fmt(num(K[k]))} ${l} ${ok?"✓":"✗"}</span>`; }).join(" · ");
      return `<div class="hgplan"><span class="hgnum">${i+1}</span><span class="hgp-t">${esc(x.type)} <b>${esc(x.slot)}</b> <span class="faint">${esc(what)}</span>${x.gain?` <span class="gold">+${x.gain}%</span>`:""}<br><span class="hgp-c">${cost}</span></span><button class="didit hgp-done" data-i="${i}">✓ Done</button></div>`; }).join("")+
      `<span class="u-font-size-14px faint">Tap Done after you do it in game — it spends the materials and updates the piece.</span>`;
    bindAll(d,".hgp-done",b=>{ const i=+b.dataset.i, x=plan[i], st=steps[i], snap=JSON.stringify(state);
      hgPlanDo(x,st); afterEdit(); toast(`${x.type} ${x.slot}: done`,snap); }); }
  if(plan.length) host.appendChild(d); // the optimiser plan keeps its box (Done buttons); otherwise the 1-2-3 on the rows say it
  HG_TYPES.forEach(type=>{
    const pieces=hg.rows.filter(r=>r.type===type); if(!pieces.length) return;
    const blk=pieces.find(r=>hgState(r).cls==="s-block"), rdy=pieces.find(r=>hgState(r).cls==="s-ready"), low=pieces.filter(r=>num(r.lvC)<119).sort((a,b)=>num(b.lvC)-num(a.lvC))[0];
    const next=blk?`next: ${slotName(blk.slot)} mastery`:low?`next: ${slotName(low.slot)} → Lv 119`:rdy?`ready: ${slotName(rdy.slot)} imbue`:"all on track";
    // one card per troop type, one 2-line row per piece (tap for the full details)
    const sec=document.createElement("div"); sec.className="card dcard mt";
    sec.innerHTML=`<div class="dch"><h3><span class="hgtroop">${hgIcon(TROOP_ICON[type])}${type}</span></h3><span class="faint fs13">${esc(next)}</span></div>`;
    pieces.forEach(r=>{ const L=num(r.lvC), st=hgState(r), b=document.createElement("button"); b.className="drow hgrow "+st.cls;
      b.innerHTML=`<span class="hgr-ic">${hgIcon(SLOT_ICON[slotName(r.slot).toLowerCase()]||SLOT_ICON.helm)}${rank.has(r)?`<i class="hgr-n${prio.now.has(r)?" go":""}" title="Order to do it in — 1 first">${rank.get(r)}</i>`:""}</span>
        <span class="dt"><b>${esc(slotName(r.slot))} <span class="u-font-weight-500 faint">· Lv ${L} · M${num(r.mC)}</span></b><span>${st.tag} ${st.line}</span><span class="pbar"><i class="${st.cls==="s-ready"||st.cls==="s-done"?"ok":st.cls==="s-block"?"bad":""}" style="width:${pc(L,Math.max(num(r.lvT),L))}%"></i></span></span>
        <span class="dv">${hgBonus(L).toFixed(1)}%<small>${esc(slotStat(r.slot))}</small></span>`;
      b.onclick=()=>openHgSheet(r); sec.appendChild(b); });
    host.appendChild(sec);
  });
  on("addHg",()=>{ const r={type:"Archer",slot:"New (stat)",lvC:0,lvT:0,mC:0,mT:0,xp:0,fh:0,mg:0,mith:0}; hg.rows.push(r); afterEdit(); openHgSheet(r); });
}
function openHgMatsSheet(){
  const h=state.heroGear.have, need={xp:0,fh:0,mg:0,mith:0}; state.heroGear.rows.forEach(r=>{ const c=hgCalcCost(r); for(const k in need) need[k]+=c[k]; });
  openSheet({title:"Hero Gear materials",sub:"What you have in your bag right now.",build(f){
    const cap=infoBox(); cap.innerHTML=`Hammers gained: <b>+${fmt(hgMonthGot(0))}</b> this month · +${fmt(hgMonthGot(1))} last month<br><b>Long-term</b> <span class="faint">(to the mastery targets on each piece — a cap, not a goal)</span><br>${fmt(need.fh)} Forgehammers · ${fmt(need.mith)} Mithril · ${fmt(need.mg)} Mythic · ${fmtBig(need.xp)} XP`;
    f.appendChild(frow(fld("Enhancement XP",{type:"num",value:h.xp,get:()=>h.xp,set:v=>h.xp=v}),fld("Forgehammers",{type:"num",value:h.fh,get:()=>h.fh,set:v=>h.fh=v})));
    f.appendChild(frow(fld("Mythic Gear",{type:"num",value:h.mg,get:()=>h.mg,set:v=>h.mg=v}),fld("Mithril",{type:"num",value:h.mith,get:()=>h.mith,set:v=>h.mith=v})));
    f.appendChild(cap);
  }});
}
function openHgSheet(r){
  openSheet({title:`${r.type} ${slotName(r.slot)}`,sub:slotStat(r.slot)||"Hero gear piece",build(f){
    f.appendChild(frow(fld("Troop",{type:"select",value:r.type,options:HG_TYPES.map(t=>[t,t]),set:v=>r.type=v}),fld("Slot (stat)",{value:r.slot,set:v=>r.slot=v})));
    f.appendChild(frow(fld("Level now",{type:"num",value:r.lvC,get:()=>r.lvC,set:v=>r.lvC=v,min:0,max:200}),fld("Level target",{type:"num",value:r.lvT,get:()=>r.lvT,set:v=>r.lvT=v,min:0,max:200})));
    f.appendChild(frow(fld("Mastery now",{type:"num",value:r.mC,get:()=>r.mC,set:v=>r.mC=v,min:0,max:20}),fld("Mastery target",{type:"num",value:r.mT,get:()=>r.mT,set:v=>r.mT=v,min:0,max:20})));
    const inf=infoBox(), cg=document.createElement("div"); cg.className="costgrid"; f.appendChild(inf); f.appendChild(cg);
    const rf=()=>{ const L=num(r.lvC), M=num(r.mC), nx=HG_IMB.find(x=>x[0]>L), st=hgState(r), c=hgCalcCost(r);
      inf.innerHTML=`Bonus now <b>${hgBonus(L).toFixed(1)}%</b>${L<119?` · at Lv 119: <b>${hgBonus(119).toFixed(1)}%</b>`:""}<br>`+
        (nx?`Next imbuement <b>Lv ${nx[0]}</b> needs mastery ${nx[1]} ${M>=nx[1]?'<span class="ok">✓</span>':'<span class="warn">✗</span>'} · ${nx[2]?nx[2]+" Mithril + ":""}${nx[3]} Mythic<br>`:"")+`${st.tag} ${st.line}`;
      cg.innerHTML=`<div>XP<b>${c.xpExact?"":"~"}${fmtBig(c.xp)}</b></div><div>Hammers<b>${fmt(c.fh)}</b></div><div>Mythic<b>${fmt(c.mg)}</b></div><div>Mithril<b>${fmt(c.mith)}</b></div>`; };
    const note=document.createElement("p"); note.className="lead"; note.style.margin="0"; note.textContent="Costs above are to reach your targets."; f.appendChild(note);
    rf(); return rf; },
    onDelete:()=>{ const i=state.heroGear.rows.indexOf(r); if(i>-1) state.heroGear.rows.splice(i,1); }});
}

/* ---------- widgets ---------- */
function renderWidgets(){
  const w=state.widgets; w.rows.forEach(r=>{ if(r.have==null) r.have=0; });
  if(w.have){ if(w.rows[0]) w.rows[0].have=(w.rows[0].have||0)+num(w.have); w.have=0; }
  if(!w.rallySet){ w.rows.forEach(r=>{ if(["Amadeus","Yang","Ava"].includes(r.hero)) r.rally=true; }); w.rallySet=true; }
  const R=w.rows.some(r=>r.rally)?w.rows.filter(r=>r.rally):w.rows;
  const total=R.reduce((s,r)=>s+widRem(num(r.lvl)),0), haveSum=R.reduce((s,r)=>s+num(r.have),0);
  const low=widNextRow(); // shared with Home
  const lN=low?widNext(num(low.lvl)):0, lH=low?num(low.have):0;
  $("#widTiles").innerHTML=low?tileH({id:"wTot",label:`Next: ${esc(low.hero)} Lv ${num(low.lvl)} → ${num(low.lvl)+1}`,value:lH>=lN?"Ready ✓":`${fmt(lN-lH)} short`,txt:true,sub:`${fmt(lH)} / ${fmt(lN)} widgets`,p:pc(lH,lN),cls:lH>=lN?"ok":""}):tileH({id:"wTot",label:"Widgets (rally heroes)",value:"All maxed",txt:true});
  $("#widTiles").insertAdjacentHTML("beforeend",tileH({id:"wHave",label:"In hand · rally heroes",value:`${fmt(haveSum)} widgets`,sub:`still needed ${fmt(Math.max(0,total))}`,p:total>0?pc(haveSum,haveSum+total):100}));
  on("wTot",()=>low&&openWidSheet(low));
  const b=$("#widBody");
  const L=w.rows.slice().sort((a,c)=>(!!c.rally)-(!!a.rally)||num(a.lvl)-num(c.lvl));
  b.className="card dcard mt"; b.removeAttribute("style");
  b.innerHTML=`<div class="dch"><h3>Your heroes</h3><span class="faint fs13">rally heroes first · lowest first</span></div>`+L.map(r=>{ const lvl=Math.max(0,Math.min(10,num(r.lvl))), have=num(r.have), next=widNext(lvl);
    const st=lvl>=10?`<span class="ok">MAX ✓</span> · ${fmt(have)} spare`:have>=next?`<span class="ok">ready</span> · ${fmt(have)} / ${fmt(next)}`:`<span class="warn">${fmt(next-have)} short</span> · ${fmt(have)} / ${fmt(next)}`;
    return `<button class="drow vcard wrow${r.rally?"":" dim"}" data-i="${w.rows.indexOf(r)}">${heroAv(r.hero)}<span class="dt"><b>${esc(r.hero||"Hero")}${r.rally?` <span class="faint">${icoI("sword")}</span>`:""}</b><span>${st}</span><span class="pips" aria-hidden="true">${Array.from({length:10},(_,i)=>`<span class="${i<lvl?"on":""}"></span>`).join("")}</span></span><span class="dv">${lvl}<small>/ 10</small></span></button>`; }).join("");
  bindAll(b,".vcard",x=>openWidSheet(w.rows[+x.dataset.i]));
  on("addWid",()=>{ const r={hero:"",lvl:0,have:0}; w.rows.push(r); afterEdit(); openWidSheet(r); });
}
function openWidSheet(r){
  openSheet({title:r.hero||"New hero",sub:"Widget level and widgets in hand.",build(f){
    f.appendChild(fld("Hero",{value:r.hero,list:"widHeroList",set:v=>r.hero=v}));
    f.appendChild(frow(fld("Widget level (0–10)",{type:"num",value:r.lvl,get:()=>r.lvl,set:v=>r.lvl=v,min:0,max:10}),fld("Widgets in hand",{type:"num",value:r.have,get:()=>r.have,set:v=>r.have=v})));
    f.appendChild(fld("Rally hero (counts toward totals)",{type:"check",value:r.rally,set:v=>r.rally=v}));
    const inf=infoBox(); f.appendChild(inf);
    const rf=()=>{ const lvl=num(r.lvl); inf.innerHTML=lvl>=10?"Maxed ✓":`Next level costs <b>${widNext(lvl)}</b> · to max <b>${fmt(widRem(lvl))}</b>`; }; rf(); return rf; },
    onDelete:()=>{ const i=state.widgets.rows.indexOf(r); if(i>-1) state.widgets.rows.splice(i,1); }});
}

/* ---------- charms ---------- */
function renderCharms(){
  const c=state.charms; if(!c.have) c.have={guides:0,designs:0}; if(c.targetLvl==null) c.targetLvl=22;
  c.rows.forEach(r=>{ if(r.tgt==null) r.tgt=c.targetLvl; });
  let G=0,D=0; c.rows.forEach(r=>{ const m=charmRem(r.lvl,r.tgt,num(r.st)); G+=m.g; D+=m.d; });
  const gh=num(c.have.guides), dh=num(c.have.designs);
  const order=TROOP_ORDER;
  // next 3 upgrades: one level each, Infantry first, lowest charm first — small steps instead of the whole end goal
  const next=charmNextList(3); // shared with Home
  const cpl=charmPlanLeft(), n3={g:0,d:0};
  if(cpl.length){ let dx=0; cpl.forEach(x=>{ if(x.kind==="x"){ n3.g+=x.g; dx+=x.d; } else { n3.g+=x.g; n3.d+=x.d; } }); n3.d=Math.max(0,n3.d-dx); } // exchanged Designs count toward the need
  else next.forEach(r=>{ const k=CHARM_COSTS[Math.floor(num(r.lvl))]; n3.g+=k[0]; n3.d+=k[1]; });
  $("#charmMats").innerHTML=stepTileH("chD","Charm Designs",dh,n3.d,D)+stepTileH("chG","Charm Guides",gh,n3.g,G);
  on("chG",openCharmMatsSheet); on("chD",openCharmMatsSheet);
  const bag={g:gh,d:dh}, idx=r=>c.rows.filter(x=>x.type===r.type).indexOf(r)+1;
  const nb=$("#charmNext"); nb.innerHTML=next.length?`<b>Next up</b>`+next.map((r,i)=>{ const L=Math.floor(num(r.lvl)), k=CHARM_COSTS[L], miss=[];
      if(k[1]>bag.d) miss.push(`${fmt(k[1]-Math.max(0,bag.d))} Designs`); if(k[0]>bag.g) miss.push(`${fmt(k[0]-Math.max(0,bag.g))} Guides`); bag.g-=k[0]; bag.d-=k[1];
      return `<br><span class="hgnum${miss.length?"":" go"}">${i+1}</span> ${esc(r.type)} <b>Charm ${idx(r)}</b> <span class="faint">Lv ${L} → ${L+1}</span> · ${miss.length?`<span class="warn">short ${miss.join(" + ")}</span>`:'<span class="ok">ready ✓</span>'}`; }).join("")+
    `<br><span class="u-font-size-14px faint">Tiles show what these 3 need. The end goal gets done one level at a time.</span>`:"<b>All charms at target ✓</b>";
  if(cpl.length){ const bag={g:gh,d:dh}, cst=[];
    nb.innerHTML=`<b>Optimiser plan</b> <span class="faint">${c.planDate?"· "+esc(fd(c.planDate)):""}</span>`+cpl.map((x,i)=>{ let what,cost;
      if(x.kind==="x"){ what=`<b>Exchange</b> <span class="faint">Guides → Designs (${Math.round(100*x.d/x.g)}%)</span>`; const ok=bag.g>=x.g; bag.g-=x.g; bag.d+=x.d; cost=`<span class="${ok?"ok":"warn"}">−${fmt(x.g)} Guides ${ok?"✓":"✗"}</span> · <span class="ok">+${fmt(x.d)} Designs</span>`; }
      else { const r=charmPlanRow(x), gl=x.toL*5+num(x.toS), cs=cst[i]=charmStep(r,bag,gl); what=`${esc(x.type)} <b>Charm ${x.i}</b> <span class="faint">${stageH(cs.from)} → ${stageH(cs.to)}${cs.to<gl?` · goal ${stageH(gl)}`:""}</span>${x.gain?` <span class="gold">+${x.gain}%</span>`:""}`;
        cost=[["g","Guides"],["d","Designs"]].map(([k,l])=>{ const ok=bag[k]>=cs[k]; bag[k]-=cs[k]; return `<span class="${ok?"ok":"warn"}">${fmt(cs[k])} ${l} ${ok?"✓":"✗"}</span>`; }).join(" · "); }
      return `<div class="hgplan"><span class="hgnum">${i+1}</span><span class="hgp-t">${what}<br><span class="hgp-c">${cost}</span></span><button class="didit chp-done" data-i="${i}">✓ Done</button></div>`; }).join("")+
      `<span class="u-font-size-14px faint">Tap Done after you do it in game — it updates your Guides, Designs and the charm.</span>`;
    bindAll(nb,".chp-done",b=>{ const i=+b.dataset.i, x=cpl[i], snap=JSON.stringify(state); if(cst[i]) charmStepApply(charmPlanRow(x),cst[i]); else charmPlanApply(x); afterEdit(); toast("Charm plan step done",snap); }); }
  nb.hidden=!cpl.length; // without a plan the rows below show the next level for each troop
  const cb=$("#charmBody"); cb.className="card dcard mt";
  cb.innerHTML=`<div class="dch"><h3>Charms by troop</h3><span class="faint fs13">tap for all 6</span></div>`+order.map(type=>{ const rows=c.rows.filter(r=>r.type===type); if(!rows.length) return "";
    let lv=0,tg=0,at=0; rows.forEach(r=>{ lv+=r.lvl; tg+=r.tgt; if(r.lvl>=r.tgt) at++; });
    const done=at===rows.length, nx=done?null:rows.filter(r=>r.lvl<r.tgt).sort((a,b)=>a.lvl-b.lvl)[0], cs=nx?charmStep(nx,{g:num(c.have.guides),d:num(c.have.designs)}):null;
    return `<button class="drow vcard" data-t="${type}"><span class="dt"><b>${type}${type==="Infantry"?' <span class="u-padding-1px-7px-font-size-12px pill y">first</span>':""}</b><span>${done?'<span class="ok">All at target ✓</span>':`Charm ${rows.indexOf(nx)+1} ${stageH(cs.from)} → ${stageH(cs.to)} · ${fmt(cs.d)} Designs, ${fmt(cs.g)} Guides`}</span><span class="pbar"><i class="${done?"ok":""}" style="width:${pc(lv,tg)}%"></i></span></span><span class="dv">${(lv/rows.length).toFixed(1)}<small>avg Lv · ${at}/${rows.length}</small></span></button>`; }).join("");
  bindAll($("#charmBody"),".vcard",b=>openCharmSheet(b.dataset.t));
}
function openCharmMatsSheet(){
  const h=state.charms.have;
  openSheet({title:"Charm materials",sub:"In your bag right now.",build(f){
    f.appendChild(frow(fld("Charm Guides",{type:"num",value:h.guides,get:()=>h.guides,set:v=>h.guides=v}),fld("Charm Designs",{type:"num",value:h.designs,get:()=>h.designs,set:v=>h.designs=v})));
  }});
}
function openCharmSheet(type){
  const c=state.charms, rows=c.rows.filter(r=>r.type===type), opts=Array.from({length:23},(_,i)=>[String(i),"Lv "+i]), stepOpts=Array.from({length:5},(_,i)=>[String(i),i+"/5"]); // steps done inside the current level
  openSheet({title:`${type} charms`,sub:"Current level, steps done in it, and target for each charm.",build(f){
    const all=document.createElement("div"); all.className="frow";
    let setTo=String(rows[0]?rows[0].tgt:10);
    all.appendChild(fld("Set all 6 targets to",{type:"select",value:setTo,options:opts,set:v=>{ setTo=v; rows.forEach(r=>r.tgt=parseInt(v,10)); }}));
    f.appendChild(all);
    const list=document.createElement("div"); list.className="stack"; f.appendChild(list);
    const inf=infoBox(); f.appendChild(inf);
    const draw=()=>{ list.innerHTML=""; rows.forEach((r,i)=>{ list.appendChild(frow(fld(`Charm ${i+1} now`,{type:"select",value:String(r.lvl),options:opts,set:v=>{ const nv=parseInt(v,10); if(nv!==num(r.lvl)){ const had=num(r.st); r.st=0; r.lvl=nv; if(had) draw(); return; } r.lvl=nv; }}),fld(`Charm ${i+1} steps`,{type:"select",value:String(Math.min(4,num(r.st))),options:stepOpts,set:v=>r.st=parseInt(v,10)}),fld(`Charm ${i+1} target`,{type:"select",value:String(r.tgt),options:opts,set:v=>r.tgt=parseInt(v,10)}))); }); };
    let lastT=rows.map(r=>r.tgt).join();
    const rf=()=>{ let g=0,d=0; rows.forEach(r=>{ const m=charmRem(r.lvl,r.tgt,num(r.st)); g+=m.g; d+=m.d; }); inf.innerHTML=`To reach your targets: <b>${fmt(g)}</b> Guides · <b>${fmt(d)}</b> Designs`;
      const t=rows.map(r=>r.tgt).join(); if(t!==lastT){ lastT=t; draw(); } };
    draw(); rf(); return rf; }});
}

/* ---------- pets ---------- */
function renderPets(){
  const P=state.pets; if(!P.have) P.have={};
  P.rows.forEach(r=>{ const i=PET_INFO[r.n]; if(i&&!num(r.max)) r.max=i.max; });
  const t={food:0,manuals:0,potions:0,medals:0,kvk:0,ab:0};
  P.rows.filter(r=>num(r.lvl)>0).forEach(r=>{ const c=petCost(r); if(c) Object.keys(t).forEach(k=>t[k]+=c[k]); });
  const M=[["food","Pet Food"],["manuals","Growth Manuals"],["potions","Nutrient Potions"],["medals","Medallions"]];
  const pn=petNextStep(), nxC=pn&&pn.cost; // shared with Home
  $("#petNext").hidden=true; // pet #1 in the list is the next step; the tiles show what it needs
  $("#petMats").innerHTML=M.map(([k,l])=>stepTileH("pm_"+k,l,num(P.have[k]),nxC?nxC[k]:0,t[k])).join("")+
    tileH({id:"pm_tm",label:"Taming Marks",value:`${fmt(num(P.have.tmCommon))} · ${fmt(num(P.have.tmAdv))}`,sub:"common · advanced"});
  $$("#petMats .tile").forEach(x=>x.onclick=openPetMatsSheet);
  $("#petKvk").innerHTML=t.kvk?`Advancing your pets to target is worth <b class="gold">${fmt(t.kvk)}</b> KvK / Strongest Governor points (${fmt(t.ab)} Alliance Brawl) — save advances for those days.`:"";
  const b=$("#petBody");
  const atGoal=r=>{ const g=num(r.tgt)||num(r.max); return num(r.lvl)>0&&g>0&&num(r.lvl)>=g; };
  const row=r=>{ const sk=PET_SKILL[r.n], info=PET_INFO[r.n], lv=num(r.lvl), mx=num(r.max), goal=num(r.tgt)||mx, done=goal>0&&lv>=goal, nextAdv=(Math.floor(lv/10)+1)*10;
    const what=sk&&sk[0]?sk[0]:sk&&sk[2]?sk[2]:info?`Gen ${info.gen}`:"";
    const nx=!lv?"not owned yet":done?'<span class="ok">at target ✓</span>':`next Lv ${mx&&nextAdv>mx?mx:nextAdv}`;
    return `<button class="drow prow" data-i="${P.rows.indexOf(r)}">${sk&&sk[1]<=10?`<span class="dn${sk[1]===1?" go":""}">${sk[1]}</span>`:'<span class="dn ok" aria-hidden="true">✓</span>'}<span class="dt"><b>${esc(r.n||"Pet")}</b><span>${esc(what)} · ${nx}</span><span class="pbar"><i style="width:${pc(lv,goal)}%"${done?' class="ok"':""}></i></span></span><span class="dv">${lv}<small>/ ${goal||"?"}</small></span></button>`; };
  const sorted=P.rows.slice().sort((a,c)=>petRank(a)-petRank(c)), act=sorted.filter(r=>!atGoal(r)), mxd=sorted.filter(atGoal);
  b.className="card dcard mt"; b.removeAttribute("style");
  b.innerHTML=`<div class="dch"><h3>Your pets</h3><span class="faint fs13">ranked for a rally leader · tap to edit</span></div>`+act.map(row).join("")+
    (mxd.length?`<details class="dfold"${state.ui.petMaxOpen?" open":""} id="petMaxFold"><summary>At target (${mxd.length}) ›</summary><div class="p2grid">${mxd.map(row).join("")}</div></details>`:"");
  const mh=$("#petMaxed"); mh.hidden=true; mh.innerHTML="";
  const pf=$("#petMaxFold"); if(pf) pf.ontoggle=()=>{ state.ui.petMaxOpen=pf.open; scheduleSave(); };
  bindAll(b,".prow",x=>openPetSheet(P.rows[+x.dataset.i]));
  on("addPet",()=>{ const r={n:"",lvl:0,tgt:0,max:0}; P.rows.push(r); afterEdit(); openPetSheet(r); });
}
function openPetMatsSheet(){
  const h=state.pets.have;
  openSheet({title:"Pet materials",sub:"In your bag right now.",build(f){
    f.appendChild(frow(fld("Pet Food",{type:"num",value:h.food,get:()=>h.food,set:v=>h.food=v}),fld("Growth Manuals",{type:"num",value:h.manuals,get:()=>h.manuals,set:v=>h.manuals=v})));
    f.appendChild(frow(fld("Nutrient Potions",{type:"num",value:h.potions,get:()=>h.potions,set:v=>h.potions=v}),fld("Promotion Medallions",{type:"num",value:h.medals,get:()=>h.medals,set:v=>h.medals=v})));
    f.appendChild(frow(fld("Common Taming Marks",{type:"num",value:h.tmCommon,get:()=>h.tmCommon,set:v=>h.tmCommon=v}),fld("Advanced Taming Marks",{type:"num",value:h.tmAdv,get:()=>h.tmAdv,set:v=>h.tmAdv=v})));
  }});
}
function openPetSheet(r){
  openSheet({title:r.n||"New pet",sub:(PET_SKILL[r.n]&&PET_SKILL[r.n][0])||"Pet",build(f){
    f.appendChild(fld("Pet",{value:r.n,list:"petList",set:v=>{ r.n=v; if(PET_INFO[v]) r.max=PET_INFO[v].max; }}));
    f.appendChild(frow(fld("Level",{type:"num",value:r.lvl,get:()=>r.lvl,set:v=>r.lvl=v,min:0}),fld("Target",{type:"num",value:r.tgt||"",get:()=>r.tgt||"",ph:"max",allowEmpty:true,set:v=>r.tgt=v===""?0:v}),fld("Max",{type:"num",value:r.max||"",get:()=>r.max||"",allowEmpty:true,set:v=>r.max=v===""?0:v})));
    const advBox=document.createElement("div"); f.appendChild(advBox);
    const inf=infoBox(); f.appendChild(inf);
    const rf=()=>{ const lv=num(r.lvl), mx=num(r.max)||((PET_INFO[r.n]||{}).max)||0;
      if(lv>0&&lv%10===0&&lv<=mx){ if(!advBox.firstChild||advBox.dataset.lv!==String(lv)){ advBox.innerHTML=""; advBox.dataset.lv=String(lv);
          advBox.appendChild(fld(`Lv ${lv} advance already done`,{type:"check",value:num(r.advAt)===lv,set:v=>{ r.advAt=v?lv:0; rf(); }})); } }
      else { advBox.innerHTML=""; advBox.dataset.lv=""; }
      const c=petCost(r), sk=PET_SKILL[r.n];
      inf.innerHTML=(sk?`${sk[1]<=14?`Priority <b>#${sk[1]}</b> · `:""}${sk[0]?`<b>${esc(sk[0])}</b>`:""}${sk[2]?" · "+esc(sk[2]):""}<br>`:"")+
        (c?`To target: food <b>${c.exact?"":"~"}${fmt(c.food)}</b> · manuals <b>${fmt(c.manuals)}</b> · potions <b>${fmt(c.potions)}</b> · medallions <b>${fmt(c.medals)}</b><br>Worth <b>${fmtBig(c.kvk)}</b> KvK / SG points`:"Pick a pet from the list to see costs."); };
    rf(); return rf; },
    onDelete:()=>{ const i=state.pets.rows.indexOf(r); if(i>-1) state.pets.rows.splice(i,1); }});
}

/* ---------- gold hero shards: star tiers ----------
   Each star has 6 steps (T0–T5). The first 5 steps cost the tier's base amount and the 6th costs the next tier's base:
   0★: 1,1,1,1,1,5 · 1★: 5×5 + 15 · 2★: 15×5 + 40 · 3★: 40×5 + 100 · 4★: 100×6  → 0★ to 5★ = 1,065 shards */
const SHARD_LEAF=[1,1,1,1,1,5, 5,5,5,5,5,15, 15,15,15,15,15,40, 40,40,40,40,40,100, 100,100,100,100,100,100];
const SHARD_MAX=SHARD_LEAF.length; // 30 = 5★ max
const starLabel=p=>p>=SHARD_MAX?"5★ Max":`${Math.floor(p/6)}★ T${p%6}`;
const starGlyphs=p=>{ const s=Math.min(5,Math.floor(p/6)); return "★".repeat(s)+"☆".repeat(5-s); };
// goal label on each hero row: 5★ heroes (main lineups) vs heroes that stop lower
const shardGoalTag=(p,t)=>t>=SHARD_MAX?`<span class="tag gold sh3-goal">${p<24?"4★ first, then 5★":"Goal 5★"}</span> `:(p>=t?"":`<span class="tag plain sh3-goal">Stop at ${Math.floor(t/6)}★${t%6?" T"+t%6:""}</span> `);
const fmtSoon=d=>{ const t=new Date(d+"T00:00:00"); return isNaN(t)?d:t.toLocaleDateString("en-AU",{day:"numeric",month:"short"}); };
const STAR_OPTS=Array.from({length:SHARD_MAX+1},(_,i)=>[String(i),starLabel(i)]);
const hasStars=r=>r.pos!=null&&r.pos!=="";
// a hero added before it is out (e.g. Gen 8): kept out of the lists until you set its stars
const shardSoon=r=>!!r.soon&&!hasStars(r);
function shardNeed(r){ if(!hasStars(r)) return num(r.need); const a=Math.max(0,Math.min(SHARD_MAX,num(r.pos))), b=Math.max(a,Math.min(SHARD_MAX,r.tgt==null||r.tgt===""?SHARD_MAX:num(r.tgt))); let t=0; for(let i=a;i<b;i++) t+=SHARD_LEAF[i]; return t; }
let shardFocus=null;
function renderShards(){
  const L=state.goldShards||[]; let N=0,H=0,S=0,dn=0;
  L.forEach(r=>{ const n=shardNeed(r),h=num(r.have); N+=n; H+=Math.min(h,n); S+=Math.max(0,n-h); if(h>=n&&n>0) dn++; });
  const top=shardOrder()[0]; // most-used hero still short
  // rally heroes for shards (one-time default: Ava, Yang, Wee & Woo — change per hero in its edit panel)
  if(!state.shardRallySet){ L.forEach(r=>{ r.rally=["Ava","Yang","Wee & Woo"].includes(r.n); }); state.shardRallySet=true; }
  const gen=num(state.shardGeneral), genFor=genOrder()[0]; // general shards → most-used hero still short
  const tn=top&&hasStars(top)?SHARD_LEAF[num(top.pos)]:0;
  // closest star = fewest shards to go (own + General shards for the General target)
  const gstep=genFor&&hasStars(genFor)&&num(genFor.pos)<SHARD_MAX?SHARD_LEAF[num(genFor.pos)]-num(genFor.have):0, genCovers=gstep>0&&gen>=gstep;
  const close=L.filter(r=>hasStars(r)&&num(r.pos)<SHARD_MAX&&(r.rally||r.focus)).map(r=>({r,left:SHARD_LEAF[num(r.pos)]-num(r.have)})).sort((a,b)=>a.left-b.left)[0];
  $("#shardTiles").innerHTML=(close?tileH({id:"shNext",label:`Closest star: ${esc(close.r.n)} → ${esc(starLabel(num(close.r.pos)+1))}`,value:close.left<=0?"Ready":fmt(close.left)+" short",color:close.left<=0?"var(--green)":"",txt:true,sub:`${fmt(num(close.r.have))} / ${fmt(SHARD_LEAF[num(close.r.pos)])} shards`,p:pc(num(close.r.have),SHARD_LEAF[num(close.r.pos)]),cls:close.left<=0?"ok":""}):tileH({label:"Focus heroes",value:"All done",txt:true}))+
    tileH({id:"shGen",label:"General Mythic shards",value:fmt(gen),sub:genHold()?`<span class="ok">saving for ${esc(genHold().for)}</span> · ${fmt(gen)}/${fmt(num(genHold().target))}`:genFor?(genCovers?`<span class="ok">covers ${esc(genFor.n)} → ${esc(starLabel(num(genFor.pos)+1))} ✓</span>`:`use on <b>${esc(genFor.n)}</b>`):"any hero except Amadeus & Helga"});
  on("shNext",()=>close&&openShardSheet(close.r));
  on("shGen",openGeneralShardSheet);
  const b=$("#goldShardBody");
  const starPos=r=>hasStars(r)?num(r.pos):-1, isDone=r=>{ const n=shardNeed(r); return (hasStars(r)&&num(r.pos)>=SHARD_MAX)||(n>0&&num(r.have)>=n); };
  const soonL=L.map((r,i)=>({r,i})).filter(x=>shardSoon(x.r));
  const order=L.map((r,i)=>({r,i})).filter(x=>!shardSoon(x.r)).sort((a,c)=>heroUse(c.r.n)-heroUse(a.r.n)||starPos(c.r)-starPos(a.r)||String(a.r.n).localeCompare(String(c.r.n)));
  const open=order.filter(x=>!isDone(x.r)), pin=open.filter(x=>x.r.focus), rest=open.filter(x=>!x.r.focus), focus=pin.concat(rest.slice(0,3)), next=rest.slice(3).filter(x=>heroUse(x.r.n)>=15), spare=rest.slice(3).filter(x=>heroUse(x.r.n)<15), done=order.filter(x=>isDone(x.r));
  let rank=0;
  const row=({r,i})=>{ rank++; const h=num(r.have),st=hasStars(r),p=num(r.pos),maxed=st&&p>=SHARD_MAX,nx=st&&!maxed?SHARD_LEAF[p]:0,ready=nx&&h>=nx;
    // one tight row: rank · portrait · name + stars over the bar and its count · Have box (Upgrade button when ready)
    return `<div class="shrow3 ${maxed?"done":""}" data-i="${i}">
      <button class="sh2-id" data-i="${i}" aria-label="Edit ${esc(r.n||"hero")}"><span class="shr-rank">${rank}</span>${heroAv(r.n)}
        <span class="sh3-main"><span class="sh3-top"><b>${esc(r.n||"Hero")}</b>${r.rally?" "+icoI("sword"):""} ${shardSoon(r)?`<span class="tag acc sh3-goal">Coming ${esc(fmtSoon(r.soon))}</span> `:""}${maxed||(!st&&!shardSoon(r))?"":shardGoalTag(p,num(r.tgt==null?SHARD_MAX:r.tgt))}${st?`<span class="gold sh3-st">${starGlyphs(p)}</span> <span class="sh3-lb">${esc(starLabel(p))}</span>`:(shardSoon(r)?'<span class="faint">tap to set stars once unlocked</span>':'<span class="faint">tap to set stars</span>')}</span>
        ${maxed?'<span class="sh3-prog"><span class="ok">5★ max ✓</span></span>':st?`<span class="sh3-prog">${barH(pc(h,nx),ready?"ok":"")}<span class="sh3-of"><b>${fmt(h)}</b>/${fmt(nx)}</span></span>`:""}</span></button>
      <span class="sh3-act">${ready&&!maxed?`<button class="didit sh2-up" data-i="${i}">→ ${esc(starLabel(p+1))}</button>`:""}<label class="sh2-have"><span class="sr-only">Have</span><input inputmode="numeric" data-i="${i}" value="${h}" aria-label="${esc(r.n)} shards in hand"></label></span></div>`; };
  const grp=(t,sub)=>`<div class="shgrp"><span>${t}</span><small>${sub}</small></div>`;
  const rows=L2=>`<div class="sh3grid">${L2.map(row).join("")}</div>`;
  b.innerHTML=(focus.length?grp("Focus now","")+rows(focus):"")+
    (next.length?grp("Next up","")+rows(next):"")+
    (soonL.length?grp(`Coming soon (${soonL.length})`,"")+rows(soonL):"")+
    (spare.length?`<details class="shfold"${state.ui.shSpare?" open":""} data-k="shSpare"><summary>${grp(`Spare shards only (${spare.length})`,"")}</summary>${rows(spare)}</details>`:"")+
    (done.length?`<details class="shfold"${state.ui.shDone?" open":""} data-k="shDone"><summary>${grp(`Done (${done.length})`,"")}</summary>${rows(done)}</details>`:"")||`<div class="empty">No heroes yet — tap “+ Add hero” below.</div>`;
  b.querySelectorAll("details.shfold").forEach(d=>d.ontoggle=()=>{ state.ui[d.dataset.k]=d.open; scheduleSave(); });
  bindAll(b,".sh2-id",x=>openShardSheet(L[+x.dataset.i]));
  bindAll(b,".sh2-up",x=>{ const r=L[+x.dataset.i], p=num(r.pos), snap=JSON.stringify(state); r.pos=p+1; r.have=Math.max(0,num(r.have)-SHARD_LEAF[p]); afterEdit(); toast(`${r.n}: ${starLabel(p+1)} (−${SHARD_LEAF[p]} shards)`,snap); });
  b.querySelectorAll(".sh2-have input").forEach(x=>{ x.onfocus=()=>x.select(); x.onkeydown=e=>{ if(e.key==="Enter") x.blur(); };
    x.onchange=()=>{ const r=L[+x.dataset.i]; if(!/\d/.test(x.value)){ x.value=num(r.have); return; } const v=Math.max(0,num(x.value)); r.have=Math.round(v); afterEdit(); }; });
  on("addGoldShard",()=>{ const r={n:"New hero",need:0,have:0,pos:0,tgt:SHARD_MAX}; L.push(r); afterEdit(); openShardSheet(r); });
}
function shardOrder(){ // every hero still short, most-used first
  return (state.goldShards||[]).filter(r=>shardNeed(r)>num(r.have)&&!(hasStars(r)&&num(r.pos)>=SHARD_MAX)).sort((a,b)=>heroUse(b.n)-heroUse(a.n));
}
// saving General shards for a new generation: nothing suggests spending them until the date
const genHold=()=>{ const h=state.genHold; return h&&h.until&&gameToday()<=h.until?h:null; };
function genOrder(){ // heroes general shards can go to, most-used first (not Amadeus/Helga, not done)
  if(genHold()) return [];
  return (state.goldShards||[]).filter(r=>!/amadeus|helga/i.test(r.n||"")&&shardNeed(r)>num(r.have)).sort((a,b)=>heroUse(b.n)-heroUse(a.n));
}
function openGeneralShardSheet(){
  openSheet({title:"General Mythic shards",sub:"Fit any Mythic hero except Amadeus and Helga.",build(f){
    f.appendChild(fld("General shards in hand",{type:"num",value:state.shardGeneral||0,get:()=>state.shardGeneral||0,set:v=>state.shardGeneral=v}));
    const inf=infoBox(); f.appendChild(inf);
    const rf=()=>{ const g=num(state.shardGeneral), top=genOrder().slice(0,3);
      inf.innerHTML=`<b>Best use:</b> most-used heroes first — `+(top.length?top.map(r=>`${esc(r.n)} needs <b>${fmt(shardNeed(r)-num(r.have))}</b>`).join(", then "):"all done")+
        `.<br>Amadeus only takes his own shards.`+(g?`<br>You have <b>${fmt(g)}</b> to place.`:""); };
    rf(); return rf; }});
}
function openShardSheet(r){
  openSheet({title:r.n||"Hero",sub:"Star tier and hero shards.",build(f){
    f.appendChild(fld("Hero",{value:r.n,set:v=>r.n=v}));
    f.appendChild(frow(fld("Star tier now",{type:"select",value:hasStars(r)?String(num(r.pos)):"",options:(hasStars(r)?[]:[["","— not set —"]]).concat(STAR_OPTS),set:v=>{ r.pos=v===""?null:parseInt(v,10); if(r.tgt==null) r.tgt=SHARD_MAX; }}),
      fld("Target",{type:"select",value:String(r.tgt==null?SHARD_MAX:num(r.tgt)),options:STAR_OPTS,set:v=>r.tgt=parseInt(v,10)})));
    f.appendChild(fld("Hero shards in hand",{type:"num",value:r.have,get:()=>r.have,set:v=>r.have=v}));
    f.appendChild(fld("Rally hero (⚔ marker)",{type:"check",value:r.rally,set:v=>r.rally=v}));
    f.appendChild(fld("Focus hero",{type:"check",value:!!r.focus,set:v=>{ if(v) r.focus=true; else delete r.focus; },hint:"Shows under Focus now, with your top 3."}));
    const inf=infoBox(); f.appendChild(inf);
    const rf=()=>{ if(!hasStars(r)){ inf.innerHTML=`Set the star tier and the shards needed are worked out for you. (Old number: <b>${fmt(num(r.need))}</b>)`; return; }
      const n=shardNeed(r), h=num(r.have), p=num(r.pos), nx=p<SHARD_MAX?SHARD_LEAF[p]:0;
      inf.innerHTML=p>=SHARD_MAX?"5★ Max ✓":`Next step (${esc(starLabel(p+1))}): <b>${nx}</b> shards<br>To ${esc(starLabel(r.tgt==null?SHARD_MAX:num(r.tgt)))}: <b>${fmt(n)}</b> shards · ${h>=n?'<span class="ok">you have enough ✓</span>':`<span class="warn">${fmt(n-h)} short</span>`}`; };
    rf(); return rf;
  },onDelete:()=>{ const i=state.goldShards.indexOf(r); if(i>-1) state.goldShards.splice(i,1); }});
}

/* ---------- governor gear ---------- */
/* ---------- governor gear plan (your rule) ----------
   Infantry + Archer go up a tier first; Cavalry follows one tier behind:
   Inf+Arch → Gold T1, Inf+Arch → Gold T2, Cav → Gold T1, Inf+Arch → Gold T3, Cav → Gold T2 … (each tier = its 0★) */
const GOV_MS=[14,18,22,26,30,34,38,42,46,50,54]; // Gold, Gold T1, Gold T2, Gold T3, Red, Red T1 …
const govIsCav=p=>/cav/i.test(p.name||"");
function govPlan(){
  const g=state.govGear, main=g.pieces.filter(p=>!govIsCav(p)), cav=g.pieces.filter(govIsCav);
  const goals=[]; for(let i=1;i<GOV_MS.length;i++){ goals.push({who:"main",to:GOV_MS[i]}); goals.push({who:"cav",to:GOV_MS[i-1]}); }
  const set=w=>w==="main"?main:cav, open=G=>set(G.who).some(p=>num(p.cur)<G.to);
  const ci=goals.findIndex(open), cur=ci<0?null:goals[ci];
  const mainT=(goals.find(G=>G.who==="main"&&open(G))||{to:GOV_MS[GOV_MS.length-1]}).to;
  const cavT=(goals.find(G=>G.who==="cav"&&open(G))||{to:GOV_MS[GOV_MS.length-1]}).to;
  const label=G=>`${G.who==="main"?"Infantry + Archer":"Cavalry"} → ${GOV_TIERS[G.to][0]}`;
  const tgtOf=p=>govIsCav(p)?cavT:mainT;
  const step=cur?set(cur.who).filter(p=>num(p.cur)<cur.to).sort((a,b)=>num(a.cur)-num(b.cur)):[];
  let s=0,t=0,v=0; step.forEach(p=>{ const r=govRem(num(p.cur),cur.to); s+=r.s; t+=r.t; v+=r.v; });
  return {goals,ci,cur,label,tgtOf,step,need:{s,t,v}};
}
function renderGov(){
  const g=state.govGear; if(!g.have) g.have={satin:0,threads:0,vision:0};
  const P=govPlan(), cur=P.cur; const {s,t,v}=P.need;
  const at=cur?(cur.who==="main"?g.pieces.filter(p=>!govIsCav(p)):g.pieces.filter(govIsCav)).filter(p=>num(p.cur)>=cur.to).length:6, of=cur?(cur.who==="main"?g.pieces.filter(p=>!govIsCav(p)).length:g.pieces.filter(govIsCav).length):6;
  const planH=`Infantry + Archer go up a tier first, Cavalry stays one tier behind.<br>`+P.goals.map((G,idx)=>({G,idx})).filter(({G,idx})=>idx===P.ci-1||idx===P.ci||(idx>P.ci&&(G.who==="main"?state.govGear.pieces.filter(p=>!govIsCav(p)):state.govGear.pieces.filter(govIsCav)).some(p=>num(p.cur)<G.to))).slice(0,4).map(({G,idx})=>{ const done=idx<P.ci||P.ci<0, now=idx===P.ci; return `<span class="${done?"ok":now?"":"faint"}">${done?"✓":now?"▶":"·"} ${esc(P.label(G))}</span>`; }).join("<br>");
  const gn0=govNextStep();
  $("#govPlan").innerHTML=`<button class="u-ddd4bc drow" id="govPlanBtn">${ico("shield","y")}<span class="dt"><b>Next: ${gn0?`${esc(gn0.p.name)} → ${esc((GOV_TIERS[gn0.to]||[""])[0])}`:"plan done ✓"}</b><span>${cur?`${esc(GOV_TIERS[cur.to][0])} step · ${at}/${of} there`:""} · tap for the plan</span></span><span class="chev">›</span></button>`;
  on("govPlanBtn",()=>openSheet({title:"Governor Gear plan",sub:"",build(f){ f.innerHTML=`<p>${planH}</p>`; }}));
  const gpl=govPlanLeft();
  if(gpl.length){ const bag=govBag(), gst=[], at={}; // at = where earlier rows leave each piece
    $("#govPlan").innerHTML=`<b>Your plan</b> <span class="faint">${g.planDate?"· "+esc(fd(g.planDate)):""}</span>`+gpl.map((x,i)=>{ const st=gst[i]=govPlanStep(x,bag,at[x.name]), p=st.p, n=st.need; at[x.name]=st.to;
      const cost=[["s","Satin"],["t","Threads"],["v","Vision"]].filter(([k])=>n[k]).map(([k,l])=>{ const ok=bag[k]>=n[k]; bag[k]-=n[k]; return `<span class="${ok?"ok":"warn"}">${fmtK(n[k])} ${l} ${ok?"✓":"✗"}</span>`; }).join(" · ");
      return `<div class="hgplan"><span class="hgnum">${i+1}</span><span class="hgp-t"><b>${esc(p.name)}</b> <span class="faint">${esc(GOV_TIERS[st.from][0])} → ${esc(GOV_TIERS[st.to][0])}${st.to<x.to?` · goal ${esc(GOV_TIERS[x.to][0])}`:""}</span>${x.gain?` <span class="gold">+${x.gain}%</span>`:""}<br><span class="hgp-c">${cost}</span></span><button class="didit gvp-done" data-i="${i}">✓ Done</button></div>`; }).join("")+
      `<span class="u-font-size-14px faint">Tap Done after you do it in game — it spends the materials and updates the piece.</span>`;
    bindAll($("#govPlan"),".gvp-done",bt=>{ const st=gst[+bt.dataset.i], snap=JSON.stringify(state); if(!govStepDo(st)) return; afterEdit(); toast(`${st.p.name}: ${GOV_TIERS[st.to][0]}`,snap); }); }
  const gn=govNextStep(), np=gn&&gn.p, n1=gn?gn.need:{s:0,t:0,v:0}; // next single upgrade, shared with Home
  const mt=(id,l,need,have)=>stepTileH(id,l,have,{gvS:n1.s,gvG:n1.t,gvV:n1.v}[id],need);
  $("#govTiles").innerHTML=tileH({id:"gvT",label:"Current step",value:cur?esc(GOV_TIERS[cur.to][0]):"Plan done",txt:true,sub:cur?`${cur.who==="main"?"Inf + Archer":"Cavalry"} · ${at}/${of} there`:"",p:pc(at,of),cls:at===of?"ok":""})+
    mt("gvS","Satin",s,num(g.have.satin))+mt("gvG","Gilded Threads",t,num(g.have.threads))+mt("gvV","Artisan's Vision",v,num(g.have.vision));
  on("gvT",()=>P.step[0]&&openGovPieceSheet(P.step[0])); ["gvS","gvG","gvV"].forEach(id=>on(id,openGovMatsSheet));
  const b=$("#govBody");
  b.className="card dcard mt"; b.removeAttribute("style");
  b.innerHTML=`<div class="dch"><h3>Your pieces</h3><span class="faint fs13">tap to update</span></div>`+g.pieces.map((p,i)=>({p,i})).sort((x,y)=>byTroop(x.p,y.p,q=>q.name)||(x.p.cur>=P.tgtOf(x.p))-(y.p.cur>=P.tgtOf(y.p))||num(x.p.cur)-num(y.p.cur)).map(({p,i})=>{ const tgt=P.tgtOf(p), done=p.cur>=tgt, nx=np===p;
    return `<button class="drow vcard" data-i="${i}">${ico("shield",done?"g":nx?"y":"")}<span class="dt"><b>${esc(p.name||"Piece")}</b><span>${done?'<span class="ok">at target ✓</span>':nx?'<span class="gold">next to upgrade</span>':govIsCav(p)?"waits for Inf + Archer":`→ ${esc((GOV_TIERS[tgt]||[""])[0])}`}</span><span class="pbar"><i class="${done?"ok":""}" style="width:${tgt>0?pc(p.cur,tgt):100}%"></i></span></span><span class="u-b2958c dv">${esc(GOV_TIERS[p.cur]?GOV_TIERS[p.cur][0]:"—")}</span></button>`; }).join("");
  bindAll(b,".vcard",x=>openGovPieceSheet(g.pieces[+x.dataset.i]));
  $("#govNote").innerHTML=""; // the Next row and the piece rows say it
}
const govOpts=()=>GOV_TIERS.map((r,i)=>[String(i),r[0]]);
function openGovTargetSheet(){ const g=state.govGear; openSheet({title:"Governor Gear target",sub:"All 6 pieces aim for this tier.",build(f){ f.appendChild(fld("Target tier",{type:"select",value:String(g.targetIdx),options:govOpts(),set:v=>g.targetIdx=parseInt(v,10)})); }}); }
function openGovMatsSheet(){ const h=state.govGear.have; openSheet({title:"Governor Gear materials",sub:"In your bag right now.",build(f){
  f.appendChild(fld("Satin",{type:"num",value:h.satin,get:()=>h.satin,set:v=>h.satin=v}));
  f.appendChild(frow(fld("Gilded Threads",{type:"num",value:h.threads,get:()=>h.threads,set:v=>h.threads=v}),fld("Artisan's Vision",{type:"num",value:h.vision,get:()=>h.vision,set:v=>h.vision=v}))); }}); }
function openGovPieceSheet(p){ openSheet({title:p.name||"Piece",sub:"Governor Gear piece.",build(f){
  f.appendChild(fld("Name",{value:p.name,set:v=>p.name=v}));
  f.appendChild(fld("Current tier",{type:"select",value:String(p.cur),options:govOpts(),set:v=>p.cur=parseInt(v,10)}));
  const inf=infoBox(); f.appendChild(inf);
  const rf=()=>{ const r=govRem(p.cur,state.govGear.targetIdx); inf.innerHTML=p.cur>=state.govGear.targetIdx?"At target ✓":`To ${esc(GOV_TIERS[state.govGear.targetIdx][0])}: <b>${fmt(r.s)}</b> Satin · <b>${fmt(r.t)}</b> Threads · <b>${fmt(r.v)}</b> Vision`; }; rf(); return rf; }}); }

