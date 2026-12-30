'use strict';
/* ===== 赛事日历：日期取自公布的 2027 年 ATP / WTA 赛历（月日-月日，含首尾）；其他年份按整周平移 ===== */
const CAL={'m':{'gs-mel':'0117-0131','gs-par':'0523-0606','gs-lon':'0628-0711','gs-nyc':'0829-0912','m-idw':'0303-0314','m-mia':'0317-0328','m-mon':'0404-0411','m-mad':'0421-0502','m-rom':'0505-0516','m-tor':'0801-0812','m-cin':'0812-0822','m-sha':'1006-1017','m-pai':'1101-1107','h-rot':'0208-0214','h-dal':'0208-0214','h-doh':'0215-0220','h-rio':'0215-0221','h-dub':'0222-0227','h-aca':'0222-0227','h-bar':'0412-0418','h-muc':'0412-0418','h-ham':'0516-0522','h-hal':'0614-0620','h-que':'0614-0620','h-was':'0726-0801','h-pek':'0929-1005','h-tyo':'0929-1005','h-bas':'1025-1031','h-vie':'1025-1031','q-hkg':'0104-0110','q-bri':'0104-0110','q-akl':'0111-0116','q-ade':'0111-0116','q-mpl':'0201-0207','q-bue':'0208-0214','q-del':'0215-0221','q-scl':'0222-0228','q-mar':'0329-0404','q-buc':'0329-0404','q-hou':'0329-0404','q-gen':'0516-0522','q-stu':'0607-0613','q-ros':'0607-0613','q-mal':'0620-0626','q-eas':'0621-0626','q-bas2':'0712-0718','q-uma':'0712-0718','q-gst':'0712-0718','q-kit':'0719-0724','q-est':'0719-0725','q-cab':'0726-0801','q-win':'0822-0828','q-cdu':'0922-0928','q-hzh':'0922-0928','q-sto':'1018-1024','q-ala':'1018-1024','q-lyo':'1018-1024','q-bru':'1107-1113','fn-tur':'1114-1121'},'f':{'gs-mel':'0117-0131','gs-par':'0523-0606','gs-lon':'0628-0711','gs-nyc':'0829-0912','m-doh':'0207-0213','m-dub':'0214-0220','m-idw':'0303-0314','m-mia':'0316-0328','m-mad':'0420-0502','m-rom':'0504-0516','m-mtl':'0801-0812','m-cin':'0812-0822','m-pek':'0929-1010','m-wuh':'1011-1017','h-bri':'0103-0110','h-ade':'0111-0116','h-abu':'0131-0206','h-mer':'0222-0228','h-chs':'0329-0404','h-lin':'0405-0411','h-sti':'0412-0418','h-str':'0516-0522','h-que':'0607-0613','h-ber':'0614-0620','h-bho':'0620-0626','h-was':'0726-0801','h-mty':'0822-0828','h-gdl':'0912-0918','h-sgp':'0920-0926','h-nin':'1018-1024','h-tyo':'1025-1031','q-akl':'0104-0110','q-hob':'0111-0116','q-ost':'0131-0206','q-clu':'0131-0206','q-aus':'0222-0228','q-bog':'0329-0404','q-rou':'0412-0418','q-rab':'0427-0502','q-ros':'0607-0613','q-not':'0614-0620','q-eas':'0621-0626','q-ham':'0712-0718','q-ath':'0712-0718','q-pra':'0719-0725','q-ias':'0719-0725','q-mem':'0726-0801','q-sao':'0913-0919','q-sel':'0920-0926','q-osa':'1018-1024','q-can':'1025-1031','q-hkg':'1101-1107','q-mnl':'1101-1107','fn-cha':'1110-1114'}};
const DAY=864e5,YW=y=>Math.round((y-2027)*365.2425/7)*7;
/* 某一届的开始与结束（结束日次日零点），按玩家手机的日期 */
function span(x,k,y){const[a,b]=CAL[x][k].split('-').map(s=>[+s.slice(0,2)-1,+s.slice(2)]),d=YW(y);return[new Date(2027,a[0],a[1]+d),new Date(2027,b[0],b[1]+1+d)]}
/* 现在的状态：on 正在进行的那一届；否则给出下一届和还有几天 */
function when(x,k){const n=new Date,y=n.getFullYear();for(let q=y-1;q<=y+2;q++){const[a,b]=span(x,k,q);if(n<b){const on=n>=a,t0=new Date(n.getFullYear(),n.getMonth(),n.getDate());return{on,y:q,a,b,d:Math.round((a-t0)/DAY)}}}}
const lastEd=(x,k)=>when(x,k).y-1,md=d=>d.getMonth()+1+'月'+d.getDate()+'日',upto=b=>md(new Date(b-1));
const keys=x=>Object.keys(CAL[x]),liveNow=x=>keys(x).filter(k=>when(x,k).on),nextUp=x=>keys(x).map(k=>[k,when(x,k)]).filter(q=>!q[1].on).sort((p,q)=>p[1].a-q[1].a)[0];
/* 总决赛只有世界前 8 能打正式比赛 */
const QN=8,canPlay=(x,l)=>l!='fn'||(rank(x)??999)<=QN,counts=(x,k)=>when(x,k).on&&canPlay(x,k.split('-')[0]);
/* 同一周撞期的赛事：一位选手只能去一站 */
function clash(x,k,y,any){const[a,b]=span(x,k,y);return keys(x).filter(q=>{if(q==k||!any&&RK[x].ed?.[q]!=y)return false;const[c,d]=span(x,q,y);return Math.min(b,d)-Math.max(a,c)>=3*DAY})}
const evName=k=>{const[l,v]=k.split('-');return VEN[v].city+' '+LV[l].n};
/* 自己的积分记着是哪一届拿的：下一届结束还没打，就过期 */
function fixPts(){const all=store.get('pts',{m:{},f:{}}),yr=store.get('ped',{m:{},f:{}});let ch=0;for(const x of'mf')for(const q in all[x]||{}){const k=q.slice(2);if(!CAL[x][k])continue;yr[x]=yr[x]||{};if(yr[x][q]==null){yr[x][q]=lastEd(x,k);ch=1}else if(yr[x][q]<lastEd(x,k)){delete all[x][q];delete yr[x][q];ch=2}}
 if(ch)store.set('ped',yr);if(ch==2)store.set('pts',all)}

/* ----- 赛历页：整个赛季按月排开 ----- */
let cx='m',co=null;const LC={fn:'g',gs:'g',m:'k',h:'h',q:'q'};
const season=x=>{const L=liveNow(x);return L.length?when(x,L[0]).y:nextUp(x)[1].y};
function calRow(x,k,y,n){const[l,v]=k.split('-'),[a,b]=span(x,k,y),on=n>=a&&n<b,done=n>=b,q=x+'-'+k,V_=VEN[v],mine=(store.get('ped',{})[x]||{})[q]==y?(store.get('pts',{})[x]||{})[q]:0,e=new Date(b-1);let res='';
 if(mine)res=RES[-1],PART.forEach((p,i)=>{if(Math.round(LV[l].pts*p)<=mine)res=RES[i]});
 const D=`<b class="num">${a.getDate()}</b><small>至${e.getMonth()!=a.getMonth()?e.getMonth()+1+'/'+e.getDate():e.getDate()+'日'}</small>`,op=co==k;let dt='';
 if(op){let w='';if(done&&RK[x].ed[k]==y){for(const i in RK[x].t)if(RK[x].t[i][k]==6)w=PLAYERS[i].name;if(res=='冠军')w='你'}
  dt=`<div class="cb"><p>${md(a)}至${md(e)}，${V_.indoor?'室内':''}${SURF[V_.s].n}。冠军 ${LV[l].pts} 分，共 ${LV[l].r} 轮。${l=='fn'?'世界前 8 名参加。':''}${mine?`<br>你的成绩：${res}，${mine} 分。`:''}${w?`<br>本届冠军：${w}。`:''}</p><button class="alt" data-go="${k}">${on&&canPlay(x,l)?'参加正式比赛':on?'打训练赛（世界前 8 才能打正式比赛）':'打训练赛（不计排名）'}</button></div>`}
 return`<button class="cr${on?' on':done?' done':''}" data-k="${k}" aria-expanded="${op}"><span class="cd">${D}</span><i style="background:${V_.inn}"></i><span><b>${V_.city}</b><small>${on?'<mark>正在进行</mark>':done?'已结束':a-n<8*DAY?`还有 ${Math.ceil((a-n)/DAY)} 天`:SURF[V_.s].n}${mine?`，你：${res}`:''}</small></span><em class="lv ${LC[l]}">${LV[l].s}</em></button>${dt}`}
function drawCal(){const y=season(cx),n=new Date,M_=Array.from({length:12},()=>[]);for(const k of keys(cx)){const a=span(cx,k,y)[0];M_[a.getFullYear()<y?0:a.getMonth()].push([a,k])}
 $('ch').textContent=y+' 赛历';$('cs').innerHTML=seg('cseg',[['m','男子'],['f','女子']],cx);$('cm').innerHTML=M_.map((L,i)=>L.length?`<button data-m="${i}">${i+1}月</button>`:'').join('');
 $('cl').innerHTML=M_.map((L,i)=>L.length?`<h3 id="mo${i}">${i+1}月</h3>`+L.sort((p,q)=>p[0]-q[0]).map(q=>calRow(cx,q[1],y,n)).join(''):'').join('');
 $('cseg').onclick=e=>{const b=e.target.closest('[data-v]');if(b){cx=b.dataset.v;co=null;drawCal();calNow()}}}
/* 打开时停在当前这一站 */
const calTo=e=>{if(e)$('cal').scrollTop+=e.getBoundingClientRect().top-$('ctop').getBoundingClientRect().bottom-6};
function calNow(){const L=[...$('cl').querySelectorAll('.cr')],i=L.findIndex(e=>!e.classList.contains('done'));$('cal').scrollTop=0;if(i>0){let h=L[i].previousElementSibling;calTo(h&&h.tagName=='H3'?h:L[i])}}
function openCal(){cx=pick.sex;co=null;syncRank();drawCal();show('cal');calNow()}
