/* Ruinguard by Shaurya */
{
const canv=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;return x};
const speck=(g,w,h,n)=>{for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,.18)':'rgba(255,255,255,.08)';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*4,1+Math.random()*3)}};
const crackLines=(g,w,h,n,col)=>{g.strokeStyle=col;for(let i=0;i<n;i++){let x=Math.random()*w,y=Math.random()*h;for(let j=0;j<6;j++){g.lineWidth=3-j*.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+=Math.random()*30-15,y+=Math.random()*26-8);g.stroke()}}};
const stoneTex=canv(256,256,g=>{g.fillStyle='#8d877c';g.fillRect(0,0,256,256);speck(g,256,256,3500);crackLines(g,256,256,14,'#3a352e');
 for(let i=0;i<60;i++){g.fillStyle='rgba(70,100,45,.35)';g.beginPath();g.arc(Math.random()*256,190+Math.random()*66,2+Math.random()*9,0,7);g.fill()}});
const std=o=>new T.MeshStandardMaterial(o);
const stone=c=>std({color:c,map:stoneTex,bumpMap:stoneTex,bumpScale:.05,roughness:.93,flatShading:true});

const chisel=(g,a)=>{const p=g.attributes.position,n=(x,y,z)=>{const s=Math.sin(x*91.7+y*47.3+z*73.1)*4375.5;return(s-Math.floor(s)-.5)*a};
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x+n(x,y,z),y+n(y,z,x),z+n(z,x,y))}g.computeVertexNormals();return g};
const poly=(pts,path=new T.Shape())=>{pts.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));return path};
const slab=(s,d)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:1});
function maskGeo(){const s=poly([[-.5,.3],[-.3,.42],[0,.34],[.3,.42],[.5,.3],[.42,-.18],[.22,-.4],[-.22,-.4],[-.42,-.18]]);
 for(const k of[-1,1])s.holes.push(poly([[k*.09,.04],[k*.34,.17],[k*.3,.01]],new T.Path()));
 s.holes.push(poly([[-.26,-.17],[-.13,-.23],[0,-.16],[.13,-.23],[.26,-.17],[.16,-.31],[-.16,-.31]],new T.Path()));return slab(s,.13)}

stoneTotem=function(o){[...o.children].forEach(c=>o.remove(c));
 const a=stone(0xb5ada0),d=stone(0x6d675e),glow=std({color:0x200800,emissive:0xff7a18,emissiveIntensity:1.5}),mg=maskGeo(),u={glow,a,d,shards:[]};
 const drum=(r1,r2,h,y,m,s=10)=>part(o,chisel(new T.CylinderGeometry(r1,r2,h,s,2),.06),m,0,y,0);
 drum(.92,1.05,.22,.11,d,9);drum(.74,.84,.2,.32,a,9);
 [[.6,.42,.82,1],[.52,1.22,.7,.88],[.45,1.93,.62,.77]].forEach(([r,base,h,s],i)=>{const y=base+h/2;
  drum(r*.94,r,h,y,i%2?d:a);
  const face=new T.Group();face.position.set(0,y,r*.97);face.scale.set(s,s*(h/.82),1);o.add(face);
  part(face,new T.PlaneGeometry(.78,.54),glow,0,-.08,.005);part(face,mg,i%2?a:d,0,0,.04);
  part(face,chisel(new T.ConeGeometry(.09,.34,4),.02),a,0,.03,.24).rotation.x=Math.PI;
  for(const k of[-1,1])part(face,new T.ConeGeometry(.045,.2,5),std({color:0xd8ccaa,roughness:.5}),k*.2,-.24,.23).rotation.z=k*-.25;
  drum(r*1.16,r*1.12,.11,base+h+.02,d)});
 for(const k of[-1,1]){
  const w=poly([[0,0],[.95,.55],[.82,.2],[.72,.22],[.66,-.08],[.52,-.02],[.44,-.3],[.3,-.2],[0,-.36]]),wing=part(o,slab(w,.1),d,k*.42,1.66,-.12);wing.scale.x=k;
  [[.34,2.78,.15,.42,-.55],[.56,3.06,.1,.36,-.1],[.58,3.37,.06,.3,.35]].forEach(([x,y,r,h,z])=>part(o,chisel(new T.ConeGeometry(r,h,6),.025),a,k*x,y,0).rotation.z=k*z)}
 const crystal=std({color:0xffb060,emissive:0xff5a10,emissiveIntensity:1.2,roughness:.15,metalness:.3,flatShading:true});
 u.heart=part(o,new T.OctahedronGeometry(.25),crystal,0,3.2,0);u.heart.scale.y=1.7;
 for(let i=0;i<5;i++)u.shards.push(part(o,chisel(new T.TetrahedronGeometry(.17),.08),i%2?crystal:d,0,2,0));
 for(let i=0;i<9;i++){const q=i*.7+.2;part(o,chisel(new T.DodecahedronGeometry(.1+i%3*.06),.07),i%2?a:d,Math.cos(q)*1.15,.08,Math.sin(q)*1.15)}
 u.ring=part(o,new T.RingGeometry(1.3,1.42,9,1),new T.MeshBasicMaterial({color:0xff6a10,transparent:true,opacity:.5,depthWrite:false}),0,.04,0);u.ring.rotation.x=-Math.PI/2;u.ring.castShadow=false;
 o.userData.totem=u};

const half=v=>v<.35?.5-.02*v:.493*(1-Math.pow((v-.35)/.65,2))+.004;
const bow=x=>.02+.15*(1-(x/.52)**2);
function face(cracked){return canv(256,384,g=>{const gr=g.createLinearGradient(0,0,256,384);gr.addColorStop(0,'#56648a');gr.addColorStop(.5,'#2a3350');gr.addColorStop(1,'#171b2b');g.fillStyle=gr;g.fillRect(0,0,256,384);speck(g,256,384,2600);
 g.fillStyle='#8a6a34';g.fillRect(114,0,28,384);g.fillRect(0,112,256,28);
 g.fillStyle='#d9cfb4';g.beginPath();g.arc(128,190,52,0,7);g.fill();g.fillRect(100,222,56,38);
 for(const k of[-1,1]){g.beginPath();g.moveTo(128+k*30,250);g.quadraticCurveTo(128+k*92,245,128+k*80,170);g.quadraticCurveTo(128+k*66,225,128+k*26,232);g.fill()}
 g.fillStyle='#141018';for(const k of[-1,1]){g.beginPath();g.moveTo(128+k*8,188);g.lineTo(128+k*42,170);g.lineTo(128+k*32,204);g.fill();g.fillRect(128+k*12-3,236,6,24)}
 g.strokeStyle='rgba(225,235,255,.55)';g.lineWidth=1.5;for(let i=0;i<34;i++){const x=Math.random()*256,y=Math.random()*384;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*46-12,y+Math.random()*30);g.stroke()}
 if(cracked)crackLines(g,256,384,16,'#05040a')})}
let cache;
mkShield=function(){if(!cache){
  const sheet=z=>{const g=new T.PlaneGeometry(1,1,16,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)*2*half(.5-p.getY(i)),y=.6-(.5-p.getY(i))*1.35;p.setXYZ(i,x,y,bow(x)+z)}g.computeVertexNormals();return g};
  const edge=[];for(let i=0;i<=12;i++){const v=i/12,x=half(v);edge.push(V(x,.6-v*1.35,bow(x)-.02))}
  const loop=[...edge,...edge.slice(0,-1).reverse().map(q=>V(-q.x,q.y,q.z))];
  for(let i=1;i<6;i++){const x=half(0)*(1-i/3);loop.push(V(x*-1,.6,bow(x)-.02))}
  const curve=new T.CatmullRomCurve3(loop,true,'catmullrom',.15);
  cache={front:sheet(0),back:sheet(-.06),rim:new T.TubeGeometry(curve,96,.045,8,true),studs:curve.getSpacedPoints(18),whole:face(),broke:face(true),
   wood:canv(128,128,g=>{for(let i=0;i<6;i++){g.fillStyle=i%2?'#5a3a1e':'#48301a';g.fillRect(i*22,0,22,128)}speck(g,128,128,600)})}}
 const g=new T.Group(),c=cache,iron=std({color:0x8d929e,roughness:.38,metalness:.9}),rim=iron.clone(),brass=std({color:0xb8904a,roughness:.35,metalness:.95}),leather=std({color:0x3a2414,roughness:.9});
 const paint=std({map:c.whole,bumpMap:c.whole,bumpScale:.02,roughness:.45,metalness:.55});
 part(g,c.front,paint,0,0,0);part(g,c.back,std({map:c.wood,roughness:.85,side:T.BackSide}),0,0,0);part(g,c.rim,rim,0,0,0);
 c.studs.forEach(q=>part(g,new T.SphereGeometry(.032,8,6),brass,q.x,q.y,q.z+.04));
 part(g,new T.TorusGeometry(.17,.035,8,20),brass,0,.19,.18);
 part(g,new T.SphereGeometry(.15,16,8,0,6.283,0,1.571),iron,0,.19,.16).rotation.x=Math.PI/2;
 part(g,new T.ConeGeometry(.06,.24,8),iron,0,.19,.41).rotation.x=Math.PI/2;
 for(const k of[-1,1]){part(g,new T.ConeGeometry(.055,.28,6),iron,k*.52,.62,.04).rotation.z=-k*.8}
 part(g,new T.CylinderGeometry(.035,.035,.34,8),leather,0,.08,-.1);for(const y of[-.08,.24])part(g,new T.BoxGeometry(.11,.06,.2),leather,0,y,0);
 g.userData={paint,rim};return g};

const hit4=hit;
hit=function(f,d,quiet){const had=foes.includes(f);
 if(had&&f.type=='shield'&&!quiet&&f.wind<=0&&!(f.swing>0)){const p=f.o.position,v=p.clone().sub(P.position).setY(0).normalize();
  if(-v.x*Math.sin(f.face)-v.z*Math.cos(f.face)>.4){f.block=.18;const at=f.plate.getWorldPosition(V());for(let i=0;i<14;i++)ember(at,.3,7,'holy')}}
 hit4(f,d,quiet);
 const u=f.o.userData.totem;
 if(had&&u&&!foes.includes(f)){const bits=f.o.children.map(m=>({m,v:V(m.position.x*3+Math.random()*3-1.5,2+Math.random()*4,m.position.z*3+Math.random()*3-1.5)}));
  u.ring.visible=false;u.glow.emissiveIntensity=0;
  anims.push({t:0,f:(q,dt)=>{for(const b of bits){b.v.y-=12*dt;b.m.position.addScaledVector(b.v,dt);if(b.m.position.y<.1){b.m.position.y=.1;b.v.set(0,0,0)}else{b.m.rotation.x+=dt*4;b.m.rotation.z+=dt*3}}return q.t<2}})}};
const step4=step;
step=function(dt){step4(dt);
 for(const f of foes){const u=f.o.userData.totem,hurt=f.hurt>0;
  if(u){const charge=Math.max(0,1-f.cd/1.2),low=1-f.hp/f.max;
   u.glow.emissiveIntensity=1.2+Math.sin(t*3)*.3+charge*2+(Math.random()<low*.3?1.5:0);
   u.a.emissive.setHex(hurt?0x666666:0);u.d.emissive.setHex(hurt?0x666666:0);
   u.heart.position.y=3.2+Math.sin(t*2)*.12;u.heart.rotation.y+=dt*(1+charge*6);u.heart.scale.setScalar(1+charge*.4);u.heart.scale.y*=1.7;
   u.shards.forEach((s,i)=>{const q=t*(.8+low*2)+i*1.256,r=1.05-charge*.35;s.position.set(Math.cos(q)*r,1.8+Math.sin(t*2+i)*.35,Math.sin(q)*r);s.rotation.x+=dt*2;s.rotation.y+=dt});
   u.ring.rotation.z+=dt*(.4+charge*3);u.ring.material.opacity=.3+charge*.6}
  if(f.plate){const s=f.plate.userData;if(f.block>0){f.block-=dt;f.plate.position.z-=Math.max(0,f.block)*.8;f.plate.rotation.x=-f.block*1.5}
   s.rim.emissive.setHex(f.block>0?0xffc060:0);s.paint.emissive.setHex(hurt?0x555555:0);
   const m=f.hp<f.max/2?cache.broke:cache.whole;if(s.paint.map!==m)s.paint.map=s.paint.bumpMap=m}}};
}
