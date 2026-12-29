'use strict';
/* ===== 球员、场地、赛事、球路、计分。改数值主要看这个文件 ===== */
const PLAYERS=[
 {name:'林骁',tag:'全面型防守反击',img:'p0.jpg',pow:72,ctl:84,spd:90,spin:76,srv:72,bh:.9,net:.15,drop:.08,one:false,look:{hair:'#2b272c',ht:3,shirt:'#23232a',shorts:'#f4efe6',smile:1}},
 {name:'马库斯·科尔',tag:'重炮发球手',img:'p1.jpg',pow:92,ctl:68,spd:76,spin:66,srv:95,bh:.6,net:.25,drop:.04,one:false,look:{hair:'#231d1b',ht:1,shirt:'#22304f',shorts:'#e9b13b',beard:.45,ring:1,smile:1}},
 {name:'埃里克·林德',tag:'发球上网型',img:'p2.jpg',pow:78,ctl:80,spd:78,spin:64,srv:87,bh:.7,net:.6,drop:.1,one:true,look:{hair:'#dcae6c',ht:2,shirt:'#2b2e38',shorts:'#58a7c9',smile:0}},
 {name:'迭戈·莫雷诺',tag:'红土强力上旋',img:'p3.jpg',pow:81,ctl:75,spd:84,spin:95,srv:70,bh:.72,net:.05,drop:.12,one:false,look:{hair:'#3d2a20',ht:2,shirt:'#7a6a5b',shorts:'#f4efe6',beard:.75,smile:1}},
 {name:'罗宾·韦',tag:'资格赛突围',img:null,pow:68,ctl:68,spd:74,spin:68,srv:66,bh:.65,net:.12,drop:.05,one:false,look:{hair:'#6b4530',ht:4,shirt:'#c8452f',shorts:'#22304f',smile:0}}];
PLAYERS.forEach((p,i)=>p.id=i);
const SURF={hard:{n:'硬地',e:1,h:1,run:1,grip:13,txt:'弹跳规则，速度中等'},clay:{n:'红土',e:1.1,h:.84,run:.98,grip:8,txt:'球慢、弹得高，能滑步'},grass:{n:'草地',e:.8,h:1.1,run:.97,grip:10,txt:'球快、弹得低，切削更凶'}};
const VEN={
 mel:{city:'墨尔本',s:'hard',inn:'#2a68a6',out:'#4a8fbe',wall:'#1b4f8a',sky:'#8fd3f0',back:'city',far:'#8fb7c9'},
 par:{city:'巴黎',s:'clay',inn:'#b9562f',out:'#ad4d29',wall:'#174a3f',sky:'#a9d3dc',back:'tree',far:'#8fbdb6'},
 lon:{city:'伦敦',s:'grass',inn:'#5c8f47',out:'#4a7a3c',wall:'#1d4a34',sky:'#c6d8da',back:'tree',far:'#9bb8a8'},
 nyc:{city:'纽约',s:'hard',inn:'#29539a',out:'#346b50',wall:'#14264d',sky:'#141c3a',back:'city',far:'#26315c',night:true},
 sha:{city:'上海',s:'hard',inn:'#57468f',out:'#3b7d69',wall:'#3a2d6b',sky:'#f2b98c',back:'city',far:'#c98b86'},
 rom:{city:'罗马',s:'clay',inn:'#bb5a30',out:'#aa4e29',wall:'#7a2f22',sky:'#f0cf9a',back:'tree',far:'#c0a578'},
 mon:{city:'蒙特卡洛',s:'clay',inn:'#c1623c',out:'#b35634',wall:'#1f5f86',sky:'#9adcf0',back:'sea',far:'#7fa9a0'}};
const EVENTS=[{v:'mel',t:'大满贯',pts:2000},{v:'par',t:'大满贯',pts:2000},{v:'lon',t:'大满贯',pts:2000},{v:'nyc',t:'大满贯',pts:2000},{v:'mon',t:'大师赛',pts:1000},{v:'rom',t:'大师赛',pts:1000},{v:'sha',t:'大师赛',pts:1000}];
const ROUNDS=e=>e.pts>1000?['十六强','四分之一决赛','半决赛','决赛']:['四分之一决赛','半决赛','决赛'];
const FMT={bo3:'三盘两胜',one:'一盘定胜负',tb:'抢十'};
const PACE=[{n:'慢',k:.66},{n:'标准',k:.86},{n:'快',k:1.05}];
const DIFF=[{n:'轻松',win:1.45,ai:-.18},{n:'标准',win:1.1,ai:0},{n:'硬核',win:.85,ai:.15}];

/* 球路：G 下坠力（上旋大、切削小），T 基准飞行时间，fast 发力能缩短多少，e 弹跳，h 落地后保留的速度，net 过网余量，err 失误倍率 */
const SHOT={
 top:{n:'上旋',G:13.4,T:1.36,fast:.48,e:.8,h:.8,net:.46,err:.85},
 flat:{n:'平击',G:9.8,T:1.14,fast:.48,e:.68,h:.86,net:.27,err:1.2},
 slice:{n:'切削',G:7.6,T:1.5,fast:.3,e:.5,h:.72,net:.33,err:.8},
 drop:{n:'小球',G:8.6,T:1.5,fast:.1,e:.42,h:.36,net:.32,err:1},
 lob:{n:'高吊',G:10.5,T:2.15,fast:.15,e:.74,h:.6,net:.4,err:.9},
 volley:{n:'截击',G:8.6,T:1.2,fast:.36,e:.52,h:.7,net:.36,err:.95},
 smash:{n:'高压',G:9.8,T:.98,fast:.36,e:.76,h:.9,net:.34,err:1}};
const SERVE={
 flat:{n:'平击',G:9.8,T:.8,fast:.3,e:.72,h:.88,ax:0,side:0,sig:[.13,.52]},
 slice:{n:'侧旋',G:10.5,T:.92,fast:.3,e:.56,h:.8,ax:4.6,side:1.6,sig:[.12,.34]},
 kick:{n:'上旋',G:15.5,T:1.05,fast:.26,e:.9,h:.74,ax:-1.5,side:-2.2,sig:[.1,.2]}};

/* ----- 计分：局、盘、抢七、抢十 ----- */
const Score={
 make:(fmt,first)=>({fmt,sets:[],gm:[0,0],pt:[0,0],tb:fmt=='tb'?10:0,srv:first,tb0:first,won:[0,0],done:-1}),
 server:m=>m.tb?(((m.pt[0]+m.pt[1]+1)>>1)%2)^m.tb0:m.srv,
 point(m,w){const l=1-w,p=m.pt;p[w]++;
  if(m.tb){if(p[w]<m.tb||p[w]-p[l]<2)return'';if(m.fmt=='tb'){m.sets.push([...p]);m.won[w]++;m.done=w;return'match'}
   m.gm[w]++;m.srv=1-m.tb0;m.tb=0;return Score.set(m,w)}
  if(p[w]<4||p[w]-p[l]<2)return'';
  m.pt=[0,0];m.gm[w]++;m.srv=1-m.srv;const g=m.gm;
  if(g[w]>=6&&g[w]-g[l]>=2)return Score.set(m,w);
  if(g[0]==6&&g[1]==6){const last=m.fmt=='one'||m.won[0]+m.won[1]==2;m.tb=last?10:7;m.tb0=m.srv;return'tb'}return'game'},
 set(m,w){m.sets.push([...m.gm]);m.won[w]++;m.gm=[0,0];m.pt=[0,0];if(m.won[w]==(m.fmt=='one'?1:2)){m.done=w;return'match'}return'set'},
 text(m,i){const p=m.pt;if(m.tb)return''+p[i];if(p[0]>=3&&p[1]>=3)return p[i]>p[1-i]?'占先':'40';return['0','15','30','40'][p[i]]},
 stake(m){for(const w of[0,1]){const c=JSON.parse(JSON.stringify(m)),s=Score.server(m),r=Score.point(c,w);if(r=='match')return[w,'赛点'];if(r=='set')return[w,'盘点'];if(r&&!m.tb&&w!=s)return[w,'破发点']}return null}};
