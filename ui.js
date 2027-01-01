'use strict';
/* ===== 界面与赛事进程 ===== */
let pick={sex:'m',lv:'q',me:0,opp:1,ven:'par',fmt:'bo3',diff:1,...store.get('pick',{})},tour=store.get('tour',null);
/* 旧版存档换成新的赛事编号 */
if(tour&&tour.v!==2){tour=null;store.set('tour',null)}
{const t=store.get('titles',{}),o={};let ch=0;for(const k in t){if(k.includes('-'))o[k]=t[k];else{ch=1;o[evKey('m','mel par lon nyc'.includes(k)?'gs':'m',k)]=t[k]}}if(ch)store.set('titles',o)}
const saveTour=()=>store.set('tour',tour),opps=()=>[...STAR[pick.sex],...POOL[pick.sex]].filter(i=>i!=pick.me);
const SCR=['home','events','quick','guide','next','over','demo','gear','ranks','cal','save'],busy=b=>$('load').hidden=!b;
function show(id){for(const s of SCR)$(s).hidden=s!=id;if(id)$(id).scrollTop=0}
const face=(i,c='')=>PLAYERS[i].img?`<img class="${c}" src="${PLAYERS[i].img}" alt="">`:`<span class="ph ${c}">?</span>`;
const seg=(id,opts,cur)=>`<div class="seg" id="${id}">${opts.map(([v,n])=>`<button id="${id}-${v}" data-v="${v}" aria-pressed="${v==cur}">${n}</button>`).join('')}</div>`;
const keep=()=>store.set('pick',pick);
const scoreText=m=>m.sets.map(s=>s.join('-')).concat(m.done<0&&m.fmt!='tb'?[m.gm.join('-')]:[]).join('  ');
async function hero(){const i=cfg.me=pick.me;busy(!me);await loadHuman(PLAYERS[i].mdl);busy(false);if(i!=pick.me||g.mode!='menu')return;if(me)scene.remove(me.root);if(ai)ai.root.visible=false;me=person(equip(PLAYERS[i]),1,false);me.pos.set(0,0,8)}
function home(){g.mode='menu';demo=null;g.paused=false;ball.live=ball.vis=false;ptr=null;$('hud').hidden=true;$('msg').classList.remove('on');setVenue(pick.ven,15);hero();syncRank();drawHome();show('home')}
function drawHome(){const P=PLAYERS[pick.me],s=store.get('m',null),p=pts(pick.sex),n=Object.entries(store.get('titles',{})).filter(([k])=>k[0]==pick.sex).reduce((a,[,b])=>a+b,0);
 $('sex').innerHTML=[['m','男子'],['f','女子']].map(([k,t])=>`<button id="sx-${k}" data-v="${k}" aria-pressed="${k==pick.sex}">${t}</button>`).join('');
 const W=$('who'),sl=W.dataset.x==pick.sex?W.scrollLeft:0;W.dataset.x=pick.sex;W.innerHTML=STAR[pick.sex].map((i,k)=>`<button id="pl${k}" data-i="${i}" aria-pressed="${i==pick.me}" ><span>${face(i)}</span>${PLAYERS[i].name}</button>`).join('');W.scrollLeft=sl;{const b=W.querySelector('[aria-pressed=true]');if(b){const x=b.offsetLeft-W.offsetLeft;if(x<W.scrollLeft||x+b.offsetWidth>W.scrollLeft+W.clientWidth)W.scrollLeft=x-W.clientWidth/2+b.offsetWidth/2}}
 $('pn').textContent=P.name;$('pt').textContent=(P.ct?P.ct+'，':'')+P.tag+(P.one?'，单手反拍':'，双手反拍');
 const E=equip(P),ad={pow:E.hit,spd:E.mv};$('bars').innerHTML=[['力量','pow'],['控制','ctl'],['速度','spd'],['旋转','spin'],['发球','srv'],['体力','sta']].map(([n,k])=>`<div><span>${n}</span><i><b style="width:${Math.min(100,P[k]??=staOf(P))}%"></b>${ad[k]?`<b class="ad" style="width:${Math.min(ad[k],100-P[k])}%"></b>`:''}</i><em class="num">${P[k]}${ad[k]?`<q>+${ad[k]}</q>`:''}</em></div>`).join('');
 $('tt').innerHTML=p?`世界第 ${rank(pick.sex)}<br><small>${p} 分${n?`，${n} 冠`:''}</small>`:'';
 $('resume').hidden=!s&&!tour;if(s)$('resume').textContent=`继续比赛：对${PLAYERS[s.cfg.opp].name.split('·').pop()}　${scoreText(s.M)||'刚开始'}`;else if(tour)$('resume').textContent=`继续${VEN[tour.ven].city}${LV[tour.lv].n}${official(tour)?'':'（训练赛）'}：${ROUNDS(tour.lv)[tour.rd]}`;
 {const L=liveNow(pick.sex),q=nextUp(pick.sex);hint();$('calnow').textContent=L.length?'正在进行：'+L.slice(0,2).map(evName).join('、')+(L.length>2?`等 ${L.length} 站`:''):`下一站：${evName(q[0])}，${md(q[1].a)}开赛`}}
/* 首页提醒：伤病 > 该备份了 > 疲劳 */
function hint(){const f=fitOf(pick.sex),h=$('hint'),L=Math.round(f.L);h.hidden=true;const put=(t,fn)=>{h.textContent=t+' ›';h.onclick=fn;h.hidden=false},body=()=>{gt='b';drawGear();show('gear')};
 if(f.inj)put(INJ[f.inj.k].n+'，'+INJ[f.inj.k].d,body);else if(needBk())put(store.get('bkt',0)?'存档超过一周没备份了':'存档还没备份过，清缓存会丢失',openSave);else if(L>=12)put(`疲劳 ${L}%，下场起始体力 ${startEn(pick.sex)}%`,body)}
const choose=i=>{pick.me=i;if(!opps().includes(pick.opp))pick.opp=opps()[0];keep();hero();drawHome()};
$('who').onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.i)};
$('sex').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.v!=pick.sex){pick.sex=b.dataset.v;choose(STAR[pick.sex][0])}};
$('resume').onclick=()=>{audio();const s=store.get('m',null);if(s){tour=store.get('tour',null);startMatch(s.cfg,s)}else if(tour){drawNext();show('next')}};
$('toEvents').onclick=()=>{drawEvents();show('events')};$('toCal').onclick=()=>openCal();$('toQuick').onclick=()=>{drawQuick();show('quick')};$('toGuide').onclick=()=>show('guide');$('toSave').onclick=()=>openSave();$('toGear').onclick=()=>{if(gt=='b')gt='r';drawGear();show('gear')};
const DEMO=[['fhTop','正手上旋','从下往上刷球，转肩充分，随挥过肩'],['bhTop','反手上旋','侧身转体，击球点在身前'],['fhFlat','正手平击','拍子更平地向前穿过球'],['fhSlice','正手切削','高引拍，从上往下切'],['bhSlice','反手切削','单手高到低，左手向后打开'],['fhDrop','放小球','引拍像切削，触球后几乎不送拍'],['fhLob','高吊球','拍头压低，陡直向上送'],['fhVol','正手截击','引拍很短，迎上去挡'],['serve','发球','抛球、背弓、最高点击球'],['smash','高压','侧身举拍，像发球一样扣下']];
function openDemo(k){demo={k,back:demo?.back};heroA=0;$('dl').innerHTML=DEMO.map(([a,n])=>`<button data-k="${a}" aria-pressed="${a==k}">${n}</button>`).join('');$('dt').textContent=DEMO.find(d=>d[0]==k)[2];$('dv').textContent=demo.back?'看正面':'看背面';show('demo')}
$('dl').onclick=e=>{const b=e.target.closest('button');if(b)openDemo(b.dataset.k)};$('dv').onclick=()=>{demo.back=!demo.back;openDemo(demo.k)};$('toDemo').onclick=()=>openDemo('fhTop');
document.querySelectorAll('.back').forEach(b=>b.onclick=home);
const wire=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('[data-v]');if(b){f(b.dataset.v);keep()}};
const stars=x=>'<u class="dots">'+[0,1,2,3,4].map(i=>`<s class="${i<x?'f':''}"></s>`).join('')+'</u>';
const evRow=(x,l,v,full)=>{const V_=VEN[v],k=evKey(x,l,v),w=when(x,l+'-'+v),t=store.get('titles',{})[k],tr=store.get('ttr',{})[k],p=(store.get('pts',{})[x]||{})[k];
 return`<button class="ev${w.on?' live':''}" data-l="${l}" data-v="${v}" style="--a:${V_.inn};--b:${V_.out}"><i></i><span><b>${V_.city}${full?' '+LV[l].n:''}</b><small>${w.on?`<mark>正在进行</mark>至 ${upto(w.b)}${canPlay(x,l)?'':'，需世界前 8'}`:`${md(w.a)}至${upto(w.b)}`}，${V_.indoor?'室内':''}${SURF[V_.s].n}</small></span><em>${[t?t+' 冠':'',p?p+' 分':'',tr?`<s>训练奖杯 ${tr}</s>`:''].filter(Boolean).join('<br>')}</em></button>`};
function drawEvents(){const x=pick.sex,l=LV[pick.lv],L=liveNow(x),q=nextUp(x);$('eh').textContent=(x=='m'?'男子':'女子')+'巡回赛';
 const T=TOUR[x][pick.lv].split(' ').sort((a,b)=>{const p=when(x,pick.lv+'-'+a),r=when(x,pick.lv+'-'+b);return p.a-r.a});
 $('evb').innerHTML=`<section class="now"><h3>${L.length?'正在进行，计排名':'现在没有正式比赛'}</h3>${L.length?L.map(k=>evRow(x,...k.split('-'),1)).join(''):`<p>下一站是${evName(q[0])}，${md(q[1].a)}开赛${q[1].d>0?`，还有 ${q[1].d} 天`:''}。</p>`}</section><h3>全部赛事</h3><p class="note" style="margin:0 0 10px">不在比赛日期内的赛事也能打，算训练赛：没有积分和正式奖杯，夺冠得训练赛奖杯。</p>`+seg('el',Object.entries(LV).reverse().map(([k,v])=>[k,v.s]),pick.lv)+`<p class="note">冠军 ${l.pts} 分，共 ${l.r} 轮。${pick.lv=='fn'?'世界前 8 名才能打正式比赛，对手都是前 8。':''}对手强度 ${stars({q:1,h:2,m:3,gs:5,fn:5}[pick.lv])}</p>`+T.map(v=>evRow(x,pick.lv,v)).join('')+`<label>赛制</label>${seg('ef',Object.entries(FMT),pick.fmt)}<label>难度</label>${seg('ed',DIFF.map((d,i)=>[i,d.n]),pick.diff)}<p class="note">${DIFF[pick.diff].t}</p>`;
 wire('el',v=>{pick.lv=v;drawEvents()});wire('ef',v=>{pick.fmt=v;drawEvents()});wire('ed',v=>{pick.diff=+v;drawEvents()});
 for(const b of $('evb').querySelectorAll('.ev'))b.onclick=()=>enterEvent(x,b.dataset.l,b.dataset.v)}
function enterEvent(x,lv,v){const f=(a,b)=>fit(a,v)-fit(b,v),S=STAR[x].filter(i=>i!=pick.me).sort(f),N=[...POOL[x]].sort(()=>Math.random()-.5),w=when(x,lv+'-'+v);tour={v:2,sex:x,lv,ven:v,rd:0,opps:lv=='fn'?ladder(x,pick.me).filter(r=>!r.me).slice(0,QN).sort(()=>Math.random()-.5).slice(0,3).sort((a,b)=>b.r-a.r).map(r=>r.i):draw(S,N,LV[lv].r),fmt:pick.fmt,diff:pick.diff,me:pick.me,of:w.on&&canPlay(x,lv)?w.y:0};saveTour();store.set('m',null);drawNext();show('next')}
/* 抽签：首轮是资格赛球员，决赛从最适合这块场地的四人里出，中间各轮随机，不重复 */
const draw=(S,N,n)=>{const R=a=>a.splice(Math.floor(Math.random()*a.length),1)[0],top=S.slice(-8),low=S.slice(0,-8),f=top.splice(-1-Math.floor(Math.random()*4),1)[0],sf=R(top),out=[N[0]];while(out.length<n-2)out.push(R(low));return[...out,sf,f]};
const fit=(i,v)=>{const P=PLAYERS[i],s=VEN[v].s;return s=='clay'?P.spin+P.spd:s=='grass'?P.srv+P.net*100:P.pow+P.srv};
/* 旧存档的赛事轮次较少：在还没打的部分前面补上新轮次 */
function fixTour(){if(!tour||tour.opps.length>=LV[tour.lv].r)return;const n=LV[tour.lv].r-tour.opps.length,B=[...STAR[tour.sex],...POOL[tour.sex]].filter(i=>i!=tour.me&&!tour.opps.includes(i)).sort(()=>Math.random()-.5).slice(0,n);tour.opps.splice(tour.rd,0,...B);saveTour()}
function drawNext(){const l=LV[tour.lv],R=ROUNDS(tour.lv),v=VEN[tour.ven];$('nh').textContent=v.city+' '+l.n;$('nb').innerHTML=R.map((r,i)=>`<div class="rd ${i<tour.rd?'done':i==tour.rd?'cur':''}">${i<=tour.rd?face(tour.opps[i]):'<span class="ph">?</span>'}<span><b>${r}</b><small>${i<=tour.rd?PLAYERS[tour.opps[i]].name+'，世界第 '+rankOf(tour.opps[i])+'，'+PLAYERS[tour.opps[i]].tag:'等待对手'}</small></span><em>${i<tour.rd?'已胜':''}</em></div>`).join('');
 $('nf').textContent=`${tour.sex=='m'?'男子':'女子'}，${v.indoor?'室内':''}${SURF[v.s].n}：${SURF[v.s].txt}。${FMT[tour.fmt]}，${DIFF[tour.diff].n}难度。`;$('nt').textContent=official(tour)?'正式比赛，计入世界排名':'训练赛：不计排名和奖杯，夺冠得训练赛奖杯';$('nt').className=official(tour)?'of':'';$('play').textContent='开始'+R[tour.rd];const f=fitOf(tour.sex);$('nfit').innerHTML=`起始体力 <b class="num">${startEn(tour.sex)}%</b>，伤病风险${riskOf(f)}${f.inj?`，<b>${INJ[f.inj.k].n}</b>`:''}　›`;$('nfit').onclick=()=>{pick.sex=tour.sex;gt='b';drawGear();show('gear')}}
$('play').onclick=()=>{audio();const l=LV[tour.lv];startMatch({me:tour.me,opp:tour.opps[tour.rd],ven:tour.ven,cap:l.cap,fmt:tour.fmt,diff:tour.diff,skill:clamp(lerp(l.lo,l.hi,tour.rd/(l.r-1))+DIFF[tour.diff].ai,.05,1),tour:true})};
function earn(rd,won){const l=LV[tour.lv],R=l.r,i=won?6:6-(R-rd),v=Math.round(l.pts*part(i)),all=store.get('pts',{m:{},f:{}}),k=evKey(tour.sex,tour.lv,tour.ven),o=all[tour.sex]=all[tour.sex]||{},yr=store.get('ped',{m:{},f:{}}),y=edOf(tour),Y=yr[tour.sex]=yr[tour.sex]||{};o[k]=Y[k]==y?Math.max(o[k]||0,v):v;Y[k]=y;store.set('ped',yr);store.set('pts',all);return v}
function drawQuick(){$('qb').innerHTML=`<label>对手</label>${`<div class="opp" id="qo">${opps().map(i=>`<button id="qo-${i}" data-v="${i}" aria-pressed="${i==pick.opp}">${face(i)}${PLAYERS[i].name.split('·').pop()}</button>`).join('')}</div>`}<label>场地</label><div class="vens" id="qv">${'mel par lon nyc mon rom sha bas pek ber dub chs'.split(' ').map(k=>[k,VEN[k]]).map(([k,v])=>`<button id="qv-${k}" data-v="${k}" aria-pressed="${k==pick.ven}" style="--a:${v.inn};--b:${v.out}"><i></i>${v.city}</button>`).join('')}</div><p class="note">${SURF[VEN[pick.ven].s].n}：${SURF[VEN[pick.ven].s].txt}</p><label>赛制</label>${seg('qf',Object.entries(FMT),pick.fmt)}<label>难度</label>${seg('qd',DIFF.map((d,i)=>[i,d.n]),pick.diff)}<p class="note">${DIFF[pick.diff].t}</p>`;
 wire('qo',v=>{pick.opp=+v;drawQuick()});wire('qv',v=>{pick.ven=v;setVenue(v,15);drawQuick()});wire('qf',v=>{pick.fmt=v;drawQuick()});wire('qd',v=>{pick.diff=+v;drawQuick()})}
$('go').onclick=()=>{audio();startMatch({...pick,skill:clamp(.42+DIFF[pick.diff].ai*1.35,.1,1),tour:false})};
let gt='r';
function drawGear(){$('coin').textContent=bag.coins;$('gb').innerHTML=seg('gt',[['r','球拍'],['s','球鞋'],['b','体能']],gt)+(gt=='b'?bodyHtml(pick.sex):`<p class="note">${gt=='r'?'球拍加力量：击球和发球更快。':'球鞋加移动：跑得更快，更容易站稳击球。'}男女球员通用。</p>`+GEAR[gt].map((o,i)=>{const own=bag.own[gt].includes(i),on=bag[gt]==i;return`<div class="gi">${gearIcon(gt,o)}<span><b>${o.n}</b><small>${gt=='r'?'力量':'移动'} +${o.b}。${o.d}</small></span><button id="g-${gt}${i}" data-i="${i}" class="${on?'on':own?'own':''}" ${on||!own&&bag.coins<o.p?'disabled':''}>${on?'使用中':own?'换上':o.p+' 金币'}</button></div>`}).join(''));
 $('gt').onclick=e=>{const b=e.target.closest('[data-v]');if(b){gt=b.dataset.v;drawGear()}};
 for(const b of $('gb').querySelectorAll('[data-b]'))b.onclick=()=>{care(b.dataset.b,pick.sex);drawGear()};
 for(const b of $('gb').querySelectorAll('.gi button[data-i]'))b.onclick=()=>{const i=+b.dataset.i;if(!bag.own[gt].includes(i)){if(bag.coins<GEAR[gt][i].p)return;bag.coins-=GEAR[gt][i].p;bag.own[gt].push(i)}bag[gt]=i;saveBag();drawGear();if(g.mode=='menu')hero()}}
/* 金币：赢球多、级别高、轮次深就多 */
function pay(w,champ){const b=cfg.tour&&tour?{q:60,h:100,m:160,gs:240,fn:220}[tour.lv]*(1+.35*tour.rd):40;const v=Math.round(b*(w?1:.35)+(champ?LV[tour.lv].pts*.6:0));bag.coins+=v;saveBag();return v}
function statRows(){const s=g.st;return[['制胜分',s.win],['失误',s.err],['ACE',s.ace],['双误',s.df],['总得分',s.pts],['体力 %',[me,ai].map(p=>Math.round(p.en))]].map(([n,v])=>`<div><b class="num">${v[0]}</b><span>${n}</span><b class="num">${v[1]}</b></div>`).join('')+`<p class="note">最长 ${s.long} 拍，你的最快球速 ${Math.round(s.top)} km/h</p>`}
function panel(t,btn,fn,h2='回到首页',sub=''){$('os').textContent=sub;$('ot').textContent=t;$('fs').textContent=scoreText(M)||'0-0';$('stats').innerHTML=statRows();$('again').textContent=btn;$('again').onclick=fn;$('home2').textContent=h2;show('over')}
function finish(){g.mode='over';const w=M.done==0,dl=matchBody(w),fat=()=>cfg.tour&&dl>0?`，疲劳增加 ${dl}%`:'',r=store.get('rec',[0,0]);r[w?0:1]++;store.set('rec',r);store.set('m',null);
 if(cfg.tour&&tour){const l=LV[tour.lv],R=ROUNDS(tour.lv),c=VEN[tour.ven].city+' '+l.n,of=official(tour);
  if(w){const c_=pay(true,tour.rd+1>=l.r),tour_v=tour.ven;tour.rd++;if(tour.rd>=l.r){const k=evKey(tour.sex,tour.lv,tour.ven),s=of?'titles':'ttr',t=store.get(s,{});t[k]=(t[k]||0)+1;store.set(s,t);let sub;if(of){settle(tour,l.r);const v=earn(0,true);sub=`获得 ${v} 分和 ${c_} 金币，${ranked(cfg.sex)}`}else sub=`获得训练赛奖杯和 ${c_} 金币，不计排名`;tour=null;saveTour();snd.clap(true);return panel(of?c+'冠军':VEN[tour_v].city+'训练赛冠军','再选一站',()=>{home();drawEvents();show('events')},'回到首页',sub)}
   saveTour();return panel('晋级'+R[tour.rd],'下一轮',()=>{home();drawNext();show('next')},'回到首页',`获得 ${c_} 金币${of?'':'，训练赛不计排名'}${fat()}`)}
  const c_=pay(false),a={...cfg};let sub=`获得 ${c_} 金币，训练赛不计排名`;if(of){settle(tour,tour.rd);const v=earn(tour.rd,false);sub=`获得 ${v} 分和 ${c_} 金币，${ranked(cfg.sex)}`}return panel('止步'+R[tour.rd],'重打这一轮',()=>startMatch(a),'回到首页',sub+fat())}
 const a={...cfg};panel(w?'你赢了':'惜败','再来一局',()=>startMatch(a),'回到首页',`获得 ${pay(w)} 金币`)}
function pause(){if(g.mode=='menu'||g.mode=='over'||g.paused)return;g.paused=true;ptr=null;panel('暂停','继续',()=>{show('');g.paused=false},'退出（自动存档）')}
$('home2').onclick=()=>{if(g.paused)g.paused=false;home()};
$('pause').onclick=pause;document.addEventListener('visibilitychange',()=>document.hidden&&pause());
$('assist').checked=store.get('assist',true);$('assist').onchange=e=>store.set('assist',e.target.checked);
$('pace').onclick=e=>{const b=e.target.closest('button');if(b){pace=+b.dataset.v;store.set('pace',pace);drawPace()}};$('slo').onclick=e=>{const b=e.target.closest('button');if(b){slo=+b.dataset.v;store.set('slo',slo);drawPace()}};$('rpf').onclick=e=>{const b=e.target.closest('button');if(b){rpf=+b.dataset.v;store.set('rpf',rpf);drawPace()}};const drawPace=()=>{for(const b of $('rpf').children)b.setAttribute('aria-pressed',b.dataset.v==rpf);for(const b of $('slo').children)b.setAttribute('aria-pressed',b.dataset.v==slo);for(const b of $('pace').children)b.setAttribute('aria-pressed',b.dataset.v==pace)};drawPace();
const mv=()=>$('wave').style.display=muted?'none':'';mv();$('mute').onclick=()=>{muted=!muted;store.set('mute',muted);audio();mv()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({live:!['menu','over','final'].includes(g.mode)}));
const boot=d=>{const s=store.get('m',null);if(d?.live&&s){startMatch(s.cfg,s);pause()}};loadRank();fixTour();home();hot?.ready?hot.ready(boot):boot(hot?.data);requestAnimationFrame(frame);
