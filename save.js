'use strict';
/* ===== 存档备份：把进度压成一串存档码，换手机或清缓存后可以恢复 ===== */
const SKEYS=['pick','tour','m','titles','ttr','pts','ped','rank','gear','fit','rec','stance','pace','slo','rpf','mute','assist'];
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pipe=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
const sumOf=s=>{let a=2166136261;for(let i=0;i<s.length;i++)a=Math.imul(a^s.charCodeAt(i),16777619)>>>0;return a.toString(36).padStart(7,'0')};
/* 世界排名数据最大：每位球员每站一个字符 */
function packRank(R){const o={};for(const x of'mf'){const q=R?.[x];if(!q?.t)return null;const K=keys(x),y0=Math.max(...K.map(k=>q.ed?.[k]||0)),t={};for(const i in q.t)t[i]=K.map(k=>{const n=q.t[i][k];return n==null?'.':n<0?'a':n}).join('');o[x]={k:K.join(' '),y:y0,e:K.map(k=>Math.min(9,y0-(q.ed?.[k]??y0))).join(''),t}}return o}
function openRankPack(o){const R={};for(const x of'mf'){const K=o[x].k.split(' '),t={},ed={};K.forEach((k,j)=>ed[k]=o[x].y-+o[x].e[j]);for(const i in o[x].t){t[i]={};[...o[x].t[i]].forEach((c,j)=>{if(c!='.')t[i][K[j]]=c=='a'?-1:+c})}R[x]={t,p:null,ed}}return R}
async function exportCode(){const d={v:1,at:Date.now(),s:{}};for(const k of SKEYS){const v=store.get(k,null);if(v!=null)d.s[k]=k=='rank'?packRank(v):v}
 const raw=new TextEncoder().encode(JSON.stringify(d));let body;if(window.CompressionStream)body='1'+b64(await pipe(raw,new CompressionStream('deflate-raw')));else body='0'+b64(raw);return'ZSF'+body+'.'+sumOf(body)}
/* 只接受数字、开关和简单的英文编号，别人发来的存档码里夹带不了别的东西 */
const clean=(v,n=0)=>{if(n>9)throw 0;if(v===null||typeof v=='boolean')return v;if(typeof v=='number'){if(!isFinite(v))throw 0;return v}if(typeof v=='string'){if(!/^[\w.\- ]{0,900}$/.test(v))throw 0;return v}if(Array.isArray(v))return v.map(q=>clean(q,n+1));if(typeof v=='object'){const o={};for(const k in v){if(!/^[\w.\-]{1,40}$/.test(k)||k=='__proto__')throw 0;o[k]=clean(v[k],n+1)}return o}throw 0};
async function readCode(t){const s=t.replace(/\s+/g,''),i=s.indexOf('ZSF'),m=/^ZSF([01][\w\-]+)\.(\w{6,7})/.exec(i<0?'':s.slice(i));if(!m)throw Error(i<0?'这不是存档码，请完整粘贴以 ZSF 开头的那一整段':'存档码不完整，可能复制时被截断了');if(sumOf(m[1])!=m[2])throw Error('存档码不完整，可能复制时被截断了');
 if(m[1][0]=='1'&&!window.DecompressionStream)throw Error('这个浏览器太旧，读不了存档码，请先更新系统或换个浏览器');
 let d;try{let u=unb(m[1].slice(1));if(m[1][0]=='1')u=await pipe(u,new DecompressionStream('deflate-raw'));d=clean(JSON.parse(new TextDecoder().decode(u)))}catch{throw Error('存档码内容读不出来')}
 const S=d.s||{},ok=i=>Number.isInteger(i)&&!!PLAYERS[i];if(d.v!==1)throw Error('存档码来自更新的版本，请先刷新游戏');
 if(S.pick&&(!ok(S.pick.me)||!ok(S.pick.opp)||!VEN[S.pick.ven]||!STAR[S.pick.sex]))delete S.pick;if(S.tour&&(!LV[S.tour.lv]||!VEN[S.tour.ven]||!ok(S.tour.me)||!Array.isArray(S.tour.opps)||!S.tour.opps.every(ok)))delete S.tour;if(S.m&&(!S.m.cfg||!S.m.M||!ok(S.m.cfg.me)||!ok(S.m.cfg.opp)||!VEN[S.m.cfg.ven]||S.m.cfg.tour&&!S.tour))delete S.m;
 if(S.gear&&!(Number.isFinite(S.gear.coins)&&GEAR.r[S.gear.r]&&GEAR.s[S.gear.s]&&['r','s'].every(k=>Array.isArray(S.gear.own?.[k]))))delete S.gear;if(S.rank)try{S.rank=openRankPack(S.rank)}catch{delete S.rank}return d}
const brief=S=>{const p=x=>Object.values(S.pts?.[x]||{}).reduce((a,b)=>a+(+b||0),0),n=Object.values(S.titles||{}).reduce((a,b)=>a+(+b||0),0);return`男子 ${p('m')} 分，女子 ${p('f')} 分，${n} 冠，${S.gear?.coins??0} 金币`};
const nowBrief=()=>brief(Object.fromEntries(['pts','titles','gear'].map(k=>[k,store.get(k,undefined)])));
const dstr=t=>{const d=new Date(t);return`${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};
async function applySave(d,undo){if(!undo)store.set('bak',await exportCode());for(const k of SKEYS){if(d.s[k]==null)try{localStorage.removeItem('clay10-'+k)}catch{}else store.set(k,d.s[k])}store.set('bkt',Date.now());location.reload()}
/* ----- 存档页 ----- */
let code='',inc=null;const bkAge=()=>{const t=store.get('bkt',0);return t?(Date.now()-t)/864e5:1e9},needBk=()=>store.get('rec',[0,0]).reduce((a,b)=>a+b,0)>=5&&bkAge()>7;
const smsg=(id,t,bad)=>{$(id).textContent=t;$(id).className='note'+(bad?' bad':'')};
async function openSave(){inc=null;$('sin').value='';$('sok').hidden=true;smsg('sm1','');smsg('sm2','');show('save');$('sinfo').textContent=nowBrief();const t=store.get('bkt',0);$('slast').textContent=t?'上次备份：'+dstr(t):'还没有备份过';$('sundo').hidden=!store.get('bak',null);code=await exportCode();$('sout').value=code}
function selAll(){const o=$('sout');o.focus();o.select();o.setSelectionRange(0,o.value.length)}
$('scopy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch{selAll();try{ok=document.execCommand('copy')}catch{}}if(ok){store.set('bkt',Date.now());$('slast').textContent='上次备份：'+dstr(Date.now());smsg('sm1','已复制。粘贴到备忘录或发给自己保存。')}else{selAll();smsg('sm1','没能自动复制，存档码已选中，请长按手动复制。',1)}};
$('sfile').onclick=async()=>{const d=new Date,n=`zhishengfen-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.txt`,f=new File([code],n,{type:'text/plain'});let done=false;
 if(navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});done=true}catch(e){if(e.name=='AbortError')return}if(!done){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}store.set('bkt',Date.now());$('slast').textContent='上次备份：'+dstr(Date.now());smsg('sm1','已导出存档文件 '+n)};
async function check(t){inc=null;$('sok').hidden=true;if(!t.trim())return smsg('sm2','先把存档码粘贴到上面，或者选择存档文件。',1);try{inc=await readCode(t);smsg('sm2',`${dstr(inc.at)}的存档：${brief(inc.s)}。恢复后会替换这台手机现在的进度（${nowBrief()}）。`);$('sok').hidden=false}catch(e){smsg('sm2',e.message||'读不出来',1)}}
$('sread').onclick=()=>check($('sin').value);$('spick').onclick=()=>$('sf').click();$('sf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>3e5)return smsg('sm2','这个文件太大，不是存档文件。',1);const t=await f.text();$('sin').value=t.trim();check(t)};
$('sok').onclick=()=>inc&&applySave(inc);$('sundo').onclick=async()=>{const b=store.get('bak',null);if(!b)return;try{const d=await readCode(b);store.set('bak',null);applySave(d,1)}catch(e){smsg('sm2','撤销失败：'+e.message,1)}};
try{navigator.storage?.persist?.().catch(()=>{})}catch{}
