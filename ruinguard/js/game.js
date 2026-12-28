/* Ruinguard by Shaurya */
window.createImageBitmap=undefined;
const DATA=D,$=i=>document.getElementById(i),T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);let R=12;
const rn=new T.WebGLRenderer({antialias:devicePixelRatio<2});rn.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.5:1.75));rn.outputEncoding=T.sRGBEncoding;rn.toneMapping=T.ACESFilmicToneMapping;rn.toneMappingExposure=.95;rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;document.body.prepend(rn.domElement);
const sc=new T.Scene();sc.background=new T.Color(0x0b1224);sc.fog=new T.Fog(0x0b1224,22,44);
const cam=new T.PerspectiveCamera(48,1,.1,100);
function size(){rn.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}onresize=size;size();
{const e=new T.Scene();e.background=new T.Color(0x56698f);const g=(c,x,y,z)=>{const m=new T.Mesh(new T.SphereGeometry(3),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);e.add(m)};g(0xffffff,0,10,4);g(0xff9a40,-9,2,0);g(0x88aaff,9,4,-6);sc.environment=new T.PMREMGenerator(rn).fromScene(e,.04).texture}
sc.add(new T.HemisphereLight(0x8fa8e0,0x2a1c14,.55));
const sun=new T.DirectionalLight(0xbfd0ff,1.5);sun.position.set(7,16,8);sun.castShadow=true;sun.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches?768:1024);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16});sun.shadow.bias=-.001;sc.add(sun);
const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d');c.fillStyle='#22242c';c.fillRect(0,0,512,512);
for(let y=0;y<8;y++)for(let x=-1;x<8;x++){const l=30+Math.random()*14;c.fillStyle=`hsl(220,10%,${l}%)`;c.fillRect(x*64+(y%2)*32+2,y*64+2,60,60);for(let i=0;i<50;i++){c.fillStyle=`rgba(0,0,0,${Math.random()*.25})`;c.fillRect(x*64+(y%2)*32+Math.random()*58,y*64+Math.random()*58,3,3)}}
const tx=new T.CanvasTexture(cv);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(7,7);tx.encoding=T.sRGBEncoding;
const fl=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({map:tx,roughness:.85}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
const ring=new T.Mesh(new T.RingGeometry(R+.4,R+.8,64),new T.MeshBasicMaterial({color:0x8a6a3a}));ring.rotation.x=-Math.PI/2;ring.position.y=.02;sc.add(ring);
const sm=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
const CH={knight:{cx:.045,base:0,hip:.3,knee:.16,sh:.66,sx:.15,el:.5,ax:()=>.175,head:.77,cape:-.085},
 orc:{cx:.03,base:.088,hip:.43,knee:.27,sh:.74,sx:.16,el:.58,ax:y=>y>.65?.18:.21,head:.85},
 angel:{cx:.1,base:.08,hip:.43,knee:.26,sh:.73,sx:.11,el:.57,ax:()=>.11,head:.85,wing:-.095}};
CH.wraith={cx:0,base:.045,hip:.4};CH.dragon={cx:0,base:-1,hip:.3};

function weights(k,x,y,z){
 if(k=='wraith'){const a=sm(.12,.19,Math.abs(x))*sm(.27,.36,y)*sm(.8,.7,y),n=sm(.76,.83,y),t=sm(.38,.55,y),r=sm(.4,.15,y);return[[x<0?3:4,a],[2,n*(1-a)],[1,t*(1-n)*(1-a)],[5,r*(1-a)],[0,(1-t)*(1-r)*(1-a)]]}
 if(k=='dragon'){const n=sm(.56,.68,y)*sm(-.02,.1,z),tl=sm(-.14,-.26,z),t2=sm(-.3,-.42,z),l=sm(.1,.17,Math.abs(x))*sm(.46,.34,y)*sm(-.04,.08,z),o=1-Math.max(n,tl,l);return[[2,n],[5,tl*(1-t2)],[6,tl*t2],[x<0?3:4,l*(1-n)],[1,o*sm(.2,.45,y)],[0,o*(1-sm(.2,.45,y))]]}const c=CH[k],dx=x-c.cx,s=dx<0?0:1;
  if(k=='knight'&&z<c.cape&&y<.7){const w=sm(.7,.5,y);return[[11,w],[1,1-w]]}
 if(k=='orc'&&x<-.2&&y>.24&&y<.55)return[[5,1]];
 if(k=='angel'&&((()=>{const u=Math.min(1,Math.max(0,((x+.43)*.43+(y-.23)*.27)/.2578));return z>-.09&&Math.hypot(x+.43-u*.43,y-.23-u*.27)<.075})()||(x<-.2&&y<.6&&z>-.095)))return[[5,1]];
 if(c.wing&&z<c.wing){const w=sm(.02,.09,Math.abs(dx));return[[11+s,w],[1,1-w]]}
 const a=sm(c.ax(y)-.025,c.ax(y)+.025,Math.abs(dx))*sm(.34,.4,y)*sm(c.sh+.12,c.sh+.04,y);
 let r;if(y<c.hip+.04){const l=sm(c.hip+.04,c.hip-.05,y),n=sm(c.knee+.035,c.knee-.035,y);r=[[7+s,l*(1-n)],[9+s,l*n],[0,1-l]]}
 else{const t=sm(c.hip,c.hip+.14,y),h=y>c.head-.02&&Math.abs(dx)<.13?sm(c.head-.02,c.head+.03,y):0;r=[[0,1-t],[1,t*(1-h)],[2,t*h]]}
 const f=sm(c.el+.035,c.el-.035,y);
 return[...r.map(([i,w])=>[i,w*(1-a)]),[3+s,a*(1-f)],[5+s,a*f]]}
function rigGeo(k,g,H){const p=g.attributes.position,c=CH[k],si=[],sw=[],idx=[],I=g.index;
 for(let i=0;i<p.count;i++){const w=weights(k,p.getX(i)/H,p.getY(i)/H,p.getZ(i)/H).filter(e=>e[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4),t=w.reduce((s,e)=>s+e[1],0);
  for(let j=0;j<4;j++){si.push(w[j]?w[j][0]:0);sw.push(w[j]?w[j][1]/t:0)}}
 for(let i=0;i<I.count;i+=3){if(k=='dragon'&&[0,1,2].every(j=>{const v=I.getX(i+j);return p.getY(v)/H>.91&&Math.abs(p.getX(v)/H)<.07}))continue;const t=[I.getX(i),I.getX(i+1),I.getX(i+2)];if(t.some(v=>p.getY(v)/H>c.base))idx.push(...t)}
 g.setIndex(idx);g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4))}
function skeleton(k,H){
 const X={wraith:[[0,.4,0,-1],[0,.5,0,0],[0,.8,0,1],[-.14,.68,0,1],[.14,.68,0,1],[0,.4,0,0]],dragon:[[0,.25,-.05,-1],[0,.4,.05,0],[0,.6,.14,1],[-.15,.36,.08,0],[.15,.36,.08,0],[0,.2,-.18,0],[0,.2,-.36,5]]}[k];
 if(X){const B=X.map(()=>new THREE.Bone());X.forEach(([a,b,d,p],i)=>{const q=p<0?[0,0,0]:X[p];B[i].position.set((a-q[0])*H,(b-q[1])*H,(d-q[2])*H);if(p>=0)B[p].add(B[i])});return B}const c=CH[k],x=c.cx,sx=c.sx;
 const J=[[x,c.hip,0,-1],[x,c.hip+.08,0,0],[x,c.head,0,1],[x-sx,c.sh,0,1],[x+sx,c.sh,0,1],[x-sx-.08,c.el,0,3],[x+sx+.08,c.el,0,4],[x-.09,c.hip,0,0],[x+.09,c.hip,0,0],[x-.11,c.knee,0,7],[x+.11,c.knee,0,8],[x-(c.wing?.05:0),.7,-.08,1],[x+.05,.7,-.08,1]];
 const B=J.map(()=>new THREE.Bone());J.forEach(([a,b,d,p],i)=>{const q=p<0?[0,0,0]:J[p];B[i].position.set((a-q[0])*H,(b-q[1])*H,(d-q[2])*H);if(p>=0)B[p].add(B[i])});return B}

function pose(k,B,t,m,wind,hit,die){if(!B)return;
 if(k!='wraith'&&k!='dragon'&&!CH[k])return;
 const u=hit>0?Math.sin(hit*Math.PI):0,q=Math.sin(t*3);
 if(k=='wraith'){B[0].position.y=.4*B.H+.25+q*.18;B[1].rotation.set(.12+.2*m-.25*wind+.4*u+die,q*.08,0);B[2].rotation.set(-.1+Math.sin(t*2)*.1,Math.sin(t*1.3)*.25,0);
  for(const[i,s]of[[3,-1],[4,1]])B[i].rotation.set(-1.5*wind-1.2*u+q*.15,0,s*(.2+Math.sin(t*4+s)*.15+.5*die));B[5].rotation.set(.15*m+Math.sin(t*5)*.09,0,Math.sin(t*3.7)*.08);return}
 if(k=='dragon'){B[0].position.y=.25*B.H+Math.abs(Math.sin(t*8))*.12*m;B[1].rotation.set(q*.04-.12*wind+.1*u,0,Math.sin(t*8)*.06*m);B[2].rotation.set(-.55*wind+.45*u+q*.07+.5*die,Math.sin(t*1.7)*.2*(1-wind),0);
  for(const[i,s]of[[3,1],[4,-1]])B[i].rotation.x=s*Math.sin(t*8)*.6*m-.5*wind;B[5].rotation.y=Math.sin(t*4)*.3;B[6].rotation.y=Math.sin(t*4-1)*.45;return}const s=Math.sin(t*10),c=CH[k],set=(i,x=0,y=0,z=0)=>B[i].rotation.set(x,y,z);
 const br=Math.sin(t*2.4)*.04,sw=hit>0?1-hit:0,arm=(hit>0?-2.5+sm(0,.6,sw)*2.2:-2.4*wind)*(k=='angel'?.45:1);
 B[0].position.y=c.hip*B.H+(k=='angel'?.35+Math.sin(t*2)*.2:Math.abs(Math.cos(t*10))*.07*m);
 set(0,0,s*.12*m);set(1,.14*m+br-.2*wind+(hit>0?.35*sw:0),-s*.18*m+(hit>0?.7-1.4*sw:.5*wind));set(2,-.08*m-br,s*.1*m);
 set(3,hit>0||wind>0?arm:s*.7*m,0,-br);set(5,hit>0||wind>0?-.5:-.35*m);
 set(4,-s*.8*m-.5*wind,0,br+.25*wind);set(6,-.5*m-.3*wind);
 const f=k=='angel'?.15:1;if(k=='angel'){B[3].rotation.set(0,0,0);B[5].rotation.set(0,0,0)}
 set(7,-s*.85*m*f);set(8,s*.85*m*f);set(9,(.15+Math.max(0,Math.cos(t*10))*1.1)*m*f);set(10,(.15+Math.max(0,-Math.cos(t*10))*1.1)*m*f);
 if(k=='angel'){const a=Math.sin(t*(wind>0?9:3.5))*.45+.1;set(11,0,a);set(12,0,-a)}else set(11,.15+.5*m+Math.sin(t*9)*.12*m+br);
 if(die){B[1].rotation.x=-.6*die;B[2].rotation.x=-.7*die;if(k!='angel')B[3].rotation.set(-1*die,0,-1.2*die);B[4].rotation.set(-1*die,0,1.2*die);B[9].rotation.x=B[10].rotation.x=1.3*die}}
const M={},G={},flames=[],dead=[];
function prep(o,h){o.updateMatrixWorld(true);let b=new T.Box3().setFromObject(o);const s=h/(b.max.y-b.min.y),mid=b.getCenter(V()),w=new T.Group();o.scale.multiplyScalar(s);o.position.set(-mid.x*s,-b.min.y*s,-mid.z*s);o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});w.add(o);return w}
function setRig(k,H){const w=M[k];w.updateMatrixWorld(true);let src;w.traverse(m=>{if(m.isMesh)src=src||m});const g=src.geometry.clone();g.applyMatrix4(src.matrixWorld);
 if(CH[k])rigGeo(k,g,H);else{const p=g.attributes.position,si=[],sw=[];for(let i=0;i<p.count;i++){si.push(p.getY(i)>H*(k=='chest'?.6:.5)?1:0,0,0,0);sw.push(1,0,0,0)}g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4))}
 g.computeBoundingBox();G[k]={g,m:src.material,H}}
function make(k){const w=new T.Group(),r=G[k];if(!r){w.add(M[k].clone(true));sc.add(w);return w}
 const m=r.m.clone();m.skinning=true;const s=new T.SkinnedMesh(r.g,m);s.castShadow=s.receiveShadow=true;s.frustumCulled=false;
 let B;if(CH[k]){B=skeleton(k,r.H);B.H=r.H}else{B=[new T.Bone(),new T.Bone()];B[0].add(B[1]);const bb=r.g.boundingBox;B[1].position.set(0,r.H*(k=='chest'?.6:.5),k=='chest'?bb.min.z:0)}
 s.add(B[0]);s.updateMatrixWorld(true);s.bind(new T.Skeleton(B));w.add(s);w.userData.B=B;
 if(k=='angel'){m.color.set(0xffe2b0);}
 sc.add(w);return w}
const spec={knight:['dqfy0kqg',1.7],orc:['tvqd336n',2.1],angel:['9avf4rsj',4.2],tower:['jpuy05jr',6],sword:['p5lgrhq7',3],chest:['3zm5smpz',1.1],barrel:['z7m9g4wm',1.2],lava:['1jxo2',2.2],axe:['krya0',1.8],gun:['07o0zg4p',.8],staff:['9tdyc0g2',2.2],dragon:['9aqsf9mf',4.2],wraith:['ukrhhl8f',2.6]};
(async()=>{const L=Object.entries(spec);let n=0;for(const[k,[f,h]]of L){bar(70+Math.round(n++/L.length*28),'Building world');await new Promise(r=>setTimeout(r,16));
 await new Promise((ok,no)=>{const to=setTimeout(()=>no(Error(k+' timed out')),30000),raw=atob(DATA[f]),b=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)b[i]=raw.charCodeAt(i);delete DATA[f];
  new T.GLTFLoader().parse(b.buffer,'',g=>{clearTimeout(to);try{M[k]=prep(g.scene,h);if(CH[k]||k=='chest'||k=='barrel')setRig(k,h);ok()}catch(e){no(e)}},no)})}
 bar(99,'Lighting torches');await new Promise(r=>setTimeout(r,30));setup();$('load').style.display='none'})().catch(e=>{fail(e.message||'model error');console.error(e)});
const cvs=(n,fn)=>{const c=document.createElement('canvas');c.width=c.height=n;fn(c.getContext('2d'),n);return new T.CanvasTexture(c)};
function blob(g,x,y,r,col){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${col})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}

const puffs=Array.from({length:46},()=>({a:Math.random()*6.28,s:Math.random(),r:.5+Math.random()}));
const mkBook=C=>Array.from({length:16},(_,f)=>cvs(128,g=>{const u=f/15;g.globalCompositeOperation='lighter';for(const p of puffs){const d=(8+40*Math.sqrt(u))*p.s,a=p.a+u*2*(p.s-.5),heat=1-u*.8-p.s*.35;
 blob(g,64+Math.cos(a)*d,64+Math.sin(a)*d-u*14,(9+11*u)*p.r*(1-u*.35),heat>.6?`${C[0]},${.5*(1-u)}`:heat>.3?`${C[1]},${.45*(1-u*.8)}`:`${C[2]},${.4*(1-u)}`)}}));
const BOOK={fire:mkBook(['255,220,120','255,105,15','150,25,5']),ghost:mkBook(['210,255,255','40,190,220','20,50,120']),holy:mkBook(['255,255,230','255,215,90','130,90,30'])};
const SCORCH=cvs(128,g=>{blob(g,64,64,60,'0,0,0,.95');for(let i=0;i<60;i++){const a=Math.random()*6.28,d=Math.random()*50;blob(g,64+Math.cos(a)*d,64+Math.sin(a)*d,4+Math.random()*9,'8,3,0,.7')}});
const GLOW=cvs(128,g=>{for(let i=0;i<70;i++){const a=Math.random()*6.28,d=18+Math.random()*26;blob(g,64+Math.cos(a)*d,64+Math.sin(a)*d,2+Math.random()*4,'255,110,20,.9')}});
const DOT=cvs(32,g=>blob(g,16,16,16,'255,255,255,1'));
function sprite(map,s){const m=new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));m.scale.set(s,s,1);return m}

const curl=(p,t,o)=>o.set(2.7*Math.cos(2.7*p.y)-1.9*Math.cos(1.9*p.z+t),2.3*Math.cos(2.3*p.z)-1.5*Math.cos(1.5*p.x+t),2.1*Math.cos(2.1*p.x)-1.7*Math.cos(1.7*p.y+t));
const N=700,pos=new Float32Array(N*3),col=new Float32Array(N*3),PT=Array.from({length:N},()=>({p:V(),v:V(),t:0,l:1,c:'fire'}));let pi=0;
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));pg.setAttribute('color',new T.BufferAttribute(col,3));
const pts=new T.Points(pg,new T.PointsMaterial({size:.3,map:DOT,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));pts.frustumCulled=false;sc.add(pts);
function ember(at,spread=.2,vel,c='fire'){const e=PT[pi=(pi+1)%N];e.c=c;e.p.set(at.x+(Math.random()-.5)*spread,at.y+(Math.random()-.5)*spread,at.z+(Math.random()-.5)*spread);e.v.set((Math.random()-.5)*(vel||1),Math.random()*(vel||1),(Math.random()-.5)*(vel||1));e.t=e.l=.4+Math.random()*.5}
const lamps=Array.from({length:6},()=>{const l=new T.PointLight(0xff6a1a,0,8,2);sc.add(l);return l});
let booms=[],decals=[];
function boom(at,big=1,kind='fire',noMark){const s=sprite(BOOK[kind][0],2.4*big);s.position.copy(at);sc.add(s);booms.push({s,t:0,kind});for(let i=0;i<18;i++)ember(at,.3,6,kind);if(noMark)return;
 const mk=(map,add,life,size)=>{const m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));m.rotation.set(-Math.PI/2,0,Math.random()*6.28);m.position.set(at.x,(add?.045:.03)+Math.random()*.008,at.z);sc.add(m);decals.push({m,t:life,l:life})};
 mk(SCORCH,false,9,1.8*big);mk(GLOW,true,2,1.8*big);while(decals.length>40)drop(decals.shift())}
function drop(d){sc.remove(d.m);d.m.geometry.dispose();d.m.material.dispose()}
function clearFx(){decals.forEach(drop);decals=[];booms.forEach(b=>sc.remove(b.s));booms=[]}
const W3=V();let emb=0;
function fx(dt,t){
 for(const s of shots){s.o.position.addScaledVector(curl(s.o.position,t*3,W3),dt*(s.me?.22:.12));s.fl.material.map=BOOK[s.kind][Math.floor(t*24)%7];for(let i=0;i<2;i++)ember(s.o.position,.3,1,s.kind)}
 if(P&&run&&(emb+=dt)>.05){emb=0;ember(W3.copy(P.position).setY(.9),.9)}
 PT.forEach((e,i)=>{e.t-=dt;const k=Math.max(0,e.t/e.l);if(k){curl(e.p,t,W3);e.v.addScaledVector(W3,dt*1.6).multiplyScalar(.94);e.p.addScaledVector(e.v,dt);e.p.y+=dt*.6}pos.set([e.p.x,e.p.y,e.p.z],i*3);col.set([EC[e.c][0]*k,EC[e.c][1]*k,EC[e.c][2]*k],i*3)});
 pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
 booms=booms.filter(b=>{b.t+=dt;const f=Math.floor(b.t*28);if(f>15){sc.remove(b.s);b.s.material.dispose();return false}b.s.material.map=BOOK[b.kind][f];return true});
 decals=decals.filter(d=>{d.t-=dt;d.m.material.opacity=Math.min(1,d.t/d.l*2);if(d.t>0)return true;drop(d);return false});
 const src=[...booms.map(b=>[b.s.position,4*(1-b.t*1.7),LC[b.kind]]),...shots.map(s=>[s.o.position,2.2,LC[s.kind]])];
 if(P&&run)src.unshift([W3.copy(P.position).setY(1.6),1.1+Math.sin(t*17)*.2,LC[EL]]);
 lamps.forEach((l,i)=>{const s=src[i];l.intensity=s?Math.max(0,s[1]):0;if(s){l.position.copy(s[0]);l.color.setHex(s[2])}})}

function fire(mat,ramp,glow){const src=mat.map,im=src.image,n=im.width,h=im.height,a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=n;a.height=b.height=h;const g=a.getContext('2d'),q=b.getContext('2d');g.drawImage(im,0,0);
 const d=g.getImageData(0,0,n,h),e=q.createImageData(n,h),R0=ramp||RAMP.fire,G0=glow||GL.fire;
 for(let i=0;i<d.data.length;i+=4){const r=d.data[i],gr=d.data[i+1],bl=d.data[i+2];let l=(r*.3+gr*.6+bl*.1)/255;if(r>bl*1.35)l*=.8;let j=1;while(j<4&&l>R0[j][0])j++;const x=R0[j-1],y=R0[j],u=Math.min(1,Math.max(0,(l-x[0])/(y[0]-x[0])));
  for(let c=0;c<3;c++)d.data[i+c]=x[c+1]+(y[c+1]-x[c+1])*u;const hot=Math.max(0,(l-.58)*2.4);e.data.set([G0[0]*hot,G0[1]*hot,G0[2]*hot,255],i)}
 g.putImageData(d,0,0);q.putImageData(e,0,0);const make=c=>{const x=new T.CanvasTexture(c);x.flipY=src.flipY;x.wrapS=src.wrapS;x.wrapT=src.wrapT;x.encoding=T.sRGBEncoding;return x};
 mat.map=make(a);mat.emissiveMap=make(b);mat.emissive=new T.Color(0xffffff);mat.emissiveIntensity=.55;mat.needsUpdate=true}
let shots=[],P,foes=[],barrels=[],orbs=[],chest,S,run=false,shake=0,zones=[],later=[],hand=[],parts=[],AC;
const WP=[{k:'sword',n:'Lion sword',s:.8,dmg:1,range:2.4,sp:'Lunge'},{k:'axe',n:'Cinder axe',s:1.05,dmg:1.8,range:2.8,sp:'Quake'},{k:'gun',n:'Ember revolver',s:.95,dmg:2.4,sp:'Fan fire'},
 {k:'staff',n:'Flame staff',s:1.1,dmg:1.7,sp:'Meteors',ex:'Fire ring',burn:1},{k:'lava',n:'Magma greatsword',s:1.35,dmg:4.5,range:3.4,sp:'Eruption',ex:'Inferno',burn:2}];
function setup(){
 [[0,-15,0],[-14,-8,.9],[14,-8,-.9],[-16,5,1.57],[16,5,-1.57]].forEach(([x,z,r])=>{const t=make('tower');t.position.set(x,0,z);t.rotation.y=r;t.userData.base=t.position.clone()});
 for(const x of[-9,-4,4,9]){const z=-Math.sqrt(R*R-x*x)-.8,p=new T.Mesh(new T.CylinderGeometry(.12,.18,2,8),new T.MeshStandardMaterial({color:0x2b1d14}));p.position.set(x,1,z);const f=sprite(BOOK.fire[3],1.4);f.position.set(x,2.4,z);const l=new T.PointLight(0xff8a30,1.4,10,2);l.position.set(x,2.6,z);for(const o of[p,f,l])o.userData.base=o.position.clone();sc.add(p,f,l);flames.push([f,l])}
 P=make('knight');P.traverse(o=>{if(!o.isSkinnedMesh)return;o.material.metalness*=.45;o.material.envMapIntensity=.25;
  const g=o.geometry.clone(),p=g.attributes.position,I=g.index,H=G.knight.H,keep=[];for(let i=0;i<I.count;i+=3){const t=[I.getX(i),I.getX(i+1),I.getX(i+2)];let x=0,y=0,z=0;for(const v of t){x+=p.getX(v)/H/3;y+=p.getY(v)/H/3;z+=p.getZ(v)/H/3}const u=Math.min(1,Math.max(0,((x+.36)*.63-(y-.41)*.195)/.4349));
  const blade=Math.hypot(x+.36-u*.63,y-.41+u*.195)<.07&&z>(x<-.2?.03:.082),pommel=x<-.29&&y>.33&&y<.48;if(!blade&&!pommel)keep.push(...t)}g.setIndex(keep);o.geometry=g});
 $('go').disabled=false;$('go').textContent='Start fighting';setup2();loop()}
function tone(f,d,type='square',v=.06,to){if(!AC||mute)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to||f*.4,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+d)}
function say(t){$('msg').textContent=t;$('msg').style.opacity=1;clearTimeout(say.t);say.t=setTimeout(()=>$('msg').style.opacity=0,2000)}
function burst(p,c,n=12){const q=p.clone().setY(p.y+1);for(let i=0;i<n;i++)ember(q,.4,6,c)}
function num(p,v){const v3=p.clone().setY(p.y+2.4).project(cam),e=document.createElement('b');e.className='n';e.textContent=Math.round(v*10);e.style.left=(v3.x+1)*innerWidth/2+'px';e.style.top=(1-v3.y)*innerHeight/2+'px';document.body.append(e);setTimeout(()=>e.remove(),600)}
const mkRing=(at,r,c,o=.8)=>{const m=new T.Mesh(new T.RingGeometry(r*.88,r,40),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:2,blending:T.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(at.x,.07,at.z);sc.add(m);return m};
function wave_fx(at,r,c){parts.push({m:mkRing(at,1,c),t:.4,l:.4,r})}
function arc(at,dir,r,c){const s=new T.Mesh(new T.RingGeometry(r*.45,r,28,1,-1.2,2.4),new T.MeshBasicMaterial({color:c,transparent:true,side:2,blending:T.AdditiveBlending,depthWrite:false}));s.rotation.set(-Math.PI/2,0,Math.atan2(-dir.z,dir.x));s.position.copy(at).setY(1);sc.add(s);parts.push({m:s,t:.2,l:.2})}

function zone(at,r,delay,dmg,kind){const a=mkRing(at,r,0xff2a10,.7),b=mkRing(at,r,0xff2a10,.35);zones.push({a,b,at:at.clone().setY(.5),r,t:delay,d:delay,dmg,kind})}
function hurtP(d){if(S.inv>0||!run)return;S.hp-=d;S.inv=.5;shake=.45;tone(140,.2,'sawtooth',.12);$('hurt').style.opacity=1;setTimeout(()=>$('hurt').style.opacity=0,120)}
function spawn(k){const mama=k=='mama',o=make(mama?'dragon':k),a=Math.PI*(1.2+Math.random()*.6);o.position.set(mama?0:Math.cos(a)*R,mama?22:0,mama?-7:Math.sin(a)*R);
 const [hp,sp,r,range,cool,boss,name]={orc:[3+S.wave*.6,2.3+S.wave*.2+Math.random()*.5,.7,1.7,1.4],wraith:[5,1.8,.6,7,2.6],angel:[60,1.9,1.4,2.6,1.5,1,'Stone angel'],dragon:[75,1.6,1.7,8,2.2,1,'Baby dragon'],mama:[220,1.3,3.2,10,2.3,1,'Mama dragon']}[k];
 if(mama){o.scale.setScalar(2.1);o.traverse(n=>{if(n.isSkinnedMesh){n.material.color.set(0xb8402a)}})}
 foes.push({o,k:mama?'dragon':k,mama,name,hp,max:hp,sp,r,range,cool,boss,wind:0,cd:mama?3:1.5,hurt:0,burn:0,n:0,drop:mama})}
function shoot(p,dir,kind,me,dmg,size=.25){const m=new T.Mesh(new T.SphereGeometry(size*.6,8,6),new T.MeshBasicMaterial({color:kind=='ghost'?0xd0ffff:0xffd080}));m.position.copy(p);sc.add(m);const fl=sprite(BOOK[kind][2],size*9);m.add(fl);const s={o:m,v:dir.clone().multiplyScalar(me?19:8),me,dmg,t:me?1:2.4,fl,kind,big:size*3};shots.push(s);return s}
const LIST=[0,'ooo','ooow','ooowww','ooooww','aooww','dw','m'],NAME={o:'orc',w:'wraith',a:'angel',d:'dragon',m:'mama'};
function wave(){S.wave++;say({5:'The stone angel wakes',6:'A baby dragon!',7:'Mama is here. She is furious.'}[S.wave]||'Wave '+S.wave);tone(S.wave==7?90:220,1.2,'sawtooth',.14,50);[...LIST[S.wave]].forEach(c=>spawn(NAME[c]));if(S.wave==7)shake=1}
function equip(i){S.w=i;hand.forEach((h,j)=>h.visible=i==j);const w=WP[i];$('e').textContent=w.sp;$('r').textContent=w.ex||'';$('r').style.display=w.ex?'':'none'}
function start(from=1){paused=false;$('pz').textContent='Pause';AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();
 [...foes,...barrels,...orbs,...shots,...dead].forEach(e=>sc.remove(e.o));zones.forEach(z=>sc.remove(z.a,z.b));parts.forEach(p=>sc.remove(p.m));if(chest)sc.remove(chest);foes=[];orbs=[];shots=[];zones=[];parts=[];later=[];dead.length=0;chest=null;clearFx();
 S={hp:100,pow:1+Math.max(0,from-5)*.25,wave:from-1,kills:0,atk:0,dash:0,sp:0,ex:0,spin:0,lunge:0,inv:1,dir:V(0,0,-1),gap:0,w:0};P.position.set(0,0,3);
 barrels=[[-7,-4],[7,-4],[-8,5],[8,5]].map(([x,z])=>{const o=make('barrel');o.position.set(x,0,z);return{o}});$('ov').style.display='none';run=true;equip(Math.min(4,from-1));wave()}
function hit(f,d,quiet){if(f.drop||!foes.includes(f))return;d*=S.pow;f.hp-=d;f.hurt=.12;if(!quiet){num(f.o.position,d);tone(300,.08,'square',.05);shake=Math.max(shake,.12)}burst(f.o.position,f.k=='wraith'?'ghost':'fire',quiet?2:8);
 if(!f.boss&&!quiet)f.o.position.addScaledVector(f.o.position.clone().sub(P.position).setY(0).normalize(),.6);
 if(f.hp<=0){dead.push({o:f.o,k:f.k,t:0});foes.splice(foes.indexOf(f),1);S.kills++;boom(f.o.position.clone().setY(1),f.mama?3:f.boss?2:1);tone(120,.5,'sawtooth',.1)}}
function area(at,r,d,push){[...foes].forEach(f=>{const v=f.o.position.clone().sub(at).setY(0);if(v.length()<r+f.r){if(push&&!f.boss)f.o.position.addScaledVector(v.normalize(),push);hit(f,d)}});smash(at,r)}
function smash(at,r){barrels=barrels.filter(b=>{if(b.o.position.distanceTo(at)>r+.4)return true;burst(b.o.position,'fire',20);sc.remove(b.o);const o=sprite(DOT,.9);o.material.color.set(0x6dffb0);o.position.copy(b.o.position).setY(.7);sc.add(o);orbs.push({o});return false})}
function nearest(max){let n=null,bd=max;for(const f of foes){const d=f.o.position.distanceTo(P.position)-f.r;if(d<bd){bd=d;n=f}}if(n)S.dir.copy(n.o.position).sub(P.position).setY(0).normalize();return n}
const Y=V(0,1,0),muzzle=()=>P.position.clone().setY(1.1).addScaledVector(S.dir,1);
function act(k){if(paused||!run||S.hp<=0)return;const i=S.w,w=WP[i];
 if(k=='a'&&S.atk<=0){S.atk=w.k=='axe'?.55:.4;tone(w.k=='gun'?500:200,.12,'triangle',.09);
  if(w.k=='gun'){nearest(15);shoot(muzzle(),S.dir,EL,true,w.dmg,.25);return}
  if(w.k=='staff'){nearest(15);S.atk=.6;for(const a of[-.2,0,.2])shoot(muzzle(),S.dir.clone().applyAxisAngle(Y,a),EL,true,w.dmg,.22);return}
  nearest(w.range+.8);[...foes].forEach(f=>{const d=f.o.position.clone().sub(P.position).setY(0);if(d.length()<w.range+f.r&&d.normalize().dot(S.dir)>.2){if(w.burn)f.burn=3;hit(f,w.dmg)}});smash(P.position,w.range);arc(P.position,S.dir,w.range,LC[EL]);
  if(w.k=='lava')shoot(muzzle(),S.dir,EL,true,2,.4).t=.45}
 if(k=='d'&&S.dash<=0){S.dash=1.1;S.inv=.35;tone(600,.15,'sine',.05,200)}
 if(k=='e'&&S.sp<=0){S.sp=6;S.atk=.55;nearest(12);tone(160,.6,'sawtooth',.1,600);const o=P.position.clone(),d=S.dir.clone();
  if(i==0){S.lunge=.3;S.inv=.5;for(let n=1;n<6;n++)later.push({t:n*.05,f:()=>{arc(P.position,d,2.5,LC[EL]);area(P.position,1.8,.8)}})}
  if(i==1){S.inv=.7;later.push({t:.3,f:()=>{wave_fx(o,5,LC[EL]);for(let n=0;n<7;n++)boom(o.clone().add(V(Math.cos(n*.9)*3,.5,Math.sin(n*.9)*3)),1,EL);shake=.7;area(o,5,4,2)}})}
  if(i==2)for(let n=-6;n<=6;n++)later.push({t:(n+6)*.035,f:()=>shoot(muzzle(),d.clone().applyAxisAngle(Y,n*.12),EL,true,1.8,.24)});
  if(i==3)for(let n=0;n<10;n++)later.push({t:n*.13,f:()=>{const f=foes[n%foes.length],at=f?f.o.position.clone():o.clone().add(V(Math.random()*8-4,0,Math.random()*8-4));const s=shoot(at.clone().setY(9),V(0,-1,0),EL,true,3,.55);s.fall=1}});
  if(i==4)for(let n=1;n<10;n++)later.push({t:n*.07,f:()=>{const at=o.clone().addScaledVector(d,n*1.3).setY(.8);boom(at,2,EL);area(at,1.8,4)}})}
 if(k=='r'&&w.ex&&S.ex<=0){S.ex=15;S.atk=.6;S.inv=1.2;say(w.ex);tone(80,1.4,'sawtooth',.15,400);const o=P.position.clone();
  if(i==3)for(let n=1;n<4;n++)later.push({t:n*.25,f:()=>{const r=n*2.4;wave_fx(o,r,LC[EL]);for(let a=0;a<n*5;a++)boom(o.clone().add(V(Math.cos(a*1.26/n)*r,.8,Math.sin(a*1.26/n)*r)),.9,EL);area(o,r,4,1.5)}});
  else for(let n=0;n<14;n++)later.push({t:n*.14,f:()=>{const at=V(Math.random()*20-10,.8,Math.random()*20-10);if(foes[n%foes.length])at.copy(foes[n%foes.length].o.position).setY(.8);boom(at,2.8,EL);shake=.6;area(at,3,4)}})}}
function end(win){run=false;$('ov').style.display='flex';$('txt').textContent=(win?'You beat Mama dragon. The courtyard is yours. ':'You fell on wave '+S.wave+'. ')+'Slain: '+S.kills;$('go').textContent='Play from the start';const w=S.wave;$('again').style.display=win?'none':'';$('again').onclick=()=>start(w)}
function strike(f,d){const p=f.o.position,at=p.clone().addScaledVector(d,f.range);
 if(f.k=='orc'){arc(p,d,2.3,0xff3020);burst(at,'fire',10);tone(110,.15,'square',.07);if(P.position.distanceTo(p)<f.range+.6)hurtP(9)}
 else if(f.k=='angel'){f.n++;if(f.n%2){wave_fx(p,5,0xffe080);boom(p.clone().setY(1),2.4,'holy');if(P.position.distanceTo(p)<5)hurtP(20)}else for(let n=0;n<5;n++)zone(n?P.position.clone().add(V(Math.random()*8-4,0,Math.random()*8-4)):P.position,1.8,.9+n*.15,18,'holy')}
 else if(f.k=='wraith'){boom(p.clone().setY(1.5),.8,'ghost',1);shoot(p.clone().setY(1.1),d,'ghost',false,9,.28);tone(700,.3,'sine',.05,200)}
 else{const m=f.mama,rage=m&&f.hp<f.max/2;f.n++;const from=p.clone().addScaledVector(d,f.r).setY(1.2);tone(m?70:150,.7,'sawtooth',.13,40);
  if(m&&f.n%4==2)for(let n=0;n<(rage?12:8);n++)zone(n?V(Math.random()*20-10,0,Math.random()*20-10):P.position,2.4,1.1+n*.12,20,'fire');
  else if(m&&f.n%4==3){wave_fx(p,9,0xff3000);zone(p,8,1.1,28,'fire')}
  else if(m&&f.n%4==0)for(let n=0;n<16;n++)later.push({t:n*.09,f:()=>{if(foes.includes(f))shoot(from,d.clone().applyAxisAngle(Y,Math.sin(n*.55)*.6),'fire',false,9,.5)}});
  else{const c=m?(rage?5:3):1;for(let n=-c;n<=c;n++)shoot(from,d.clone().applyAxisAngle(Y,n*.25),'fire',false,m?14:11,m?.6:.4)}}}
const K={},J={id:null,x:0,y:0,ox:0,oy:0};
onkeydown=e=>{K[e.code]=1;if(e.code=='Space'){e.preventDefault()}const k={Space:'a',KeyJ:'a',ShiftLeft:'d',KeyK:'d',KeyE:'e',KeyL:'e',KeyR:'r',KeyQ:'r'}[e.code];if(k&&!e.repeat)act(k)};onkeyup=e=>K[e.code]=0;onblur=()=>{for(const k in K)K[k]=0};
let paused=false,mute=false,held=false;
for(const id of['a','d','e','r'])$(id).onpointerdown=e=>{e.preventDefault();if(id=='a')held=true;act(id)};
for(const n of['pointerup','pointercancel'])$('a').addEventListener(n,()=>held=false);$('a').addEventListener('lostpointercapture',()=>held=false);
const setPause=v=>{paused=v&&run;held=false;$('pz').textContent=paused?'Resume':'Pause';if(paused)say('Paused')};
$('pz').onclick=()=>setPause(!paused);$('mu').onclick=()=>{mute=!mute;$('mu').textContent=mute?'Sound off':'Sound on'};
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true)});addEventListener('keydown',e=>{if(e.code=='KeyP'||e.code=='Escape')setPause(!paused)});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
rn.domElement.addEventListener('webglcontextlost',()=>{$('msg').textContent='Graphics reset. Reload the page.';$('msg').style.opacity=1});
rn.domElement.onpointerdown=e=>{if(e.pointerType=='mouse'){act('a');return}if(e.clientX<innerWidth*.6&&J.id===null){J.id=e.pointerId;J.ox=e.clientX;J.oy=e.clientY;for(const [i,h]of[['joy',55],['nub',23]])$(i).style.cssText=`display:block;left:${J.ox-h}px;top:${J.oy-h}px`}};
onpointermove=e=>{if(e.pointerId!==J.id)return;let x=e.clientX-J.ox,y=e.clientY-J.oy;const l=Math.max(1,Math.hypot(x,y)/50);x/=l;y/=l;J.x=x/50;J.y=y/50;$('nub').style.left=J.ox+x-23+'px';$('nub').style.top=J.oy+y-23+'px'};
onpointerup=onpointercancel=e=>{if(e.pointerId===J.id){J.id=null;J.x=J.y=0;$('joy').style.display=$('nub').style.display='none'}};
$('go').onclick=()=>start(1);
const ck=new T.Clock();let t=0;
function step(dt){
 for(const k of['atk','dash','sp','ex','lunge','inv'])S[k]-=dt;
 later=later.filter(l=>{l.t-=dt;if(l.t>0)return true;l.f();return false});
 let x=J.x+(K.KeyD||K.ArrowRight||0)-(K.KeyA||K.ArrowLeft||0),z=J.y+(K.KeyS||K.ArrowDown||0)-(K.KeyW||K.ArrowUp||0);const m=Math.hypot(x,z);if(m>1){x/=m;z/=m}
 if(m>.1&&S.atk<.15)S.dir.set(x,0,z).normalize();
 if(S.lunge>0)P.position.addScaledVector(S.dir,22*dt);else if(S.dash>.85){P.position.addScaledVector(S.dir,18*dt);ember(P.position.clone().setY(.8),.8)}else{P.position.x+=x*5.4*S.speed*dt;P.position.z+=z*5.4*S.speed*dt}
 if(P.position.length()>R)P.position.setLength(R);
 P.rotation.y=Math.atan2(S.dir.x,S.dir.z);
 const B=P.userData.B,w=WP[S.w],g=hand[S.w],sw=Math.max(0,S.atk/.45);pose('knight',B,t,Math.min(1,m),0,sw,0);
 if(w.k=='gun'){B[3].rotation.set(-1.4-sw*.4,0,0);B[5].rotation.set(0,0,0);g.rotation.x=1.4}else if(w.k=='staff'){g.rotation.x=.5+sw}else{g.rotation.x=1.25}
 if(w.burn&&Math.random()<.5){g.getWorldPosition(W3);ember(W3.setY(W3.y+Math.random()),.4)}
 for(const f of[...foes]){const p=f.o.position,d=P.position.clone().sub(p).setY(0),l=d.length();d.normalize();f.cd-=dt;f.hurt-=dt;
  if(f.drop){p.y-=dt*14;if(p.y<=0){p.y=0;f.drop=false;shake=1.2;wave_fx(p,10,0xff4000);boom(p.clone().setY(1),4);if(l<6)hurtP(10)}continue}
  if(f.burn>0){f.burn-=dt;if((f.tick=(f.tick||0)-dt)<0){f.tick=.5;hit(f,.5,true);if(!foes.includes(f))continue}}
  f.o.rotation.y=Math.atan2(d.x,d.z);const dur=f.boss?.8:.55;
  if(f.wind>0){f.wind-=dt;const mouth=p.clone().addScaledVector(d,f.r).setY(f.mama?3:1.4);ember(mouth,f.r,2,f.k=='wraith'?'ghost':f.k=='angel'?'holy':'fire');if(f.wind<=0){f.cd=f.cool*(f.mama&&f.hp<f.max/2?.65:1);f.swing=.35;strike(f,d)}}
  else if(l>f.range)p.addScaledVector(d,f.sp*(f.slow>0?.5:1)*dt);else if(f.cd<=0){f.wind=dur;if(f.k=='orc')parts.push({m:mkRing(p,f.range,0xff2010,.6),t:dur,l:dur})}
  for(const q of foes)if(q!==f){const s=p.clone().sub(q.o.position).setY(0),o=f.r+q.r-s.length();if(o>0&&!f.mama)p.addScaledVector(s.normalize(),o*.3)}
  f.swing=Math.max(0,(f.swing||0)-dt);pose(f.k,f.o.userData.B,t*.8+f.sp*7,l>f.range&&f.wind<=0?1:0,f.wind>0?1-f.wind/dur:0,f.swing/.35,0);
  f.o.traverse(n=>{if(n.isSkinnedMesh)n.material.emissive.setHex(n.material.userData.e||(f.hurt>0?0xaaaaaa:f.wind>0?0x551000:f.burn>0?0x441800:0))})}
 zones=zones.filter(q=>{q.t-=dt;q.b.scale.setScalar(Math.max(.05,1-q.t/q.d));if(q.t>0)return true;sc.remove(q.a,q.b);boom(q.at,q.r*.8,q.kind);tone(90,.3,'sawtooth',.08);if(Math.hypot(P.position.x-q.at.x,P.position.z-q.at.z)<q.r)hurtP(q.dmg);return false});
 shots=shots.filter(s=>{s.t-=dt;s.o.position.addScaledVector(s.v,dt);let gone=s.t<=0||(s.fall&&s.o.position.y<.5);
  if(s.me){if(!s.fall){const f=foes.find(f=>Math.hypot(f.o.position.x-s.o.position.x,f.o.position.z-s.o.position.z)<f.r+.4);if(f){if(WP[S.w].burn)f.burn=3;hit(f,s.dmg);gone=true}smash(s.o.position.clone().setY(0),.4)}else if(gone)area(s.o.position.clone().setY(0),2,s.dmg)}
  else if(Math.hypot(P.position.x-s.o.position.x,P.position.z-s.o.position.z)<.7){hurtP(s.dmg);gone=true}
  if(gone){sc.remove(s.o);boom(s.o.position,s.big,s.kind)}return!gone});
 orbs=orbs.filter(o=>{if(Math.hypot(o.o.position.x-P.position.x,o.o.position.z-P.position.z)>1.4)return true;S.hp=Math.min(100,S.hp+30);say('+30 health');tone(500,.3,'sine',.08,900);sc.remove(o.o);return false});
 if(chest&&chest.position.distanceTo(P.position)<1.6){boom(chest.position.clone().setY(1),1.6,'holy',1);openChest(chest,Math.min(4,S.w+1));S.got=S.wave;chest=null;S.hp=Math.min(100,S.hp+40);tone(400,.6,'triangle',.1,1200);
  if(S.w<4){equip(S.w+1);say('Upgrade: '+WP[S.w].n)}else{S.pow+=.25;say('Stronger blows')}S.gap=3.4}
 if(S.hp<=0)end(false);else if(!foes.length&&!later.length&&!(S.timer>0))progress(dt);
 const boss=foes.find(f=>f.mama)||foes.find(f=>f.boss);$('boss').style.display=boss?'block':'none';if(boss){$('bn').textContent=boss.name;$('bh').style.width=Math.max(0,100*boss.hp/boss.max)+'%'}
 $('hp').style.width=Math.max(0,S.hp)+'%';$('st').textContent=`Wave ${S.wave} of 20`;$('wn').textContent=w.n;for(const[id,v]of[['d',S.dash],['e',S.sp],['r',S.ex]])$(id).dataset.c=v>0?Math.ceil(v):'';for(const[id,v]of[['d',S.dash],['e',S.sp],['r',S.ex]])$(id).classList.toggle('cd',v>0)}
function loop(){requestAnimationFrame(loop);const dt=Math.min(ck.getDelta(),.05);t+=dt;if(run&&!paused&&!document.hidden){if(held)act('a');step(dt)}
 fx(dt,t);for(let i=anims.length;i--;){const a=anims[i];a.t+=dt;if(!a.f(a,dt))anims.splice(i,1)}flames.forEach(([f,l],i)=>{f.material.map=BOOK.fire[Math.floor(t*12+i*2)%6];l.intensity=1.4+Math.sin(t*13+i*4)*.2});
 for(let i=dead.length;i--;){const d=dead[i],B=d.o.userData.B;d.t+=dt;if(d.k=='chest')B[1].rotation.x=-1.9*sm(0,.4,d.t);else{const q=sm(0,.6,d.t);pose(d.k,B,t,0,0,0,q);d.o.rotation.x=-1.45*sm(.15,.7,d.t);d.o.position.y=.2*q-Math.max(0,d.t-1.2)*1.5}if(d.t>2){sc.remove(d.o);dead.splice(i,1)}}
 parts=parts.filter(p=>{p.t-=dt;p.m.material.opacity=Math.max(0,Math.min(1,p.t/p.l*1.5));if(p.r)p.m.scale.setScalar(1+(p.r-1)*(1-p.t/p.l));if(p.t>0)return true;sc.remove(p.m);return false});
 barrels.forEach((b,i)=>b.o.userData.B[1].rotation.z=P&&b.o.position.distanceTo(P.position)<2.6?Math.sin(t*14+i)*.07:0);if(chest)chest.userData.lid.rotation.x=-Math.max(0,Math.sin(t*5))*.12;
 shake*=.88;const big=foes.some(f=>f.mama)?1.35:1,far=(cam.aspect<1?1.4:1)*big,q=P.position;cam.position.set(q.x*.6+(Math.random()-.5)*shake,13*far,q.z*.6+11*far+(Math.random()-.5)*shake);cam.lookAt(q.x*.6,0,q.z*.6-.5-(big-1)*5);rn.render(sc,cam)}

const LC={fire:0xff7a20,ice:0x50c8ff,nature:0x60e040,void:0xa030ff,ghost:0x30d0ff,holy:0xffd060};
const EC={fire:[1,.55,.12],ice:[.35,.75,1],nature:[.35,1,.2],void:[.7,.2,1],ghost:[.2,.8,1],holy:[1,.85,.4]};
BOOK.ice=mkBook(['235,250,255','80,180,255','20,40,130']);BOOK.nature=mkBook(['235,255,190','80,220,50','15,80,20']);BOOK.void=mkBook(['240,200,255','150,40,255','35,0,70']);
const RAMP={fire:[[0,14,6,6],[.28,70,10,8],[.5,170,28,6],[.72,240,100,8],[1,255,214,90]],ice:[[0,6,10,22],[.28,14,40,90],[.5,30,110,190],[.72,110,200,245],[1,235,252,255]],
 nature:[[0,8,12,4],[.28,26,48,12],[.5,55,115,25],[.72,140,185,45],[1,235,245,140]],royal:[[0,4,3,3],[.28,18,14,16],[.5,55,40,30],[.72,190,140,40],[1,255,235,150]]};
const GL={fire:[255,90,10],ice:[60,170,255],nature:[90,255,40],royal:[255,170,30]};
let EL='fire',origMap,pm;const save={souls:0,up:[0,0,0],best:1};try{Object.assign(save,JSON.parse(localStorage.ruinguard))}catch(e){}
const store=()=>{try{localStorage.ruinguard=JSON.stringify(save)}catch(e){}};

const TIER=WP.map(w=>({...w}));
const SETS={fire:[['sword','Lion sword'],['axe','Cinder axe'],['gun','Ember revolver'],['staff','Flame staff'],['lava','Magma greatsword']],
 ice:[['spear','Frost spear'],['hammer','Glacier hammer'],['bow','Crystal bow'],['axe','Winter axe'],['scythe','Permafrost scythe']],
 nature:[['staff','Elder branch'],['scythe','Thorn scythe'],['bow','Vine bow'],['spear','Briar spear'],['hammer','Worldroot hammer']]};
const SPN={fire:[['Lunge'],['Quake'],['Fan fire'],['Meteors','Fire ring'],['Eruption','Inferno']],ice:[['Glide'],['Shatter'],['Ice volley'],['Hailfall','Frost ring'],['Glacier','Blizzard']],nature:[['Pounce'],['Rootquake'],['Seed burst'],['Thornfall','Bloom ring'],['Overgrowth','Wild wrath']]};
function proc(type,el){const g=new T.Group(),c=LC[el],h=spec[{spear:'staff',hammer:'axe',bow:'gun',scythe:'lava'}[type]][1];
 const wood=new T.MeshStandardMaterial({color:el=='ice'?0x27415e:0x4a3018,roughness:.7}),gem=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.55,roughness:.25,metalness:.3,flatShading:true});
 const add=(geo,m,x,y,z=0,rz=0,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.z=rz;o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o)};
 if(type=='bow'){add(new T.TorusGeometry(.7,.06,6,24,Math.PI*1.2),gem,0,h/2,0,-Math.PI*.6);add(new T.CylinderGeometry(.012,.012,1.3),wood,.22,h/2)}
 else{add(new T.CylinderGeometry(.06,.07,h*.85,8),wood,0,h*.43);
  if(type=='spear'){add(new T.OctahedronGeometry(.22),gem,0,h*.98,0,0,1,2.6,.5);for(const s of[-1,1])add(new T.ConeGeometry(.08,.45,4),gem,s*.17,h*.8,0,-s*.6)}
  if(type=='hammer'){add(new T.BoxGeometry(.9,.5,.5),gem,0,h*.88);for(const s of[-1,1])add(new T.ConeGeometry(.24,.35,4),gem,s*.6,h*.88,0,-s*Math.PI/2)}
  if(type=='scythe'){add(new T.TorusGeometry(.75,.1,4,20,Math.PI*.75),gem,-.68,h*.68,0,.1,1,1,.4);add(new T.OctahedronGeometry(.18),gem,0,h*.9)}}
 g.userData.h=h;return g}
function model(type,el){if(!M[type])return proc(type,el);const c=M[type].clone(true);c.traverse(o=>{if(!o.isMesh)return;o.material=o.material.clone();if(el=='fire'&&type!='lava')fire(o.material)});c.userData.h=spec[type][1];return c}
function setKnight(el){EL=el;pm.map=origMap;pm.userData.e=0xffffff;fire(pm,RAMP[el],GL[el]);const B=P.userData.B;hand.forEach(h=>B[5].remove(h));hand=[];
 WP.forEach((w,i)=>{const [type,n]=SETS[el][i];Object.assign(w,TIER[i],{n,sp:SPN[el][i][0],ex:SPN[el][i][1]});const m=model(type,el),h=m.userData.h,g=new T.Group();
  g.scale.setScalar(type=='bow'?.9:[.8,1,1,1.05,1.25][i]);if(type=='gun')m.rotation.y=Math.PI/2;m.position.set(0,-h*(type=='gun'||type=='bow'?.5:type=='staff'?.4:.14),type=='gun'?.25:0);
  if(type=='sword'){m.rotation.x=Math.PI;m.position.y=h*.86}g.add(m);g.position.set(-.11,-.17,.1);g.visible=false;B[5].add(g);hand.push(g)});menu()}

const anims=[];
function mkChest(){const r=G.chest,g=r.g,p=g.attributes.position,I=g.index,H=r.H,bb=g.boundingBox,parts2=[[],[]];
 for(let i=0;i<I.count;i+=3){const t=[I.getX(i),I.getX(i+1),I.getX(i+2)];parts2[(p.getY(t[0])+p.getY(t[1])+p.getY(t[2]))/3>H*.58?1:0].push(...t)}
 const w=new T.Group(),piv=new T.Group();piv.position.set(0,H*.58,bb.min.z);
 parts2.forEach((idx,i)=>{const q=g.clone();q.setIndex(idx);const m=r.m.clone();m.skinning=false;m.side=2;const o=new T.Mesh(q,m);o.castShadow=true;if(i){o.position.set(0,-H*.58,-bb.min.z);piv.add(o)}else w.add(o)});
 const gold=new T.Mesh(new T.PlaneGeometry((bb.max.x-bb.min.x)*.82,(bb.max.z-bb.min.z)*.75),new T.MeshBasicMaterial({color:0xffc040}));gold.rotation.x=-Math.PI/2;gold.position.set(0,H*.5,(bb.max.z+bb.min.z)/2);
 w.add(piv,gold);w.scale.setScalar(1.35);w.userData.lid=piv;sc.add(w);return w}
function openChest(c,prize){const beam=new T.Mesh(new T.CylinderGeometry(.9,.45,7,24,1,true),new T.MeshBasicMaterial({color:0xffd060,transparent:true,opacity:0,side:2,blending:T.AdditiveBlending,depthWrite:false}));beam.position.copy(c.position).setY(3.8);sc.add(beam);
 const item=hand[prize].clone(true);item.visible=true;item.position.copy(c.position);sc.add(item);tone(300,.8,'triangle',.1,1400);
 anims.push({t:0,f(a,dt){const u=sm(0,.45,a.t);c.userData.lid.rotation.x=-2*u-Math.sin(sm(.45,.8,a.t)*Math.PI)*.14;beam.material.opacity=.4*u*(1-sm(1.8,2.6,a.t));
  item.position.y=.6+2*sm(.3,1.2,a.t);item.rotation.y+=dt*4;item.scale.setScalar(sm(.3,1,a.t)*.8*(1-sm(2.1,2.6,a.t)));ember(V(c.position.x,1,c.position.z),.8,4,'holy');
  if(a.t>2.2)c.scale.setScalar(1.35*(1-sm(2.6,3.2,a.t)));if(a.t<3.2)return true;sc.remove(c,beam,item);return false}})}

const PERKS=[['Might','+15% damage',()=>S.pow*=1.15],['Iron skin','Take 12% less damage',()=>S.armor*=.88],['Swift','Move 10% faster',()=>S.speed+=.1],['Focus','Specials recharge 20% faster',()=>S.haste+=.2],
 ['Leech','Each kill heals 3',()=>S.leech+=3],['Mend','Recover all health',()=>S.hp=100],['Second wind','Revive once at half health',()=>S.revive++]];
function perk(){run=false;const d=$('perk');d.innerHTML='<h2>Choose a boon</h2>';d.style.display='flex';PERKS.slice().sort(()=>Math.random()-.5).slice(0,3).forEach(([n,x,f])=>{const b=document.createElement('button');b.innerHTML=n+'<small>'+x+'</small>';b.onclick=()=>{f();d.style.display='none';run=true;wave()};d.append(b)})}
function menu(){const d=$('kn');d.innerHTML='';[['fire','Ember knight',0],['ice','Frost knight',4],['nature','Grove knight',7]].forEach(([el,n,need])=>{const b=document.createElement('button'),lock=save.best<need;b.textContent=lock?n+' (reach wave '+need+')':n;b.disabled=lock;b.className=el==EL?'on':'';b.onclick=()=>setKnight(el);d.append(b)});
 const s=$('shop');s.innerHTML='<p>Souls: '+save.souls+'</p>';['Might','Armor','Focus'].forEach((n,i)=>{const b=document.createElement('button'),l=save.up[i],c=20+l*25;b.textContent=l<5?n+' '+l+'/5, costs '+c:n+' maxed';b.disabled=l>=5||save.souls<c;b.onclick=()=>{save.souls-=c;save.up[i]++;store();menu()};s.append(b)});
 $('again').style.display=save.best>1?'':'none';$('again').textContent='Continue from wave '+save.best;$('again').onclick=()=>start(save.best)}

const WAVES=[0,'ooo','ooow','ooowww','aoo','TTo','oooooww','dww','m','SSo','NNNoo','HSSoo','aHNNN','TTHSSN','dHSNN','o','oooowwww','TTTww','aadw','K','V'];
Object.assign(NAME,{T:'totem',K:'king',V:'shadow'});
const TXT={4:'The stone angel wakes',5:'Destroy the war totems',7:'A baby dragon!',8:'Mama is here',9:'Shield orcs: get behind them',10:'Assassins!',11:'Kill the healer first',15:'Survive the horde',19:'The Elemental King',20:'The Void Shadow rises'};
wave=function(){S.wave++;if(S.wave>save.best){save.best=S.wave;store()}say(TXT[S.wave]||'Wave '+S.wave);tone(220,1,'sawtooth',.12,50);[...WAVES[S.wave]].forEach(c=>spawn(NAME[c]));if(S.wave==15){S.timer=40;S.next=0}};
const _spawn=spawn;
spawn=function(k){const at=()=>{const a=Math.random()*6.28;return V(Math.cos(a)*8,0,Math.sin(a)*8)};
 if(k=='totem'){const o=new T.Group(),m=new T.MeshStandardMaterial({color:0x2a2030,roughness:.6}),c=new T.MeshStandardMaterial({color:0xff3060,emissive:0xff1040});
  const a=new T.Mesh(new T.CylinderGeometry(.35,.6,1.8,6),m),b=new T.Mesh(new T.OctahedronGeometry(.55),c);a.position.y=.9;b.position.y=2.4;o.add(a,b);o.position.copy(at());sc.add(o);
  foes.push({o,k,hp:18,max:18,sp:0,r:.7,range:40,cool:4,wind:0,cd:2,hurt:0,burn:0,n:0});return}
 if(k=='king'||k=='shadow'){boss(k);return}
 _spawn(k);const f=foes[foes.length-1];if(S.wave>8&&!f.boss){f.hp*=1.6;f.max=f.hp}if(k=='orc'&&S.wave>5&&Math.random()<.2){f.o.scale.setScalar(1.35);f.hp*=2;f.r=1}};
function cracks(){const mk=bg=>{const t=cvs(512,g=>{g.fillStyle=bg;g.fillRect(0,0,512,512);g.lineCap='round';for(let i=0;i<70;i++){let x=Math.random()*512,y=Math.random()*512;for(let j=0;j<7;j++){g.beginPath();g.moveTo(x,y);x+=Math.random()*40-20;y+=Math.random()*40-20;g.lineTo(x,y);g.strokeStyle='#8a10ff';g.lineWidth=7-j;g.stroke();g.strokeStyle='#e8b0ff';g.lineWidth=(7-j)/3;g.stroke()}}});t.flipY=false;t.encoding=T.sRGBEncoding;return t};return[mk('#07050a'),mk('#000')]}
function boss(k){const dark=k=='shadow',o=make('knight'),B=o.userData.B;let mat;o.traverse(n=>{if(n.isSkinnedMesh){n.geometry=P.getObjectByProperty('isSkinnedMesh',true).geometry;mat=n.material}});
 if(dark){[mat.map,mat.emissiveMap]=cracks();mat.emissive.set(0xffffff);mat.emissiveIntensity=1.4;mat.metalness=.2}else{mat.map=origMap;fire(mat,RAMP.royal,GL.royal)}mat.userData.e=0xffffff;
 const c=dark?0xa030ff:0xffc040,gm=new T.MeshStandardMaterial({color:dark?0x140820:c,emissive:c,emissiveIntensity:dark?.6:.35,metalness:.7,roughness:.3});
 const head=(geo,x,y,z,rz)=>{const m=new T.Mesh(geo,gm);m.position.set(x,y,z);m.rotation.z=rz||0;B[2].add(m)};
 for(let i=0;i<7;i++){const a=i/7*6.28;head(new T.ConeGeometry(.05,.25,4),Math.cos(a)*.2,.44,Math.sin(a)*.2)}for(const s of[-1,1])head(new T.ConeGeometry(.08,.6,6),s*.34,.3,0,-s*.9);
 const sw=dark?proc('scythe','void'):model('lava','fire');sw.position.y=-.25;const h=new T.Group();h.add(sw);h.position.set(-.11,-.17,.1);h.rotation.x=1.25;h.scale.setScalar(.85);B[5].add(h);
 const orbs3=(dark?['void','void','void']:['fire','ice','nature']).map(e=>{const s=sprite(BOOK[e][2],.8);o.add(s);return s});
 o.scale.setScalar(dark?3:3.3);o.position.set(0,dark?-6:22,-6);
 const hp=dark?300:280;foes.push({o,k:'knight',who:k,name:dark?'Void Shadow':'Elemental King',hp,max:hp,sp:dark?3:2,r:1.6,range:dark?4:5,cool:dark?1.5:1.9,boss:true,mama:!dark,drop:!dark,rise:dark,wind:0,cd:3,hurt:0,burn:0,n:0,orbs:orbs3})}
const _strike=strike;
strike=function(f,d){const p=f.o.position;if(f.k=='totem'){if(foes.length<8){spawn('orc');const q=foes[foes.length-1];q.o.position.copy(p).add(V(1,0,1));boom(p.clone().setY(1),1.5,'void')}return}
 if(!f.who)return _strike(f,d);f.n++;const rage=f.hp<f.max/2,from=p.clone().addScaledVector(d,2).setY(1.2),m=f.n%4;tone(90,.7,'sawtooth',.13,40);
 const fan=(e,n,sp,home)=>{for(let i=-n;i<=n;i++){const s=shoot(from,d.clone().applyAxisAngle(Y,i*sp),e,false,11,.45);if(home){s.home=2;s.t=4}}};
 const slash=(e,r)=>{arc(p,d,r,LC[e]);wave_fx(p,r,LC[e]);boom(from,2.5,e);if(P.position.distanceTo(p)<r)hurtP(18)};
 if(f.who=='king'){const e=['fire','ice','nature'][Math.floor((f.n-1)/2)%3];say({fire:'Flame',ice:'Frost',nature:'Thorn'}[e]+' stance');
  if(m==1)slash(e,6);else if(m==2)fan(e,rage?5:3,.22);else if(m==3)for(let i=0;i<(rage?9:6);i++)zone(i?V(Math.random()*20-10,0,Math.random()*20-10):P.position,2.2,1+i*.15,18,e);
  else['fire','ice','nature'].forEach((q,i)=>later.push({t:i*.5,f:()=>{fan(q,4,.3);wave_fx(p,8,LC[q])}}))}
 else{if(m==1){boom(p.clone().setY(2),3,'void');p.copy(P.position).addScaledVector(S.dir,-3.2);p.y=0;if(p.length()>R)p.setLength(R);boom(p.clone().setY(2),3,'void');zone(p,4.5,.8,22,'void')}
  else if(m==2)fan('void',rage?3:2,.5,true);else if(m==3){const at=P.position.clone();zone(at,4,2,30,'void');S.hole={at,t:2}}
  else for(let i=0;i<(rage?24:16);i++)later.push({t:i*.08,f:()=>shoot(from.clone(),V(Math.cos(i*.55),0,Math.sin(i*.55)),'void',false,10,.4)})}};
const _hit=hit;
hit=function(f,d,quiet){if(f.rise)return;if(quiet){if(EL=='fire')d*=1.6;if(EL=='nature')S.hp=Math.min(100,S.hp+.7)}if(EL=='ice'&&f.burn>0&&!f.boss)f.slow=1;const n=S.kills;_hit(f,d,quiet);if(S.kills>n){S.hp=Math.min(100,S.hp+S.leech);save.souls+=f.boss?25:1;store()}};
const _hurt=hurtP;hurtP=function(d){if(S.inv>0||!run)return;_hurt(d*S.armor);if(S.hp<=0&&S.revive>0){S.revive--;S.hp=50;S.inv=2;say('Second wind');boom(P.position.clone().setY(1),4,EL)}};
function progress(dt){if(S.wave==20)return end(true);
 if(S.wave==19){if(!S.grave){const g=new T.Group(),m=new T.MeshStandardMaterial({color:0x34303c,roughness:.9}),v=new T.MeshBasicMaterial({color:0xa030ff});
   const add=(geo,mat,x,y,z,rz=0)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=true;g.add(o)};add(new T.BoxGeometry(2,3,.5),m,0,1.5,-1.6);add(new T.CylinderGeometry(1,1,.5,16,1,false,-1.57,3.14),m,0,3,-1.6);add(new T.BoxGeometry(2.6,.4,3.4),m,0,.2,.4);
   for(const[x,y,r]of[[0,2.4,.3],[.25,1.7,-.6],[-.15,1,.5]])add(new T.BoxGeometry(.08,.95,.05),v,x,y,-1.32,r);g.position.set(0,0,-6);sc.add(g);S.grave=g;S.gt=4;S.hp=100;say('The King is buried... is it over?')}
  S.gt-=dt;ember(V(Math.random()*4-2,.3,-6+Math.random()*3),.5,3,'void');shake=Math.max(shake,.25*(S.gt<2));if(S.gt<=0){boom(V(0,1,-6),5,'void');wave()}return}
 if(chest)return;if(S.gap>0){S.gap-=dt;if(S.gap<=0){S.gap=0;S.wave%2==0&&S.wave<=8&&S.w<4&&S.got!=S.wave?(chest=mkChest(),say('Claim the chest')):perk()}return}
 S.gap=1.6}
const _step=step;
step=function(dt){S.sp-=dt*(S.haste+save.up[2]*.08);S.ex-=dt*(S.haste+save.up[2]*.08);
 for(const f of foes){if(f.slow>0)f.slow-=dt;if(f.rise){f.o.position.y+=dt*2;f.cd=1.5;ember(V(f.o.position.x,.4,f.o.position.z),2,4,'void');if(f.o.position.y>=0){f.o.position.y=0;f.rise=false}}
  if(f.orbs)f.orbs.forEach((s,i)=>{s.position.set(Math.cos(t*2+i*2.1)*.75,1+Math.sin(t*3+i)*.15,Math.sin(t*2+i*2.1)*.75)})}
 for(const s of shots)if(s.home>0){s.home-=dt;const v=P.position.clone().setY(s.o.position.y).sub(s.o.position).setLength(7);s.v.lerp(v,dt*1.6)}
 if(S.hole){S.hole.t-=dt;const v=S.hole.at.clone().sub(P.position).setY(0);if(v.length()>.3)P.position.addScaledVector(v.normalize(),3.2*dt);for(let i=0;i<4;i++)ember(S.hole.at.clone().setY(.5),7,1,'void');if(S.hole.t<=0)S.hole=null}
 if(S.timer>0){S.timer-=dt;S.next-=dt;if(S.next<=0&&foes.length<9){S.next=3;spawn(Math.random()<.3?'wraith':'orc')}if(!foes.length)S.next=0}
 _step(dt);if(S.timer>0)$('st').textContent='Survive '+Math.ceil(S.timer)+'s'};
const _start=start;
start=function(from=1){_start(1);foes.forEach(f=>sc.remove(f.o));foes=[];if(S.grave)sc.remove(S.grave);anims.length=0;$('perk').style.display='none';
 Object.assign(S,{wave:from-1,pow:(1+save.up[0]*.08)*(1+Math.max(0,from-5)*.06),armor:1-save.up[1]*.07,speed:1,haste:0,leech:0,revive:0,timer:0,got:0,grave:null,hole:null});equip(Math.min(4,Math.floor((from-1)/2)));wave()};
const _end=end;end=function(win){_end(win);S.timer=0;$('txt').textContent=(win?'The Void Shadow is gone. You saved the realm. ':'You fell on wave '+S.wave+'. ')+'Slain: '+S.kills;menu();$('again').textContent='Retry this wave';const w=Math.min(S.wave,19);$('again').style.display=win?'none':'';$('again').onclick=()=>start(w)};

Object.assign(NAME,{S:'shield',N:'assassin',H:'healer'});
const _spawn2=spawn;
spawn=function(k){const base={shield:'orc',assassin:'orc',healer:'wraith'}[k];if(!base)return _spawn2(k);_spawn2(base);const f=foes[foes.length-1];f.type=k;
 const col={shield:0x7f9cff,assassin:0xb060ff,healer:0x60ff80}[k];f.o.traverse(n=>{if(n.isSkinnedMesh){const e=n.material.userData;n.material=n.material.clone();n.material.userData=Object.assign({},e);n.material.color.set(col)}});
 if(k=='shield'){f.hp*=1.8;f.sp*=.7;f.face=f.o.rotation.y;f.plate=mkShield();f.o.add(f.plate)}
 if(k=='assassin'){f.hp*=.6;f.sp*=1.8;f.cool*=.7;f.r=.55;f.o.scale.multiplyScalar(.8)}
 if(k=='healer'){f.hp*=1.5;f.range=10;f.heal=3}
 f.max=f.hp};
const _hit2=hit;
hit=function(f,d,quiet){if(!foes.includes(f)||f.drop||f.rise)return;const p=f.o.position,away=p.clone().sub(P.position).setY(0).normalize();
 if(f.type=='shield'&&!quiet&&f.wind<=0&&!(f.swing>0)&&-away.x*Math.sin(f.face)-away.z*Math.cos(f.face)>.4){d*=.2;tone(900,.1,'square',.08)}
 const x=p.x,z=p.z;_hit2(f,d,quiet);if(quiet)return;p.x=x;p.z=z;
 if(!f.boss&&f.k!='totem'){const v=f.type=='shield'?4:9;f.kx=away.x*v;f.kz=away.z*v}
 if(S.stopCd<=0||S.stopCd===undefined){S.stop=foes.includes(f)?.045:.09;S.stopCd=.22}};
const _step2=step;
step=function(dt){S.stopCd-=dt;if(S.stop>0){S.stop-=dt;return}
 _step2(dt);
 for(const f of foes){const p=f.o.position;
  if(f.kx||f.kz){p.x+=f.kx*dt;p.z+=f.kz*dt;const q=Math.exp(-12*dt);f.kx*=q;f.kz*=q;if(Math.hypot(p.x,p.z)>R){const l=R/Math.hypot(p.x,p.z);p.x*=l;p.z*=l}}
  if(f.type=='shield'){const want=Math.atan2(P.position.x-p.x,P.position.z-p.z),a=Math.atan2(Math.sin(want-f.face),Math.cos(want-f.face));f.face+=Math.max(-1.5*dt,Math.min(1.5*dt,a));f.o.rotation.y=f.face;gripShield(f)}
  if(f.type=='healer'&&(f.heal-=dt)<=0){f.heal=3;let any=false;for(const q of foes)if(q!==f&&q.hp<q.max){q.hp=Math.min(q.max,q.hp+q.max*(q.boss?.03:.25));burst(q.o.position,'ghost',6);any=true}if(any){wave_fx(p,3,0x60ff80);tone(520,.3,'sine',.06,900)}}}};

const EYES={angel:[[426,149],[454,149]],dragon:[[192,350],[382,350]],knight:[[315,184],[413,184]]};
function redEyes(f){let sk;f.o.traverse(n=>{if(n.isSkinnedMesh&&!sk)sk=n});const pts=EYES[f.k];if(!sk||!pts)return;const H=G[f.k].H,h=H*.45,probe=new T.Mesh(G[f.k].g,new T.MeshBasicMaterial({side:2})),ray=new T.Raycaster();probe.updateMatrixWorld(true);
 for(const[px,py]of pts){const x=(px/600-.5)*h,y=H-py/600*h;ray.set(V(x,y,30),V(0,0,-1));const hit=ray.intersectObject(probe)[0];if(!hit)continue;
  const e=sprite(DOT,H*.05);e.material.color.set(0xff0808);e.position.set(x,y,hit.point.z+H*.022).applyMatrix4(sk.skeleton.boneInverses[2]);sk.skeleton.bones[2].add(e)}}
function shadowOf(k,who,hp){if(who)boss(who);else spawn(k);const f=foes[foes.length-1];
 f.o.traverse(n=>{if(n.isMesh){n.material=new T.MeshStandardMaterial({color:0x040406,roughness:.55,metalness:.5,skinning:!!n.isSkinnedMesh});n.material.userData={e:0x0a0000}}});
 (f.orbs||[]).forEach(o=>o.material.color.set(0xff1020));
 f.shade=true;f.name='Shadow '+(f.name||'foe');f.hp=f.max=hp*1.25;f.sp*=1.25;f.cool*=.8;f.ab=4;f.an=0;redEyes(f);
 say(f.name+' rises');shake=1;wave_fx(f.o.position,9,0xff1020);tone(55,1.6,'sawtooth',.18,30)}
const _hit3=hit;
hit=function(f,d,quiet){const had=foes.includes(f),at=f.o.position.clone();_hit3(f,d,quiet);
 if(had&&!foes.includes(f)){wave_fx(at,f.boss?7:2.2,f.boss?0xff1020:0xffa040);
  if(f.boss&&!f.shade&&f.k!='totem'){const k=f.mama?'mama':f.k,who=f.who,hp=f.max;later.push({t:1.6,f:()=>shadowOf(k,who,hp)})}}};
function darkMove(f){const p=f.o.position,m=f.an++%3;tone(70,.8,'sawtooth',.14,35);
 if(m==0){boom(p.clone().setY(1.5),2,'void');p.copy(P.position).addScaledVector(S.dir,-3);p.y=0;if(p.length()>R)p.setLength(R);zone(p,4,1,20,'void')}
 else if(m==1)for(let i=0;i<14;i++){const a=i/14*6.283;shoot(p.clone().setY(1.2),V(Math.cos(a),0,Math.sin(a)),'void',false,9,.4)}
 else{for(let i=0;i<4;i++)zone(i?V(P.position.x+Math.random()*8-4,0,P.position.z+Math.random()*8-4):P.position,2.2,1+i*.25,16,'void');if(foes.length<4)spawn('assassin')}}
let taken=[];
PERKS.forEach(q=>{const f=q[2];q[2]=()=>{taken.push([S.wave,f]);f()}});
const _start3=start;
start=function(from=1){taken=from>1?taken.filter(b=>b[0]<from):[];_start3(from);taken.forEach(b=>b[1]())};
const arrows=[];let mote=0;
const vig=document.createElement('div');vig.style.cssText='position:fixed;inset:0;pointer-events:none;transition:box-shadow .6s';document.body.append(vig);
const _step3=step;
step=function(dt){const was=S.atk;_step3(dt);
 if(S.atk>was+.2&&WP[S.w].k!='gun'){arc(P.position,S.dir,2.8,0xffd9a0)}
 if((mote-=dt)<0){mote=.07;ember(V(Math.random()*24-12,Math.random()*2,Math.random()*24-12),.5)}
 let dark=false,n=0;
 for(const f of[...foes]){if(f.shade){dark=true;if(Math.random()<.6)ember(f.o.position.clone().setY(Math.random()*3),f.r,2,'void');if(!f.drop&&!f.rise&&(f.ab-=dt)<=0){f.ab=f.hp<f.max/2?3.2:4.8;darkMove(f)}}
  const v=f.o.position.clone().setY(1).project(cam);if(Math.abs(v.x)<1&&Math.abs(v.y)<1)continue;
  let e=arrows[n];if(!e){e=arrows[n]=document.createElement('i');e.textContent='➤';e.style.cssText='position:fixed;pointer-events:none;font:22px sans-serif;text-shadow:0 0 6px #000';document.body.append(e)}n++;
  const m=Math.max(Math.abs(v.x),Math.abs(v.y)),x=v.x/m*.88,y=v.y/m*.8;e.style.display='';e.style.color=f.shade?'#f33':f.type=='healer'?'#6f8':'#fb5';e.style.left=(x+1)*innerWidth/2-11+'px';e.style.top=(1-y)*innerHeight/2-11+'px';e.style.transform='rotate('+Math.atan2(-y*innerHeight,x*innerWidth)+'rad)'}
 for(;n<arrows.length;n++)arrows[n].style.display='none';
 vig.style.boxShadow=dark?'inset 0 0 120px 40px rgba(120,0,10,.75)':'inset 0 0 90px 20px rgba(0,0,0,.55)'};
const _end3=end;end=function(w){_end3(w);arrows.forEach(e=>e.style.display='none');vig.style.boxShadow='none'};

let rockTex;const rock=(c=0x67645c)=>{rockTex=rockTex||cvs(128,g=>{g.fillStyle='#b9b4a8';g.fillRect(0,0,128,128);for(let i=0;i<900;i++){const v=90+Math.random()*130|0;g.fillStyle=`rgba(${v},${v-4},${v-12},.5)`;g.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*5,1+Math.random()*4)}
 g.strokeStyle='rgba(40,36,30,.6)';for(let i=0;i<9;i++){let x=Math.random()*128,y=Math.random()*128;g.beginPath();g.moveTo(x,y);for(let j=0;j<5;j++)g.lineTo(x+=Math.random()*20-10,y+=Math.random()*14);g.stroke()}});
 return new T.MeshStandardMaterial({color:c,map:rockTex,bumpMap:rockTex,bumpScale:.06,roughness:.95,flatShading:true})};
const part=(to,g,m,x,y,z)=>{const n=new T.Mesh(g,m);n.position.set(x,y,z);n.castShadow=n.receiveShadow=true;to.add(n);return n};
function stoneTotem(o){[...o.children].forEach(c=>o.remove(c));const a=rock(),d=rock(0x47443d),eye=new T.MeshBasicMaterial({color:0xffa630}),B=(w,h,z)=>new T.BoxGeometry(w,h,z);
 part(o,new T.CylinderGeometry(.85,.95,.22,8),d,0,.11,0);part(o,new T.CylinderGeometry(.68,.76,.2,8),a,0,.32,0);
 [[.9,.55,.7,.05],[.78,.5,1.24,-.07]].forEach(([w,h,y,r])=>part(o,B(w,h,w),a,0,y,0).rotation.y=r);
 part(o,B(1.02,.14,1.02),d,0,1.56,0);part(o,B(.86,.78,.8),a,0,2.02,0);
 part(o,B(.96,.16,.2),d,0,2.27,.4);part(o,B(.16,.34,.18),d,0,1.99,.44);part(o,B(.5,.12,.14),d,0,1.72,.41);
 for(const x of[-.23,.23]){part(o,B(.22,.13,.06),d,x,2.11,.4);part(o,B(.13,.06,.02),eye,x,2.11,.44)}
 for(const x of[-.52,.52])part(o,B(.18,.5,.42),d,x,2.05,0).rotation.z=-x*.35;
 part(o,B(1.08,.18,1.02),d,0,2.5,0);part(o,new T.ConeGeometry(.66,.5,4),a,0,2.84,0).rotation.y=Math.PI/4}
function mkShield(){const g=new T.Group(),sh=new T.Shape();sh.moveTo(-.42,.48);sh.lineTo(.42,.48);sh.lineTo(.42,.05);sh.quadraticCurveTo(.36,-.42,0,-.68);sh.quadraticCurveTo(-.36,-.42,-.42,.05);sh.closePath();
 const std=(c,r,me)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:me}),iron=std(0x9a9ea8,.35,.85),wood=std(0x5a3418,.8,.05),ex=d=>new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:.035,bevelThickness:.025,bevelSegments:2});
 part(g,ex(.05),iron,0,0,0);part(g,ex(.04),wood,0,.005,.055).scale.set(.84,.85,1);
 part(g,new T.BoxGeometry(.09,.9,.03),iron,0,-.07,.13);part(g,new T.BoxGeometry(.66,.09,.03),iron,0,.14,.13);
 part(g,new T.SphereGeometry(.14,14,8,0,6.283,0,1.571),iron,0,.14,.14).rotation.x=Math.PI/2;
 for(const[x,y]of[[-.34,.4],[.34,.4],[-.34,.04],[.34,.04],[0,-.56]])part(g,new T.SphereGeometry(.035,8,6),iron,x,y,.09);
 part(g,new T.CylinderGeometry(.035,.035,.34,8),std(0x2a1a10,.9,0),0,.08,-.11);for(const y of[-.08,.24])part(g,new T.BoxGeometry(.06,.05,.12),iron,0,y,-.05);
 return g}
const hands={};
function handLocal(sk){const k=sk.geometry.uuid;if(hands[k])return hands[k];const g=sk.geometry,p=g.attributes.position,si=g.attributes.skinIndex,inv=sk.skeleton.boneInverses[6],pts=[];
 for(let i=0;i<p.count;i++)if(si.getX(i)==6)pts.push(V(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(inv));
 pts.sort((a,b)=>b.lengthSq()-a.lengthSq());const top=pts.slice(0,Math.max(1,pts.length*.2|0)),c=V();top.forEach(v=>c.add(v));return hands[k]=c.divideScalar(top.length)}
function gripShield(f){let sk;f.o.traverse(n=>{if(n.isSkinnedMesh&&!sk)sk=n});const B=f.o.userData.B;if(!sk||!B||!f.plate)return;const guard=f.wind<=0&&!(f.swing>0);
 if(guard){B[4].rotation.set(-.55,0,.12);B[6].rotation.set(-1.05,0,0)}
 f.o.updateMatrixWorld(true);const at=B[6].localToWorld(handLocal(sk).clone());f.o.worldToLocal(at);
 f.plate.position.set(at.x,at.y-.08,at.z+.11);f.plate.rotation.set(0,guard?0:.9,0)}
const _spawn3=spawn;
spawn=function(k){_spawn3(k);if(k=='totem')stoneTotem(foes[foes.length-1].o);if(k=='shield')gripShield(foes[foes.length-1])};
function setup2(){P.traverse(n=>{if(n.isSkinnedMesh)pm=n.material});origMap=pm.map;setKnight('fire')}
