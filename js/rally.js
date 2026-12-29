"use strict";
/* =====================================================================
   RALLY
   ===================================================================== */
function renderRally(){
  const c=state.combat, col=p=>p>=60?"ok":p>=50?"warn":"bad";
  const ap=(num(c.attW)+num(c.attL))>0?num(c.attW)/(num(c.attW)+num(c.attL))*100:0;
  const dp=(num(c.defW)+num(c.defL))>0?num(c.defW)/(num(c.defW)+num(c.defL))*100:0;
  $("#combatTiles").innerHTML=
    tileH({id:"cAtt",label:"Attacker win rate",value:ap.toFixed(0)+"%",color:`var(--${col(ap)==="ok"?"green":col(ap)==="warn"?"amber":"red"})`,sub:`${fmt(num(c.attW))} W · ${fmt(num(c.attL))} L`,p:ap,cls:col(ap)})+
    tileH({id:"cDef",label:"Defender win rate",value:dp.toFixed(0)+"%",color:`var(--${col(dp)==="ok"?"green":col(dp)==="warn"?"amber":"red"})`,sub:`${fmt(num(c.defW))} W · ${fmt(num(c.defL))} L`,p:dp,cls:col(dp)})+
    tileH({id:"cLeth",label:"Squads' Lethality",value:num(c.leth).toFixed(1)+"%",sub:"main goal"})+
    tileH({id:"cHp",label:"Squads' Health",value:num(c.hp).toFixed(1)+"%",sub:"raise via Battle Tier VI"});
  ["cAtt","cDef","cLeth","cHp"].forEach(id=>on(id,openCombatSheet)); renderStats(); renderBattle();
  // pillars
  const pl=$("#pillars");
  const prow=(p,i)=>{ const ratio=p.b>0?p.v/p.b:1, cls=ratio>=1?"ok":ratio>=0.85?"warn":"bad";
    return `<button class="u-grid-template-columns-1fr lrow" data-i="${i}"><span class="pillar"><span class="pn">${esc(p.name)}</span>
      <span class="bar ${cls}"><i style="width:${Math.min(100,ratio*100).toFixed(1)}%"></i>${p.b>0?`<span class="bench" style="left:${Math.min(99,p.b/Math.max(p.v,p.b)*100).toFixed(1)}%"></span>`:""}</span>
      <span class="pv">${fmtBig(p.v)} / ${fmtBig(p.b)}</span><span class="grade g-${esc(p.g||"")}">${esc(p.g)||"–"}</span></span></button>`; };
  // behind the benchmark first; areas you're ahead in fold away
  const P=state.pillars.map((p,i)=>({p,i})), behind=P.filter(({p})=>p.b>0&&p.v<p.b), ahead=P.filter(x=>!behind.includes(x));
  pl.innerHTML=(behind.length?behind.map(({p,i})=>prow(p,i)).join(""):'<p class="dnote">Ahead of the benchmark everywhere ✓</p>')+
    (ahead.length?`<details class="dfold"><summary>Ahead in ${ahead.length} more ›</summary>${ahead.map(({p,i})=>prow(p,i)).join("")}</details>`:"");
  bindAll(pl,".lrow",b=>openPillarSheet(state.pillars[+b.dataset.i]));
  renderFocusHeroes(); renderWeekly(); renderProgress(); renderHeroCards(); renderHeroRoles(); renderMyForms(); renderShards(); renderMasters(); renderMystic();
}
/* ---------- Focus heroes: shards, widgets and the next step for each focus hero, in one place ---------- */
function renderFocusHeroes(){ const box=$("#focusHeroes"); if(!box) return;
  const G=state.goldShards||[], W=(state.widgets&&state.widgets.rows)||[];
  const F=G.filter(r=>r.rally||r.focus).sort((a,b)=>heroUse(b.n)-heroUse(a.n));
  const gen=num(state.shardGeneral), gf=genOrder()[0]; // General shards go to this hero
  if(!F.length){ box.innerHTML=""; return; }
  box.innerHTML=`<div class="card dcard"><div class="dch"><h3>Focus heroes</h3><span class="faint fs13">stars · widgets · next step</span></div>`+F.map(r=>{
    const st=hasStars(r), p=num(r.pos), nx=st&&p<SHARD_MAX?SHARD_LEAF[p]:0, h=num(r.have), w=W.find(x=>x.hero===r.n), wl=w?num(w.lvl):null, wn=w&&wl<10?widNext(wl):0;
    const sh=!st?"set stars":p>=SHARD_MAX?'<span class="ok">5★ max</span>':h>=nx?`<span class="ok">${esc(starLabel(p+1))} ready</span>`:gf===r&&h+gen>=nx?`<span class="ok">${esc(starLabel(p+1))} ready with General shards</span>`:`${fmt(nx-h)} shards to ${esc(starLabel(p+1))}${gf===r&&gen?` (${fmt(gen)} General)`:""}`;
    const wd=w==null?"":wl>=10?' · widgets <span class="ok">max</span>':num(w.have)>=wn?` · widgets <span class="ok">Lv ${wl+1} ready</span>`:` · widgets ${fmt(wn-num(w.have))} short`;
    return `<button class="drow fhrow" data-n="${esc(r.n)}">${heroAv(r.n)}<span class="dt"><b>${esc(r.n)} <span class="u-font-weight-500 gold">${st?starGlyphs(p):""}</span></b><span>${sh}${wd}</span></span><span class="dv">${st?esc(starLabel(p)):"—"}<small>${w?`widgets ${wl}/10`:""}</small></span></button>`; }).join("")+`</div>`;
  bindAll(box,".fhrow",b=>openShardSheet(G.find(x=>x.n===b.dataset.n))); }
function openCombatSheet(){
  const c=state.combat;
  openSheet({title:"Combat quality",sub:"From your battle reports and stats screen.",build(f){
    f.appendChild(frow(fld("Attacker wins",{type:"num",value:c.attW,get:()=>c.attW,set:v=>c.attW=v}),fld("Attacker losses",{type:"num",value:c.attL,get:()=>c.attL,set:v=>c.attL=v})));
    f.appendChild(frow(fld("Defender wins",{type:"num",value:c.defW,get:()=>c.defW,set:v=>c.defW=v}),fld("Defender losses",{type:"num",value:c.defL,get:()=>c.defL,set:v=>c.defL=v})));
    f.appendChild(frow(fld("Squads' Lethality %",{type:"num",decimal:true,value:c.leth,get:()=>c.leth,set:v=>c.leth=v}),fld("Squads' Health %",{type:"num",decimal:true,value:c.hp,get:()=>c.hp,set:v=>c.hp=v})));
  }});
}
/* ---------- Battle stats: the game's stats screen (Battle Results, Military, City Defenses) ---------- */
const STAT_TROOPS=[["inf","Infantry"],["cav","Cavalry"],["arc","Archer"]], STAT_KINDS=[["att","Attack"],["def","Defense"],["hp","Health"],["leth","Lethality"]];
const STAT_MIL=[["queue","March queue",""],["deploy","Deployment capacity",""],["march","March speed up","%"],["trainCap","Training capacity",""],["trainSpd","Training speed","%"],["healSpd","Healing speed","%"],["sqAtt","Squads' Attack","%"],["sqDef","Squads' Defense","%"]];
const STAT_CITY=[["defAtt","Defender Squads' Attack"],["defDef","Defender Squads' Defense"],["terAtt","Territory Defender Attack"],["terDef","Territory Defender Defense"]];
function statsInit(){ const c=state.combat; if(!c.mil) c.mil={}; if(!c.troops) c.troops={}; STAT_TROOPS.forEach(([k])=>{ if(!c.troops[k]) c.troops[k]={}; }); if(!c.city) c.city={}; return c; }
const pctTxt=v=>v===""||v==null?"—":num(v).toFixed(1)+"%";
function renderStats(){ const box=$("#statsBody"); if(!box) return; const c=statsInit();
  const W=num(c.wins), L=num(c.losses), kd=num(c.troopLosses)>0?num(c.kills)/num(c.troopLosses):0;
  const P=(c.prev&&c.prev.v)||{}, dl=(k,f,inv)=>{ if(P[k]==null) return ""; const d=num(c[k])-num(P[k]); return d?`<small class="${(d>0)!==!!inv?"ok":"bad"}">${d>0?"+":"−"}${((f||fmt))(Math.abs(d))}</small>`:""; };
  const row=(t,v,d)=>`<div class="drow stx"><span class="dt"><b>${t}</b></span><span class="dv plain">${v}${d||""}</span></div>`;
  box.innerHTML=`<div class="card dcard"><div class="dch"><h3>Battle results</h3><span class="faint fs13">${c.statsDate?esc(fd(c.statsDate))+" · ":""}tap to update ›</span></div>
    ${c.prev&&c.prev.d?`<p class="faint fs12 bcnote">Changes since ${esc(fd(c.prev.d))}</p>`:""}${row("Won",fmt(W),dl("wins"))}${row("Lost",fmt(L),dl("losses",0,1))}${row("Win ratio",W+L?(W/(W+L)*100).toFixed(1)+"%":"—")}${row("Kills",fmtBig(num(c.kills)),dl("kills",fmtBig))}${row("Troops lost",fmtBig(num(c.troopLosses)),dl("troopLosses",fmtBig,1))}${row("Kills per troop lost",kd?kd.toFixed(2):"—")}${row("Successful scouts",fmt(num(c.scouts)),dl("scouts"))}
    <div class="dsub">Military</div><div class="milgrid">${STAT_MIL.map(([k,t,u])=>`<div><span>${t}</span><b>${u?pctTxt(c.mil[k]):(c.mil[k]===""||c.mil[k]==null?"—":fmt(num(c.mil[k])))}</b></div>`).join("")}</div></div>
    <div class="u-padding-0-overflow-hidden card mt"><table class="gcalc"><tr><th></th>${STAT_TROOPS.map(([,t])=>`<th>${t}</th>`).join("")}</tr>${STAT_KINDS.map(([k,t])=>{ const vs=STAT_TROOPS.map(([tk])=>num(c.troops[tk][k])), lo=Math.min(...vs), has=vs.some(v=>v>0);
      return `<tr><td>${t}</td>${STAT_TROOPS.map(([tk],i)=>`<td class="mono${has&&vs[i]===lo?" weak":""}">${pctTxt(c.troops[tk][k])}</td>`).join("")}</tr>`; }).join("")}<tr><td colspan="4" class="faint fs12">Amber = weakest troop type for that stat</td></tr></table></div>
    <div class="card dcard mt"><div class="dch"><h3>City defenses</h3></div>${STAT_CITY.map(([k,t])=>row(t,pctTxt(c.city[k]))).join("")}</div>`;
  box.querySelectorAll(".dcard,.card").forEach(el=>{ el.style.cursor="pointer"; el.onclick=openStatsSheet; }); }
const STAT_KEEP=["wins","losses","attW","attL","defW","defL","scouts","kills","troopLosses","leth","hp"];
function openStatsSheet(){ const c=statsInit(), today=fcToday(), keep=()=>{ if(c.statsDate===today||c._kept) return; Object.defineProperty(c,"_kept",{value:true,configurable:true}); c.prev={d:c.statsDate||"",v:Object.fromEntries(STAT_KEEP.map(k=>[k,c[k]]))}; c.statsDate=today; };
  const n=(o,k,t,dec)=>fld(t,{type:"num",decimal:!!dec,allowEmpty:true,value:o[k],get:()=>o[k],set:v=>{ keep(); o[k]=v; }});
  const h=t=>{ const d=document.createElement("div"); d.className="dsub"; d.textContent=t; return d; };
  openSheet({title:"Stats screen",sub:"From the game: Governor → Stats (research and base stats; leaves out hero gear and charms).",build(f){
    f.appendChild(fld("Date of these stats",{type:"date",value:c.statsDate||"",set:v=>{ if(v!==c.statsDate&&!c._kept){ keep(); } c.statsDate=v; }}));
    f.appendChild(h("Battle results"));
    f.appendChild(frow(n(c,"wins","Battle victories"),n(c,"losses","Battle losses")));
    f.appendChild(frow(n(c,"attW","Attacker victory"),n(c,"attL","Attacker defeat")));
    f.appendChild(frow(n(c,"defW","Defensive victory"),n(c,"defL","Defensive defeat")));
    f.appendChild(frow(n(c,"kills","Kills"),n(c,"troopLosses","Losses (troops)")));
    f.appendChild(n(c,"scouts","Successful scouts"));
    f.appendChild(h("Military"));
    for(let i=0;i<STAT_MIL.length;i+=2) f.appendChild(frow(...STAT_MIL.slice(i,i+2).map(([k,t,u])=>n(c.mil,k,t+(u?" %":""),!!u))));
    f.appendChild(frow(n(c,"leth","Squads' Lethality %",1),n(c,"hp","Squads' Health %",1)));
    STAT_TROOPS.forEach(([tk,tt])=>{ f.appendChild(h(tt)); f.appendChild(frow(...STAT_KINDS.slice(0,2).map(([k,t])=>n(c.troops[tk],k,t+" %",1)))); f.appendChild(frow(...STAT_KINDS.slice(2).map(([k,t])=>n(c.troops[tk],k,t+" %",1)))); });
    f.appendChild(h("City defenses"));
    f.appendChild(frow(...STAT_CITY.slice(0,2).map(([k,t])=>n(c.city,k,t+" %",1)))); f.appendChild(frow(...STAT_CITY.slice(2).map(([k,t])=>n(c.city,k,t+" %",1))));
  }}); }
/* ---------- Battle stats from a scout report of your own city: everything counted (research, hero gear, charms, gov gear) ---------- */
const BAT_SRC={att:"Gov gear, research, hero imbuements",def:"Gov gear, research, hero imbuements",leth:"Hero gear helm + boots, charms",hp:"Hero gear gloves + chest, charms"};
function batInit(){ const c=state.combat; if(!c.scout) c.scout={d:"",v:{}}; STAT_TROOPS.forEach(([k])=>{ if(!c.scout.v[k]) c.scout.v[k]={}; }); return c.scout; }
function renderBattle(){ const box=$("#battleBody"); if(!box) return; const S=batInit(), P=S.prev&&S.prev.v;
  const KS=[["att","Attack"],["def","Defense"],["leth","Lethality"],["hp","Health"]];
  const all=[]; STAT_TROOPS.forEach(([tk,tt])=>KS.forEach(([k,t])=>{ const v=S.v[tk][k]; if(v!==""&&v!=null) all.push({tk,tt,k,t,v:num(v)}); }));
  const tg=num(S.tgt);
  const weak=all.filter(x=>x.k==="leth"||x.k==="hp").sort((a,b)=>a.v-b.v).slice(0,2);
  const isWeak=(tk,k)=>weak.some(w=>w.tk===tk&&w.k===k);
  const dl=(tk,k)=>{ if(!P||!P[tk]||P[tk][k]==null||P[tk][k]==="") return ""; const d=num(S.v[tk][k])-num(P[tk][k]); return d?` <small class="${d>0?"ok":"bad"}">${d>0?"+":"−"}${Math.abs(d).toFixed(1)}</small>`:""; };
  box.innerHTML=`<div class="u-padding-0-overflow-hidden card"><table class="gcalc"><tr><th></th>${STAT_TROOPS.map(([,t])=>`<th>${t}</th>`).join("")}</tr>${KS.map(([k,t])=>`<tr><td>${t}</td>${STAT_TROOPS.map(([tk])=>`<td class="mono${isWeak(tk,k)?" weak":""}">${pctTxt(S.v[tk][k])}${dl(tk,k)}</td>`).join("")}</tr>`).join("")}<tr><td colspan="4" class="faint fs12">${S.d?"Scout report of your city, "+esc(fd(S.d))+(S.prev&&S.prev.d?" · changes since "+esc(fd(S.prev.d)):"")+" · ":""}tap to update · amber = your two weakest</td></tr></table></div>
    ${weak.length?`<div class="card mt"><h3>Improve next</h3>${weak.map(w=>`<p class="dnote"><b>${w.tt} ${w.t} (${w.v.toFixed(1)}%)</b>${tg?` · ${fmt(Math.round(Math.max(0,tg-w.v)))} to go to ${fmt(tg)}%`:""} — ${BAT_SRC[w.k]}.</p>`).join("")}<p class="faint fs12">Where each stat comes from: Attack / Defense ← ${BAT_SRC.att}. Lethality ← ${BAT_SRC.leth}. Health ← ${BAT_SRC.hp}.</p></div>`:""}`;
  box.querySelectorAll(".card").forEach(el=>{ el.style.cursor="pointer"; el.onclick=openBattleSheet; }); }
function openBattleSheet(){ const S=batInit(), today=fcToday(); let kept=false;
  const keep=()=>{ if(kept||S.d===today) return; kept=true; S.prev={d:S.d||"",v:JSON.parse(JSON.stringify(S.v))}; S.d=today; };
  openSheet({title:"Battle stats",sub:"From a scout report of your own city (Mail → scout report → Stat Bonuses).",build(f){
    f.appendChild(fld("Date of the report",{type:"date",value:S.d||"",set:v=>{ if(v!==S.d) keep(); S.d=v; }}));
    f.appendChild(fld("Target for Lethality and Health %",{type:"num",allowEmpty:true,value:S.tgt||"",get:()=>S.tgt||"",ph:"e.g. 1500",set:v=>S.tgt=v===""?0:v}));
    STAT_TROOPS.forEach(([tk,tt])=>{ const h=document.createElement("div"); h.className="dsub"; h.textContent=tt; f.appendChild(h);
      const n=(k,t)=>fld(t+" %",{type:"num",decimal:true,allowEmpty:true,value:S.v[tk][k],get:()=>S.v[tk][k],set:v=>{ keep(); S.v[tk][k]=v; }});
      f.appendChild(frow(n("att","Attack"),n("def","Defense"))); f.appendChild(frow(n("leth","Lethality"),n("hp","Health"))); });
  }}); }
function openPillarSheet(p){
  openSheet({title:p.name,sub:"Power for this pillar vs the in-game benchmark.",build(f){
    f.appendChild(frow(fld("Your power",{type:"num",value:p.v,get:()=>p.v,set:v=>p.v=v,hint:"shorthand works: 12.5m"}),fld("Benchmark",{type:"num",value:p.b,get:()=>p.b,set:v=>p.b=v})));
    f.appendChild(fld("In-game grade",{type:"select",value:p.g||"",options:[["","–"],["SS","SS"],["S","S"],["A","A"],["B","B"],["C","C"],["D","D"]],set:v=>p.g=v}));
    const inf=infoBox(); f.appendChild(inf);
    const r=()=>{ const ratio=p.b>0?p.v/p.b:0; inf.innerHTML=p.b>0?`You're at <b>${(ratio*100).toFixed(0)}%</b> of the benchmark (${ratio>=1?"ahead":"behind by "+fmtBig(p.b-p.v)}).`:"Add the benchmark to compare."; };
    r(); return r; }});
}

/* ---------- hero tier lists — Kingshot Optimizer, Gen 7 view, Nov 2026. Gen 8 heroes (Diego, Liz, Luna) kept from the Oct lists ---------- */
const HERO_ROLES=[ // [key, label, short, weight] — rally-lead roles count double (you lead rallies)
  ["kvkLead","KvK rally lead","KvK lead",2],["kvkJoin","KvK joiner","KvK join",1],["gar","Garrison lead","Garrison",1],["gar64","60/40 garrison","60/40",1],
  ["bearLead","Bear rally lead","Bear lead",2],["bearJoin","Bear joiner","Bear join",1],["solo","Solo march","Solo",1],["arena","Arena / Conquest","Arena",1]];
const HERO_GEN8=["Diego","Liz","Luna"];
const HERO_TIERS={
  kvkLead:{S:"Triton,Yang,Charles,Ava,Diego,Luna",A:"Thrud,Sophia,Wee & Woo,Liz",B:"Long Fei,Rosa",C:"Saul,Zoe,Helga,Jabel,Hilde,Eric,Jaeger,Marlin,Margot,Amadeus,Alcar,Petra,Vivian",D:"Olive,Seth,Forrest,Edwin,Diana,Fahd,Yeonwoo,Amane,Quinn,Gordon,Howard,Chenko"},
  kvkJoin:{S:"Amadeus,Saul,Gordon,Chenko,Yeonwoo,Amane,Hilde,Eric,Margot,Triton,Wee & Woo,Ava,Diego,Luna",A:"Howard,Quinn,Rosa,Fahd,Vivian,Charles",B:"Petra,Thrud,Yang",C:"Jabel,Helga,Marlin,Zoe,Jaeger,Alcar,Long Fei,Sophia,Liz",D:"Olive,Seth,Forrest,Edwin,Diana"},
  gar:{S:"Thrud,Sophia,Charles,Wee & Woo,Diego,Liz",A:"Ava,Vivian,Triton,Luna",B:"Yang,Margot,Long Fei",C:"Helga,Amadeus,Jabel,Petra,Saul,Marlin,Zoe,Eric,Hilde,Rosa,Alcar,Jaeger",D:"Olive,Seth,Forrest,Edwin,Diana,Fahd,Yeonwoo,Amane,Quinn,Gordon,Howard,Chenko"},
  gar64:{S:"Sophia,Triton,Wee & Woo,Charles,Diego,Liz",A:"Thrud,Saul,Ava",B:"Jaeger,Alcar,Long Fei,Margot",C:"Helga,Amadeus,Jabel,Petra,Rosa,Marlin,Zoe,Hilde,Yang,Eric,Vivian,Luna",D:"Olive,Seth,Forrest,Edwin,Diana,Fahd,Yeonwoo,Amane,Quinn,Gordon,Howard,Chenko"}, // Kingshot Optimizer, Gen 7 view, Nov 2026 (Gen 8 heroes kept from the Oct list)
  bearLead:{S:"Amadeus,Yang,Ava,Luna",A:"Helga,Petra,Wee & Woo",B:"Alcar,Rosa,Thrud,Vivian,Zoe,Diego,Liz",C:"Marlin,Jaeger,Margot,Long Fei,Triton,Sophia",D:"Olive,Seth,Forrest,Edwin,Diana,Fahd,Howard,Eric,Gordon,Quinn,Yeonwoo,Amane,Chenko,Saul,Jabel,Hilde,Charles"},
  bearJoin:{S:"Amadeus,Chenko,Yeonwoo,Amane,Margot,Vivian,Ava,Wee & Woo,Luna",A:"Petra",B:"Rosa,Yang",C:"Jaeger,Thrud,Hilde,Marlin,Liz",D:"Jabel,Saul,Helga,Quinn,Diana,Gordon,Howard,Fahd,Olive,Seth,Forrest,Edwin,Zoe,Eric,Alcar,Long Fei,Triton,Sophia,Charles,Diego"},
  solo:{S:"Triton,Charles,Ava,Wee & Woo,Diego,Liz,Luna",A:"Thrud,Sophia,Yang",B:"Long Fei,Vivian",C:"Helga,Zoe,Saul,Jabel,Hilde,Marlin,Amadeus,Eric,Petra,Margot,Alcar,Rosa,Jaeger",D:"Olive,Seth,Forrest,Edwin,Diana,Fahd,Yeonwoo,Amane,Gordon,Quinn,Howard,Chenko"},
  arena:{S:"Triton,Yang,Charles,Ava,Wee & Woo,Diego,Liz,Luna",A:"Thrud,Long Fei,Sophia,Vivian",B:"Alcar,Margot",C:"Eric,Amadeus,Petra,Rosa",D:"Edwin,Forrest,Seth,Olive,Fahd,Diana,Gordon,Amane,Howard,Quinn,Chenko,Yeonwoo,Helga,Saul,Hilde,Jabel,Jaeger,Zoe,Marlin"}};
const heroKey=n=>String(n||"").toLowerCase().replace(/\s+/g," ").trim();
const TIER_OF={}; Object.entries(HERO_TIERS).forEach(([role,t])=>Object.entries(t).forEach(([g,list])=>list.split(",").forEach(h=>{ (TIER_OF[heroKey(h)]??={name:h})[role]=g; })));
const TIER_PTS={S:4,A:3,B:2,C:1,D:0};
const heroUse=n=>{ const t=TIER_OF[heroKey(n)]; return t?HERO_ROLES.reduce((s,[r,,,w])=>s+(TIER_PTS[t[r]]||0)*w,0):0; };
const trH=g=>`<span class="tr tr-${g||"x"}">${g||"–"}</span>`;
function heroRoster(){ // your heroes = the Gold Hero Shards list
  const m={}; (state.goldShards||[]).forEach(r=>{ const k=heroKey(r.n); if(TIER_OF[k]&&!shardSoon(r)) m[k]={n:TIER_OF[k].name,pos:hasStars(r)?num(r.pos):0,rally:!!r.rally,r}; });
  return m;
}
/* ---------- My formations: your own saved lineups + troop mix ---------- */
const FORM_SEED=[];
function renderMyForms(){ const box=$("#myForms"); if(!box) return; if(!state.formations) state.formations=JSON.parse(JSON.stringify(FORM_SEED));
  const F=state.formations, dup={}; F.forEach(f=>new Set(f.heroes.filter(Boolean)).forEach(h=>dup[h]=(dup[h]||0)+1)); const bar=f=>{ const t=Math.max(1,num(f.inf)+num(f.cav)+num(f.arc)); return `<span class="fmix"><i class="mi" style="width:${num(f.inf)/t*100}%"></i><i class="mc" style="width:${num(f.cav)/t*100}%"></i><i class="ma" style="width:${num(f.arc)/t*100}%"></i></span>`; };
  box.innerHTML=`<div class="card dcard">${F.map((f,i)=>`<button class="drow fmrow2" data-i="${i}"><span class="favs" aria-hidden="true">${f.heroes.filter(Boolean).slice(0,3).map(heroAvSm).join("")}</span><span class="dt"><b>${esc(f.n||"Formation")}</b><span>${f.heroes.filter(Boolean).map(h=>dup[h]>1?`<b class="bad">${esc(h)} ⚠</b>`:esc(h)).join(" · ")||'<span class="faint">no heroes yet</span>'}</span>${f.note?`<small class="faint">${esc(f.note)}</small>`:""}</span><span class="fmr">${bar(f)}<small>${num(f.inf)}/${num(f.cav)}/${num(f.arc)}</small></span></button>`).join("")||'<p class="dnote">No formations yet.</p>'}
    <button class="drow fmrow2" id="fmAdd"><span class="dt"><span class="link">+ Add formation</span></span></button><p class="dnote fmkey"><span><i class="mi"></i>Infantry</span><span><i class="mc"></i>Cavalry</span><span><i class="ma"></i>Archer</span></p><p class="dnote">Troop mix = Infantry / Cavalry / Archers %. When joining, only the first hero's skill counts. Heroes used in two formations are flagged.</p></div>`;
  box.querySelectorAll(".fmrow2[data-i]").forEach(b=>b.onclick=()=>openFormSheet(F[+b.dataset.i]));
  on("fmAdd",()=>{ const f={n:"New formation",heroes:["","",""],inf:10,cav:10,arc:80,note:""}; F.push(f); afterEdit(); openFormSheet(f); }); }
function openFormSheet(f){ const mine=[...new Set([...(state.goldShards||[]).map(r=>r.n),...Object.values(TIER_OF).map(t=>t.name),...f.heroes])].filter(Boolean).sort(), opts=[["","— none —"]].concat(mine.map(n=>[n,n+(heroType(n)?` (${heroType(n)})`:"")]));
  openSheet({title:f.n||"Formation",sub:"Your lineup and troop mix.",build(fm){
    fm.appendChild(fld("Name",{value:f.n,set:v=>f.n=v,ph:"e.g. Bear lead"}));
    [0,1,2].map(j=>fm.appendChild(fld(j?`Hero ${j+1}`:"Hero 1 — the one whose skill counts when joining",{type:"select",value:f.heroes[j]||"",options:opts,set:v=>f.heroes[j]=v})));
    const inf=infoBox(), tot=()=>num(f.inf)+num(f.cav)+num(f.arc);
    fm.appendChild(frow(fld("Infantry %",{type:"num",value:f.inf,get:()=>f.inf,set:v=>f.inf=v,min:0,max:100}),fld("Cavalry %",{type:"num",value:f.cav,get:()=>f.cav,set:v=>f.cav=v,min:0,max:100}),fld("Archers %",{type:"num",value:f.arc,get:()=>f.arc,set:v=>f.arc=v,min:0,max:100})));
    fm.appendChild(inf); fm.appendChild(fld("Notes",{type:"area",rows:3,value:f.note,set:v=>f.note=v,ph:"e.g. best damage 1.2M on 8 Nov"}));
    const rf=()=>{ inf.innerHTML=tot()===100?'<span class="ok">Adds up to 100% ✓</span>':`Adds up to <b class="bad">${tot()}%</b> — should be 100%`; }; rf(); return rf; },
    onDelete:()=>{ const i=state.formations.indexOf(f); if(i>-1) state.formations.splice(i,1); afterEdit(); }, delLabel:"Delete formation"}); }
function renderHeroRoles(){
  const mine=heroRoster(), gen8=HERO_GEN8.map(heroKey);
  const R=HERO_ROLES.find(([r])=>r===state.ui.roleSel)||HERO_ROLES[0], [role,label]=R;
  // within a tier: stars (star steps) + widget level ×2 — a widget level is worth about 2 star steps
  const wid=h=>{ const w=((state.widgets&&state.widgets.rows)||[]).find(x=>x.hero===h.n); return w?num(w.lvl):0; }, score=h=>h.pos+2*wid(h);
  const ranked=Object.values(mine).filter(h=>TIER_OF[heroKey(h.n)][role]).sort((a,b)=>TIER_PTS[TIER_OF[heroKey(b.n)][role]]-TIER_PTS[TIER_OF[heroKey(a.n)][role]]||score(b)-score(a));
  // a march takes one hero per troop type — best Infantry, Cavalry and Archer (joiner roles: just the best 3, only their first skill counts)
  const MARCH=["kvkLead","gar","gar64","bearLead","solo"], tOf=h=>heroType(h.n);
  const L=MARCH.includes(role)?HERO_TYPES.map(t=>ranked.find(h=>tOf(h)===t)).filter(Boolean):ranked.slice(0,3);
  // Arena: 5 heroes — 2 Infantry tanks in front, the 3 best others behind
  const typ=h=>heroType(h.n);
  const fr=role==="arena"?ranked.filter(h=>typ(h)==="Infantry").slice(0,2):[], bk=role==="arena"?ranked.filter(h=>!fr.includes(h)&&typ(h)!=="Infantry").slice(0,5-fr.length):[];
  const hrow=h=>`<div class="drow">${heroAv(h.n)}<span class="dt"><b>${esc(h.n)}${h.rally?` <span class="faint">${icoI("sword")}</span>`:""}</b><span class="u-letter-spacing-1px gold">${starGlyphs(h.pos)}${wid(h)?` <span class="u-letter-spacing-0 faint">· widget Lv ${wid(h)}</span>`:""}</span></span>${trH(TIER_OF[heroKey(h.n)][role])}</div>`;
  const soon=gen8.filter(k=>TIER_OF[k][role]==="S"&&!mine[k]).map(k=>TIER_OF[k].name);
  $("#roleBest").innerHTML=`<div class="rolechips">${HERO_ROLES.map(([r,l,sh])=>`<button class="chip" data-r="${r}" aria-pressed="${r===role}">${esc(sh||l)}</button>`).join("")}</div>
    <div class="card dcard mt"><div class="dch"><h3>${esc(label)}</h3><span class="faint fs13">${fr.length?"your best 5 · formation":MARCH.includes(role)?"best of each troop type":"your best 3"}</span></div>${fr.length?`<div class="fmrow">Front row <span class="faint">· Infantry tanks</span></div>${fr.map(hrow).join("")}<div class="fmrow">Back row <span class="faint">· damage</span></div>${bk.map(hrow).join("")}`:L.map(hrow).join("")}
    ${soon.length?`<p class="dnote">Gen 8 soon: ${soon.map(esc).join(", ")} (S)</p>`:""}</div>`;
  centerChip($("#roleBest .rolechips"),$('#roleBest .rolechips .chip[aria-pressed="true"]'));
  $$("#roleBest .rolechips .chip").forEach(b=>b.onclick=()=>{ state.ui.roleSel=b.dataset.r; scheduleSave(); renderHeroRoles(); });
  [["#roleFold","roleOpen"],["#tierFold","tierOpen"]].forEach(([id,k])=>{ const d=$(id); d.open=!!state.ui[k]; d.ontoggle=()=>{ if(state.ui[k]!==d.open){ state.ui[k]=d.open; scheduleSave(); } }; });
  const mode=state.ui.tierAll?"all":"mine";
  $$("#tierSeg button").forEach(b=>{ b.setAttribute("aria-pressed",String(b.dataset.v===mode)); b.onclick=()=>{ state.ui.tierAll=b.dataset.v==="all"; scheduleSave(); renderHeroRoles(); }; });
  const keys=Object.keys(TIER_OF).filter(k=>mode==="all"||mine[k]||gen8.includes(k));
  keys.sort((a,b)=>heroUse(TIER_OF[b].name)-heroUse(TIER_OF[a].name)||TIER_OF[a].name.localeCompare(TIER_OF[b].name));
  $("#tierTable").innerHTML=`<thead><tr><th>Hero</th>${HERO_ROLES.map(([,,s])=>`<th>${esc(s)}</th>`).join("")}<th>Use</th></tr></thead><tbody>`+
    keys.map(k=>{ const t=TIER_OF[k], h=mine[k], s8=gen8.includes(k);
      return `<tr><td><b>${esc(t.name)}</b>${h&&h.rally?" "+icoI("sword"):""}${s8?' <span class="u-padding-2px-6px-font-size-12px tag plain">soon</span>':""}</td>${HERO_ROLES.map(([r])=>`<td>${trH(t[r])}</td>`).join("")}<td class="cnt">${heroUse(t.name)}</td></tr>`; }).join("")+`</tbody>`;
}

/* ---------- hero facts: rarity, troop type, generation, what they're for, and their first Expedition skill (the one a joiner adds to a rally).
   Facts checked against kingshot.net hero pages, 17 Nov 2026 — written in our own words; no images or text copied. ---------- */
const HERO_DB={ // name: [rarity, troop type, generation, what they're for, joiner skill]
  "Alcar":["Mythic","Infantry",4,"Hard-hitting infantry; anchors 60/40 garrisons","Every 5 turns: Infantry and Archers take 70% less damage for 2 turns"],
  "Amadeus":["Mythic","Infantry",1,"VIP hero; the strongest Bear Hunt rally leader","+25% Lethality"],
  "Amane":["Epic","Archer",1,"Growth hero; worth it as a Bear Hunt joiner","+25% Attack"],
  "Ava":["Mythic","Cavalry",7,"All-out attack cavalry; leads or joins Bear Hunt","Enemy Defence −25%"],
  "Charles":["Mythic","Infantry",7,"Defensive infantry; two weak skills — invest with care","Enemy Lethality −20%"],
  "Chenko":["Epic","Cavalry",1,"Free cavalry; a joiner every alliance wants","+25% Lethality"],
  "Diana":["Epic","Archer",1,"Free archer; cheaper Stamina for hunting","Governor Stamina cost −20%"],
  "Diego":["Mythic","Infantry",8,"Hero Roulette infantry; strong skills and a top joiner","+15% Defence, +10% Health"],
  "Edwin":["Rare","Cavalry",1,"Growth hero for stone; no combat use","Town Quarry output +25%"],
  "Eric":["Mythic","Infantry",3,"Tank infantry; best garrison leader of his generation","Enemy Attack −20%"],
  "Fahd":["Epic","Cavalry",1,"Niche cavalry for PvP joining","Enemy damage dealt −20%"],
  "Forrest":["Rare","Infantry",1,"Growth hero for wood; no combat use","Town Sawmill output +25%"],
  "Gordon":["Epic","Cavalry",1,"Free cavalry; Health joiner for holding castles","+25% Health"],
  "Helga":["Mythic","Infantry",1,"VIP hero; second-best Bear Hunt infantry leader","40% chance: 50% less damage taken"],
  "Hilde":["Mythic","Cavalry",2,"Cavalry healer; a bit better than Jabel","+15% Attack, +10% Defence"],
  "Howard":["Epic","Infantry",1,"Free infantry; first rally leader and early tank","20% less damage taken"],
  "Jabel":["Mythic","Cavalry",1,"Free mythic; good in garrisons and early Arena","40% chance: 50% less damage taken"],
  "Jaeger":["Mythic","Archer",3,"Defensive archer for garrisons; Arena disruptor","20% chance: +40% damage for 3 turns"],
  "Liz":["Mythic","Cavalry",8,"Cavalry for 60/40 garrisons; area damage in Arena","50% chance each turn: +50% Lethality"],
  "Long Fei":["Mythic","Infantry",5,"Free infantry for garrisons, PvP rallies, Arena front","40% chance: 50% less damage taken"],
  "Luna":["Mythic","Archer",8,"Archer for PvP attack rallies, Bear Hunt and Arena","+25% Attack"],
  "Margot":["Mythic","Cavalry",4,"Cavalry for 60/40 garrisons; Attack joiner","+25% Attack"],
  "Marlin":["Mythic","Archer",2,"Attack archer; lifts Bear Hunt scores","40% chance: +50% damage"],
  "Olive":["Rare","Archer",1,"Growth hero for bread","Town Mill output +25%"],
  "Petra":["Mythic","Cavalry",3,"Free cavalry; Evil Eye keeps her in Bear Hunt","50% chance: enemy takes +50% damage"],
  "Quinn":["Epic","Archer",1,"Free archer for solo marches and Arena burst","20% less damage taken"],
  "Rosa":["Mythic","Archer",4,"Free archer; Bear Hunt leader of her generation","40% chance: +50% damage"],
  "Saul":["Mythic","Archer",1,"Growth hero; faster building all game","+10% Defence, +15% Health"],
  "Seth":["Rare","Infantry",1,"Growth hero for iron; early second tank","Town Iron output +25%"],
  "Sophia":["Mythic","Cavalry",6,"Free cavalry for 60/40 garrisons; Arena control","40% chance each turn: 50% less damage taken"],
  "Thrud":["Mythic","Cavalry",5,"Attack cavalry; her charge hits every troop type","Infantry and Archers: −15% damage taken, +15% dealt"],
  "Triton":["Mythic","Infantry",6,"Tank infantry; big stats, plain skills","+25% Defence"],
  "Vivian":["Mythic","Archer",5,"Defensive archer; rare joiner skill","Enemy takes +25% damage"],
  "Wee & Woo":["Mythic","Archer",7,"Must-have Roulette pair: garrisons, joining, Arena","+15% Attack, +10% Lethality"],
  "Yang":["Mythic","Archer",6,"Attack archer; leads Bear Hunt, carries Arena back row","Every 4 turns: an extra 100% strike"],
  "Yeonwoo":["Epic","Archer",1,"Free archer; faster research and a Lethality joiner","+25% Lethality"],
  "Zoe":["Mythic","Infantry",2,"First free mythic infantry; top garrison leader","20% chance: Sunder (damage over 3 turns)"]
};
const heroDb=n=>{ const x=HERO_DB[n]||Object.entries(HERO_DB).find(([k])=>heroKey(k)===heroKey(n))?.[1]; return x?{rarity:x[0],type:x[1],gen:x[2],role:x[3],join:x[4]}:null; };
// troop type: your own setting first, else the hero's known type
const heroType=n=>(state.heroInfo&&state.heroInfo[n]&&state.heroInfo[n].type)||(heroDb(n)||{}).type||"";

/* ---------- hero avatar badge: initial, coloured by troop type ---------- */
const AV_COL={Infantry:"av-i",Archer:"av-a",Cavalry:"av-c"};
// hero portraits cropped from the game's hero list (heroes/img/<slug>.webp); a letter tile for anyone without one
const HERO_IMG=new Set(["alcar", "amadeus", "amane", "ava", "charles", "chenko", "diana", "diego", "edwin", "eric", "fahd", "forrest", "gordon", "helga", "hilde", "howard", "jabel", "jaeger", "liz", "long-fei", "luna", "margot", "marlin", "olive", "petra", "quinn", "rosa", "saul", "seth", "sophia", "thrud", "triton", "vivian", "wee-woo", "yang", "yeonwoo", "zoe"]);
// the hero a line is about (name at the start), for a portrait next to it
const heroIn=t=>{ const x=String(t||"").replace(/<[^>]+>/g,"").trim().toLowerCase(); return [...HERO_IMG].map(k=>[k,k.replace(/-/g," ")]).sort((a,b)=>b[1].length-a[1].length).find(([k,n])=>x.startsWith(n)||x.startsWith(n.replace(" "," & ")))?.[0]||""; };
const MAST_IMG=new Set(["aena","cassia","catherine","guinevere","isnor","olander","pan","roman","valora","wilson"]);
const mastAv=(n,sm)=>{ const k=slug(n||""); return MAST_IMG.has(k)?`<img class="hav${sm?" sm":""} mav" src="masters/img/${k}.webp" alt="" width="${sm?28:40}" height="${sm?28:40}" loading="lazy" decoding="async">`:""; };
const heroAvSm=n=>{ const k=slug(n||""); return HERO_IMG.has(k)?`<img class="hav sm" src="heroes/img/${k}.webp" alt="" width="28" height="28" loading="lazy" decoding="async">`:""; };
const heroAv=n=>{ const t=heroType(n), k=slug(n||"");
  if(HERO_IMG.has(k)) return `<img class="hav ${AV_COL[t]||""}" src="heroes/img/${k}.webp" alt="" width="40" height="40" loading="lazy" decoding="async">`;
  return `<span class="hav ${AV_COL[t]||""}" aria-hidden="true">${esc(String(n||"?").replace(/[^A-Za-z]/g,"").slice(0,1)||"?")}</span>`; };

/* ---------- hero pages: everything about one hero in one place ---------- */
const HERO_TYPES=TROOP_ORDER;
const heroInfo=n=>{ if(!state.heroInfo) state.heroInfo={}; return state.heroInfo[n]||(state.heroInfo[n]={}); };
const shardRow=n=>(state.goldShards||[]).find(r=>heroKey(r.n)===heroKey(n));
const widRow=n=>((state.widgets&&state.widgets.rows)||[]).find(r=>heroKey(r.hero)===heroKey(n));
function heroGearSum(type){ const R=((state.heroGear&&state.heroGear.rows)||[]).filter(r=>r.type===type); if(!R.length) return null;
  return {n:R.length,avg:Math.round(R.reduce((t,r)=>t+num(r.lvC),0)/R.length),red:R.filter(r=>num(r.lvC)>=100).length,low:R.slice().sort((a,b)=>num(a.lvC)-num(b.lvC))[0]}; }
function heroFacts(n){
  const sr=shardRow(n), wr=widRow(n), t=TIER_OF[heroKey(n)]||{}, info=heroInfo(n);
  const st=sr&&hasStars(sr)?num(sr.pos):null, have=sr?num(sr.have):0, nextCost=st!=null&&st<SHARD_MAX?SHARD_LEAF[st]:0;
  const shortAll=sr?Math.max(0,shardNeed(sr)-have):0, wl=wr?num(wr.lvl):null, wNext=wr?widNext(wl):0, wHave=wr?num(wr.have):0;
  const S=HERO_ROLES.filter(([r])=>t[r]==="S").map(([,,sh])=>sh);
  let next="";
  if(st!=null&&nextCost&&have>=nextCost) next=`<span class="ok">Ready:</span> star step to ${esc(starLabel(st+1))} (${nextCost} shards)`;
  else if(wr&&wNext&&wHave>=wNext) next=`<span class="ok">Ready:</span> widget Lv ${wl} → ${wl+1}`;
  else { const opts=[]; if(st!=null&&nextCost) opts.push([nextCost-have,`${fmt(nextCost-have)} shards to ${esc(starLabel(st+1))}`]); if(wr&&wNext) opts.push([wNext-wHave,`${fmt(wNext-wHave)} widgets to Lv ${wl+1}`]);
    opts.sort((a,b)=>a[0]-b[0]); next=opts.length?"Closest: "+opts[0][1]:st!=null&&st>=SHARD_MAX?"5★ max ✓":"Set stars on the Shards page"; }
  const type=heroType(n);
  return {sr,wr,t,info,type,db:heroDb(n),st,have,nextCost,shortAll,wl,wNext,wHave,S,next,use:heroUse(n),gear:type?heroGearSum(type):null};
}
function heroCardH(n,rank){ const f=heroFacts(n); // one row: badge, name + stars, the one next thing, use score
  return `<button class="drow hrow hcard" data-h="${esc(n)}">${heroAv(n)}<span class="dt"><b>${esc(n)}${f.sr&&f.sr.rally?` <span class="faint">${icoI("sword")}</span>`:""} <span class="gold hstars">${f.st!=null?starGlyphs(f.st):""}</span></b><span>${f.st!=null?esc(starLabel(f.st)):"stars not set"}${f.type?` · ${esc(f.type)}`:""}${f.db?` · Gen ${f.db.gen}`:""}${f.wr?` · widget ${f.wl}`:""}</span><span class="hnext2">${f.next}</span></span><span class="dv${f.use>=25?" ok":""}">${f.use}<small>use</small></span></button>`; }
function renderHeroCards(){
  const tf=state.ui.heroType||"All", mine=Object.values(heroRoster()).filter(h=>tf==="All"||heroType(h.n)===tf).sort((a,b)=>heroUse(b.n)-heroUse(a.n)||b.pos-a.pos), all=!!state.ui.heroAll||tf!=="All", L=all?mine:mine.slice(0,6);
  const hc=$("#heroCards"); hc.className="card dcard mt2"; hc.removeAttribute("style");
  hc.innerHTML=`<div class="dch"><h3>Your heroes</h3><span class="faint fs13">most used first</span></div><div class="htf">${["All","Infantry","Cavalry","Archer"].map(x=>`<button class="chip" data-t="${x}" aria-pressed="${x===tf}">${x}</button>`).join("")}</div>`+(L.map((h,i)=>heroCardH(h.n,i+1)).join("")||`<p class="dnote">Add heroes on the Shards page.</p>`);
  const g8=HERO_GEN8.filter(n=>!heroRoster()[heroKey(n)]).map(n=>[n,heroDb(n)]).filter(([,d])=>d);
  if(g8.length) hc.innerHTML+=`<div class="dch mt"><h3>Coming in Gen 8</h3><span class="faint fs13">~7 Dec 2026</span></div>`+g8.map(([n,d])=>`<div class="drow">${heroAv(n)}<span class="dt"><b>${esc(n)}</b><span>${esc(d.rarity)} ${esc(d.type)} · ${esc(d.role)}</span><span class="faint">Joiner skill: ${esc(d.join)}</span></span></div>`).join("");
  bindAll($("#heroCards"),".hcard",b=>openHeroSheet(b.dataset.h));
  hc.querySelectorAll(".htf .chip").forEach(b=>b.onclick=()=>{ state.ui.heroType=b.dataset.t; scheduleSave(); renderHeroCards(); });
  const m=$("#heroMore"); m.hidden=mine.length<=6||tf!=="All"; m.textContent=all?"Show fewer":`Show all ${mine.length} heroes`; m.onclick=()=>{ state.ui.heroAll=!all; scheduleSave(); renderHeroCards(); };
}
function openHeroSheet(n){
  openSheet({title:n,sub:"Stars, shards, widget and troop type — all in one place.",build(f){
    const info=heroInfo(n), sr=shardRow(n), db=heroDb(n);
    if(db){ const ab=infoBox(); ab.innerHTML=`<b>${esc(db.rarity)} ${esc(db.type)} · Gen ${db.gen}</b> — ${esc(db.role)}.<br><b>Joiner skill:</b> ${esc(db.join)}`; f.appendChild(ab); }
    f.appendChild(frow(fld("Troop type",{type:"select",value:info.type||"",options:[["",db?`Auto: ${db.type}`:"— not set —"]].concat(HERO_TYPES.map(t=>[t,t])),set:v=>{ if(v) info.type=v; else delete info.type; }}),
      sr?fld("Rally hero ⚔",{type:"check",value:sr.rally,set:v=>sr.rally=v}):document.createElement("span")));
    if(sr){ f.appendChild(frow(fld("Star tier now",{type:"select",value:hasStars(sr)?String(num(sr.pos)):"",options:(hasStars(sr)?[]:[["","— not set —"]]).concat(STAR_OPTS),set:v=>{ sr.pos=v===""?null:parseInt(v,10); if(sr.tgt==null) sr.tgt=SHARD_MAX; }}),
      fld("Hero shards in hand",{type:"num",value:sr.have,get:()=>sr.have,set:v=>sr.have=v}))); }
    let wr=widRow(n);
    const wbox=document.createElement("div"); f.appendChild(wbox);
    const wfill=()=>{ wbox.innerHTML=""; wr=widRow(n);
      if(wr) wbox.appendChild(frow(fld("Widget level",{type:"select",value:String(num(wr.lvl)),options:Array.from({length:11},(_,i)=>[String(i),"Lv "+i]),set:v=>wr.lvl=parseInt(v,10)}),
        fld("Widgets in hand",{type:"num",value:wr.have,get:()=>wr.have,set:v=>wr.have=v})));
      else { const b=document.createElement("button"); b.className="btn sm ghost"; b.type="button"; b.textContent="+ Track this hero's widget";
        b.onclick=()=>{ state.widgets.rows.push({hero:n,lvl:0,have:0,rally:false}); afterEdit(); wfill(); }; wbox.appendChild(b); } };
    wfill();
    const inf=infoBox(); f.appendChild(inf);
    const rf=()=>{ const x=heroFacts(n);
      inf.innerHTML=`<b>Next:</b> ${x.next}<br>`+
        (x.sr&&x.st!=null?`<b>Shards:</b> ${x.st>=SHARD_MAX?"5★ max ✓":`next step ${x.nextCost} · to ${esc(starLabel(x.sr.tgt==null?SHARD_MAX:num(x.sr.tgt)))}: ${fmt(x.shortAll)} short`}<br>`:"")+
        (x.gear?`<b>${esc(x.type)} hero gear:</b> avg Lv ${x.gear.avg}, ${x.gear.red}/${x.gear.n} red · lowest ${esc(x.gear.low.slot)} Lv ${num(x.gear.low.lvC)}<br>`:"")+
        `<b>Use score:</b> ${x.use}/40<div class="u-7a6ae2 hroles">${HERO_ROLES.map(([r,,sh])=>`<span>${trH(x.t[r])} ${esc(sh)}</span>`).join("")}</div>`; };
    rf(); return rf; }});
}

/* ---------- progress history (one snapshot per day) ---------- */
const PROG_METRICS=[
  ["power","Power",v=>fmtBig(v)],["leth","Lethality",v=>v.toFixed(1)+"%"],["hp","Health",v=>v.toFixed(1)+"%"],
  ["attWR","Attack win %",v=>v.toFixed(1)+"%"],["defWR","Defence win %",v=>v.toFixed(1)+"%"],["kills","Kills",v=>fmtBig(v)],["kd","Kills per loss",v=>v.toFixed(2)],
  ["p:Hero","Hero power",v=>fmtBig(v)],["p:Hero Gear","Hero gear power",v=>fmtBig(v)],["p:Troop","Troop power",v=>fmtBig(v)],
  ["p:Governor Gear","Gov gear power",v=>fmtBig(v)],["p:Governor Charm","Charm power",v=>fmtBig(v)],["stars","Hero star steps",v=>fmt(v)]];
function snapValues(){ const c=state.combat||{}, w=(a,b)=>(num(a)+num(b))>0?num(a)/(num(a)+num(b))*100:null, v={};
  if(num(state.account&&state.account.power)>0) v.power=num(state.account.power);
  if(num(c.leth)) v.leth=num(c.leth); if(num(c.hp)) v.hp=num(c.hp);
  if(num(c.kills)) v.kills=num(c.kills); if(num(c.kills)&&num(c.troopLosses)) v.kd=+(num(c.kills)/num(c.troopLosses)).toFixed(3);
  const a=w(c.attW,c.attL), d=w(c.defW,c.defL); if(a!=null) v.attWR=+a.toFixed(2); if(d!=null) v.defWR=+d.toFixed(2);
  (state.pillars||[]).forEach(p=>{ if(num(p.v)>0) v["p:"+p.name]=num(p.v); });
  const st=(state.goldShards||[]).filter(hasStars).reduce((t,r)=>t+num(r.pos),0); if(st) v.stars=st;
  return v; }
function takeSnapshot(){ if(!Array.isArray(state.history)) state.history=[];
  const d=fcToday(), v=snapValues(), H=state.history, last=H[H.length-1];
  if(last&&last.d===d){ if(JSON.stringify(last.v)!==JSON.stringify(v)) last.v=v; return; }
  H.push({d,v}); if(H.length>730) H.splice(0,H.length-730); }
function progSeries(key,range){ const H=(state.history||[]).filter(e=>e.v&&e.v[key]!=null);
  if(range==="all") return H.map(e=>({d:e.d,v:e.v[key]}));
  const from=new Date(fcToday()+"T00:00:00"); from.setDate(from.getDate()-num(range)); const f=ymd(from);
  return H.filter(e=>e.d>=f).map(e=>({d:e.d,v:e.v[key]})); }
function renderProgress(){
  const keys=PROG_METRICS.filter(([k])=>(state.history||[]).some(e=>e.v&&e.v[k]!=null));
  if(!keys.some(([k])=>k===state.ui.progKey)) state.ui.progKey=(keys[0]||PROG_METRICS[0])[0];
  const range=state.ui.progRange||"90", key=state.ui.progKey, M=PROG_METRICS.find(([k])=>k===key), F=M[2];
  $("#progMetric").innerHTML=keys.map(([k,l])=>`<button class="chip" data-k="${esc(k)}" aria-pressed="${k===key}">${esc(l)}</button>`).join("");
  $$("#progMetric .chip").forEach(c=>c.onclick=()=>{ state.ui.progKey=c.dataset.k; scheduleSave(); renderProgress(); });
  $$("#progRange button").forEach(b=>{ b.setAttribute("aria-pressed",String(b.dataset.v===range)); b.onclick=()=>{ state.ui.progRange=b.dataset.v; scheduleSave(); renderProgress(); }; });
  const S=progSeries(key,range), wrap=$("#progChart");
  if(!S.length){ $("#progHead").innerHTML=""; wrap.innerHTML=`<div class="empty">No history yet — it saves itself once a day.</div>`; $("#progTbl").innerHTML=""; return; }
  const first=S[0], last=S[S.length-1], dl=last.v-first.v, worse=false;
  $("#progHead").innerHTML=`<div class="phead-big">${F(last.v)}</div><div class="phead-sub">${esc(M[1])} · ${S.length>1?(dl===0?"no change":`<span class="${dl>0?"ok":"bad"}">${dl>0?"▲":"▼"} ${F(Math.abs(dl))}</span> since ${esc(fd(first.d))}`):"first day saved — the line grows from here"}</div>`;
  const css=getComputedStyle(document.documentElement), cv=n=>css.getPropertyValue(n).trim();
  if(!wrap.clientWidth&&typeof dirtyTabs!=="undefined") dirtyTabs.add("Progress"); // drawn while hidden: draw again at the real width when opened
  const W=Math.max(300,Math.min(900,Math.round(wrap.clientWidth||640))),H=W<520?200:220,pl=62,pr=16,pt=14,pb=28,PW=W-pl-pr,PH=H-pt-pb, vals=S.map(e=>e.v), mn=Math.min(...vals), mx=Math.max(...vals);
  const nice=x=>{ const e=10**Math.floor(Math.log10(x)), f=x/e; return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*e; }; // round axis steps: 280M, 300M, 320M
  const step=nice(((mx-mn)||Math.max(Math.abs(mx)*0.04,1))/3); let lo=Math.floor(mn/step)*step, hi=Math.ceil(mx/step)*step; if(hi===lo) hi=lo+step;
  const t=e=>new Date(e.d+"T00:00:00").getTime(), t0=t(first), t1=t(last);
  const X=e=>t1===t0?pl+PW/2:pl+(t(e)-t0)/(t1-t0)*PW, Y=v=>pt+PH-(v-lo)/(hi-lo)*PH, col=cv("--acc"), grid=cv("--line-soft"), ink=cv("--faint"), bg=cv("--panel");
  let g=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(M[1])} over time">`;
  for(let v=lo;v<=hi+step/2;v+=step){ const y=Y(v); g+=`<line x1="${pl}" x2="${W-pr}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${grid}"/><text class="u-f77025" x="${pl-8}" y="${(y+4).toFixed(1)}" text-anchor="end" font-size="12.5" font-family="Inter,system-ui,sans-serif" fill="${ink}">${esc(F(v))}</text>`; }
  g+=`<text class="u-f77025" x="${pl}" y="${H-8}" font-size="12.5" font-family="Inter,system-ui,sans-serif" fill="${ink}">${esc(fd(first.d))}</text>`+(S.length>1?`<text class="u-f77025" x="${W-pr}" y="${H-8}" text-anchor="end" font-size="12.5" font-family="Inter,system-ui,sans-serif" fill="${ink}">${esc(fd(last.d))}</text>`:"");
  if(S.length>1) g+=`<polyline points="${S.map(e=>X(e).toFixed(1)+","+Y(e.v).toFixed(1)).join(" ")}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  S.forEach((e,k)=>{ if(k>0&&k<S.length-1&&e.v!==S[k-1].v) g+=`<circle cx="${X(e).toFixed(1)}" cy="${Y(e.v).toFixed(1)}" r="3.5" fill="${bg}" stroke="${col}" stroke-width="2"/>`; }); // a dot wherever the number changed
  g+=`<circle cx="${X(last).toFixed(1)}" cy="${Y(last.v).toFixed(1)}" r="5" fill="${col}" stroke="${bg}" stroke-width="2"/>`;
  g+=`<line id="pX" y1="${pt}" y2="${pt+PH}" stroke="${ink}" stroke-dasharray="3 3" visibility="hidden"/><circle id="pDot" r="5" fill="${bg}" stroke="${col}" stroke-width="2" visibility="hidden"/><rect x="${pl}" y="${pt}" width="${PW}" height="${PH}" fill="transparent" id="pHit"/></svg><div class="ptip" id="pTip" hidden></div>`;
  wrap.innerHTML=g;
  const svg=wrap.querySelector("svg"), tip=$("#pTip"), px=$("#pX"), pd=$("#pDot");
  const show=ev=>{ const r=svg.getBoundingClientRect(), x=(ev.clientX-r.left)/r.width*W; let best=S[0]; S.forEach(e=>{ if(Math.abs(X(e)-x)<Math.abs(X(best)-x)) best=e; });
    const cx=X(best), cy=Y(best.v); px.setAttribute("x1",cx); px.setAttribute("x2",cx); px.setAttribute("visibility","visible"); pd.setAttribute("cx",cx); pd.setAttribute("cy",cy); pd.setAttribute("visibility","visible");
    tip.hidden=false; tip.innerHTML=`${esc(F(best.v))}<small>${esc(fd(best.d))}</small>`; tip.style.left=(cx/W*r.width)+"px"; tip.style.top=(cy/H*r.height)+"px"; };
  const hide=()=>{ tip.hidden=true; px.setAttribute("visibility","hidden"); pd.setAttribute("visibility","hidden"); };
  const hit=$("#pHit"); hit.onpointermove=show; hit.onpointerdown=show; hit.onpointerleave=hide;
  $("#progTbl").innerHTML=`<table class="gtable"><thead><tr><th>Date</th><th>${esc(M[1])}</th></tr></thead><tbody>${S.slice().reverse().slice(0,30).map(e=>`<tr><td>${esc(fd(e.d))}</td><td>${esc(F(e.v))}</td></tr>`).join("")}</tbody></table>`;
}

/* ---------- masters ---------- */
function mastSkillLine(m){
  const S=Array.isArray(m.skills)?m.skills:[], caps=MASTER_SKILL_MAX[m.n]||[];
  if(!S.some(x=>num(x&&x.l))) return "Skills not set";
  const have=S.reduce((t,x,i)=>t+(caps[i]?Math.min(num(x&&x.l),caps[i]):0),0), tot=caps.reduce((t,c)=>t+c,0);
  return "Skills "+[0,1,2,3].map(i=>{ const x=S[i]||{}; return num(x.l)?(skillIsMax(x,skillCap(m.n,i))?"MAX":"Lv"+num(x.l)):"🔒"; }).join(" · ")+(tot?` (${have}/${tot})`:"");
}
/* ---------- Master plan: follow MASTER_RANK, without missing cheap upgrades ----------
   Each master's own emblems can only go to that master, so spending them never slows the focus master.
   Universal emblems are shared — the focus is the first master (by rank) below its MASTER_LV_TGT level. */
const mFocus=()=>(state.masters||[]).slice().sort((a,b)=>mastRank(a)-mastRank(b)).find(m=>MASTER_LV_TGT[m.n]&&num(m.l)<MASTER_LV_TGT[m.n])||null;
const mRes=()=>state.masterRes||(state.masterRes={emblems:0,books:0,rate:""});
// Emblem cost to reach each class (Lv 10, 20 … 100) and power per class — three tables from the advancement screens
const M_TAB={a:{em:[8,16,24,32,40,48,56,64,72,80],pw:86400,buff:"+0.6% Attack + Defense"},
  c:{em:[10,20,30,40,50,60,70,80,90,100],pw:108000,buff:"+0.6% Lethality + Health"},
  b:{em:[20,40,80,120,160,200,240,280,320,360],pw:144000,buff:"+0.8% Lethality + Health"},
  d:{em:[20,40,60,80,100,120,140,160,180,200],pw:144000,buff:"+0.8% Lethality + Health"},
  e:{em:[12,24,36,48,60,72,84,96,108,120],pw:108000,buff:"+0.6% Lethality + Health"},
  f:{em:[5,10,15,20,25,30,35,40,45,50],pw:43200,buff:"+0.6% Defense"},
  g:{em:[5,10,15,20,25,30,35,40,45,50],pw:43200,buff:"+0.6% Attack"},
  h:{em:[6,12,18,24,30,36,42,48,54,60],pw:57600,buff:"+0.4% Attack + Defense"}};
const M_TAB_OF={Cassia:"b",Pan:"f",Valora:"g",Wilson:"h",Guinevere:"e",Isnor:"c",Olander:"d"}; // each master's table; a custom master falls back to the 8-step table
const M_COST_OK={Cassia:1,Roman:1,Aena:1,Guinevere:1,Pan:1,Valora:1,Wilson:1,Isnor:1,Olander:1,Catherine:1}; // tables checked against the game's advancement screen (Cassia 20 → 360, Roman and Aena 8 → 80, Guinevere 12 → 120, Pan and Valora 5 → 50, Wilson 6 → 60, Isnor 10 → 100, Olander 20 → 200, Catherine 8 → 80, 6 Dec 2026 — all ten masters confirmed)
const mTab=m=>M_TAB[m.ctab||M_TAB_OF[m.n]||"a"];
// em[k] = Emblems to break through level 10·(k+1). A master sitting on a breakpoint (20, 50 …) still has to break it,
// so the next cost belongs to that breakpoint: Lv 20 → em[1], Lv 25 → em[2] (break 30). Checked: Catherine Lv 50 = 40, Olander Lv 20 = 40.
// a cost you type in belongs to the breakpoint it was entered for — after you level up it stops applying and the table estimate returns
const mBreak=m=>Math.max(0,Math.ceil(num(m.l)/10)-1);
const mTyped=m=>m.lvlCost!==""&&m.lvlCost!=null&&!!num(m.lvlCost)&&(m.lvlCostFor==null||m.lvlCostFor===mBreak(m));
const mCostSure=m=>mTyped(m)||!!M_COST_OK[m.n];
const mNextCost=m=>{ if(mTyped(m)) return num(m.lvlCost); const l=num(m.l); if(l>=100) return 0; return mTab(m).em[mBreak(m)]||0; };
function openMastResSheet(){ const R=mRes(); openSheet({title:"Emblems & Manuscripts",sub:"Shared master materials.",build(f){
  f.appendChild(fld("Universal Master Emblems",{type:"num",value:R.emblems,get:()=>R.emblems,set:v=>R.emblems=v}));
  f.appendChild(fld("Master's Manuscripts",{type:"num",value:R.books,get:()=>R.books,set:v=>R.books=v})); }}); }
/* ---------- Masters page: a "do this next" banner, then one card per master ---------- */
const fmtLeft=ms=>{ if(ms<=0) return "done"; const t=Math.floor(ms/6e4), d=Math.floor(t/1440), h=Math.floor(t%1440/60), mi=t%60; return d?`${d}d ${h}h`:h?`${h}h ${mi}m`:`${mi}m`; };
const mStudy=()=>{ const s=mRes().study; return s&&s.m?s:null; };
// every skill at its cap (only when the caps are known) — then there is no next book step
const mAllMax=m=>{ const caps=MASTER_SKILL_MAX[m.n]; return !!caps&&[0,1,2,3].every(i=>!caps[i]||skillIsMax((m.skills||[])[i]||{},caps[i])); };
const mNextLv=lv=>Math.min(100,(Math.floor(lv/10)+1)*10);
// Emblems for the next level: own Emblems are free, the rest comes from the shared pool
function mEmblem(m){ const lv=num(m.l); if(lv>=100) return {lv,cost:0,own:0,sh:0,st:"max"};
  const cost=mNextCost(m), own=num(m.em), sh=Math.max(0,cost-own); return {lv,cost,own,sh,sure:mCostSure(m),st:!cost?"unknown":sh===0?"free":"shared"}; }
// skill books go to the best master first, one step each, until the books run out
const M_CLASS=["Stranger","Acquaintance 1","Acquaintance 2","Acquaintance 3","Casual 1","Casual 2","Casual 3","Close 1","Close 2","Close 3","Kindred Soul"];
const mClassDone=m=>mBreak(m)*10; // highest class level already broken through (Lv 60 shown = Casual 3 not yet broken)
// a skill step's gate ("Affinity 60") is the class at that level: locked until that breakthrough is done
const mGateOk=m=>!num(m.bookNext&&m.bookNext.gate)||mClassDone(m)>=num(m.bookNext.gate);
// each master's next skill step, best first; each one is checked against the whole Manuscript pool (not a running total)
function mBookQueue(){ const pool=num(mRes().books);
  return (state.masters||[]).filter(m=>m.bookNext&&(m.bookNext.what||num(m.bookNext.books))&&!mAllMax(m)).sort((a,b)=>mastRank(a)-mastRank(b)).map(m=>{ const n=num(m.bookNext.books), g=num(m.bookNext.gate), lock=!mGateOk(m);
    return {m,what:m.bookNext.what||"next skill",n,unk:!n,lock,gate:g,cls:M_CLASS[g/10]||("Lv "+g)}; })
  // Plan (Dom, 17 Dec): keep enough Manuscripts back for a higher-ranked master that is only waiting on its Emblem breakthrough.
  .map((q,i,A)=>{ const hold=A.slice(0,i).filter(h=>h.lock&&h.n).reduce((b,h)=>h.n>b.n?h:b,{n:0}), free=Math.max(0,pool-hold.n);
    return Object.assign(q,{hold:hold.n?hold:null,ok:!!q.n&&!q.lock&&q.n<=free,held:!!q.n&&!q.lock&&q.n<=pool&&q.n>free,short:Math.max(0,q.n-free)}); }); }
function mastBannerH(){ const R=mRes(), U=num(R.emblems), st=mStudy(), Q=mBookQueue(), M=state.masters||[], C=mFocus(), now=Date.now();
  const busy=st&&num(st.ends)>now, QF=Q.filter(q=>!st||q.m.n!==st.m), next=QF.find(q=>q.ok)||QF.find(q=>!q.lock)||QF[0]||null, nxt=next?`${esc(next.m.n)} · ${esc(next.what)}${next.unk?"":` · ${fmt(next.n)} Manuscripts`}`:"";
  const stuTitle=st?`Studying: ${esc(st.m)} · ${esc(st.what||"skill "+st.skill)}`:"Study slot is free";
  const stuLine=st?(busy?`${fmtLeft(num(st.ends)-now)} left · only one study runs at a time`:"Finished — tap to collect it and start the next one"):(next?"Start the next study now":"Nothing queued — set a next skill step on a master");
  const stuTag=st?(busy?["warn",fmtLeft(num(st.ends)-now)]:["ok","done ✓"]):["ok","free"];
  const nextRow=next?`<button class="drow mp-r mq" data-n="${esc(next.m.n)}">${mastAv(next.m.n,1)}<span class="dt"><b>${st&&busy?"Next study":"Start"}: ${nxt}</b><span>${next.lock?`locked — break ${esc(next.cls)} first (${fmt(mNextCost(next.m))} Emblems)`:next.unk?"check the Manuscript cost in the game, then type it on the master":next.ok?`you have the Manuscripts ✓ (${fmt(num(R.books))})`:next.hold?`${fmt(next.short)} short — ${fmt(next.hold.n)} kept back for ${esc(next.hold.m.n)}`:`${fmt(next.short)} Manuscripts short`}</span></span><span class="dv ${next.ok?"ok":next.unk?"faint":"warn"}">${next.lock?"locked":next.unk?"cost ?":next.ok?"ready ✓":"short"}</span></button>`:"";
  let emb="";
  if(C){ const e=mEmblem(C), left=Math.max(0,e.sh-U);
    emb=`<button class="drow mp-r mq" data-n="${esc(C.n)}">${mastAv(C.n,1)}<span class="dt"><b>Emblems: ${esc(C.n)} ${e.lv} → ${mNextLv(e.lv)}</b><span>${fmt(e.cost)} needed · ${fmt(e.own)} own + ${fmt(U)} shared</span></span><span class="dv ${e.st==="free"||left===0?"ok":"warn"}">${e.st==="free"||left===0?"ready ✓":`${fmt(left)} short`}</span></button>`; }
  const free=M.filter(m=>mEmblem(m).st==="free").map(m=>m.n);
  const freeRow=`<p class="dnote">${free.length?`<b class="ok">Free level-ups (own Emblems cover them):</b> ${esc(free.join(", "))}`:"No master can level up from its own Emblems yet."} Own Emblems are free to use; shared ones go to ${C?esc(C.n):"your top master"} first.</p>`;
  return `<div class="card dcard"><div class="dch"><h3>Do this next</h3><button class="link" id="mpRes">Emblems & Manuscripts <svg class="ico-inline" aria-hidden="true"><use href="#i-pen"/></svg></button></div>
    <button class="drow mp-r" id="mStudyBtn"><span class="dt"><b>${stuTitle}</b><span>${stuLine}</span></span><span class="dv ${stuTag[0]}">${stuTag[1]}</span></button>
    ${nextRow}${emb}
    <div class="mp-pool"><span><b>${fmt(U)}</b> shared Emblems</span><span><b>${fmt(num(R.books))}</b> Manuscripts</span></div>${freeRow}</div>`; }
function mastCardH(m,idx,Q){ const info=MASTER_INFO[m.n], rk=MASTER_RANK[m.n], lv=num(m.l), e=mEmblem(m), st=mStudy(), U=num(mRes().emblems), S=Array.isArray(m.skills)?m.skills:[];
  const isStu=st&&st.m===m.n, first=rk&&rk[0]===1, bq0=Q.find(q=>q.m===m), bq=bq0&&isStu&&new RegExp("^skill\\s*"+num(st.skill)+"\\b","i").test(String(bq0.what))?null:bq0;
  let emTxt, emCls;
  if(e.st==="max"){ emTxt="Kindred Soul reached ✓"; emCls="ok"; }
  else if(e.st==="unknown"){ emTxt="set the Emblem cost"; emCls="faint"; }
  else if(e.st==="free"){ emTxt="own Emblems cover it ✓"; emCls="ok"; }
  else if(mFocus()===m){ const left=Math.max(0,e.sh-U); emTxt=left?`${fmt(left)} short (${fmt(e.own)} own + ${fmt(U)} shared)`:"ready ✓"; emCls=left?"warn":"ok"; }
  else { emTxt=`${fmt(e.own)} of ${fmt(e.cost)} · needs ${fmt(e.sh)} shared`; emCls="warn"; }
  const chips=S.some(x=>num(x&&x.l))?[0,1,2,3].map(i=>{ const s=S[i]||{}, cap=skillCap(m.n,i), l=num(s.l), T=s.t==="c"?"C":s.t==="g"?"G":"", cls=s.t==="c"||s.t==="g"?s.t:"";
      const stu=isStu&&num(st.skill)===i+1?" stu":"";
      if(!l) return `<span class="msk lock${stu}" title="Skill ${i+1} locked">🔒</span>`;
      const mx=skillIsMax(s,cap); return `<span class="msk ${cls}${mx?" max":""}${stu}" title="Skill ${i+1}${s.t==="c"?" · Combat":s.t==="g"?" · Growth":""}">${T}${mx?" MAX":`${l}<small>${cap?"/"+cap:""}</small>`}</span>`; }).join(""):`<span class="msk lock">Skills not set</span>`;
  const stuLine=isStu?`<div class="mc-bk"><span>Studying ${esc(st.what||"skill "+st.skill)}</span><b class="${num(st.ends)>Date.now()?"warn":"ok"}">${num(st.ends)>Date.now()?fmtLeft(num(st.ends)-Date.now())+" left":"done ✓"}</b></div>`:"";
  const bkLine=bq?`<div class="mc-bk"><span>Next: ${esc(bq.what)}${bq.unk?"":` · ${fmt(bq.n)} Manuscripts`}</span><b class="${bq.ok?"ok":bq.unk?"faint":"warn"}">${bq.lock?"🔒 "+esc(bq.cls)+" first":bq.unk?"cost ?":bq.ok?"ready ✓":bq.hold?fmt(bq.short)+" short (keeping "+fmt(bq.hold.n)+" for "+esc(bq.hold.m.n)+")":fmt(bq.short)+" short"}</b></div>`:"";
  return `<button class="mcard${first?" first":""}" data-i="${idx}">
    <div class="mc-h"><span class="dn${first?" go":""}">${rk?rk[0]:"·"}</span>${mastAv(m.n)}<div class="mc-t"><b>${esc(m.n)}</b><small>${info?esc(info.best):"Custom"}</small></div><div class="mc-lv"><b>${lv}</b><small>/ 100</small></div></div>
    <span class="pbar"><i class="${lv>=100?"ok":""}" style="width:${Math.min(100,lv)}%"></i></span>
    <div class="mc-em"><span>${lv>=100?"Level 100":`Lv ${lv} → ${mNextLv(lv)}`}</span><b class="${emCls}">${emTxt}</b></div>
    <div class="mc-sk">${chips}</div>${stuLine}${bkLine}</button>`; }
function openMastStudySheet(){ const R=mRes(), st=R.study||(R.study={m:"",skill:1,ends:0,what:""});
  openSheet({title:"Skill study",sub:"Only one study runs at a time.",build(f){
    const left=Math.max(0,num(st.ends)-Date.now()), T={d:Math.floor(left/864e5),h:Math.floor(left%864e5/36e5),m:Math.floor(left%36e5/6e4)};
    const label=()=>{ const m=(state.masters||[]).find(x=>x.n===st.m), s=m&&(m.skills||[])[num(st.skill)-1]; return s&&s.t==="c"?`Combat skill ${st.skill}`:s&&s.t==="g"?`Growth skill ${st.skill}`:`Skill ${st.skill}`; };
    const upd=()=>{ st.ends=Date.now()+((T.d*24+T.h)*60+T.m)*6e4; st.what=label(); };
    f.appendChild(fld("Master",{type:"select",value:st.m||"",options:[["","— none —"],...(state.masters||[]).map(m=>[m.n,m.n])],set:v=>{ st.m=v; st.what=label(); }}));
    f.appendChild(fld("Skill",{type:"select",value:String(st.skill||1),options:[1,2,3,4].map(i=>[String(i),"Skill "+i]),set:v=>{ st.skill=num(v); st.what=label(); }}));
    f.appendChild(frow(fld("Days left",{type:"num",value:T.d,get:()=>T.d,min:0,set:v=>{ T.d=v; upd(); }}),fld("Hours",{type:"num",value:T.h,get:()=>T.h,min:0,max:23,set:v=>{ T.h=v; upd(); }}),fld("Minutes",{type:"num",value:T.m,get:()=>T.m,min:0,max:59,set:v=>{ T.m=v; upd(); }})));
    const info=infoBox(); info.innerHTML="Copy the time from the game's study timer. When it finishes, tap <b>Finished</b>: the skill goes up one level and the master's next book step clears.";
    f.appendChild(info);
    const fin=document.createElement("button"); fin.className="btn mt"; fin.textContent="Finished — add 1 skill level"; fin.onclick=()=>{ const m=(state.masters||[]).find(x=>x.n===st.m); if(m){ const i=num(st.skill)-1; if(!Array.isArray(m.skills)) m.skills=[{l:0},{l:0},{l:0},{l:0}]; const s=m.skills[i]||(m.skills[i]={l:0}), cap=skillCap(m.n,i); s.l=cap?Math.min(cap,num(s.l)+1):num(s.l)+1;
        if(m.bookNext&&new RegExp("^skill\\s*"+st.skill+"\\b","i").test(String(m.bookNext.what||""))) m.bookNext={what:"",books:""}; }
      R.study=null; afterEdit(); closeSheet(); toast("Study finished"); };
    f.appendChild(fin);
    const clr=document.createElement("button"); clr.className="btn mt"; clr.textContent="Clear without changing levels"; clr.onclick=()=>{ R.study=null; afterEdit(); closeSheet(); }; f.appendChild(clr); }}); }
function renderMasters(){
  $("#mastNext").hidden=true;
  const L=state.masters.slice().sort((a,b)=>mastRank(a)-mastRank(b)), Q=mBookQueue();
  const mp=$("#mastPlan"); if(mp){ mp.innerHTML=mastBannerH(); on("mpRes",openMastResSheet); on("mStudyBtn",openMastStudySheet);
    mp.querySelectorAll(".mq").forEach(b=>b.onclick=()=>{ const m=state.masters.find(x=>x.n===b.dataset.n); if(m) openMastSheet(m); }); }
  const mb=$("#mastBody"); mb.className="mgrid mt"; mb.removeAttribute("style");
  mb.innerHTML=`<p class="dnote mgrid-note mkey"><span class="msk c">C</span> Combat (battle stats) <span class="msk g">G</span> Growth (resources, events) <span class="msk g stu">G</span> being studied <span class="msk g max">G MAX</span> maxed <span class="msk lock">🔒</span> locked · number = upgrade order · tap a card to edit</p>`+L.map(m=>mastCardH(m,state.masters.indexOf(m),Q)).join("");
  bindAll(mb,".mcard",b=>openMastSheet(state.masters[+b.dataset.i]));
  on("addMast",()=>{ const m={n:"New master "+(state.masters.length+1),l:"0",note:""}; state.masters.push(m); afterEdit(); openMastSheet(m); });
}
function openMastSheet(m){
  const info=MASTER_INFO[m.n];
  openSheet({title:m.n,sub:info?info.title:"Custom master",build(f){
    if(!info) f.appendChild(fld("Name",{value:m.n,set:v=>m.n=v}));
    else { const use=document.createElement("p"); use.className="mse-use"; use.innerHTML=`<b>Used for:</b> ${esc(info.best)} — ${esc(info.research)} research. At level 100: ${esc(info.ks.replace(/Squads' /g,""))}.${info.ev?`<br><b>Events:</b> ${esc(info.ev)}`:""}`; f.appendChild(use); }
    f.appendChild(frow(fld("Affinity level (0–100)",{type:"num",value:m.l,get:()=>m.l,set:v=>m.l=String(v),min:0,max:100}),fld(`Own Emblems`,{type:"num",value:num(m.em),get:()=>m.em,set:v=>m.em=v})));
    // skills: one compact grid — level on top, type underneath (0 = locked)
    const skOf=i=>{ if(!Array.isArray(m.skills)) m.skills=[{l:0},{l:0},{l:0},{l:0}]; return m.skills[i]||(m.skills[i]={l:0}); };
    const sk=document.createElement("div"); sk.className="mskgrid";
    [0,1,2,3].forEach(i=>{ const s=skOf(i), cap=skillCap(m.n,i), c=document.createElement("div");
      c.appendChild(fld(`Skill ${i+1}${cap?` /${cap}`:""}`,{type:"num",value:s.l,get:()=>s.l,set:v=>s.l=v,min:0,max:cap||99}));
      c.appendChild(fld("",{type:"select",value:s.t||"",options:[["","—"],["c","Combat"],["g","Growth"]],set:v=>s.t=v}));
      sk.appendChild(c); });
    f.appendChild(sk);
    const hint=document.createElement("p"); hint.className="faint fs13"; hint.textContent="Skill level 0 = locked."; f.appendChild(hint);
    const bn=m.bookNext||(m.bookNext={what:"",books:""});
    f.appendChild(frow(fld("Next skill step",{value:bn.what,ph:"e.g. Skill 3 4 → 5",set:v=>bn.what=v}),fld("Manuscripts for it",{type:"num",value:bn.books,get:()=>bn.books,allowEmpty:true,set:v=>bn.books=v})));
    f.appendChild(fld("Unlocks at (Affinity level)",{type:"num",value:bn.gate||"",get:()=>bn.gate||"",allowEmpty:true,ph:"e.g. 60",set:v=>bn.gate=v,hint:"The gate shown beside the skill level in the game. Leave empty if none. It opens once that level's class is broken through."}));
    // rarely needed: tucked away
    const more=document.createElement("details"); more.className="fold"; more.innerHTML="<summary>More</summary>";
    const mb=document.createElement("div"); mb.className="fbody form"; more.appendChild(mb);
    mb.appendChild(fld("Emblems for next level",{type:"num",value:m.lvlCost,get:()=>m.lvlCost,allowEmpty:true,ph:String(mNextCost(Object.assign({},m,{lvlCost:""}))),set:v=>{ m.lvlCost=v; m.lvlCostFor=v===""?null:mBreak(m); },hint:"Type the cost from the game's advancement screen. It applies to this level only; after you level up the app uses the cost table."}));
    mb.appendChild(fld("Cost table",{type:"select",value:m.ctab||M_TAB_OF[m.n]||"a",options:[["a","8 → 80 Emblems · 86,400 power · Attack + Defense"],["c","10 → 100 · 108,000 power · Lethality + Health"],["b","20 → 360 · 144,000 power · Lethality + Health"],["d","20 → 200 · 144,000 power · Lethality + Health"],["e","12 → 120 · 108,000 power · Lethality + Health"],["f","5 → 50 · 43,200 power · Defense"],["g","5 → 50 · 43,200 power · Attack"],["h","6 → 60 · 57,600 power · Attack + Defense"]],set:v=>m.ctab=v}));
    mb.appendChild(fld("Your note",{type:"area",rows:3,value:m.note,set:v=>m.note=v}));
    f.appendChild(more); },
    onDelete:()=>{ const i=state.masters.indexOf(m); if(i>-1) state.masters.splice(i,1); }});
}

/* ---------- mystic trials ---------- */
function renderMystic(){
  const b=$("#mysticBody");
  const spark=log=>{ if(log.length<2) return ""; const v=log.map(e=>e.v), lo=Math.min(...v), hi=Math.max(...v), W=64, H=22;
    const pts=v.map((x,k)=>`${(k/(v.length-1)*W).toFixed(1)},${(hi===lo?H/2:2+(x-lo)/(hi-lo)*(H-4)).toFixed(1)}`).join(" "); // lower rank = better = higher on the line
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`; };
  b.className="card dcard"; b.innerHTML=state.mysticTrials.map((z,i)=>{ const log=(z.log||[]).slice().sort((a,c)=>a.d.localeCompare(c.d)); const d=log.length>1?log[log.length-1].v-log[0].v:0;
    return `<button class="drow lrow" data-i="${i}"><span class="dt"><b>${esc(z.k||"Zone")}</b><span>${log.length>1?(d<0?`<span class="ok">▲ ${fmt(-d)} places better</span>`:d>0?`<span class="warn">▼ ${fmt(d)} places worse</span>`:"no change"):"rank logs when you update it"}</span></span><span class="${d<0?"ok":d>0?"bad":"faint"}">${spark(log)}</span><span class="dv">#${esc(String(z.v||"—"))}</span></button>`; }).join("");
  bindAll(b,".lrow",x=>openMysticSheet(state.mysticTrials[+x.dataset.i]));
  on("addMystic",()=>{ const z={k:"New zone",v:"",log:[]}; state.mysticTrials.push(z); afterEdit(); openMysticSheet(z); });
  paintMysticChart();
}
function openMysticSheet(z){
  openSheet({title:z.k||"Zone",sub:"Your rank is logged by date each time you change it.",build(f){
    if(z.k==="New zone"||!z.k) f.appendChild(fld("Zone name",{value:"",ph:"e.g. Coliseum",set:v=>z.k=v||"New zone"})); // names are fixed once set
    f.appendChild(fld("Rank",{type:"num",value:z.v,get:()=>z.v,allowEmpty:true,set:v=>{ z.v=v===""?"":String(v); if(v!=="") mysticLogEntry(z); }}));
  },onDelete:()=>{ const i=state.mysticTrials.indexOf(z); if(i>-1) state.mysticTrials.splice(i,1); }});
}
function paintMysticChart(){
  const wrap=$("#mysticChartWrap"); if(!wrap) return;
  const css=getComputedStyle(document.documentElement), cv=n=>css.getPropertyValue(n).trim();
  const zones=(state.mysticTrials||[]).map((z,i)=>({z,i,log:(Array.isArray(z.log)?z.log:[]).slice().sort((a,b)=>a.d.localeCompare(b.d))})).filter(x=>x.log.length);
  if(!zones.length){ wrap.innerHTML=`<div class="empty">Update a zone's rank to start the trend.</div>`; return; }
  const W=300,H=160,pl=52,pr=14,pt=14,pb=28,PW=W-pl-pr,PH=H-pt-pb, line=cv("--line"), faint=cv("--faint"), bg=cv("--panel");
  wrap.innerHTML=`<div class="chartgrid">`+zones.map(({z,i,log})=>{
    const col=cv("--c"+(i%8+1)), vals=log.map(e=>e.v), mn=Math.min(...vals), mx=Math.max(...vals), vp=(mx-mn)*0.15||Math.max(3,mx*0.1,1), lo=mn-vp, hi=mx+vp;
    const t0=new Date(log[0].d).getTime(), t1=new Date(log[log.length-1].d).getTime();
    const X=d=>t1===t0?pl+PW/2:pl+((new Date(d).getTime()-t0)/(t1-t0))*PW, Y=v=>hi===lo?pt+PH/2:pt+((v-lo)/(hi-lo))*PH; // rank 1 is best: lower ranks sit higher, so up = better
    const last=log[log.length-1].v, dlt=last-log[0].v;
    let svg=`<svg class="u-e6aaf2" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(z.k)} rank trend">`;
    for(let g=0;g<=2;g++){ const v=lo+(hi-lo)*g/2, y=pt+PH*g/2; svg+=`<line x1="${pl}" y1="${y.toFixed(1)}" x2="${W-pr}" y2="${y.toFixed(1)}" stroke="${line}"/><text class="u-f77025" x="${pl-6}" y="${(y+3).toFixed(1)}" text-anchor="end" font-family="Inter,system-ui,sans-serif" font-size="12.5" fill="${faint}">${fmt(Math.round(v))}</text>`; }
    if(log.length>1) svg+=`<polyline points="${log.map(e=>X(e.d).toFixed(1)+","+Y(e.v).toFixed(1)).join(" ")}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    log.forEach((e,k)=>{ svg+=`<circle cx="${X(e.d).toFixed(1)}" cy="${Y(e.v).toFixed(1)}" r="${k===log.length-1?4.5:3.5}" fill="${k===log.length-1?col:bg}" stroke="${col}" stroke-width="2"><title>${e.d}: #${fmt(e.v)}</title></circle>`; });
    svg+=`<text class="u-f77025" x="${pl}" y="${H-6}" font-family="Inter,system-ui,sans-serif" font-size="12" fill="${faint}">${fd(log[0].d)}</text><text class="u-f77025" x="${W-pr}" y="${H-6}" text-anchor="end" font-family="Inter,system-ui,sans-serif" font-size="12" fill="${faint}">${fd(log[log.length-1].d)}</text></svg>`;
    return `<div class="chart"><div class="u-flex-wrap-nowrap rowb"><span><span style="width:9px;height:9px;border-radius:50%;background:${col};flex:none"></span><b>${esc(z.k)}</b></span><b class="mono gold">#${fmt(last)}</b></div>
      <div>${log.length>1?(dlt<0?`<span class="ok">▲ ${fmt(-dlt)} places better</span>`:dlt>0?`<span class="warn">▼ ${fmt(dlt)} places worse</span>`:`<span class="faint">no change</span>`):`<span class="faint">first log</span>`}</div>${svg}</div>`; }).join("")+`</div>`;
}

