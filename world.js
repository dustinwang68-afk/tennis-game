'use strict';
/* ===== 场馆 ===== */
const $=i=>document.getElementById(i),T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random());
const W=4.115,L=11.885,BOX=6.4,netH=x=>.914+.156*Math.min(1,Math.abs(x)/5.5);
const canvas=$('c'),renderer=new T3.WebGLRenderer({canvas,antialias:true});
renderer.shadowMap.enabled=true;renderer.toneMapping=T3.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.type=T3.PCFSoftShadowMap;
const scene=new T3.Scene(),cam=new T3.PerspectiveCamera(50,1,.1,220);scene.background=new T3.Color();scene.fog=new T3.Fog('#fff',48,125);
const hemi=new T3.HemisphereLight('#fff','#999',1.7);scene.add(hemi);
const sun=new T3.DirectionalLight('#fff',2.6);sun.position.set(-16,19,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-15,right:15,top:19,bottom:-19,far:60});sun.shadow.bias=-.0008;scene.add(sun);
const mat=(c,o)=>new T3.MeshStandardMaterial({color:c,roughness:.9,...o});
const add=(g,m,x,y,z,p=scene,sh=true)=>{const o=new T3.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;p.add(o);return o};
const bx=(w,h,d)=>new T3.BoxGeometry(w,h,d);
const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;return t};
const ground=add(new T3.PlaneGeometry(21,42),new T3.MeshStandardMaterial({roughness:1}),0,0,0,scene,false);ground.rotation.x=-Math.PI/2;
const lawn=add(new T3.PlaneGeometry(260,260),mat('#5f8f55'),0,-.03,0,scene,false);lawn.rotation.x=-Math.PI/2;
const chalk=new T3.MeshStandardMaterial({color:'#fffdf6',roughness:1});
{const ln=(w,d,x,z)=>add(bx(w,.012,d),chalk,x,.006,z,scene,false);
 for(const s of[-1,1]){ln(.07,L*2,s*W,0);ln(.07,L*2,s*5.485,0);ln(11.04,.11,0,s*L);ln(W*2,.07,0,s*BOX);ln(.07,.25,0,s*(L-.15))}ln(.07,BOX*2,0,0);
 // 球网：中间低、两端高
 const t=paint(64,64,x=>{x.strokeStyle='#10241f';x.lineWidth=5;x.strokeRect(0,0,64,64)});t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(90,8);
 const sag=(g,y0)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const f=p.getY(i)+y0;p.setY(i,f*netH(p.getX(i)))}return g};
 add(sag(new T3.PlaneGeometry(12.6,1,20,1),.5),new T3.MeshBasicMaterial({map:t,transparent:true,side:T3.DoubleSide,opacity:.75}),0,0,0,scene,false);
 add(sag(new T3.BoxGeometry(12.6,.08,.04,20,1,1),.96),chalk,0,0,0);add(bx(.06,.9,.03),chalk,0,.45,.01);
 for(const s of[-1,1])add(new T3.CylinderGeometry(.06,.06,1.16,10),mat('#26302e'),s*6.3,.58,0)}
const wallM=mat('#174a3f'),signM=new T3.MeshStandardMaterial({roughness:.9});
add(bx(21,1.3,.2),[wallM,wallM,wallM,wallM,signM,wallM],0,.65,-20);for(const s of[-1,1])add(bx(.2,1.3,41),wallM,s*10.5,.65,.5);
/* 看台：座椅贴图 + 真人观众贴片 */
const rowsM=[],bigM=[];
const crowd={sets:[],up:0},seatM=mat('#33445e'),stepM=mat('#8d9097'),mTex=f=>{const t=new T3.TextureLoader().load('m/'+f);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;return t};
{const spots=[],row=(x,y,z,w,d,side,rr)=>{rowsM.push([add(bx(side?d:w,.16,side?w:d),stepM,x,y-.08,z,scene,false),rr]);const s=add(bx(side?.12:w,.5,side?w:.12),seatM,x+(side?side*.5:0),y+.3,z-(side?0:.5),scene,false);s.castShadow=false;rowsM.push([s,rr])};
 for(let r=0;r<15;r++){const y=1.5+r*.62+(r>7?1.1:0),z=-20.9-r*1.08-(r>7?.9:0),w=30+r*2;row(0,y,z,w,1.1,0,r);for(let x=-w/2+.6;x<w/2;x+=.68)if(Math.random()<.9&&Math.abs(Math.abs(x)-6.6)>.55)spots.push([x+rnd(-.08,.08),y,z+.12,0,r])}
 for(const s of[-1,1])for(let r=0;r<11;r++){const y=1.5+r*.62+(r>7?1.1:0),X=s*(11.3+r*1.08+(r>7?.9:0));row(X,y,-2,42,1.1,s,r*1.36);for(let z=-22;z<16;z+=.68)if(Math.random()<.88)spots.push([X-s*.12,y,z,-s*1.1,r*1.36])}
 bigM.push([add(bx(48,1.1,.3),wallM,0,7.3,-29.9),9],[add(bx(60,14,.6),mat('#1d2430'),0,8,-39.5,scene,false),14]);
 const T=mTex('crowd.png'),N=12,o=new T3.Object3D(),g=Array.from({length:N},()=>[]);for(const q of spots)g[Math.random()*N|0].push(q);
 g.forEach((L_,k)=>{L_.sort((a,b)=>a[4]-b[4]);const G=new T3.PlaneGeometry(.84,1.12);const u=G.attributes.uv;for(let i=0;i<4;i++)u.setX(i,(k+u.getX(i)*.98+.01)/N);const m=new T3.InstancedMesh(G,new T3.MeshLambertMaterial({map:T,alphaTest:.5,emissive:'#fff',emissiveMap:T,emissiveIntensity:.16}),L_.length),c=new T3.Color();
  L_.forEach(([x,y,z,ry],i)=>{o.position.set(x,y+.56,z);o.rotation.set(0,ry,0);o.scale.setScalar(rnd(.92,1.05));o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.setScalar(rnd(.62,1)))});scene.add(m);m.frustumCulled=false;crowd.sets.push([m,L_])});
 // 司线员与主裁
 const J=mTex('judge.png');[[-7.6,-18.9],[-3.2,-19.2],[3.4,-19.2],[7.8,-18.9]].forEach(([x,z],k)=>{const G=new T3.PlaneGeometry(1,2),u=G.attributes.uv;for(let i=0;i<4;i++)u.setX(i,(k%2+u.getX(i))/2);const m=add(G,new T3.MeshLambertMaterial({map:J,alphaTest:.5}),x,1,z);m.receiveShadow=false});
 const w=mat('#e9e6dc'),h=new T3.Group();h.position.set(-8.2,0,0);h.rotation.y=.5;scene.add(h);for(const a of[-.35,.35])for(const b of[-.35,.35])add(bx(.05,1.7,.05),w,a,.85,b,h);add(bx(.8,.06,.8),w,0,1.7,0,h);add(bx(.8,.8,.06),w,0,2.1,-.36,h);{const G=new T3.PlaneGeometry(.84,1.12),u=G.attributes.uv;for(let i=0;i<4;i++)u.setX(i,(5+u.getX(i))/12);const m=add(G,new T3.MeshLambertMaterial({map:T,alphaTest:.5}),0,2.25,.1,h);m.receiveShadow=false}}
const cO=new T3.Object3D();function cheer(dt){if(crowd.up<=0)return;crowd.up-=dt;const k=clamp(crowd.up,0,1),t=performance.now()/95;crowd.sets.forEach(([m,S],n)=>{if(n%3)return;S.forEach(([x,y,z,ry],i)=>{cO.position.set(x,y+.56+Math.abs(Math.sin(t+i))*.22*k,z);cO.rotation.set(0,ry,0);cO.updateMatrix();m.setMatrixAt(i,cO.matrix)});m.instanceMatrix.needsUpdate=true})}
// 远景：绘制的树线与城市天际线，小场馆看台矮，会露出来
const backs={tree:new T3.Group(),city:new T3.Group()},lamps=new T3.Group();for(const k in backs)scene.add(backs[k]);scene.add(lamps);
{const T=paint(2048,512,(x,w,h)=>{x.clearRect(0,0,w,h);const layer=(base,amp,cols,n,s)=>{for(let i=0;i<n;i++){const X=Math.random()*w,top=base-amp*(.5+.28*Math.sin(X/97+base)+.22*Math.sin(X/31+base*2)),Y=top+Math.random()**1.4*(h-top);x.fillStyle=cols[Math.min(cols.length-1,((Y-top)/(h-top)*2.2+Math.random()*.7)*cols.length/2|0)];x.beginPath();x.ellipse(X,Y,s*rnd(.5,1.3),s*rnd(.4,1),rnd(0,3),0,7);x.fill()}};
  layer(250,120,['#8fae9c','#83a392','#7b9b8a'],5200,11);layer(320,150,['#6f9163','#5c8054','#4d7049','#3f5f40'],9000,9);layer(400,150,['#567d42','#466b38','#385a30','#2b4827'],9000,8)});T.wrapS=T3.RepeatWrapping;T.repeat.x=1;
 const m=new T3.MeshBasicMaterial({map:T,transparent:true,fog:false});for(const[x,z,ry]of[[0,-52,0],[-46,-10,Math.PI/2],[46,-10,-Math.PI/2]]){const o=add(new T3.PlaneGeometry(105,21),m,x,8.2,z,backs.tree,false);o.rotation.y=ry;o.castShadow=o.receiveShadow=false}backs.tree.userData.m=m;
 const win=paint(64,128,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let a=4;a<60;a+=10)for(let b=4;b<124;b+=9)if(Math.random()<.55){x.fillStyle=Math.random()<.7?'#ffd98a':'#cfe4ff';x.fillRect(a,b,5,5)}}),glass=paint(64,128,(x,w,h)=>{x.fillStyle='#c3ced6';x.fillRect(0,0,w,h);for(let b=3;b<h;b+=8)for(let a=3;a<w;a+=8){x.fillStyle=['#7d93a5','#8ba0b0','#6d8496'][Math.random()*3|0];x.fillRect(a,b,6,5)}});
 const M=['#b9c4cc','#d2d6d6','#9fb0bd'].map(c=>mat(c,{map:glass,emissive:'#fff',emissiveMap:win,emissiveIntensity:0}));backs.city.userData.M=M;
 for(let i=0;i<34;i++){const H=rnd(9,25),w=rnd(3,5.5);add(bx(w,H,4),M[i%3],-62+i*3.8+rnd(-1,1),H/2,-54-rnd(0,18),backs.city,false).castShadow=false}
 for(const x of[-13,13]){add(new T3.CylinderGeometry(.18,.25,15,8),mat('#39445f'),x,7.5,-31,lamps,false);for(let i=0;i<6;i++)add(new T3.SphereGeometry(.42,10,8),new T3.MeshBasicMaterial({color:'#fffbe6',fog:false}),x-1+(i%3),14.6+(i>2),-30.6,lamps,false)}}
const soft=(c,k=.72)=>{const o=new T3.Color(c),h={};o.getHSL(h);return'#'+o.setHSL(h.h,h.s*k,h.l*.9).getHexString()};
let venue=VEN.par,surf=SURF.clay;
function setVenue(id,cap=11){venue=VEN[id];for(const[m,q]of rowsM)m.visible=q<cap;for(const[m,q]of bigM)m.visible=cap>q||!!venue.indoor;for(const[m,S]of crowd.sets)m.count=S.filter(s=>s[4]<cap).length;surf=SURF[venue.s];const n=!!venue.night;
 scene.background.set(venue.sky);scene.fog.color.set(venue.sky);wallM.color.set(venue.wall);lamps.visible=n&&!venue.indoor;
 for(const k in backs)backs[k].visible=!venue.indoor&&(k=='city'?venue.back=='city':venue.back!='city');backs.tree.userData.m.color.set(n?'#33414f':'#fff');for(const m of backs.city.userData.M)m.emissiveIntensity=n?.9:0;
 hemi.color.set(n?'#b9c8ff':'#e6f3f6');hemi.groundColor.set(venue.out);hemi.intensity=n?1.5:1.75;sun.color.set(n?'#e8f0ff':'#ffe6bd');sun.intensity=n?2.6:3;lawn.material.color.set(n?'#1b2a35':venue.back=='city'?'#8a9aa0':'#5f8f55');
 ground.material.map?.dispose();ground.material.map=paint(1024,2048,(x,w,h)=>{const X=m=>(m/21+.5)*w,Z=m=>(m/42+.5)*h;const sk=venue.s=='clay'?1.12:1;x.fillStyle=soft(venue.out,.66*sk*sk);x.fillRect(0,0,w,h);x.fillStyle=soft(venue.inn,venue.s=='clay'?.9:.72);x.fillRect(X(-5.485),Z(-L),X(5.485)-X(-5.485),Z(L)-Z(-L));
  if(venue.s=='grass'){for(let i=0;i<30;i++){x.fillStyle=i%2?'#ffffff14':'#00000012';x.fillRect(0,i*h/30,w,h/30)}for(const s of[-1,1])for(let i=0;i<900;i++){x.fillStyle='#b59a5f38';x.beginPath();x.arc(X(gauss()*1.7),Z(s*(L+.25)+gauss()*.42),rnd(4,15),0,7);x.fill()}}
  const c=venue.s=='hard'?.05:.2;for(let i=0;i<9000;i++){x.fillStyle=`rgba(${Math.random()<.5?'255,220,190':'60,20,5'},${c*Math.random()})`;x.fillRect(Math.random()*w,Math.random()*h,rnd(1,venue.s=='clay'?22:4),rnd(1,3))}
  x.fillStyle='#ffffff40';x.font=`800 ${w*.075}px "PingFang SC","Noto Sans SC",sans-serif`;x.textAlign='center';x.textBaseline='middle';for(const s of[-1,1]){x.save();x.translate(w/2,Z(s*15.6));if(s<0)x.rotate(Math.PI);x.fillText(venue.city.split('').join('  '),0,0);x.restore()}
  const q=x.createRadialGradient(w/2,h/2,h*.18,w/2,h/2,h*.62);q.addColorStop(0,'#0000');q.addColorStop(1,'#00000055');x.fillStyle=q;x.fillRect(0,0,w,h)});ground.material.needsUpdate=true;seatM.color.set(venue.wall).lerp(new T3.Color('#1c2433'),.45);
 signM.map?.dispose();signM.map=paint(2048,128,(x,w,h)=>{x.fillStyle=venue.wall;x.fillRect(0,0,w,h);x.fillStyle='#fffaf0';x.font='800 72px "PingFang SC","Noto Sans SC",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(venue.city,w*.25,66);x.fillText(surf.n,w*.75,66)});signM.needsUpdate=true}
