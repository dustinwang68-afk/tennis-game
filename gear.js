'use strict';
/* ===== 装备：球拍加力量，球鞋加移动。b 为基础加成，on 为某种场地的额外加成 ===== */
const GEAR={
 r:[{n:'起步者',b:0,p:0,fr:'#16181d',ac:'#d7ee3a',d:'随队发的练习拍'},
  {n:'疾风 100',b:4,p:300,fr:'#f1efe8',ac:'#2f7fc4',d:'拍面大，借力轻松'},
  {n:'重锤 98',b:8,p:900,fr:'#8c1f2b',ac:'#f0b429',d:'拍头偏重，底线更有分量'},
  {n:'雷霆专业版',b:12,p:2000,fr:'#1d3f8f',ac:'#ff6a3d',d:'高刚性碳框，击球更干脆'},
  {n:'冠军之心',b:16,p:4200,fr:'#c79a3a',ac:'#7a1f2b',d:'顶级重炮，发球和正手都更快'}],
 s:[{n:'训练鞋',b:0,p:0,c:'#ffffff',d:'普通训练鞋'},
  {n:'轻羽',b:4,p:300,c:'#bfe3f2',d:'鞋身轻，启动更快'},
  {n:'红土之爪',b:7,p:900,c:'#f08a5a',on:'clay',d:'人字纹大底，红土上再加 5'},
  {n:'草地飞人',b:7,p:900,c:'#9ad08a',on:'grass',d:'颗粒大底，草地上再加 5'},
  {n:'闪电',b:12,p:2000,c:'#ffd84a',d:'回弹中底，变向更灵活'},
  {n:'王者之翼',b:16,p:4200,c:'#c9b6ff',d:'全场跑动最快的一双'}]};
const gearBonus=(k,i,s)=>GEAR[k][i].b+(GEAR[k][i].on&&GEAR[k][i].on==s?5:0);
let bag=store.get('gear',null);
if(!bag){const p=store.get('pts',{}),n=Object.values({...p.m}).concat(Object.values({...p.f})).reduce((a,b)=>a+b,0);bag={coins:200+n,own:{r:[0],s:[0]},r:0,s:0};store.set('gear',bag)}
const saveBag=()=>store.set('gear',bag);
/* 给球员套上装备：hit 力量加成，mv 移动加成 */
const equip=(P,s)=>({...P,hit:gearBonus('r',bag.r,s),mv:gearBonus('s',bag.s,s),gr:GEAR.r[bag.r],gs:GEAR.s[bag.s]});
const gearIcon=(k,o)=>k=='r'?`<svg viewBox="0 0 64 64"><ellipse cx="39" cy="24" rx="15" ry="19" transform="rotate(35 39 24)" fill="#fff" stroke="${o.fr}" stroke-width="4.5"/><path d="M30 14l20 17M27 21l19 16M36 9l15 13M49 14L32 38M42 10L27 31M52 21L38 41" stroke="#b9b4a6" stroke-width="1"/><path d="M27 38l-6 9M33 42l-12 5" stroke="${o.fr}" stroke-width="3.5"/><path d="M21 47L9 61" stroke="${o.ac}" stroke-width="6.5" stroke-linecap="round"/></svg>`
 :`<svg viewBox="0 0 64 64"><path d="M7 25c5 4 12 4 16-3l5-3c4 9 12 15 22 17 6 1 9 4 9 10H7z" fill="${o.c}" stroke="#123c33" stroke-width="2.5" stroke-linejoin="round"/><path d="M5 46h55v5a3 3 0 0 1-3 3H9a4 4 0 0 1-4-4z" fill="#123c33"/><path d="M30 26l6-4M34 31l6-4M39 35l5-4" stroke="#123c33" stroke-width="2.5" stroke-linecap="round"/></svg>`;
