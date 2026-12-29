'use strict';
/* ===== 界面与赛事进程 ===== */
let pick=store.get('pick',{me:0,opp:1,ven:'par',fmt:'bo3',diff:1}),tour=store.get('tour',null);
const SCR=['home','events','quick','guide','next','over','demo'],busy=b=>$('load').hidden=!b;
function show(id){for(const s of SCR)$(s).hidden=s!=id;if(id)$(id).scrollTop=0}
const face=(i,c='')=>PLAYERS[i].img?`<img class="${c}" src="${PLAYERS[i].img}" alt="">`:`<span class="ph ${c}">韦</span>`;
const seg=(id,opts,cur)=>`<div class="seg" id="${id}">${opts.map(([v,n])=>`<button id="${id}-${v}" data-v="${v}" aria-pressed="${v==cur}">${n}</button>`).join('')}</div>`;
const keep=()=>store.set('pick',pick);
const scoreText=m=>m.sets.map(s=>s.join('-')).concat(m.done<0&&m.fmt!='tb'?[m.gm.join('-')]:[]).join('  ');
async function hero(){const i=cfg.me=pick.me;busy(!me);await loadHuman(i);busy(false);if(i!=pick.me||g.mode!='menu')return;if(me)scene.remove(me.root);if(ai)ai.root.visible=false;me=person(PLAYERS[i],1,false);me.pos.set(0,0,8)}
function home(){g.mode='menu';demo=null;g.paused=false;ball.live=ball.vis=false;ptr=null;$('hud').hidden=true;$('msg').classList.remove('on');setVenue(pick.ven);hero();drawHome();show('home')}
function drawHome(){const P=PLAYERS[pick.me],s=store.get('m',null),t=store.get('titles',{}),n=Object.values(t).reduce((a,b)=>a+b,0);
 $('who').innerHTML=PLAYERS.slice(0,4).map((p,i)=>`<button id="pl${i}" data-i="${i}" aria-pressed="${i==pick.me}" aria-label="${p.name}">${face(i)}</button>`).join('');
 $('pn').textContent=P.name;$('pt').textContent=P.tag+(P.one?'，单手反拍':'，双手反拍');
 $('bars').innerHTML=[['力量','pow'],['控制','ctl'],['速度','spd'],['旋转','spin'],['发球','srv']].map(([n,k])=>`<div><span>${n}</span><i><b style="width:${P[k]}%"></b></i><em class="num">${P[k]}</em></div>`).join('');
 $('resume').hidden=!s;if(s)$('resume').textContent=`继续比赛：对${PLAYERS[s.cfg.opp].name.split('·').pop()}　${scoreText(s.M)||'刚开始'}`;$('tt').textContent=n?`已夺 ${n} 冠`:''}
$('who').onclick=e=>{const b=e.target.closest('button');if(b){pick.me=+b.dataset.i;if(pick.opp==pick.me)pick.opp=(pick.me+1)%4;keep();hero();drawHome()}};
$('resume').onclick=()=>{audio();const s=store.get('m',null);if(s){tour=store.get('tour',null);startMatch(s.cfg,s)}};
$('toEvents').onclick=()=>{drawEvents();show('events')};$('toQuick').onclick=()=>{drawQuick();show('quick')};$('toGuide').onclick=()=>show('guide');
const DEMO=[['fhTop','正手上旋','从下往上刷球，转肩充分，随挥过肩'],['bhTop','反手上旋','侧身转体，击球点在身前'],['fhFlat','正手平击','拍子更平地向前穿过球'],['fhSlice','正手切削','高引拍，从上往下切'],['bhSlice','反手切削','单手高到低，左手向后打开'],['fhDrop','放小球','引拍像切削，触球后几乎不送拍'],['fhLob','高吊球','拍头压低，陡直向上送'],['fhVol','正手截击','引拍很短，迎上去挡'],['serve','发球','抛球、背弓、最高点击球'],['smash','高压','侧身举拍，像发球一样扣下']];
function openDemo(k){demo={k,back:demo?.back};heroA=0;$('dl').innerHTML=DEMO.map(([a,n])=>`<button data-k="${a}" aria-pressed="${a==k}">${n}</button>`).join('');$('dt').textContent=DEMO.find(d=>d[0]==k)[2];$('dv').textContent=demo.back?'看正面':'看背面';show('demo')}
$('dl').onclick=e=>{const b=e.target.closest('button');if(b)openDemo(b.dataset.k)};$('dv').onclick=()=>{demo.back=!demo.back;openDemo(demo.k)};$('toDemo').onclick=()=>openDemo('fhTop');
document.querySelectorAll('.back').forEach(b=>b.onclick=home);
const wire=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('[data-v]');if(b){f(b.dataset.v);keep()}};
function drawEvents(){const t=store.get('titles',{});
 $('evb').innerHTML=`<label>赛制</label>${seg('ef',Object.entries(FMT),pick.fmt)}<label>难度</label>${seg('ed',DIFF.map((d,i)=>[i,d.n]),pick.diff)}`+['大满贯','大师赛'].map(k=>`<h3>${k}</h3>`+EVENTS.map((e,i)=>e.t!=k?'':`<button class="ev" id="ev${i}" data-e="${i}" style="--a:${VEN[e.v].inn};--b:${VEN[e.v].out}"><i></i><span><b>${VEN[e.v].city}</b><small>${SURF[VEN[e.v].s].n}${VEN[e.v].night?'夜场':''}，${SURF[VEN[e.v].s].txt}</small></span><em>${t[e.v]?t[e.v]+' 冠':ROUNDS(e).length+' 轮'}</em></button>`).join('')).join('');
 wire('ef',v=>{pick.fmt=v;drawEvents()});wire('ed',v=>{pick.diff=+v;drawEvents()});
 for(const b of $('evb').querySelectorAll('.ev'))b.onclick=()=>{const e=+b.dataset.e,others=[0,1,2,3].filter(i=>i!=pick.me).sort((a,b)=>fit(a,EVENTS[e])-fit(b,EVENTS[e]));tour={e,rd:0,opps:EVENTS[e].pts>1000?[4,...others]:others,fmt:pick.fmt,diff:pick.diff,me:pick.me};store.set('tour',tour);drawNext();show('next')}}
const fit=(i,e)=>{const P=PLAYERS[i],s=VEN[e.v].s;return s=='clay'?P.spin+P.spd:s=='grass'?P.srv+P.net*100:P.pow+P.srv};
function drawNext(){const e=EVENTS[tour.e],R=ROUNDS(e),v=VEN[e.v];$('nh').textContent=v.city+e.t;$('nb').innerHTML=R.map((r,i)=>`<div class="rd ${i<tour.rd?'done':i==tour.rd?'cur':''}">${i<=tour.rd?face(tour.opps[i]):'<span class="ph">?</span>'}<span><b>${r}</b><small>${i<=tour.rd?PLAYERS[tour.opps[i]].name+'，'+PLAYERS[tour.opps[i]].tag:'等待对手'}</small></span><em>${i<tour.rd?'已胜':''}</em></div>`).join('');
 $('nf').textContent=`${SURF[v.s].n}，${SURF[v.s].txt}。${FMT[tour.fmt]}，${DIFF[tour.diff].n}难度。`;$('play').textContent='开始'+R[tour.rd]}
$('play').onclick=()=>{audio();const e=EVENTS[tour.e],n=ROUNDS(e).length;startMatch({me:tour.me,opp:tour.opps[tour.rd],ven:e.v,fmt:tour.fmt,diff:tour.diff,skill:clamp((e.pts>1000?.22:.32)+tour.rd/(n-1)*(e.pts>1000?.48:.32)+DIFF[tour.diff].ai,.05,1),tour:true})};
function drawQuick(){$('qb').innerHTML=`<label>对手</label>${seg('qo',[0,1,2,3].filter(i=>i!=pick.me).map(i=>[i,PLAYERS[i].name.split('·').pop()]),pick.opp)}<label>场地</label><div class="vens" id="qv">${Object.entries(VEN).map(([k,v])=>`<button id="qv-${k}" data-v="${k}" aria-pressed="${k==pick.ven}" style="--a:${v.inn};--b:${v.out}"><i></i>${v.city}</button>`).join('')}</div><p class="note">${SURF[VEN[pick.ven].s].n}：${SURF[VEN[pick.ven].s].txt}</p><label>赛制</label>${seg('qf',Object.entries(FMT),pick.fmt)}<label>难度</label>${seg('qd',DIFF.map((d,i)=>[i,d.n]),pick.diff)}`;
 wire('qo',v=>{pick.opp=+v;drawQuick()});wire('qv',v=>{pick.ven=v;setVenue(v);drawQuick()});wire('qf',v=>{pick.fmt=v;drawQuick()});wire('qd',v=>{pick.diff=+v;drawQuick()})}
$('go').onclick=()=>{audio();startMatch({...pick,skill:clamp(.45+DIFF[pick.diff].ai*1.4,.1,1),tour:false})};
function statRows(){const s=g.st;return[['制胜分',s.win],['失误',s.err],['ACE',s.ace],['双误',s.df],['总得分',s.pts]].map(([n,v])=>`<div><b class="num">${v[0]}</b><span>${n}</span><b class="num">${v[1]}</b></div>`).join('')+`<p class="note">最长 ${s.long} 拍，你的最快球速 ${Math.round(s.top)} km/h</p>`}
function panel(t,btn,fn,h2='回到首页'){$('ot').textContent=t;$('fs').textContent=scoreText(M)||'0-0';$('stats').innerHTML=statRows();$('again').textContent=btn;$('again').onclick=fn;$('home2').textContent=h2;show('over')}
function finish(){g.mode='over';const w=M.done==0,r=store.get('rec',[0,0]);r[w?0:1]++;store.set('rec',r);store.set('m',null);
 if(cfg.tour&&tour){const e=EVENTS[tour.e],n=ROUNDS(e).length,c=VEN[e.v].city+e.t;if(w){tour.rd++;if(tour.rd>=n){const t=store.get('titles',{});t[e.v]=(t[e.v]||0)+1;store.set('titles',t);tour=null;store.set('tour',null);snd.clap(true);return panel(c+'冠军','再选一站',()=>{home();drawEvents();show('events')})}
   store.set('tour',tour);return panel('晋级'+ROUNDS(e)[tour.rd],'下一轮',()=>{home();drawNext();show('next')})}
  const a={...cfg};return panel('止步'+ROUNDS(e)[tour.rd],'重打这一轮',()=>startMatch(a))}
 const a={...cfg};panel(w?'你赢了':'惜败','再来一局',()=>startMatch(a))}
function pause(){if(g.mode=='menu'||g.mode=='over'||g.paused)return;g.paused=true;ptr=null;panel('暂停','继续',()=>{show('');g.paused=false},'退出（自动存档）')}
$('home2').onclick=()=>{if(g.paused)g.paused=false;home()};
$('pause').onclick=pause;document.addEventListener('visibilitychange',()=>document.hidden&&pause());
$('assist').checked=store.get('assist',true);$('assist').onchange=e=>store.set('assist',e.target.checked);
$('pace').onclick=e=>{const b=e.target.closest('button');if(b){pace=+b.dataset.v;store.set('pace',pace);drawPace()}};const drawPace=()=>{for(const b of $('pace').children)b.setAttribute('aria-pressed',b.dataset.v==pace)};drawPace();
const mv=()=>$('wave').style.display=muted?'none':'';mv();$('mute').onclick=()=>{muted=!muted;store.set('mute',muted);audio();mv()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({live:!['menu','over','final'].includes(g.mode)}));
const boot=d=>{const s=store.get('m',null);if(d?.live&&s){startMatch(s.cfg,s);pause()}};home();hot?.ready?hot.ready(boot):boot(hot?.data);requestAnimationFrame(frame);
