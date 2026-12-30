'use strict';
/* ===== 世界排名：每位球员按各站最近一届的成绩累计积分；现实中每站结束后，其他人的成绩随之更新 ===== */
const SLOT=[99,16,8,4,2,1,1],RES=['六十四强','三十二强','十六强','八强','四强','亚军','冠军'],GO={gs:1,m:.92,h:.62,q:.42,fn:1};RES[-1]='一百二十八强';
const force=i=>{const P=PLAYERS[i];return(P.pow+P.ctl+P.spd+P.spin+P.srv)/5+P.bh*14+P.net*5-(POOL[P.sex].includes(i)?7:0)};
const RK={},STR={};
for(const x of'mf'){const a=[...STAR[x],...POOL[x]],v=a.map(force),m=v.reduce((s,q)=>s+q,0)/v.length,d=Math.sqrt(v.reduce((s,q)=>s+(q-m)**2,0)/v.length);a.forEach((i,k)=>STR[i]=(v[k]-m)/d)}
const suit=(i,v)=>{const P=PLAYERS[i],s=VEN[v].s;return s=='clay'?(P.spin+P.spd-158)/14:s=='grass'?(P.srv+P.net*60-96)/18:(P.pow+P.srv-160)/18};
/* 打一站：known 是已经确定的成绩（你和你碰过的对手） */
function playEvent(x,l,v,known,rnd,y){const left=SLOT.slice(),T=RK[x].t,k=l+'-'+v;for(const i in known)left[known[i]]--;
 const busy=clash(x,k,y),all=clash(x,k,y,1),crowd=1+.4*all.filter(q=>q[0]!='g').length;let rest=[...STAR[x],...POOL[x]].filter(i=>!(i in known)),inn=[];
 if(l=='fn'){const top=rest.map(i=>[aiPts(x,i)-(T[i]?.[k]!=null?evPts(k,T[i][k]):0),i]).sort((a,b)=>b[0]-a[0]).slice(0,QN-Object.keys(known).length).map(q=>q[1]);for(const i of rest)if(!top.includes(i))delete T[i]?.[k];rest=top}
 else rest=rest.filter(i=>{if(!busy.some(q=>T[i]?.[q]!=null))return true;delete T[i]?.[k];return false});
 for(const i of rest)if(rnd()*crowd<GO[l]-(l=='q'||l=='h'?STR[i]*.12:0))inn.push([1.15*STR[i]+.45*suit(i,v)-Math.log(-Math.log(rnd()*.998+.001)),i]);else delete T[i]?.[k];
 if(!inn.length)for(const i of(rest.length?rest:[...POOL[x]]).slice(0,4))inn.push([rnd(),i]);
 inn.sort((a,b)=>b[0]-a[0]);let r=6;const put=(i,n)=>{(T[i]=T[i]||{})[k]=n};
 for(const[,i]of inn){while(r&&left[r]<=0)r--;left[r]--;put(i,r)}
 for(const i in known)if(i!='me')put(i,known[i])}
function loadRank(){const s=store.get('rank',null);for(const x of'mf'){/* 加了新球员就重排其他人的赛季成绩；你自己的积分另存，不受影响 */
  if(s?.[x]?.t&&[...STAR[x],...POOL[x]].every(i=>s[x].t[i])){RK[x]=s[x];continue}
  RK[x]={t:{},p:null}}syncRank()}
/* 固定种子：同一届赛事，每个人看到的结果一样 */
const seeded=s=>{let a=7;for(const c of s)a=Math.imul(a^c.charCodeAt(0),16777619)>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* 日历往前走：把已经结束、还没有结果的赛事补上 */
function syncRank(){fixPts();let ch=0;for(const x of'mf'){const R=RK[x],E=R.ed=R.ed||{},has={};for(const i in R.t)for(const k in R.t[i])has[k]=1;const due=[];
  for(const k of keys(x)){const y=lastEd(x,k);if(E[k]==null){if(!has[k])playEvent(x,...k.split('-'),{},seeded(x+k+y),y);E[k]=y;ch=1}else if(E[k]<y)due.push([span(x,k,y)[1],k,y])}
  if(due.length){due.sort((a,b)=>a[0]-b[0]);snapRank(x);for(const[,k,y]of due){playEvent(x,...k.split('-'),{},seeded(x+k+y),y);E[k]=y}ch=1}}
 if(ch)store.set('rank',RK)}
function snapRank(x){const p={};for(const r of ladder(x,meOf(x)))p[r.me?'me':r.i]=r.r;RK[x].p=p}
const evPts=(k,r)=>Math.round(LV[k.split('-')[0]].pts*part(r)),aiPts=(x,i)=>Object.entries(RK[x].t[i]||{}).reduce((s,[k,r])=>s+evPts(k,r),0);
const pts=x=>Object.values(store.get('pts',{m:{},f:{}})[x]||{}).reduce((a,b)=>a+b,0);
/* 榜单：你以当前所选球员的身份参加，分数是你自己打出来的 */
function ladder(x,me){const L=[...STAR[x],...POOL[x]].filter(i=>i!=me).map(i=>({i,p:aiPts(x,i)})),mine=pts(x);if(mine)L.push({i:me,p:mine,me:true});
 L.sort((a,b)=>b.p-a.p||(b.me?1:0)-(a.me?1:0)||a.i-b.i);L.forEach((r,k)=>r.r=k+1);const o=L.find(r=>r.me);
 if(o&&o.r>20){const base=L.filter(r=>!r.me)[19].p;o.r=21+Math.round(299*Math.pow(1-Math.min(1,o.p/base),1.6))}return L}
const meOf=x=>tour&&tour.sex==x?tour.me:pick.sex==x?pick.me:STAR[x][0];
const rank=x=>ladder(x,meOf(x)).find(r=>r.me)?.r??null,rankOf=i=>{const x=PLAYERS[i].sex;return ladder(x,meOf(x)).find(r=>r.i==i)?.r};
/* 你的一站结束（只有当期赛事才算）：R 轮的赛事，rd 是止步的轮次，夺冠时 rd=R */
function settle(t,rd){const R=LV[t.lv].r,x=t.sex,at=k=>6-(R-k),known={};snapRank(x);
 for(let k=0;k<rd;k++)known[t.opps[k]]=at(k);known.me=at(rd);
 if(rd<R){let q=at(rd)+1;while(q<6&&Math.random()<.5)q++;known[t.opps[rd]]=q}
 playEvent(x,t.lv,t.ven,known,Math.random,edOf(t));delete RK[x].t[t.me]?.[t.lv+'-'+t.ven];RK[x].ed[t.lv+'-'+t.ven]=edOf(t);store.set('rank',RK)}
/* 正式比赛：开赛时现实中正在进行。of 记届次，0 为训练赛；旧存档没有 of，按正式算 */
const edOf=t=>t.of??lastEd(t.sex,t.lv+'-'+t.ven),official=t=>t.of!==0;
/* ----- 排名页 ----- */
let rx='m',ro=null;
const trend=(r,x)=>{const q=RK[x].p?.[r.me?'me':r.i];if(!RK[x].p)return'<u>–</u>';if(q==null)return'<u class="up">新</u>';const d=q-r.r;return d>0?`<u class="up">▲${d}</u>`:d<0?`<u class="dn">▼${-d}</u>`:'<u>–</u>'};
function best(r,x){const a=r.me?Object.entries(store.get('pts',{})[x]||{}).filter(([,p])=>p).map(([k,p])=>{const[,l,v]=k.split('-');let n=-1;PART.forEach((q,i)=>{if(Math.round(LV[l].pts*q)<=p)n=i});return[l,v,n,p]}):Object.entries(RK[x].t[r.i]||{}).map(([k,n])=>[...k.split('-'),n,evPts(k,n)]);
 return a.sort((p,q)=>q[3]-p[3]).slice(0,4).map(([l,v,n,p])=>`<div><span>${VEN[v].city} ${LV[l].n}</span><span>${RES[n]}</span><b class="num">${p}</b></div>`).join('')}
function drawRank(){const L=ladder(rx,meOf(rx)),me=L.find(r=>r.me),top=L.filter(r=>r.r<=20&&(!r.me||r.r<=20)).slice(0,20),cut=top[top.length-1].p;
 const row=r=>{const P=PLAYERS[r.i],k=r.me?'me':r.i,w=r.me?0:Object.values(RK[rx].t[r.i]||{}).filter(n=>n==6).length,mw=r.me?Object.entries(store.get('titles',{})).filter(([k])=>k[0]==rx).reduce((a,[,b])=>a+b,0):w;
  return`<button class="rk${r.me?' me':''}" data-k="${k}" aria-expanded="${ro==k}"><span class="num rn">${r.r}</span>${trend(r,rx)}${face(r.i)}<span><b>${P.name}${r.me?'<q>你</q>':''}</b><small>${[P.ct,mw?mw+' 冠':''].filter(Boolean).join('，')}</small></span><b class="num">${r.p}</b></button>${ro==k?`<div class="rb">${best(r,rx)}</div>`:''}`};
 $('rh').innerHTML=seg('rs',[['m','男子'],['f','女子']],rx);
 $('rm').innerHTML=!me?'你还没有积分，打完一站正在进行的赛事就能上榜。':me.r>20?`你排第 <b class="num">${me.r}</b>，距离前 20 还差 <b class="num">${cut-me.p+1}</b> 分`:me.r==1?'你是世界第一！':`你排第 <b class="num">${me.r}</b>，再得 <b class="num">${L[me.r-2].p-me.p+1}</b> 分升到第 ${me.r-1}`;
 $('rl').innerHTML=top.map(row).join('')+(me&&me.r>20?'<p class="gap">· · ·</p>'+row(me):'');
 $('rs').onclick=e=>{const b=e.target.closest('[data-v]');if(b){rx=b.dataset.v;ro=null;drawRank()}}}
$('rl').onclick=e=>{const b=e.target.closest('.rk');if(b){ro=ro==b.dataset.k?null:b.dataset.k;drawRank()}};
$('cm').onclick=e=>{const b=e.target.closest('button');if(b)calTo($('mo'+b.dataset.m))};
$('cl').onclick=e=>{const go=e.target.closest('[data-go]');if(go){if(pick.sex!=cx){pick.sex=cx;pick.me=STAR[cx][0];pick.opp=opps()[0];keep();hero()}return enterEvent(cx,...go.dataset.go.split('-'))}const b=e.target.closest('.cr');if(b){co=co==b.dataset.k?null:b.dataset.k;const s=$('cal').scrollTop;drawCal();$('cal').scrollTop=s}};
const openRank=()=>{syncRank();rx=pick.sex;ro=null;drawRank();show('ranks')};$('toRank').onclick=$('tt').onclick=openRank;
const ranked=x=>{const r=rank(x),q=RK[x].p?.me;return`世界第 ${r}`+(q&&q>r?`，上升 ${q-r} 位`:q&&q<r?`，下降 ${r-q} 位`:'')};
