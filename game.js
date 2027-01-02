'use strict';
/* ===== 比赛：物理、操作、电脑对手 ===== */
const TUNE={runTap:6.1,runAssist:4.7,reach:1.95,sweet:1.3,swipeFull:.30,swipeFast:1.7,basePw:.42,ideal:.42,apex:.62};
let me=null,ai=null,pace=store.get('pace',1),slo=store.get('slo',1),cfg={me:0,opp:1,ven:'par',fmt:'bo3',skill:.4,diff:1},M=Score.make('bo3',0);
const ball={p:V(0,1,0),v:V(0,0,0),G:9.8,ax:0,S:SHOT.top,b:0,by:null,live:false,vis:false};
const bm=add(new T3.SphereGeometry(.09,16,12),new T3.MeshStandardMaterial({color:'#e2f53c',emissive:'#b6d21c',emissiveIntensity:.7}),0,1,0),hist=[];
const halo=new T3.Sprite(new T3.SpriteMaterial({map:paint(64,64,x=>{const q=x.createRadialGradient(32,32,6,32,32,32);q.addColorStop(0,'rgba(226,245,60,.95)');q.addColorStop(.35,'rgba(200,235,40,.5)');q.addColorStop(1,'rgba(180,230,40,0)');x.fillStyle=q;x.fillRect(0,0,64,64)}),transparent:true,depthWrite:false}));halo.scale.setScalar(.52);scene.add(halo);
// 始终朝向镜头的光带：球的拖尾、预计弹道
function ribbon(n,col){const G=new T3.BufferGeometry(),P=new Float32Array(n*6),C=new Float32Array(n*8),I=[];for(let i=0;i<n-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}G.setIndex(I);G.setAttribute('position',new T3.BufferAttribute(P,3));G.setAttribute('color',new T3.BufferAttribute(C,4));const m=new T3.Mesh(G,new T3.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T3.DoubleSide,toneMapped:false}));m.frustumCulled=false;scene.add(m);const c=new T3.Color(col),d=V(0,0,0),e=V(0,0,0);
 return{m,c,set(pts,w,al){m.visible=pts.length>1;if(!m.visible)return;const k=Math.min(n,pts.length);for(let i=0;i<k;i++){const a=pts[i],b=pts[Math.min(k-1,i+1)],z=pts[Math.max(0,i-1)];d.subVectors(b,z);e.subVectors(cam.position,a).cross(d).normalize().multiplyScalar(w(i/(k-1))/2);P.set([a.x+e.x,a.y+e.y,a.z+e.z,a.x-e.x,a.y-e.y,a.z-e.z],i*6);const o=al(i/(k-1));C.set([c.r,c.g,c.b,o,c.r,c.g,c.b,o],i*8)}G.setDrawRange(0,(k-1)*6);G.attributes.position.needsUpdate=G.attributes.color.needsUpdate=true}}}
const tail=ribbon(40,'#f0ea3a'),arc=ribbon(34,'#ffffff');
const flat=(g,c,o)=>{const m=add(g,new T3.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,toneMapped:false,fog:false}),0,-5,0,scene,false);m.rotation.x=-Math.PI/2;return m};
const marks=Array.from({length:14},()=>flat(new T3.CircleGeometry(.13,14),'#5a2210',.5));let mi=0;
const puffs=Array.from({length:14},()=>({m:add(new T3.SphereGeometry(.1,7,6),new T3.MeshBasicMaterial({color:'#eda37c',transparent:true,opacity:0}),0,-5,0,scene,false),v:V(0,0,0),t:9}));let pi=0;
const land=flat(new T3.RingGeometry(.3,.38,32),'#dcf23c',.95),ring=flat(new T3.RingGeometry(.92,1,40),'#fffaf0',.9),aimR=flat(new T3.RingGeometry(.93,1,56),'#fff',.95),aimD=flat(new T3.CircleGeometry(1,48),'#fff',.3),aimC=flat(new T3.CircleGeometry(.13,20),'#fff',.95),walk=flat(new T3.CircleGeometry(.22,24),'#fffaf0',.6);
const tossR=add(new T3.RingGeometry(.2,.235,36),new T3.MeshBasicMaterial({color:'#fffaf0',transparent:true,depthTest:false,side:T3.DoubleSide}),0,-5,0,scene,false);
function dust(x,z,n){for(let i=0;i<n;i++){const p=puffs[pi++%14];p.m.position.set(x,.08,z);p.v.set(rnd(-1,1),rnd(.5,1.5),rnd(-1,1));p.t=0;p.m.material.color.set(venue.s=='clay'?'#eda37c':'#f4f1df')}}

let AC=null,muted=store.get('mute',false),nb;
function audio(){if(AC)return void AC.resume?.().catch(()=>{});try{AC=new(window.AudioContext||window.webkitAudioContext)();nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{AC=null}}
function noise(f,q,g,dur,att=.002){if(!AC||muted)return;const t=AC.currentTime,s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain();s.buffer=nb;b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(g,t+att);a.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b).connect(a).connect(AC.destination);s.start(t,Math.random());s.stop(t+dur)}
function tone(f,f2,g,dur){if(!AC||muted)return;const t=AC.currentTime,o=AC.createOscillator(),a=AC.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(a).connect(AC.destination);o.start(t);o.stop(t+dur)}
const snd={hit(p,k){if(k=='slice'||k=='drop'){noise(2600,1,.35,.12);tone(260,140,.25,.08)}else{tone(330+p*120,130,.5,.09);noise(1500+p*900,1.2,.5+p*.4,.07)}},bounce(){tone(170,80,.25,.07);noise(700,1,.15,.05)},net(){noise(420,.8,.5,.18)},clap(big){crowd.up=big?2.4:1.2;if(!AC||muted)return;for(let i=0;i<(big?46:22);i++)setTimeout(()=>noise(rnd(900,2300),1.5,rnd(.03,.1),.05),i*rnd(22,40));noise(900,.4,big?.16:.07,big?2:1.2,.3)}};

/* 判线：球印半径 MR，碰到线的外沿就算界内；m 为压进界内的距离（米），负数为出界 */
const MR=.085,EX=W+.035+MR,EZ=L+.055+MR,ES=BOX+.035+MR,EC=.035+MR;
function lineCall(x,z,by,srv,d0){const to=by?1:-1,dp=z*to,L_=srv?[['s',ES-dp],['w',EX-Math.abs(x)],['c',x*d0*to+EC]]:[['b',EZ-dp],['w',EX-Math.abs(x)]];if(dp<=0)return{ok:false,m:-9};let k=L_[0];for(const q of L_)if(q[1]<k[1])k=q;return{ok:k[1]>=0,m:k[1],line:k[0]}}
const g={ts:1,rec:[],mode:'menu',serve:0,fault:0,t:0,time:0,rally:0,paused:false,kind:'top',sk:'flat',pend:null,plan:null,aplan:null,st:null};
const who=i=>i?ai:me,srv=()=>Score.server(M),deuce=()=>(M.pt[0]+M.pt[1])%2==0,pct=(p,k)=>p.P[k]/100;
let msgT=0;const say=(a,b='',t=1.3)=>{const m=$('msg');m.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;m.append(s)}m.classList.add('on');m.classList.toggle('low',!a);msgT=t};
const tip=t=>{if($('tip').textContent!=t)$('tip').textContent=t};
const newStats=()=>({win:[0,0],err:[0,0],ace:[0,0],df:[0,0],long:0,top:0,pts:[0,0]});
function board(){const S=M.sets,cols=S.map(s=>s);for(const i of[0,1]){const cells=cols.map((s,k)=>`<em class="num ${s[i]>s[1-i]?'w':''}">${+s[i]}</em>`).join('')+(M.fmt=='tb'?'':`<em class="num now">${M.gm[i]}</em>`);$('g'+i).innerHTML=cells;$('s'+i).textContent=Score.text(M,i);$('r'+i).className=g.serve==i?'srv':''}
 $('n0').textContent=me.P.name.split('·').pop();$('n1').textContent=ai.P.name.split('·').pop()}
function kinds(){const s=g.mode=='ready'||g.mode=='toss'||g.mode=='refault'?g.serve==0:false,k=s?'s':'r';if($('kinds').dataset.m==k)return;$('kinds').dataset.m=k;
 const a=s?['flat','slice','kick'].map(i=>[i,SERVE[i].n+'发球']):['top','flat','slice','drop','lob'].map(i=>[i,SHOT[i].n]);$('kinds').innerHTML=a.map(([i,n])=>`<button id="k-${k}-${i}" data-k="${i}">${n}</button>`).join('');$('kinds').style.gridTemplateColumns=`repeat(${a.length},1fr)`;mark()}
function mark(){const c=$('kinds').dataset.m=='s'?g.sk:g.kind;for(const b of $('kinds').children)b.setAttribute('aria-pressed',b.dataset.k==c)}
function netBtn(){const b=$('net');b.setAttribute('aria-pressed',!!g.net);b.hidden=!(g.mode=='rally'||g.mode=='toss')}
$('net').addEventListener('pointerdown',e=>{e.preventDefault();if(g.mode!='rally'&&g.mode!='toss')return;g.net=!g.net;if(!g.net)me.tgt=null;netBtn()});
function setKind(k){$('kinds').dataset.m=='s'?g.sk=k:(g.kind=k,g.pend&&(g.pend.kind=k));mark()}
$('kinds').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();setKind(b.dataset.k)}});
$('kinds').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setKind(b.dataset.k)});

/* 一分结束后：有争议的压线球先看鹰眼，再进入下一分 */
function next(){if(g.hawk){g.mode='hawk';g.t=0;ball.live=false;$('msg').classList.remove('on');tip('点击跳过');return}if(g.rp){startReplay();return}if(M.done>=0)finish();else ready()}
const close=()=>{const c=g.call;return c&&c.m>-.045&&c.m<.035?{...c,rec:g.rec.slice(Math.max(0,c.at-95),c.at+1)}:null};
const settled=()=>[0,1].every(i=>{const p=who(i),h=g.home[i];return Math.hypot(p.pos.x-h.x,p.pos.z-h.z)<.16&&Math.hypot(p.vel.x,p.vel.z)<.35});
/* 站位：发球沿底线左右选，接发球可前后左右选；占先区和平分区分别记住 */
let stance=store.get('stance',{s:{},r:{}});
const aiRet=(d,x)=>-d*clamp(2.85+.5*Math.abs(x)+readLean(d)*.5*cfg.skill,2.5,4.9);// 你站得越靠边，对手接发球也跟着往外站
const inZone={s:(d,x)=>V(d*clamp(x*d,.2,W-.05),0,12.15),r:(x,z)=>V(clamp(x,-6.5,6.5),0,clamp(z,8.5,16))};
function setStance(p){const d=deuce()?1:-1;if(!g.serve){const h=inZone.s(d,p.x);g.home[0]=h;stance.s[d]=h.x;g.home[1].x=aiRet(d,h.x);if(!ai.tgt)ai.tgt=g.home[1].clone();else ai.tgt.copy(g.home[1])}else{const h=inZone.r(p.x,p.z);g.home[0]=h;stance.r[d]=[h.x,h.z]}me.tgt=g.home[0].clone();store.set('stance',stance)}
function ready(){g.mode='ready';g.set=0;g.hawk=g.rp=null;tape.length=0;g.t=0;g.serve=srv();g.pend=g.plan=g.aplan=g.sv=null;g.rally=0;ball.live=false;ball.b=0;ball.by=null;hist.length=0;
 const d=deuce()?1:-1,S=g.serve,deep=S&&ai.P.srv>85?13.4:12.7;const sr=stance.r[d]||[d*3.3,deep],sx=stance.s[d]??d*.9;g.home=[S?inZone.r(sr[0],sr[1]):inZone.s(d,sx),V(S?-d*.9:aiRet(d,sx),0,S?-12.15:-12.9)];
 for(const i of[0,1]){const p=who(i);p.tgt=g.home[i].clone();p.manual=false;p.stroke=null;if(!g.fault)p.st=Math.min(1,p.st+.35*(.4+.6*p.en/100))}
 g.net=false;netBtn();board();kinds();const k=Score.stake(M);if(g.hurt){const p=g.hurt,I=injOf(p);g.hurt=null;say(I.n,(p==me?'':'对手')+I.d,2)}else if(k&&!g.fault)say(k[1],who(k[0]).P.name,1.1);else{const v=me.en<30?2:me.en<TIRED?1:0;if(v>g.low){g.low=v;say('',v>1?'体力快见底，容易受伤':'体力下降，跑动和球速变慢',1.6)}}}
function save(){store.set('m',M.done<0?{cfg,M,st:g.st,en:[+me.en.toFixed(1),+ai.en.toFixed(1)],en0:g.en0,ainj:ai.inj}:null)}
function award(w,why){if(g.mode!='rally')return;g.mode='dead';g.t=0;const s=g.st;s.long=Math.max(s.long,g.rally);s.pts[w]++;g.plan=g.aplan=g.pend=null;tip('');g.hawk=close();
 const e=['出界','下网','双误'].includes(why);if(e)s.err[1-w]++;else s.win[w]++;if(why=='ACE')s.ace[w]++;if(why=='双误')s.df[1-w]++;g.fault=0;
 const r=Score.point(M,w);pointBody(r);const n=who(w).P.name.split('·').pop();snd.clap(r&&!w||why=='ACE'||g.rally>9);
 const sub={'':w?'对手得分':'你得分',game:n+' 拿下这一局',tb:`6 比 6，进入抢${M.tb==7?'七':'十'}`,set:n+' 拿下这一盘',match:n+' 赢得比赛'}[r];say(why,sub,r?2.4:1.6);g.wait=r?2.6:1.7;g.rp=worth(w,why,r)?{t:g.time,why,w}:null;board();save();if(r=='match')g.mode='final'}
function faultServe(why){if(g.fault){return award(1-g.serve,'双误')}g.fault=1;g.mode='refault';g.t=0;g.hawk=close();say(why,'二发',1)}

/* 先定落点，再反推弹道。o.S 为球路参数 */
/* 一发：先定球速（男子 190 以上，女子 150 以上），再算这个速度下要打多深才过网。打浅了下网，打深了出底线 */
const SPD={m:[182,34],f:[145,32]},SKF={flat:1,slice:.97,kick:.94},DEEP=6.2;
function fastServe(p0,x,z,pw,kind,vf=1){const G=SERVE[kind].G,sg=Math.sign(z),[b,k]=SPD[cfg.sex]||SPD.m;let v=(b+k*pw)*SKF[kind]*vf/3.6;
 const over=(d,v)=>{const D=Math.hypot(x-p0.x,d+Math.abs(p0.z)),t=D/v,f=Math.abs(p0.z)/(Math.abs(p0.z)+d);return p0.y*(1-f)+.105*f+.5*G*t*t*f*(1-f)-netH(lerp(p0.x,x,f))-.05};
 let d=Math.min(Math.abs(z),DEEP);for(;;){let q=d;while(q<DEEP&&over(q,v)<.07)q+=.04;if(over(q,v)>=.07){d=Math.min(q,DEEP);break}v*=.985}let m=d;while(m>3&&over(m,v)>0)m-=.05;return{x,z:sg*d,v,min:m}}
function solve(p0,tx,tz,o){const S=o.S,G=S.G*(o.spin||1),dist=Math.hypot(tx-p0.x,tz-p0.z),f=clamp(p0.z/(p0.z-tz),.03,.97);
 let t=o.serve?S.T-S.fast*o.pw:(S.T-S.fast*o.pw)*(.42+.58*dist/22);t*=cfg.sex=='f'?(o.serve?1.1:1.05):1;if(o.v){const ax=(S.ax||0)*(o.by?1:-1);t=dist/o.v;return{t,G,ax,v:V((tx-p0.x)/t-.5*ax*t,(-p0.y+.105+.5*G*t*t)/t,(tz-p0.z)/t)}}const need=netH(lerp(p0.x,tx,f))+.12+o.margin+(o.kind=='lob'?2.7:0),base=p0.y*(1-f),tc=Math.sqrt(Math.max(.01,2*(need-base)/(G*f*(1-f))));
 t=clamp(o.margin<0?tc:Math.max(t,tc),.34,3.2);const ax=(S.ax||0)*(o.by?1:-1);return{t,G,ax,v:V((tx-p0.x)/t-.5*ax*t,(-p0.y+.105+.5*G*t*t)/t,(tz-p0.z)/t)}}
function launch(p0,tx,tz,o){const S=o.S,{t,G,ax,v}=solve(p0,tx,tz,o);
 ball.p.copy(p0);ball.G=G;ball.S=S;ball.ax=ax;ball.sd=(S.side||0)*(o.by?1:-1);ball.v.copy(v);ball.b=0;ball.by=o.by;ball.srv=!!o.serve;ball.fast=!!o.v;ball.live=true;ball.over=false;hist.length=0;g.rec=[];g.call=null;
 g.top=ball.v.length()*3.6;if(!o.by)g.st.top=Math.max(g.st.top,g.top);snd.hit(o.pw,o.kind);who(1-o.by).react=o.by?.16:lerp(.42,.08,Math.min(1,cfg.skill*1.1))+rnd(0,.07);who(1-o.by).pd=9;if(o.v&&!o.by)ai.react=ai.guess?rnd(.02,.08):rnd(.19,.27);/* 接一发靠预判，启动更早 */who(1-o.by).hop=1;
 if(o.by)g.pend=g.plan=null;else g.aplan=null}
function stepBall(b,dt){const pz=b.p.z,py=b.p.y;b.p.x+=b.v.x*dt+.5*b.ax*dt*dt;b.v.x+=b.ax*dt;b.p.z+=b.v.z*dt;b.p.y+=b.v.y*dt-.5*b.G*dt*dt;b.v.y-=b.G*dt;let ev=null;
 if(pz*b.p.z<=0&&pz!==b.p.z){const y=lerp(py,b.p.y,pz/(pz-b.p.z));if(y<netH(b.p.x)+.05&&Math.abs(b.p.x)<6.3)ev='net'}
 if(b.p.y<.105&&b.v.y<0){if(py>.105){const u=(b.p.y-.105)/(b.p.y-py)*dt;b.p.x-=b.v.x*u;b.p.z-=b.v.z*u}b.p.y=.105;const S=b.S,f=b.b?1:0;b.b++;b.v.y*=-(f?.6:Math.min(.93,S.e*surf.e));const h=f?.7:Math.min(.97,S.h*surf.h)*(b.fast?.64:1);b.v.x=b.v.x*h+(f?0:b.sd||0);b.v.z*=h;b.G=9.8;b.ax=0;ev=ev||'bounce'}return ev}
function predict(p,spd,delay=lagOf(p)+(p.ramp<1?.08:0)){const b={p:ball.p.clone(),v:ball.v.clone(),G:ball.G,S:ball.S,b:ball.b,ax:ball.ax,sd:ball.sd,fast:ball.fast};let best=null,bc=1e9,first=null;const sg=-p.dir,near=p.pos.z*sg<7.8,front=p.pos.z*sg<9;let apex=ball.p.y;
 for(let t=0;t<4.4;t+=1/60){stepBall(b,1/60);if(b.b==1&&!first)first=b.p.clone();if(b.b>1)break;const z=b.p.z*sg;if(z<.5||z>17)continue;const vol=b.b==0;apex=Math.max(apex,b.p.y);
  if(front&&!ball.srv&&b.v.y<0&&apex>2.7&&b.p.y>2.15&&b.p.y<2.85&&z>1&&z<10){const d=Math.max(0,Math.hypot(b.p.x-p.pos.x,b.p.z-p.pos.z)-.5),late=d/spd+delay-t,c=Math.max(0,late)*12+Math.abs(b.p.y-2.55)*.5-1.4+t*.2;if(c<bc){bc=c;best={p:b.p.clone(),t:g.time+t,vol,late,smash:true}}continue}
  if(vol&&(ball.srv||!near||z>7.8||z<1.2))continue;if(b.p.y>(vol?2.6:2.2))continue;
  const d=Math.max(0,Math.hypot(b.p.x-p.pos.x,b.p.z-p.pos.z)-.95),late=d/spd+delay-t,c=Math.max(0,late)*12+Math.abs(b.p.y-(b.p.y>1.9&&vol?2.4:1.05))*.9+t*(vol?.6:.25);if(c<bc){bc=c;best={p:b.p.clone(),t:g.time+t,vol,late}}}
 if(best)best.first=first;return best}

const strokeName=(p,k)=>k=='smash'?'smash':(p.side>0?'fh':'bh')+(k=='volley'?'Vol':k=='slice'?'Slice':k=='drop'?'Drop':p.side<0&&p.P.one?'One':k=='flat'?'Flat':k=='lob'?'Lob':'Top');
/* 某一拍的实际球路、力量和散布 */
function quality(p,b0,vol,shot){const d=Math.hypot(b0.x-p.pos.x,b0.z-p.pos.z),stretch=shot.near?0:clamp((d-TUNE.sweet)/(TUNE.reach-TUNE.sweet),0,1),rawY=b0.y;
 let kind=shot.kind;if(rawY>1.9&&Math.abs(p.pos.z)<9.5)kind='smash';else if(vol&&kind!='lob'&&kind!='drop')kind='volley';
 const S=SHOT[kind],inc=clamp((Math.hypot(ball.v.x,ball.v.z)-14)/14,0,1),bh=p.side<0?(1-p.P.bh)*.4:0,awk=(rawY>1.55&&kind!='smash'?.16:0)+(rawY<.45&&kind!='slice'?.2:0);
 const hit=1+(p.P.hit||0)*.012;let pw=clamp(shot.pw*(.72+.4*pct(p,'pow')),0,1.12);if(kind=='volley')pw*=.75;if(kind=='smash')pw=clamp(pw+.45,.7,1.1);const rn=clamp(((shot.run||0)-1.6)/4,0,1);pw*=(1-stretch*.45)*(1-.12*rn)*(1-.15*tired(p))*(injOf(p).pow||1);
 let sg=(shot.err+stretch*.75+rn*.34+inc*.24*(kind=='slice'||kind=='lob'?.4:1)+pw**2*.42+bh+awk+(p.st<.3?(.3-p.st)*.9:0)+.2*tired(p)+(injOf(p).err||0))*S.err*(1.32-.42*pct(p,'ctl'));
 if(kind=='drop')sg+=clamp((Math.abs(b0.z)-9)/5,0,1)*.4;return{kind,S,pw:pw*hit,sg,stretch,sx:sg*.62,sz:sg*(kind=='drop'?.55:1),sm:sg*.25,spin:kind=='top'?.86+.2*pct(p,'spin'):1}}
const Phi=z=>{const t=1/(1+.2316419*Math.abs(z)),q=.3989423*Math.exp(-z*z/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-q:q},btw=(a,b,m,s)=>Phi((b-m)/Math.max(s,.01))-Phi((a-m)/Math.max(s,.01));
const inProb=(x,z,q)=>btw(-EX,EX,x,q.sx)*btw(-EZ,-.3,z,q.sz)*Phi((q.S.net+.07)/Math.max(q.sm,.01));

const label=(p,s)=>{const b=p.side>0?'正手':'反手';return s=='smash'?'高压扣杀':s=='volley'?b+'截击':b+SHOT[s].n};
/* i 击球人；shot:{x,z,kind,pw,err} */
function hitBy(p,i,shot){const b0=ball.p.clone(),rel=(b0.x-p.pos.x)*-p.dir;if(Math.abs(rel)>.3)p.side=rel>0?1:-1;const q=quality(p,b0,ball.b==0,{...shot,run:Math.hypot(p.vel.x,p.vel.z)}),{kind,S,pw}=q;p.stretch=q.stretch;setLag(p,kind);
 p.stroke={k:strokeName(p,kind),T:g.time,ball:b0.clone(),hit:true};const vol_=ball.b==0;b0.y=clamp(b0.y,.3,2.75);p.st=clamp(p.st-.012-pw*.022,0,1);spend(p,.1+pw*.1+q.stretch*.08);g.rally++;
 launch(b0,shot.x+gauss()*q.sx,shot.z+gauss()*q.sz,{S,kind,pw,margin:S.net+gauss()*q.sm,by:i,spin:q.spin});g.lh={t:g.time,i,kind,n:label(p,kind),st:q.stretch,vol:vol_,side:p.side,v:g.top};return kind}

const ray=new T3.Raycaster(),gp=new T3.Plane(V(0,1,0),0),nd=new T3.Vector2();
function toGround(sx,sy){nd.set(sx/innerWidth*2-1,1-sy/innerHeight*2);ray.setFromCamera(nd,cam);return ray.ray.intersectPlane(gp,V(0,0,0))}
function aimFrom(dx,dy,dt){const H=innerHeight,len=Math.hypot(dx,dy),frac=clamp(len/(H*TUNE.swipeFull),0,1.08),pw=TUNE.basePw+(1-TUNE.basePw)*clamp((len/H/Math.max(dt,.04)-.6)/TUNE.swipeFast,0,1),serve=g.mode=='ready'||g.mode=='toss';
 const depth=serve?(g.fault?lerp(4.7,6.1,clamp(frac,0,1)):lerp(5.4,DEEP,clamp(frac*1.25,0,1))):g.kind=='drop'?lerp(1.8,4.6,clamp(frac,0,1)):g.kind=='lob'?lerp(7,11.2,clamp(frac,0,1)):lerp(2.2,11.1,clamp((frac-.12)/.88,0,1.03));
 const s=V(me.pos.x,0,me.pos.z).project(cam),ox=(s.x+1)/2*innerWidth,oy=(1-s.y)/2*H,vy=Math.min(dy,-Math.abs(dx)*.3-1),n=Math.hypot(dx,vy),a=toGround(ox,oy),b=toGround(ox+dx/n*40,oy+vy/n*40);let x=0;if(a&&b)x=a.x+(b.x-a.x)*((-depth-a.z)/(b.z-a.z||-1));
 if(serve){const d=deuce()?-1:1;x=d*clamp(x*d,.04,W+.03)}else if(Math.abs(x)<W+1.6)x=clamp(x,-W+.35,W-.35);else x=Math.sign(x)*(W-.12);return{x,z:-depth,pw}}
/* 电脑接发球：记住你在每个区发外角还是内角，越常发的方向越早站过去；高手更容易猜对 */
const rdS={};function readServe(x){const d=deuce()?1:-1,h=rdS[d]=rdS[d]||[];h.push(Math.abs(x)>2.05?1:-1);if(h.length>6)h.shift();
 const k=cfg.skill,sd=Math.abs(x)>2.05?1:-1,lean=readLean(d),ok=Math.random()<.22+.3*k+(lean*sd>0?.22*Math.abs(lean):-.15*Math.abs(lean));ai.guess=ok?1:0}
const readLean=d=>{const h=rdS[d]||[];return h.length<2?0:h.reduce((a,b)=>a+b,0)/Math.max(4,h.length)};
const SG=[.68,.85];// 一发的横向、纵向散布系数
const tossY=t=>1.35+4.355*t-3.51*t*t;
function toss(){if(g.mode!='ready'||g.serve||g.set<.3)return;g.mode='toss';g.t=0;g.sv=null;netBtn();me.side=1;me.stroke={k:'serve',T:g.time+TUNE.apex,wait:true}}
function aiServe(){const d=deuce()?1:-1,sec=g.fault,P=ai.P,r=Math.random(),wide=d*rnd(3.1,3.8),tee=d*rnd(.35,1),body=d*rnd(1.6,2.5),bhT=d<0?wide:tee;const mx=me.pos.x*d,gap=mx>3.9?tee:mx<2.6||me.pos.z>14.4?wide:null,x=gap!=null&&Math.random()<lerp(.35,.75,cfg.skill)?gap:r<.45?bhT:r<.8?(bhT==wide?tee:wide):body;
 const kind=sec?(Math.random()<.7?'kick':'slice'):P.srv>80?(Math.random()<.65?'flat':'slice'):(Math.random()<.4?'flat':P.spin>85?'kick':'slice');const pw=clamp((sec?.35:.78)*(.45+.7*pct(ai,'srv'))*(.7+.5*cfg.skill)+rnd(-.1,.1),.1,1),S=SERVE[kind];
 g.mode='toss';g.t=0;ai.side=1;ai.stroke={k:'serve',T:g.time+TUNE.apex};g.sv={x:sec?x:x*1.03,z:sec?rnd(5,6):rnd(5.7,DEEP),pw,kind,first:!sec,sig:(S.sig[0]+pw*pw*S.sig[1])*(sec?.75:1.7)*(1.35-.4*cfg.skill)*sigBody(ai),at:TUNE.apex}}
/* 累了或肩伤：发球变慢 */
const srvBody=p=>(1-.09*tired(p))*(injOf(p).srv||1),sigBody=p=>1+.3*tired(p)+(injOf(p).srv?.25:0);
function strikeServe(){const i=g.serve,s=who(i),q=g.sv,S=SERVE[q.kind];s.stroke={k:'serve',T:g.time,ball:ball.p.clone(),hit:true};spend(s,q.first?.24:.17);s.stretch=0;setLag(s,'serve');g.mode='rally';if(!i)readServe(q.x);g.rally=1;const p0=ball.p.clone();p0.y=clamp(p0.y+.08,2.1,2.8);
 if(q.first){const F=fastServe(p0,q.x,q.z,q.pw,q.kind,srvBody(s));launch(p0,F.x+gauss()*q.sig*SG[0],F.z+gauss()*q.sig*SG[1],{S,kind:'serve',pw:q.pw,serve:true,by:i,margin:.13,v:F.v})}
 else launch(p0,q.x+gauss()*q.sig*.75,q.z+gauss()*q.sig*.8,{S,kind:'serve',pw:q.pw,serve:true,by:i,margin:.13+gauss()*q.sig*.2});g.lh={t:g.time,i,kind:'serve',n:S.n+'发球',st:0,side:1,v:g.top};if(q.pw>.3||q.rate)say('',(q.rate?q.rate+'　':'')+S.n+'发球 '+Math.round(g.top)+' km/h',1);
 ai.rush=!!i&&!g.fault&&Math.random()<ai.P.net*.8*(venue.s=='grass'?1.3:1);netBtn();kinds()}
const SWING=.17;// 滑动后从背弓挥到最高点的时间
const early=[['完美',.17,.06],['不错',.31,.2],['偏早',.56,.55],['太早',9,1.05]];
/* 发球意图：散布由球种、力量、抛球时机决定 */
function serveShot(a,at){const S=SERVE[g.sk],off=Math.max(0,Math.abs(at-TUNE.apex)-.05)/DIFF[cfg.diff].win,rate=off<.05?'完美':off<.14?'不错':at<TUNE.apex?'偏早':'偏晚',pw=clamp(a.pw*(.5+.6*pct(me,'srv'))*(rate=='完美'?1.06:1-off),0,1.08);return{x:a.x,z:a.z,pw:pw*(1+(me.P.hit||0)*.012),kind:g.sk,first:!g.fault,sig:(S.sig[0]+pw*pw*S.sig[1]*(g.fault?1:.85)+off*1.5)*(1.3-.4*pct(me,'srv'))*sigBody(me),at:at+SWING,rate}}
/* 击球时机：lead 为滑动到触球的间隔 */
function timing(lead,bx){const o=lead-TUNE.ideal,ao=Math.abs(o),wn=DIFF[cfg.diff].win;let r=early.find(e=>ao<e[1]*wn);if(lead<.08)r=['偏晚',0,.7];let pw=1,sh=0;const sd=bx>=0?1:-1;if(r[2]>.5)sh=(o>0?-1:1)*sd*clamp(ao*1.6,.3,1.3);return{rate:r[0],err:r[2],mul:r[0]=='太早'?.7:1,plus:r[0]=='完美'?.12:0,sh}}
/* 预览：弹道、落点范围（约九成落在圈内）和界内概率 */
function preview(){let a=null,at=0;const drag=ptr&&Math.hypot(ptr.lx-ptr.x,ptr.ly-ptr.y)>22;
 if(g.mode=='toss'&&!g.serve){if(g.sv)a=g.sv;else if(drag)a=serveShot(aimFrom(ptr.lx-ptr.x,ptr.ly-ptr.y,secs(ptr)),Math.max(g.t,.42));else return null;const S=SERVE[a.kind],d=deuce()?-1:1,sx=a.sig*.75,sz=a.sig*.8,lo=d>0?-EC:-EX,hi=d>0?EX:EC,p0=V(me.pos.x+.18,2.7,me.pos.z-.42);if(a.first){const F=fastServe(p0,a.x,a.z,a.pw,a.kind,srvBody(me)),fx=a.sig*SG[0],fz=a.sig*SG[1];return{x:F.x,z:F.z,sx:fx,sz:fz,p:btw(lo,hi,F.x,fx)*btw(-ES,-F.min,F.z,fz),p0,s:solve(p0,F.x,F.z,{S,pw:a.pw,serve:true,margin:.13,by:0,v:F.v})}}
  return{x:a.x,z:a.z,sx,sz,p:btw(lo,hi,a.x,sx)*btw(-ES,-.3,a.z,sz)*Phi(.2/Math.max(.01,a.sig*.2)),p0,s:solve(p0,a.x,a.z,{S,pw:a.pw,serve:true,margin:.13,by:0})}}
 if(g.mode!='rally'||ball.by!=1||!g.plan||ball.over)return null;if(g.pend){a=g.pend;at=g.pend.at}else if(drag){a={...aimFrom(ptr.lx-ptr.x,ptr.ly-ptr.y,secs(ptr)),kind:g.kind};at=g.time}else return null;
 const pl=g.plan,tm=timing(pl.t-at,pl.p.x-me.pos.x),far=Math.max(0,pl.late),q=quality(me,pl.p,pl.vol,{kind:a.kind,pw:Math.min(1,a.pw+tm.plus)*tm.mul,err:tm.err+Math.min(1,far*2),near:true,run:pl.t-g.time<.3?Math.hypot(me.vel.x,me.vel.z):0}),x=a.x+tm.sh;return{x,z:a.z,sx:q.sx,sz:q.sz,p:inProb(x,a.z,q),p0:pl.p,rate:tm.rate,s:solve(pl.p,x,a.z,{S:q.S,kind:q.kind,pw:q.pw,margin:q.S.net,spin:q.spin,by:0})}}
let shown=null;
function drawPreview(dt){const n=preview();if(n){shown=n;shown.k=1}else if(shown){shown.k-=dt*(g.mode=='rally'&&ball.by==0?1.1:5);if(shown.k<=0)shown=null}
 const s=shown,L_=$('prob');for(const m of[aimR,aimD,aimC])m.visible=!!s;if(!s){arc.m.visible=false;L_.hidden=true;return}const col=s.p>.85?'#58e07a':s.p>.62?'#ffd43b':'#ff5a4a',rx=Math.max(.45,s.sx*2.15),rz=Math.max(.45,s.sz*2.15);
 aimR.position.set(s.x,.03,s.z);aimD.position.set(s.x,.025,s.z);aimC.position.set(s.x,.032,s.z);aimR.scale.set(rx,rz,1);aimD.scale.set(rx,rz,1);for(const[m,o]of[[aimR,.95],[aimD,.42],[aimC,1]]){m.material.color.set(col);m.material.opacity=o*s.k}
 const P=[],{v,G,ax,t}=s.s;for(let i=0;i<=32;i++){const u=t*i/32;P.push(V(s.p0.x+v.x*u+.5*ax*u*u,s.p0.y+v.y*u-.5*G*u*u,s.p0.z+v.z*u))}arc.c.set('#ffffff');arc.set(P,u=>.03+.05*u,u=>(.12+.6*u)*s.k);
 const q=V(s.x,0,s.z).project(cam),X=(q.x+1)/2*innerWidth,Y=(1-q.y)/2*innerHeight;L_.hidden=false;L_.style.opacity=s.k;L_.style.transform=`translate(-50%,-100%) translate(${clamp(X,52,innerWidth-52)}px,${Math.max(118,Y-20)}px)`;L_.style.background=col;L_.textContent='界内 '+Math.round(clamp(s.p,.01,.99)*100)+'%'}
function swipe(dx,dy,dt){
 if(g.mode=='toss'&&!g.serve&&!g.sv)g.sv=serveShot(aimFrom(dx,dy,dt),Math.max(g.t,.42)),me.stroke&&(me.stroke.T=g.time+g.sv.at-g.t);
 else if(g.mode=='rally'&&ball.live&&ball.by==1)g.pend={...aimFrom(dx,dy,dt),kind:g.kind,at:g.time}}
function playerHit(){const rel=ball.p.x-me.pos.x,tm=timing(g.time-g.pend.at,rel),s={...g.pend,err:tm.err,pw:Math.min(1,g.pend.pw+tm.plus)*tm.mul,x:g.pend.x+tm.sh};
 let nm='';if(rel>0&&ball.p.x<-.9&&ball.b){nm='侧身';s.pw=Math.min(1,s.pw+.1)}
 me.tgt=null;me.manual=false;g.lastX=s.x;const k=hitBy(me,0,s);if(g.net||me.pos.z<7)g.net=true,netBtn();say('',nm+label(me,k)+'　'+(g.pend.auto?'自动':tm.rate),.8);if(g.kind=='drop'||g.kind=='lob'){g.kind='top';mark()}}
function tapAt(x,y){const st=g.mode=='ready'||g.mode=='toss'&&g.serve;if(g.mode!='rally'&&!st)return;const p=toGround(x,y);if(!p||st&&p.z<2)return;if(st){setStance(p);return}me.tgt=V(clamp(p.x,-8,8),0,clamp(p.z,1.4,16));me.manual=true;me.want2=null;walk.position.set(me.tgt.x,.015,me.tgt.z);g.walkT=.6}

let ptr=null;
canvas.addEventListener('pointerdown',e=>{if(g.paused||ptr||g.mode=='menu')return;audio();if((g.mode=='dead'&&g.t>.6)||(g.mode=='refault'&&g.t>.5)){next();return}if(g.mode=='hawk'){if(g.t>.4){g.hawk=null;next()}return}if(g.mode=='replay'){if(g.t>.35)endReplay();return}
 ptr={id:e.pointerId,t:performance.now(),x:e.clientX,y:e.clientY,h:[[e.timeStamp,e.clientX,e.clientY]],lx:e.clientX,ly:e.clientY};try{canvas.setPointerCapture(e.pointerId)}catch{}});
canvas.addEventListener('pointermove',e=>{if(ptr?.id!==e.pointerId)return;ptr.lx=e.clientX;ptr.ly=e.clientY;const n=e.timeStamp;ptr.h.push([n,e.clientX,e.clientY]);while(ptr.h.length>2&&n-ptr.h[0][0]>220)ptr.h.shift()});
/* 力量看松手前约 0.2 秒内最快的一段手指速度，慢慢瞄准不会变成轻打；返回等效滑动时长 */
const secs=q=>{const n=q.end||q.h[q.h.length-1][0],h=q.h.filter(p=>n-p[0]<220);let v=0;for(let i=0;i<h.length;i++)for(let j=i+1;j<h.length;j++){const d=h[j][0]-h[i][0];if(d>=28)v=Math.max(v,Math.hypot(h[j][1]-h[i][1],h[j][2]-h[i][2])/d*1000)}
 if(!v&&h.length>1)v=Math.hypot(q.lx-h[0][1],q.ly-h[0][2])/Math.max(40,n-h[0][0])*1000;return Math.hypot(q.lx-q.x,q.ly-q.y)/Math.max(v,1)};
canvas.addEventListener('pointerup',e=>{if(ptr?.id!==e.pointerId)return;const q=ptr;ptr=null;q.lx=e.clientX;q.ly=e.clientY;q.end=e.timeStamp;q.h.push([q.end,q.lx,q.ly]);const dx=e.clientX-q.x,dy=e.clientY-q.y;if(Math.hypot(dx,dy)<18)tapAt(e.clientX,e.clientY);else{if(g.mode=='ready')toss();swipe(dx,dy,secs(q))}});
canvas.addEventListener('pointercancel',()=>ptr=null);canvas.addEventListener('contextmenu',e=>e.preventDefault());

/* 击球后的硬直：先把随挥做完、重心收回来，才能重新起步；起步也要一点时间加速。越够着打、越累，停得越久 */
const LAG={serve:.56,smash:.5,volley:.24,slice:.36,drop:.34,lob:.42,top:.46,flat:.46};
function setLag(p,kind){const b=LAG[kind]??.44;p.lag=p.lag0=b*(1.18-.22*pct(p,'spd'))+(p.stretch||0)*.2+.1*tired(p);p.ramp=0}
const lagOf=p=>Math.max(0,p.lag||0);
function moveP(p,spd,dt){let t=p.tgt,brake=0;if(g.mode=='rally'||g.mode=='dead'){if(p.lag>0){p.lag-=dt;t=null;brake=1}else if(p.ramp<1){p.ramp=Math.min(1,(p.ramp??1)+dt/.32);spd*=.35+.65*p.ramp}}else{p.lag=0;p.ramp=1}let vx=0,vz=0;if(t){const dx=t.x-p.pos.x,dz=t.z-p.pos.z,d=Math.hypot(dx,dz);if(d>.06){const v=Math.min(spd,d*(g.mode=='rally'?9:3.2));vx=dx/d*v;vz=dz/d*v}else{p.tgt=null;p.manual=false}}
 const k=1-Math.exp(-(brake?surf.grip*.55:surf.grip*.8)*dt);p.vel.x=lerp(p.vel.x,vx,k);p.vel.z=lerp(p.vel.z,vz,k);p.pos.addScaledVector(p.vel,dt);if(g.mode=='rally'){const v=Math.hypot(p.vel.x,p.vel.z);p.st=clamp(p.st+(v>3?-.05*v/5:.075)*dt,0,1);spend(p,v*dt*(v>3.2?.034:.02))}}
const slow=p=>(p.st<.35?.78+.22*p.st/.35:1)*surf.run*(1+(p.P.mv||0)*.011)*(.86+.17*pct(p,'spd'))*(1-.15*tired(p))*(injOf(p).spd||1);
function stand(p,pt,side){const rt=-p.dir,rel=(pt.x-p.pos.x)*rt;p.side=side||(Math.abs(rel)>.35?(rel>0?1:-1):p.side);return V(pt.x-p.side*rt*(pt.y>1.9?.2:.95),0,pt.z-p.dir*.45)}
function contact(p,pl){if(pl?.smash){const d=Math.hypot(ball.p.x-p.pos.x,ball.p.z-p.pos.z),can=d<2.05&&ball.p.y<2.98&&ball.p.y>1.7&&ball.b<2;return{can,go:can&&g.time>=pl.t-.006}}const d=Math.hypot(ball.p.x-p.pos.x,ball.p.z-p.pos.z),fw=-p.dir,ok=ball.b==1||(!ball.srv&&p.pos.z*fw<8.6),past=(ball.p.z-p.pos.z)*fw>-.47,can=d<TUNE.reach&&ball.p.y<2.8&&ok&&ball.b<2,grow=d>(p.pd??9);p.pd=d;return{can,go:can&&(grow||past)}}
/* 引拍跟着来球走；没有滑动时停在引拍位置等 */
function prep(p,pl,kind,hold){const lead=pl.t-g.time;if(lead>1||p.stroke?.hit&&g.time-p.stroke.T<.5)return;const k=pl.smash?'smash':pl.vol&&kind!='lob'&&kind!='drop'?'volley':kind;p.stroke={k:strokeName(p,k),T:pl.t,ball:pl.p,wait:hold}}
/* 时间节奏：球飞行按正常球速，来球到身前、准备击球和自己抛球时慢放 */
function tempo(dt){let k=1;if(g.mode=='toss'||g.mode=='rally'){k=PACE[pace].k;const s=SLOW[slo].k;if(g.mode=='toss'){if(!g.serve)k*=lerp(1,s,.85)}else if(ball.by==1&&!ball.over&&(ball.fast||g.plan&&g.plan.t-g.time<.62))k*=s*(ball.fast?.8:1)}g.ts=lerp(g.ts,k,1-Math.exp(-(k<g.ts?16:11)*dt));return g.ts}
function clocks(){for(const p of[me,ai]){const s=p.stroke;if(!s)continue;const x=g.time-s.T;s.t=s.hit&&x>0?.62*x+.0532*(1-Math.exp(-x/.14)):x;if(s.wait&&!(s.k=='serve'&&g.sv)){const q=s.k=='serve'?.03:.1;s.t=-.2-q*Math.log(1+Math.exp(-(s.t+.2)/q))}if(!s.hit&&s.t>.25)p.stroke=null}}
function step(dt){g.time+=dt;g.t+=dt;const sm=TUNE.runTap*slow(me),sa=lerp(3.9,6.3,Math.min(1,cfg.skill*1.15))*slow(ai)*(ball.fast&&!ball.by&&g.mode=='rally'?1.12:1);
 if(g.mode=='ready'){ball.vis=true;const s=who(g.serve);ball.p.set(s.pos.x+s.dir*.1,1.08,s.pos.z+s.dir*.52);for(const i of[0,1]){const p=who(i);if(!p.tgt&&Math.hypot(p.pos.x-g.home[i].x,p.pos.z-g.home[i].z)>.12)p.tgt=g.home[i].clone()}g.set=settled()?g.set+dt:0;/* 发球方站定后侧身持球 */if(g.set>.12)s.stroke={k:'serve',T:g.time+1.1};else if(s.stroke?.k=='serve')s.stroke=null;tip(!g.set?'等待双方就位':g.serve?'点击场地调整接发球站位':g.fault?'二发：选上旋更稳。点底线换位，按住抛球':'点底线换位，按住抛球，到最高点上滑');if(g.serve&&g.set>.95)aiServe();else if(ptr&&(ptr.f>=3&&performance.now()-ptr.t>220||Math.hypot(ptr.lx-ptr.x,ptr.ly-ptr.y)>12))toss()}
 else if(g.mode=='toss'){const s=who(g.serve);ball.p.set(s.pos.x-s.dir*.18,tossY(g.t),s.pos.z+s.dir*.42);tip('');if(g.sv&&g.t>=g.sv.at)strikeServe();else if(!g.serve&&g.t>1.12){me.stroke=null;g.mode='ready';g.t=0;g.set=0;say('','没击球，重新抛',.8)}}
 else if(g.mode=='dead'&&g.t>g.wait||g.mode=='refault'&&g.t>1.1||g.mode=='final'&&g.t>2.4)next();
 else if(g.mode=='hawk'&&g.t>3.9){g.hawk=null;next()}
 if(ball.live){const ev=stepBall(ball,dt);if(g.rec.length<600)g.rec.push(ball.p.clone());
  if(ev=='net'){ball.v.z*=-.08;ball.v.x*=.2;ball.ax=0;ball.v.y=Math.min(0,ball.v.y);ball.p.z=ball.p.z>0?-.12:.12;snd.net();if(g.mode=='rally'&&!ball.over){ball.over=true;ball.srv?faultServe('下网'):award(1-ball.by,'下网')}}
  if(ev=='bounce'){const{x,z}=ball.p,b=ball.b;if(b<4){snd.bounce();if(venue.s!='hard'){const m=marks[mi++%14];m.position.set(x,.014+mi%14*.0004,z);m.scale.set(1,1.5,1);m.material.color.set(venue.s=='clay'?'#5a2210':'#2f5a26');dust(x,z,b==1?5:2)}else dust(x,z,2)}
   if(g.mode=='rally'&&!ball.over){
    if(b==1){const c=lineCall(x,z,ball.by,ball.srv,deuce()?1:-1),ok=c.ok;g.call={...c,x,z,by:ball.by,at:g.rec.length,srv:ball.srv};
     if(!ok){ball.over=true;ball.srv?faultServe({s:'发长了',w:'发宽了',c:'出中线'}[c.line]||'出界'):award(1-ball.by,'出界')}}
    else if(b==2){ball.over=true;award(ball.by,ball.srv?'ACE':'制胜分')}}}
  if(Math.abs(ball.p.z)>19.6||Math.abs(ball.p.x)>10.2){ball.v.x*=-.2;ball.v.z*=-.2;ball.p.z=clamp(ball.p.z,-19.6,19.6);ball.p.x=clamp(ball.p.x,-10.2,10.2);if(g.mode=='rally'&&!ball.over){ball.over=true;ball.b?award(ball.by,ball.srv?'ACE':'制胜分'):ball.srv?faultServe('发长了'):award(1-ball.by,'出界')}}}
 let ms=sm;
 if(g.mode=='rally'&&!ball.over){
  if(ball.by==1){if(!g.plan||g.plan.n--<0){const r=predict(me,sm);if(r){r.n=8;g.plan=r}else if(g.plan)g.plan.n=8}
   const pl=g.plan;if(pl){if(!me.manual&&$('assist').checked){if(me.react>0)me.react-=dt;else me.tgt=stand(me,pl.p,me.lock);ms=(g.net||pl.smash?TUNE.runTap*.93:TUNE.runAssist)*slow(me)}
    else if(me.manual&&me.tgt){const rel=pl.p.x-me.tgt.x;if(Math.abs(rel)<2&&Math.abs(me.tgt.z-pl.p.z)<2.2){me.lock=rel>=0?1:-1;me.tgt=stand(me,pl.p,me.lock)}}prep(me,pl,g.pend?.kind||g.kind,!g.pend)}
   const q=contact(me,pl);if(!g.pend&&pl?.smash&&q.go&&!(ptr&&Math.hypot(ptr.lx-ptr.x,ptr.ly-ptr.y)>22))g.pend={x:(ai.pos.x>0?-1:1)*rnd(2.2,3.2),z:-rnd(7.5,9.5),pw:.8,kind:'top',at:g.time-TUNE.ideal-.2,auto:true};
   if(!g.pend&&q.can&&ptr){const dx=ptr.lx-ptr.x,dy=ptr.ly-ptr.y;if(Math.hypot(dx,dy)>innerHeight*.07&&ball.p.z-me.pos.z>.1){swipe(dx,dy,secs(ptr));ptr=null}}
   if(g.pend&&q.go){playerHit();me.lock=0}
  }else{me.lock=0;if(g.net&&!me.manual&&!ball.srv){me.tgt=V(clamp((g.lastX||0)*.42,-1.6,1.6),0,3.5);ms=TUNE.runTap*.95*slow(me)}ai.react-=dt;if(ai.react<=0){if(!g.aplan||g.aplan.n--<0){const r=predict(ai,sa);if(r){r.n=10;g.aplan=r}else if(g.aplan)g.aplan.n=10}
    if(g.aplan){ai.tgt=stand(ai,g.aplan.p);prep(ai,g.aplan,'top',false)}if(contact(ai,g.aplan).go)aiHit()}}
  if(ball.by==1&&!ai.tgt){ai.tgt=ai.rush?V(clamp(ball.v.x*.12+ball.p.x*.15,-1.6,1.6),0,-3.4):V(clamp(-ball.p.x*.12,-1,1),0,-12.3)}}
 moveP(me,g.mode=='rally'?ms:5.6,dt);moveP(ai,g.mode=='rally'?sa:5.6,dt);me.pos.z=clamp(me.pos.z,.9,16);if(ai.pos.z>-.9)ai.pos.z=-.9}
/* 电脑战术：有机会就进攻空当并随球上网，相持时压反手，被动时切削或高吊；越强越会抓机会、失误越少 */
const AIE=[1,.1];
function aiHit(){const P=ai.P,k=cfg.skill,R=Math.random,rel=(ball.p.x-ai.pos.x)*-ai.dir,bh=rel<0,d=Math.hypot(ball.p.x-ai.pos.x,ball.p.z-ai.pos.z),pushed=d>1.45||ai.pos.z<-14.2||ai.st<.06,meNet=me.pos.z<6.8,vol=ball.b==0,high=ball.p.y>1.9,mx=me.pos.x+me.vel.x*.25,open=mx>0?-1:1,off=Math.abs(mx),short=ai.pos.z>-11.6;
 let x,z=rnd(8.4,10.8),pw=clamp(lerp(.2,.62,k)+rnd(-.15,.15),0,1),kind=P.spin>88||R()<.62?'top':'flat',err=lerp(AIE[0],AIE[1],k)*(1+.25*Math.max(0,1-P.ctl/80)),attack=false;
 x=R()<lerp(.3,.7,k)?-rnd(1.4,3.2):rnd(-2.6,2.8);
 const want=lerp(.34,.72,k)+(short?.28:0)+(off>1.8?.25:0)+(P.pow-78)/120;
 if(high&&ai.pos.z>-9.5||vol){x=open*rnd(2.1,3.5);z=high?rnd(7,9.8):rnd(5.5,9.5);pw=lerp(.55,.95,k);kind='flat';err*=.85;attack=true}
 else if(pushed){pw*=.5;kind=R()<(meNet?.5:.36)?'lob':'slice';z=rnd(9,10.8);x=rnd(-1.8,1.8)}
 else if(meNet){if(R()<lerp(.3,.45,k)){kind='lob';z=10.4;x=rnd(-2,2);pw=.2}else{kind='top';pw=lerp(.55,.9,k);x=open*rnd(2.6,3.75);z=rnd(6,9.5);err*=1.1}}
 else if((me.pos.z>12.4||off>2.4)&&ai.pos.z>-12.3&&R()<P.drop*(me.pos.z>13?2.6:1.4)){kind='drop';z=rnd(1.9,3.4);x=open*rnd(1.6,3.4)}
 else if(R()<want){attack=true;x=open*rnd(2.7,3.72);z=rnd(7.4,10.6);pw=clamp(lerp(.5,.96,k)+(short?.12:0),0,1.05);kind=R()<.6?'flat':'top';err*=1.08}
 else if(bh&&R()<(P.one?.45:.16)||venue.s=='grass'&&R()<.15)kind='slice';
 /* 没把握就收一点：往场内挪、减点力。越强的球员越清楚自己的边界，弱的会硬打送分 */
 {const need=lerp(.5,.95,Math.min(1,k*1.15));for(let n=0;n<9;n++){const q=quality(ai,ball.p,vol,{kind,pw,err,near:false,run:Math.hypot(ai.vel.x,ai.vel.z)});if(inProb(x,-z,q)>=need)break;if(n==1&&kind=='flat'&&!vol&&!high)kind='top';x*=.93;z=kind=='drop'?z+.15:lerp(z,7.8,.16);pw*=.94}}
 ai.tgt=null;ai.rush=kind!='lob'&&kind!='drop'&&(ai.pos.z>-7||!pushed&&(attack||z>9.4)&&R()<(short?.3:.06)+P.net*(short?.7:.4));hitBy(ai,1,{x,z,kind,pw,err})}

const cp=V(0,8,24),cl=V(0,0,0);let heroA=0;
function camGoal(){// 站在球员身后，朝对面场地中央偏转，球场尽量占满屏幕
 const nar=cam.aspect<.8,sv=!g.serve&&(g.mode=='ready'||g.mode=='toss'),x=sv?(deuce()?1:-1)*2.15:me.pos.x,z=clamp(me.pos.z,5.5,15),yaw=Math.atan2(x*.86,z+9.5),D=nar?7.9:9.5,sx=Math.sin(yaw),cz=Math.cos(yaw);return[V(x*.97+sx*D,nar?6.9:6.2,z+cz*D),V(x*.97-sx*(nar?5.6:6.6),0,z-cz*(nar?5.6:6.6))]}
const zone=flat(new T3.PlaneGeometry(W-.15,.5),'#dcf23c',.38);zone.visible=false;
const hk=flat(new T3.CircleGeometry(MR,40),'#1b1410',.8),hkR=flat(new T3.RingGeometry(MR*1.0,MR*1.12,48),'#dcf23c',1);
function hawkView(){const h=g.hawk,R=h.rec,n=R.length-1,u=clamp(g.t/1.75,0,1),e=u*u*(3-2*u),f=n*(1-(1-u)**1.7),i=Math.min(n-1,f|0),b=R[i].clone().lerp(R[Math.min(n,i+1)],f-i),P=V(h.x,0,h.z),dn=u>=1;
 for(const p of[me,ai])p.root.visible=false;for(const m of marks)m.visible=false;for(const p of puffs)p.m.material.opacity=0;for(const m of[land,ring,aimR,aimD,aimC])m.visible=false;arc.m.visible=tossR.visible=halo.visible=zone.visible=false;$('prob').hidden=true;walk.position.y=-5;
 bm.visible=!dn;bm.position.copy(b);const pts=[];for(let k=i;k>=0&&pts.length<40;k-=2)pts.push(R[k]);tail.c.set('#f0ea3a');dn?tail.m.visible=false:tail.set(pts,q=>.1*(1-q)+.01,q=>.9*(1-q));
 hk.position.set(h.x,.016,h.z);hkR.position.set(h.x,.018,h.z);hk.visible=hkR.visible=dn;hkR.material.color.set(h.ok?'#58e07a':'#ff5a4a');
 const d=V(h.x-R[0].x,0,h.z-R[0].z).normalize(),z=clamp((g.t-1.3)/1.1,0,1),q=z*z*(3-2*z),far=P.clone().addScaledVector(d,-4.4).add(V(0,2.9,h.by?0:.8)),nr=P.clone().add(V(0,1.25,.62));cam.position.lerpVectors(far,nr,q);cam.lookAt(b.lerp(P,Math.max(q,e*.6)));cam.updateMatrixWorld();
 const H=$('hawk');H.hidden=false;const s=g.t>1.95;$('hr').textContent=s?(h.ok?'界内':'出界'):'鹰眼回放';H.className=s?(h.ok?'in':'out'):'';$('hm').textContent=s?(h.ok?'压进 ':'差 ')+Math.max(1,Math.round(Math.abs(h.m)*1000))+' 毫米':'';if(s&&!h.snd){h.snd=1;tone(h.ok?660:300,h.ok?990:200,.2,.25);snd.clap(false)}}
/* ----- 精彩回放：平时把球和两名球员的骨骼录下来，好球之后换机位慢放 ----- */
let rpf=store.get('rpf',1),lastRp=0;const tape=[],FL=4+2*106;
function record(){const f=new Float32Array(FL);f[0]=g.time;ball.p.toArray(f,1);let o=4;for(const p of[me,ai]){p.root.position.toArray(f,o);p.B.hips.position.toArray(f,o+3);p.rk.position.toArray(f,o+6);p.rk.quaternion.toArray(f,o+9);let q=o+13;for(const b of p.H.b){p.B[b].quaternion.toArray(f,q);q+=4}f[q++]=p.fg||0;o=q}
 tape.push(f);while(tape.length>2&&f[0]-tape[0][0]>5)tape.shift()}
/* 值不值得放：制胜分和 ACE 才算；高压、截击、小球、救球、长回合、关键分更容易放，对手的好球偶尔放 */
function worth(w,why,r){const h=g.lh;if(g.hawk||!rpf||!h||h.i!=w||!['ACE','制胜分'].includes(why))return false;
 let s=why=='ACE'?.4:.24;if(h.kind=='smash')s+=.2;if(h.vol)s+=.15;if(h.kind=='drop'||h.kind=='lob')s+=.3;if(h.st>.5)s+=.25;if(g.rally>7)s+=.25;if(h.v>(why=='ACE'?185:125))s+=.12;if(r=='game')s+=.12;if(r=='set'||r=='match')s+=.6;if(w)s*=.4;if(rpf==2)s*=2.2;if(lastRp>0)s*=.3;lastRp--;return Math.random()<s}
function startReplay(){const h=g.lh,r=g.rp;g.rp=null;if(tape.length<20){next();return}lastRp=2;g.mode='replay';g.t=0;ball.live=false;tip('');$('msg').classList.remove('on');
 const T0=tape[0][0],T1=tape[tape.length-1][0];let bt=r.t,low=9;for(let k=1;k<tape.length-1;k++){const f=tape[k];if(f[0]>h.t+.12&&f[2]<.55&&f[2]<=tape[k-1][2]&&f[2]<tape[k+1][2]){bt=f[0];break}}const end=Math.min(T1,bt+.36,h.t+3.4);g.rv={h,a:Math.max(T0,h.t-(h.kind=='serve'?.95:.85)),end,t:0,i:0,why:r.why,cut:h.t+.34,bt,land:at_(Math.min(end,bt)),fov:cam.fov};g.rv.t=g.rv.a;{let k=0;while(k<tape.length-1&&tape[k][0]<h.t)k++;const o=h.i?4+106:4;g.rv.at=V(tape[k][o],tape[k][o+1],tape[k][o+2])}
 $('rn').textContent=h.n+(r.why=='ACE'?' ACE':'制胜分');$('rw').textContent=who(h.i).P.name.split('·').pop()+'　'+Math.round(h.v)+' km/h';$('hud').classList.add('rp');$('rep').hidden=false;wipe()}
const wipe=()=>{const e=$('wipe');e.classList.remove('go_');void e.offsetWidth;e.classList.add('go_')};
function endReplay(){replayOff();next()}
function replayOff(){if(!g.rv)return;cam.fov=g.rv.fov;cam.updateProjectionMatrix();g.rv=null;$('rep').hidden=true;$('hud').classList.remove('rp');g.snap=1;hist.length=0;for(const p of[me,ai])if(p)p.lk=null}
function at_(t){let i=0;while(i<tape.length-2&&tape[i+1][0]<t)i++;const a=tape[i],b=tape[i+1],u=clamp((t-a[0])/Math.max(1e-5,b[0]-a[0]),0,1);return V(lerp(a[1],b[1],u),lerp(a[2],b[2],u),lerp(a[3],b[3],u))}
const qa_=new T3.Quaternion();
function replayView(dt){const r=g.rv,h=r.h;if(g.t>.18)r.t+=dt*(r.t<h.t-.35?.62:r.t<r.cut?.3:.62);if(r.t>=r.end){r.hold=(r.hold||0)+dt;r.t=r.end;if(r.hold>.55){endReplay();return}}
 while(r.i<tape.length-2&&tape[r.i+1][0]<r.t)r.i++;const a=tape[r.i],b=tape[r.i+1],u=clamp((r.t-a[0])/Math.max(1e-5,b[0]-a[0]),0,1);
 const L=(v,o)=>v.set(lerp(a[o],b[o],u),lerp(a[o+1],b[o+1],u),lerp(a[o+2],b[o+2],u)),S=(q,o)=>q.fromArray(a,o).slerp(qa_.fromArray(b,o),u);
 let o=4;for(const p of[me,ai]){L(p.root.position,o);L(p.B.hips.position,o+3);L(p.rk.position,o+6);S(p.rk.quaternion,o+9);let q=o+13;for(const n of p.H.b){S(p.B[n].quaternion,q);q+=4}fingers(p,a[q++]);o=q}
 for(const m of[land,ring,aimR,aimD,aimC])m.visible=false;arc.m.visible=tossR.visible=zone.visible=false;$('prob').hidden=true;walk.position.y=-5;for(const p of puffs)p.m.material.opacity=0;
 const B=at_(r.t);bm.visible=halo.visible=true;bm.position.copy(B);halo.position.copy(B);const P=[];if(r.t>h.t)for(let k=0;k<26;k++){const q=r.t-k*.012;if(q<h.t)break;P.push(at_(q))}tail.c.set('#f0ea3a');P.length>1?tail.set(P,q=>.1*(1-q)+.012,q=>.85*(1-q)):tail.m.visible=false;
 // 机位一：场边低角度看挥拍；机位二：切到落点一侧看球
 const p=who(h.i),R=p.root.position,far=r.t>=r.cut;if(far&&!r.far){r.far=true;wipe()}
 if(!far){let sd=h.side*-p.dir;const A=r.at;if(Math.abs(A.x+sd*3.8)>8.8)sd=-sd;const sv=h.kind=='serve',w=(r.t-r.a)/(r.cut-r.a);cam.fov=cam.aspect<.8?46:36;cam.position.set(A.x+sd*lerp(3.9,3.4,w),lerp(1.15,sv?.95:1.3,w),A.z+p.dir*lerp(1.7,2.7,w));const c=V(R.x,sv||h.kind=='smash'?1.45:1.08,R.z),bw=clamp(1-c.distanceTo(B)/3,0,1)*.2;c.lerp(B,bw);if(!r.lk)r.lk=c.clone();r.lk.lerp(c,1-Math.exp(-18*dt));cam.lookAt(r.lk)}
 else{const e=r.land,sx=e.x>0?-1:1,z=Math.sign(e.z||p.dir);if(!r.c2){r.c2=V(clamp(e.x+sx*6.4,-8.8,8.8),2.3,z*clamp(Math.abs(e.z)+3.4,6,16.5));r.lk=B.clone().lerp(e,.3)}cam.fov=cam.aspect<.8?50:38;r.lk.lerp(B.clone().setY(B.y*.6).lerp(e,r.t<r.bt?.4:.12),1-Math.exp(-12*dt));cam.position.copy(r.c2);cam.lookAt(r.lk)}
 cam.updateProjectionMatrix();cam.updateMatrixWorld();cheer(dt)}
function hawkOff(){if($('hawk').hidden)return;$('hawk').hidden=true;hk.visible=hkR.visible=false;for(const p of[me,ai])if(p)p.root.visible=true;for(const m of marks)m.visible=true;for(const m of[land,ring])m.visible=true;g.snap=1}
function view(dt){if(g.mode=='hawk')return hawkView();if(g.mode=='replay'&&g.rv)return replayView(dt);replayOff();hawkOff();const h=g.mode=='menu',k=h?1:g.ts;if(h)heroStep(dt);else clocks();
 for(const p of[me,ai])if(p&&p.root.visible){p.look=!h&&ball.vis&&(ball.live||g.mode=='toss')?ball.p:h?null:(p==me?ai:me).pos.clone().setY(1.5);p.busy=!h&&(g.mode=='rally'&&!ball.over||g.mode=='toss'&&p!=who(g.serve)||g.mode=='ready'&&g.serve>=0&&p!=who(g.serve)&&g.set>.25);pose(p,dt*k)}if(['toss','rally','dead','final'].includes(g.mode)&&me&&ai&&dt>0)record();cheer(dt);
 const show=ball.vis&&!h;bm.visible=halo.visible=show;bm.position.copy(ball.p);halo.position.copy(ball.p);if(show&&ball.live)hist.unshift(ball.p.clone());if(hist.length>26)hist.length=26;tail.c.set(ball.by?'#f0ea3a':'#d8ff5a');show&&ball.live?tail.set(hist,u=>.13*(1-u)+.015,u=>.85*(1-u)):tail.m.visible=false;
 for(const p of puffs){p.t+=dt;p.m.material.opacity=Math.max(0,.16*(1-p.t/.5));if(p.t<.5){p.m.position.addScaledVector(p.v,dt);p.m.scale.set(1+p.t*5,.5+p.t*2.5,1+p.t*5)}}
 const pl=g.plan,on=g.mode=='rally'&&ball.by==1&&!ball.over&&pl;land.position.y=ring.position.y=-5;tossR.visible=g.mode=='toss'&&!g.serve;
 if(on){if(pl.first&&!ball.b)land.position.set(pl.first.x,.025,pl.first.z);const o=pl.t-g.time-TUNE.ideal;ring.position.set(me.pos.x,.02,me.pos.z);ring.scale.setScalar(clamp(.62+Math.max(0,o)*1.7,.62,2.6));ring.material.color.set(Math.abs(o)<.17*DIFF[cfg.diff].win?'#58e07a':'#fffaf0');ring.material.opacity=g.pend?.15:.95}
 if(tossR.visible){tossR.position.copy(ball.p);tossR.quaternion.copy(cam.quaternion);const o=Math.abs(g.t-TUNE.apex);tossR.scale.setScalar(1+o*4);tossR.material.color.set(o<.1*DIFF[cfg.diff].win?'#58e07a':'#fffaf0')}
 const rd=g.mode=='ready'||g.mode=='toss'&&g.serve;zone.visible=g.mode=='ready'&&!g.serve;if(zone.visible){const d=deuce()?1:-1;zone.position.set(d*(W/2+.07),.02,12.18)}if(rd){walk.position.set(g.home[0].x,.022,g.home[0].z);g.walkT=0}else{g.walkT=(g.walkT||0)-dt;if(g.walkT<0)walk.position.y=-5}if(msgT>0&&(msgT-=dt)<=0)$('msg').classList.remove('on');
 if(h){const w=cam.aspect>.8,a=demo?.back?0:Math.PI;cam.position.set(w?1.1:0,1.5,demo&&!w?14.2:w?13.4:15.6);cam.lookAt(w?1.1:0,demo&&!w?.55:w?.95:-.42,8);drawPreview(1)}
 else{$('st').firstChild.style.transform='scaleX('+me.st.toFixed(3)+')';drawEn();const[a,b]=camGoal(),e=1-Math.exp(-2.6*dt);if(g.snap){cp.copy(a);cl.copy(b);g.snap=0}cp.lerp(a,e);cl.lerp(b,e);cam.position.copy(cp);cam.lookAt(cl);cam.updateMatrixWorld();drawPreview(dt)}}
/* 首页与动作演示 */
const SHOW=['fhTop','bhTop','fhFlat','bhSlice','fhSlice','fhDrop','fhLob','fhVol','serve','smash'];let demo=null;
function heroStep(dt){if(!me)return;heroA+=dt*.62;const o=demo?-1:0,nm=demo?demo.k:SHOW[Math.floor(heroA/2.4)%SHOW.length],t=heroA%2.4-1.35,n=nm=='bhTop'&&me.P.one?'bhOne':nm;me.side=n[0]=='b'?-1:1;me.root.rotation.y=demo?.back?Math.PI:demo?.45:.35+Math.sin(heroA*.35)*.3;me.stroke=t<.78?{k:n,t}:null}
function size(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=cam.aspect<.5?54:cam.aspect<.8?50:42;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
let last=0;function frame(t){const dt=Math.min((t-last)/1000||0,.05);last=t;if(ptr)ptr.f=(ptr.f||0)+1;if(!g.paused&&me){if(g.mode!='menu'&&g.mode!='over'){const q=dt*tempo(dt),n=Math.max(1,Math.ceil(q*120));for(let i=0;i<n;i++)step(q/n)}view(dt)}renderer.render(scene,cam);requestAnimationFrame(frame)}
/* 对手也有装备：越强的对手，球拍和球鞋越好，外观跟着换 */
function aiKit(P){const u=clamp((cfg.skill-.25)/.5,0,1),b=Math.round(18*u),i=k=>{let j=0;GEAR[k].forEach((o,n)=>{if(!o.on&&o.b<=b+1&&o.b>=GEAR[k][j].b)j=n});return j};return{...P,hit:b,mv:b,gr:GEAR.r[i('r')],gs:GEAR.s[i('s')]}}
function cast(){for(const p of[me,ai])if(p)scene.remove(p.root);const w=venue.s=='grass';me=person(equip(PLAYERS[cfg.me],venue.s),-1,w);ai=person(aiKit(PLAYERS[cfg.opp]),1,w)}
/* 开赛：加载时给出提示，失败了能重试，不会点了没反应 */
let starting=false;
async function startMatch(c,saved){if(starting)return;starting=true;try{await openMatch(c,saved)}catch(e){console.error(e);if(g.mode!='menu'||$('hud').hidden==false){$('hud').hidden=true;g.mode='menu'}if(SCR.every(i=>$(i).hidden))show('home');oops((e.message||'比赛没能开始')+'。点这里重试',()=>startMatch(c,saved))}finally{starting=false}}
async function openMatch(c,saved){g.hawk=null;cfg={...cfg,cap:11,...c};cfg.sex=PLAYERS[cfg.me].sex;demo=null;busy(true);await Promise.all([loadHuman(PLAYERS[cfg.me].mdl),loadHuman(PLAYERS[cfg.opp].mdl)]);busy(false);g.snap=1;setVenue(cfg.ven,cfg.cap);for(const m of marks)m.position.y=-5;cast();M=saved?.M||Score.make(cfg.fmt,Math.random()<.5?0:1);g.st=saved?.st||newStats();setBody(saved);g.fault=0;g.paused=false;$('msg').classList.remove('on');$('kinds').dataset.m='';show('');$('hud').hidden=false;ready();me.pos.copy(g.home[0]);ai.pos.copy(g.home[1]);if(!saved)say(who(g.serve).P.name.split('·').pop()+'先发球',venue.city+'　'+surf.n+'　'+FMT[cfg.fmt],1.8);save()}
