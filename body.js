'use strict';
/* ===== 体能与伤病 =====
   en  本场体力 0–100：跑动和击球消耗，低于 55 开始变慢、变软、失误变多
   L   疲劳 0–100：跟着你的生涯走（男女分开），打赛事会累积，按现实时间恢复，决定下一场的起始体力 */
const REC=3,TIRED=55,FMX={tb:3,one:1.4,bo3:1};
const INJ={ank:{n:'脚踝扭伤',d:'跑动变慢',spd:.87},thi:{n:'大腿拉伤',d:'跑动变慢',spd:.9},sho:{n:'肩部拉伤',d:'发球变慢，更容易失误',srv:.88},wri:{n:'手腕劳损',d:'击球变软，更容易出界',pow:.88,err:.16}};
const staOf=P=>P.sta??clamp(Math.round(28+P.spd*.42+P.ctl*.22+(/防守|底线|飞毛腿|压制|相持/.test(P.tag)?8:0)-(/大力发球|截击|上网/.test(P.tag)?5:0)),55,97);
/* 读取当前疲劳：先把上次以来的休息时间算进去 */
function fitOf(x){const all=store.get('fit',{}),n=Date.now(),f={L:0,t:n,inj:null,...all[x]};const h=clamp((n-f.t)/36e5,0,1e4);f.L=clamp(f.L-h*REC,0,100);f.t=n;if(f.inj&&(!INJ[f.inj.k]||n>=f.inj.u))f.inj=null;return f}
function setFit(x,f){const all=store.get('fit',{});all[x]=f;store.set('fit',all)}
const startEn=x=>Math.round(100-fitOf(x).L*.6),tired=p=>clamp((TIRED-(p.en??100))/TIRED,0,1),injOf=p=>INJ[p.inj]||{};
const riskOf=f=>{const v=Math.max(0,f.L-30)+(f.inj?25:0);return v<8?'低':v<30?'中':'高'};
const hrs=h=>h<1?'不到 1 小时':h<36?`约 ${Math.round(h)} 小时`:`约 ${Math.round(h/24)} 天`;
/* 体力消耗：体力好的球员掉得慢；短赛制按比例加快，三种赛制都有意义 */
const spend=(p,v)=>{if(p.en==null)return;p.en=Math.max(0,p.en-v*(p==me?.76:.62)*(FMX[cfg.fmt]||1)*Math.pow(78/staOf(p.P),1.5))};
function setBody(saved){const t=cfg.tour&&tour,f=t?fitOf(cfg.sex):null;me.en=saved?.en?.[0]??(t?startEn(cfg.sex):100);ai.en=saved?.en?.[1]??(t?Math.round(100-tour.rd*rnd(1,4)):100);g.en0=saved?.en0??me.en;me.inj=t&&f.inj?f.inj.k:null;ai.inj=saved?.ainj||null;g.low=0;g.hurt=null}
/* 每分结束：局间、盘间喘口气；累了还硬拼就可能受伤 */
function pointBody(r){for(const p of[me,ai])p.en=Math.min(100,p.en+(r=='set'?6:r=='game'||r=='tb'?1:0));if(r=='match')return;
 const hard=g.lh?.st>.45?2.2:1;for(const p of[me,ai]){if(p.inj||!cfg.tour)continue;const f=p==me?fitOf(cfg.sex):null,q=Math.max(0,30-p.en)/30*3+(f?Math.max(0,f.L-40)/60*3:0);
  if(Math.random()<.0014*q*hard*(FMX[cfg.fmt]||1)){const k=['ank','ank','thi','thi','sho','wri'][Math.floor(Math.random()*6)];p.inj=k;g.hurt=p;if(f){f.inj={k,u:Date.now()+rnd(20,72)*36e5};setFit(cfg.sex,f)}}}}
/* 赛后结算：耗掉的体力变成疲劳，训练赛减半；赢球晋级有一晚的休息 */
function matchBody(won){if(!cfg.tour||!tour)return 0;const f=fitOf(cfg.sex),a=f.L,used=Math.max(0,g.en0-me.en);f.L=clamp(f.L+used*.36*(official(tour)?1:.5)-(won?8:0),0,100);setFit(cfg.sex,f);return Math.round(f.L-a)}
const enCol=v=>v>TIRED?'#58e07a':v>30?'#ffd43b':'#ff5a4a';
let enS='';function drawEn(){const s=[me,ai].map(p=>Math.round(p.en)+(p.inj||'')).join();if(s==enS)return;enS=s;[me,ai].forEach((p,i)=>{const u=$('e'+i);u.style.width=p.en+'%';u.style.background=enCol(p.en);$('r'+i).classList.toggle('hurt',!!p.inj)})}
/* ----- 体能页（在装备里） ----- */
const PT=120,DOC=360;
function bodyHtml(x){const f=fitOf(x),L=Math.round(f.L),en=startEn(x),I=f.inj&&INJ[f.inj.k];
 return`<p class="note">${x=='m'?'男子':'女子'}赛程的身体状态，换球员也一样。</p><div class="fb"><div><span>疲劳</span><i><b style="width:${L}%;background:${enCol(100-L*.9)}"></b></i><em class="num">${L}%</em></div><div><span>下场起始体力</span><i><b style="width:${en}%;background:${enCol(en)}"></b></i><em class="num">${en}%</em></div></div>
 <p class="note">${L?`不打比赛，${hrs(L/REC)}完全恢复。`:'已经完全恢复。'}伤病风险：${riskOf(f)}。</p>${I?`<p class="inj"><b>${I.n}</b>${I.d}，${hrs((f.inj.u-Date.now())/36e5)}后痊愈。</p>`:''}
 <div class="gi two2"><span><b>理疗</b><small>疲劳减少 25%</small></span><button data-b="pt" ${bag.coins<PT||L<1?'disabled':''}>${PT} 金币</button></div><div class="gi two2"><span><b>队医</b><small>伤病马上痊愈</small></span><button data-b="doc" ${bag.coins<DOC||!I?'disabled':''}>${DOC} 金币</button></div>
 <p class="note">打赛事会累积疲劳，回合越长、跑动越多越累，训练赛减半，快速赛不影响。体力低于 55% 后跑动和球速下降、失误变多；低于 30% 或疲劳超过 40% 时容易受伤。</p>`}
function care(k,x){const f=fitOf(x);if(k=='pt'&&bag.coins>=PT){bag.coins-=PT;f.L=Math.max(0,f.L-25)}else if(k=='doc'&&bag.coins>=DOC&&f.inj){bag.coins-=DOC;f.inj=null}else return;saveBag();setFit(x,f)}
