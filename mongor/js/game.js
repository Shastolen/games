/* Mongor by Shaurya */
const $=i=>document.getElementById(i),R=Math.random,PI=Math.PI,V=THREE.Vector3;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x93a6b8);scene.fog=new THREE.FogExp2(0x93a6b8,.0065);
const cam=new THREE.PerspectiveCamera(60,1,.1,400),ren=new THREE.WebGLRenderer({antialias:true});
ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= all\( bvec2\( directLight\.visible, receiveShadow \) \) \? getShadow\( directionalShadowMap\[ i \][^;]*;/,`
#if UNROLLED_LOOP_INDEX == 0 && NUM_DIR_LIGHT_SHADOWS > 1
{ vec3 pc=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w; bool nr=all(greaterThan(pc.xy,vec2(.02)))&&all(lessThan(pc.xy,vec2(.98)));
 if(receiveShadow) directLight.color*= nr ? getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0])
 : getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]); }
#endif`);document.body.appendChild(ren.domElement);
function size(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
scene.add(new THREE.HemisphereLight(0xdde8ff,0x4a4030,.45));
const sun=new THREE.DirectionalLight(0xffdfae,2.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,far:130});scene.add(sun,sun.target);
const far=new THREE.DirectionalLight(0x000000,1);far.castShadow=true;far.shadow.mapSize.set(1024,1024);far.shadow.bias=-.001;Object.assign(far.shadow.camera,{left:-70,right:70,top:70,bottom:-70,far:160});scene.add(far,far.target);
ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.78;
const TL=new THREE.TextureLoader();
function tex(n,rp,srgb){const t=TL.load(TX[n]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rp,rp);t.anisotropy=4;if(srgb)t.encoding=THREE.sRGBEncoding;return t}
const pbr=(n,rp)=>({map:tex(n+'_diffuse',rp,1),bumpMap:tex(n+'_bump',rp),bumpScale:.03,roughnessMap:tex(n+'_roughness',rp)});

const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const noise=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>hash(a%p,b%p);return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v};
const fbm=(x,y)=>noise(x*8,y*8,8)*.55+noise(x*16,y*16,16)*.3+noise(x*48,y*48,48)*.15;
function data(n,fn,rp=1){const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++)d.set(fn(x/n,y/n),(y*n+x)*4);const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rp,rp);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
function normals(h,rp){return data(128,(x,y)=>{const e=1/128,dx=(h((x+e)%1,y)-h((x+1-e)%1,y))*3,dy=(h(x,(y+e)%1)-h(x,(y+1-e)%1))*3,l=Math.hypot(dx,dy,1);return[128-dx/l*127,128-dy/l*127,128+127/l,255]},rp)}
const scaleN=normals((x,y)=>{const r=Math.floor(y*8),u=(x*8+(r%2)*.5)%1-.5,v=y*8%1;return Math.max(0,1-Math.hypot(u*1.7,v-.3))},2);
const dentN=normals((x,y)=>fbm(x,y)*.6,1),scratch=data(128,(x,y)=>{const v=120+noise(x*4,y*96,96)*90+fbm(x,y)*60;return[v,v,v,255]});
const vein=(x,y)=>Math.pow(Math.max(0,1-Math.abs(fbm(x,y)-.5)*14),2);
const soft=data(64,(x,y)=>{const a=Math.pow(Math.max(0,1-Math.hypot(x-.5,y-.5)*2),2);return[255,255,255,a*255]});
const halos=[];
function halo(p,c,sz,x,y,z){const m=new THREE.SpriteMaterial({map:soft,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});const o=new THREE.Sprite(m);o.scale.set(sz,sz,1);o.position.set(x,y,z);p.add(o);halos.push(o);return o}
const glow=c=>new THREE.MeshStandardMaterial({color:0x111111,emissive:c,emissiveIntensity:2});
const mats={},M=c=>{if(mats[c])return mats[c];let o={color:new THREE.Color(c).convertSRGBToLinear(),roughness:.85};
 if(c==0x5a4028)o={map:tex('bark_color',1,1),normalMap:tex('bark_normal',1),roughnessMap:tex('bark_roughness',1)};
 else if(c==0x55703a)o={map:tex('grasslight-big',45,1),normalMap:tex('grasslight-big-nm',45),roughness:1};
 else if([0x77736c,0x6a665f,0x6f6b64,0x8d877b,0x8b8678,0x7d7a72].includes(c))o=Object.assign(pbr('brick',c==0x8b8678?9:1),{color:c==0x8b8678?0x6d7c88:0x9fb0c0});
 else if([0x4d3722,0x32220f,0x5a4028,0x6b4a28,0x4a3220].includes(c))o=Object.assign(pbr('hardwood2',1),{color:0xbbbbbb});
 else if([0xaab0b8,0x8d939b,0x5b6068,0xd8dde2,0x9a9da2,0x55585e].includes(c)){o.metalness=.9;o.roughness=.7;o.color.multiplyScalar(c==0xd8dde2?.6:.38);o.roughnessMap=scratch;o.normalMap=c==0x8d939b||c==0x5b6068?scaleN:dentN;o.normalScale=new THREE.Vector2(.3,.3)}
 else if(c==0xb89b4a||c==0xc9a94e){o.metalness=1;o.roughness=.3}
 return mats[c]=new THREE.MeshStandardMaterial(o)};
{const e=new THREE.Scene(),g=new THREE.SphereGeometry(30,32,16),p=g.attributes.position,col=[];for(let i=0;i<p.count;i++){const h=p.getY(i)/30,c=h>0?new THREE.Color(0xc9d8e8).lerp(new THREE.Color(0x3a66a8),h):new THREE.Color(0x4a4030);col.push(c.r,c.g,c.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));e.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 const l=new THREE.Mesh(new THREE.SphereGeometry(3),new THREE.MeshBasicMaterial({color:new THREE.Color(8,6,4)}));l.position.set(8,6,-26);e.add(l);scene.environment=new THREE.PMREMGenerator(ren).fromScene(e).texture}
function mesh(g,c,p,x=0,y=0,z=0){const m=new THREE.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const box=(w,h,d,c,p,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),c,p,x,y,z);
const cyl=(a,b,h,c,p,x,y,z,n=10)=>mesh(new THREE.CylinderGeometry(a,b,h,n),c,p,x,y,z);
const ball=(r,c,p,x,y,z)=>mesh(new THREE.SphereGeometry(r,12,9),c,p,x,y,z);
const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};

const WALLGUNS=[.35,1.05,1.75,4.53,5.23,5.93],AR=22.8,circles=[],racks=[];
{const ground=(r,y,m)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.04,96),m);o.position.y=y;o.receiveShadow=true;scene.add(o)};
 ground(150,-.08,M(0x55703a));ground(26.5,-.022,new THREE.MeshStandardMaterial({map:tex('brick_diffuse',16,1),color:0x77808a,roughness:.9}));}
cyl(14,14,.04,0x8b8678,scene,0,0,0,48).castShadow=false;
{const st=grp(scene),ST=0x8d877b,DK=0x6a665f,MID=0x77736c,N=36,RW=25.2,W2=RW*PI*2/N;

 const crack=normals((x,y)=>fbm(x,y)*.5-vein(x,y)*.45,2);
 for(const [c,col] of [[ST,0xd6cbb8],[MID,0xb3aa9c],[DK,0x80776e]]){const m=M(c);m.color.set(col).convertSRGBToLinear();m.normalMap=crack;m.normalScale=new THREE.Vector2(.7,.7);m.roughness=.92;m.metalness=0;m.envMapIntensity=.6}
 const ringM=(r,t,c,y)=>{const m=mesh(new THREE.TorusGeometry(r,t,5,120),c,st,0,y,0);m.rotation.x=PI/2};
 ringM(14.2,.18,ST,.02);ringM(23.6,.22,DK,.02);
 for(let i=0;i<N;i++){if(i==18)continue;const a=i*PI*2/N,low=Math.abs(Math.atan2(Math.sin(a-2.85),Math.cos(a-2.85)))<.4;
  const g=grp(st,Math.sin(a)*RW,0,Math.cos(a)*RW);g.rotation.y=a+PI;
  const p=grp(st,Math.sin(a+PI/N)*RW,0,Math.cos(a+PI/N)*RW);p.rotation.y=a+PI/N+PI;
  box(W2+.1,1.2,1,MID,g,0,.6,0);box(W2+.2,.2,1.3,ST,g,0,1.3,0);
  if(low){box(.7,1,.9,DK,p,0,1.8,0);ball(.32,ST,p,0,2.6,0);continue}
  cyl(.38,.45,3.4,ST,p,0,3,.3);box(1.1,.3,1.1,DK,p,0,4.85,.3);box(.8,7,1,MID,p,0,3.5,-.2);
  box(W2,3.6,.3,0x32220f,g,0,3.1,-.7);
  mesh(new THREE.TorusGeometry(W2/2-.45,.22,6,16,PI),ST,g,0,3.6,.2);
  box(W2+.1,1.6,1,MID,g,0,5.8,0);box(W2+.2,.25,1.4,ST,g,0,6.7,0);
  for(const x of[-1.2,0,1.2])box(.7,.8,.8,DK,g,x,7.2,0);
  if(i%3==0){box(1.3,2.8,.08,i%2?0x8a2a2a:0x2a467a,g,0,3.3,.55);box(1.6,.12,.12,0xb89b4a,g,0,4.75,.55)}}
 for(let i=0;i<8;i++){const a=i*PI/4;if(Math.abs(Math.atan2(Math.sin(a-2.85),Math.cos(a-2.85)))<.5)continue;
  const g=grp(st,Math.sin(a)*27.5,0,Math.cos(a)*27.5);cyl(2.1,2.4,11,MID,g,0,5.5,0,16);cyl(2.5,2.5,.6,ST,g,0,11,0,16);mesh(new THREE.ConeGeometry(2.8,4.5,16),0x7a2e28,g,0,13.5,0)}
 for(let i=0;i<22;i++){const a=i*PI*2/22,d=95+hash(i,3)*30,h=14+hash(i,7)*18;mesh(new THREE.ConeGeometry(h*1.5,h,7),i%2?0x52667a:0x465a6c,st,Math.sin(a)*d,h/2-1,Math.cos(a)*d).rotation.y=i}
 {const slate=new THREE.MeshStandardMaterial({color:0x27364f,metalness:.55,roughness:.38,normalMap:scaleN}),gold=new THREE.MeshStandardMaterial({color:0xc9a24a,metalness:1,roughness:.25}),lit=glow(0xffa63d);lit.emissiveIntensity=1.3;
  const put=(m,o)=>(o.material=m,o);
  const tower=(p,x,z,r,h)=>{cyl(r,r*1.12,h,MID,p,x,h/2,z,16);cyl(r*1.25,r*1.05,1,ST,p,x,h,z,16);
   for(let i=0;i<10;i++){const a=i*PI/5;box(r*.35,.9,r*.35,DK,p,x+Math.sin(a)*r*1.1,h+.9,z+Math.cos(a)*r*1.1)}
   put(slate,mesh(new THREE.ConeGeometry(r*1.15,r*2.8,16),DK,p,x,h+1+r*1.4,z));put(gold,ball(r*.14,DK,p,x,h+1.2+r*2.8,z));
   for(let k=1;k<4;k++)for(const a of[-.6,0,.6])if((k+a*5|0)%2==0){const w=box(.4,1,.2,DK,p,x+Math.sin(a)*r*1.07,h*k/4,z+Math.cos(a)*r*1.07);w.rotation.y=a;put(lit,w)}};
  const at=(a,d)=>{const g=grp(st,Math.sin(a)*d,0,Math.cos(a)*d);g.rotation.y=a+PI;return g};
  for(const a of[2.4,3.3]){const g=at(a,31);tower(g,0,0,2.8,15);box(1.8,5,.1,0x8a2a2a,g,0,9,3.1);halo(g,0xff9a30,2.5,0,4,3.4)}
  const castle=k=>{  box(16,15,10,MID,k,0,7.5,0);box(17,1,11,ST,k,0,15,0);
  for(let x=-7;x<=7;x+=2)box(1,1.2,1,DK,k,x,16,5);
  for(const x of[-8,8])for(const z of[-5,5])tower(k,x,z,2.2,19);tower(k,0,-1,4,26);
  for(let y=4;y<14;y+=4)for(let x=-5;x<=5;x+=2.5){put(lit,box(.7,1.5,.2,DK,k,x,y,5.1));box(1,.25,.5,ST,k,x,y+.95,5.2)}
};
  castle(at(3.95,46));for(const [a,d,z] of[[.15,66,1.9],[1.55,62,1.6],[5,64,1.75]]){const g=at(a,d);g.scale.setScalar(z);castle(g)}
  const iron=new THREE.MeshStandardMaterial({color:0x22252a,metalness:.9,roughness:.42,normalMap:dentN});
  const cannon=g=>{const b=grp(g,0,.85,0);b.rotation.x=-.14;put(iron,cyl(.2,.33,2,DK,b,0,0,.35,14)).rotation.x=PI/2;
   for(const [z,r] of[[-.6,.34],[.1,.29],[1.3,.23]])put(iron,mesh(new THREE.TorusGeometry(r,.05,6,16),DK,b,0,0,z));put(iron,ball(.3,DK,b,0,0,-.65));
   for(const x of[-.48,.48]){const w=cyl(.55,.55,.14,0x4a3220,g,x,.55,0,14);w.rotation.z=PI/2;put(iron,mesh(new THREE.TorusGeometry(.55,.05,5,20),DK,g,x,.55,0)).rotation.y=PI/2}
   box(.7,.25,1.8,0x4d3722,g,0,.55,-.35)};
  for(const a of[.45,-.45,1.9,-1.9]){cannon(at(a,21));circles.push([Math.sin(a)*21,Math.cos(a)*21,1]);
   for(const [x,y,z] of[[0,0,0],[.36,0,0],[.18,0,.31],[.18,.29,.1]])put(iron,ball(.18,DK,st,Math.sin(a+.09)*21+x,.18+y,Math.cos(a+.09)*21+z))}
  for(const a of WALLGUNS){const g=at(a,25);g.position.y=6.8;cannon(g)}
  for(const a of[0,.9,-.9,1.7,-1.7])tower(at(a,33),0,0,2.4,12)}
 merge(st);st.traverse(o=>{if(o.isMesh)o.castShadow=false});}
for(let i=0;i<8;i++){const a=i*PI/4+PI/8,x=Math.sin(a)*16,z=Math.cos(a)*16;cyl(.5,.6,4,0x8d877b,scene,x,2,z);box(.1,1.4,.8,i%2?0x8a2a2a:0x2a467a,scene,x,3,z).lookAt(0,3,0);circles.push([x,z,.65])}

const flames=[];
{const deco=(sz,o,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),new THREE.MeshBasicMaterial(Object.assign({transparent:true,depthWrite:false},o)));m.rotation.x=-PI/2;m.position.y=y;scene.add(m)};
 deco(28,{map:data(512,(x,y)=>[12,10,8,Math.hypot(x-.5,y-.5)<.48?vein(x,y)*140:0])},.035);
 deco(9,{map:data(256,(x,y)=>{const d=Math.hypot(x-.5,y-.5),a=Math.max(vein(x,y)*(d<.42),Math.abs(d-.45)<.008?1:0);return[60,200,255,a*170]}),blending:THREE.AdditiveBlending},.045);
 for(let i=0;i<8;i++){const a=i*PI/4+PI/8,x=Math.sin(a)*15.2,z=Math.cos(a)*15.2;cyl(.04,.05,.5,0x4a3220,scene,x,2.3,z);flames.push(halo(scene,0xff8a2a,1,x,2.75,z),halo(scene,0xffe090,.45,x,2.65,z))}}

const W={doom:{n:'Doombrand',dmg:19,reach:3,spd:1.05,shield:false,tip:1.65,specials:true},mongor:{n:'Angel Blade',dmg:17,reach:2.4,spd:1.1,shield:false,tip:1.65,specials:true},sword:{n:'Sword',dmg:14,reach:2.0,spd:1,shield:true,specials:true},mace:{n:'Winged Mace',dmg:20,reach:1.95,spd:1.22,shield:true,specials:true},staff:{n:"Eternity's Bo",dmg:13,reach:2.75,spd:.88,shield:false,specials:true}};
function wingSet(g,z,size,color){const m=new THREE.MeshStandardMaterial({color,metalness:.85,roughness:.2,emissive:0x221a08,side:THREE.DoubleSide});
 for(const x of[-1,1])for(let i=0;i<6;i++){const L=(.34-i*.035)*size,h=new THREE.Shape();h.moveTo(0,0);h.quadraticCurveTo(L*.5,.07*size,L,.02*size);h.quadraticCurveTo(L*.5,-.035*size,0,-.025*size);
  const f=new THREE.Mesh(new THREE.ShapeGeometry(h),m);f.rotation.set(PI/2,0,0);f.scale.x=x;f.position.set(x*.03,i*.003,z-i*.028*size);const q=new THREE.Group();q.add(f);f.position.set(0,0,0);q.position.set(x*.03,0,z-i*.03*size);q.rotation.y=-x*(.85-i*.2);f.castShadow=true;g.add(q)}}
function weapon(k,p){const g=grp(p);
 if(k=='mongor'||k=='doom'){const evil=k=='doom';const std=o=>new THREE.MeshStandardMaterial(o),steel=std({color:0x8f9bb0,metalness:1,roughness:.24,normalMap:scaleN,normalScale:new THREE.Vector2(.25,.25)}),obs=std({color:evil?0x171520:0xf4efe2,metalness:.8,roughness:.35,normalMap:dentN}),gold=std({color:evil?0x5a1014:0xd4a63c,metalness:1,roughness:.22}),rune=glow(evil?0xff1a10:0x38c8ff);
  const put=(m,o)=>(o.material=m,o),flat=(pts,d,m)=>{const h=new THREE.Shape();pts.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));const o=put(m,mesh(new THREE.ExtrudeGeometry(h,{depth:d,bevelThickness:.008,bevelSize:.012,bevelSegments:1}),0x32220f,g));o.rotation.x=PI/2;o.position.y=d/2;return o};
  const both=a=>a.concat(a.slice().reverse().map(([x,y])=>[-x,y]));
  flat(both([[.085,.2],[.11,.42],[.075,.52],[.095,1.15],[.155,1.34],[.085,1.36],[0,1.72]]),.014,steel);
  flat(both([[.045,.2],[.038,1.2],[0,1.45]]),.026,obs);
  for(const y of[-.022,.022]){box(.008,.004,1.05,0x32220f,g,0,y,.78).material=rune;for(let i=0;i<6;i++){const r=put(rune,box(.04,.004,.012,0x32220f,g,0,y,.38+i*.16));r.rotation.y=i%2?.7:-.7}}
  if(!evil)wingSet(g,.16,1.25,0xfff3d0);else for(const x of[-1,1]){flat([[0,.13],[x*.16,.16],[x*.31,.36],[x*.22,.29],[x*.25,.42],[x*.12,.24],[0,.24]],.03,gold);flat([[0,.12],[x*.2,.08],[x*.27,-.02],[x*.12,.09],[0,.08]],.024,obs)}
  put(obs,cyl(.026,.03,.34,0x32220f,g,0,0,-.05)).rotation.x=PI/2;for(let i=-3;i<=3;i++)put(gold,mesh(new THREE.TorusGeometry(.031,.006,5,12),0x32220f,g,0,0,-.05+i*.045));
  put(gold,mesh(new THREE.OctahedronGeometry(.075),0x32220f,g,0,0,-.27));
  for(const y of[-.04,.04])put(rune,ball(.035,0x32220f,g,0,y,.16));
  for(let i=0;i<9;i++){const z=.34+i*.13;const runeBar=box(.055,.012,.025,0x32220f,g,0,.035,z);runeBar.material=rune}
  halo(g,evil?0xff2a10:0x2aa8ff,.55,0,0,.16);for(let i=0;i<5;i++)halo(g,evil?0xd01008:0x1878ff,.28,0,0,.48+i*.27)}
 if(k=='sword'){for(const x of[-1,1]){const q=mesh(new THREE.ConeGeometry(.022,.13,6),0x5b6068,g,x*.2,0,.19);q.rotation.x=PI/2;q.rotation.z=-x*.5}ball(.03,0x3fb6c9,g,0,0,.1).material=glow(0x2a88ff);
  cyl(.019,.022,.2,0x3b2818,g,0,0,0).rotation.x=PI/2;for(let i=-3;i<=3;i++)mesh(new THREE.TorusGeometry(.022,.004,5,10),0x32220f,g,0,0,i*.028);
  mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V(-.17,0,.17),new V(0,0,.085),new V(.17,0,.17)),16,.016,8),0xb89b4a,g);
  const b=new THREE.Shape();b.moveTo(-.036,.12);b.lineTo(-.026,.85);b.lineTo(0,1);b.lineTo(.026,.85);b.lineTo(.036,.12);
  mesh(new THREE.ExtrudeGeometry(b,{depth:.006,bevelThickness:.005,bevelSize:.006,bevelSegments:1}),0xd8dde2,g,0,.003,0).rotation.x=PI/2;box(.011,.014,.62,0x9a9da2,g,0,0,.45);
  mesh(new THREE.OctahedronGeometry(.045),0xb89b4a,g,0,0,-.14).scale.y=.6}
 if(k=='mace'){
  const dark=0x292d36,steel=0xc5ccd5,gold=0xd9ae50;
  cyl(.052,.07,.92,0x4b2c19,g,0,0,.28).rotation.x=PI/2;
  for(let i=0;i<7;i++){const z=-.02+i*.095;mesh(new THREE.TorusGeometry(.055,.009,6,16),gold,g,0,0,z)}
  for(const z of[.54,.72,.9]){mesh(new THREE.TorusGeometry(.17,.025,8,24),gold,g,0,0,z);mesh(new THREE.TorusGeometry(.145,.012,8,24),steel,g,0,0,z+.025)}
  ball(.19,dark,g,0,0,.73);ball(.115,0xff8a22,g,0,0,.73).material=glow(0xff9b32);
  for(let i=0;i<12;i++){const a=i*PI/6,d=new V(Math.cos(a),Math.sin(a),0);const q=mesh(new THREE.ConeGeometry(.055,.32,8),i%2?steel:gold,g,d.x*.19,d.y*.19,.73);q.quaternion.setFromUnitVectors(new V(0,1,0),d)}
  for(let i=0;i<8;i++){const a=i*PI/4;const q=mesh(new THREE.ConeGeometry(.045,.22,7),steel,g,Math.cos(a)*.12,Math.sin(a)*.12,.99);q.rotation.x=PI/2}
  mesh(new THREE.OctahedronGeometry(.105),gold,g,0,0,1.12);
  halo(g,0xff8a22,.65,0,0,.73);wingSet(g,.74,1.6,0xffe9b0);
  cyl(.028,.028,.75,0x4a3220,g,0,0,.26).rotation.x=PI/2;ball(.095,0x55585e,g,0,0,.67);for(let i=0;i<6;i++){const a=i*PI/3;box(.04,.04,.14,0x9a9da2,g,Math.cos(a)*.1,Math.sin(a)*.1,.67)}}
 if(k=='staff'){
  cyl(.036,.036,2.3,0x2a1a10,g,0,0,.34).rotation.x=PI/2;
  for(const z of[-.02,.08,.18,.5,.6,.7])mesh(new THREE.TorusGeometry(.039,.007,6,16),0xc9a24a,g,0,0,z);
  for(const [z,d] of[[1.4,1],[-.72,-1]]){cyl(.052,.052,.24,0xc9a24a,g,0,0,z).rotation.x=PI/2;ball(.075,0x0c4a48,g,0,0,z+d*.17).material=glow(0x18e0c8);
   for(const t of[0,PI/2]){const r=mesh(new THREE.TorusGeometry(.125,.009,8,32),0xc9a24a,g,0,0,z+d*.17);r.rotation.set(PI/2,t,0)}halo(g,0x18e0c8,.55,0,0,z+d*.17)}}
 return g}
function rack(x,z,a){const g=grp(scene,x,0,z);g.rotation.y=a;box(5,2.6,.25,0x4d3722,g,0,1.3,0);box(5.4,.2,.5,0x32220f,g,0,2.65,0);
 ['staff','mace','sword','mace','staff'].forEach((k,i)=>{const w=weapon(k,g);w.position.set(i-2,k=='staff'?.95:1,.22);w.rotation.x=-PI/2;racks.push({k,p:new V(i-2,0,.9).applyAxisAngle(new V(0,1,0),a).add(g.position)})});
 for(let i=-2;i<=2;i++)circles.push([x+Math.cos(a)*i,z-Math.sin(a)*i,.45])}

const V2=(x,y)=>new THREE.Vector2(x,y);
const lathe=(pts,c,p,x=0,y=0,z=0,sz=1,n=20)=>{const m=mesh(new THREE.LatheGeometry(pts.map(q=>V2(...q)),n),c,p,x,y,z);m.scale.z=sz;return m};
const ring=(r,t,c,p,y,sz=1)=>{const m=mesh(new THREE.TorusGeometry(r,t,6,24),c,p,0,y,0);m.rotation.x=PI/2;m.scale.y=sz;return m};
const STEEL=0xaab0b8,DARK=0x5b6068,GOLD=0xb89b4a,LEATH=0x3a2618;
const mailM=new THREE.MeshStandardMaterial({color:0x34363a,metalness:.8,roughness:.5,normalMap:normals((x,y)=>{const d=Math.hypot((x*16+(Math.floor(y*16)%2)*.5)%1-.5,y*16%1-.5);return Math.max(0,1-Math.abs(d-.32)*6)*.35},2),side:THREE.DoubleSide});
const mail=(r0,r1,h,p,y)=>{const m=cyl(r0,r1,h,0,p,0,y,0,20);m.material=mailM;return m};
function canvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function griffin(g,x,y,k){g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=g.strokeStyle='#c8a24c';g.lineCap=g.lineJoin='round';
 const P2=(d)=>g.fill(new Path2D(d)),L=(d,w)=>{g.lineWidth=w;g.stroke(new Path2D(d))};
 P2('M5 -5 C20 -30 30 -70 58 -85 L52 -66 L66 -68 L50 -50 L62 -48 L44 -34 L52 -28 L30 -16 L20 2Z');
 P2('M-22 -38 C-34 -52 -18 -66 -6 -54 L4 -62 L0 -46 C6 -30 18 -10 22 8 C30 22 20 40 8 34 C-12 22 -20 0 -16 -22 L-30 -24 L-46 -18 L-38 -30 L-48 -34Z');
 L('M-10 -8 L-34 -4 L-44 8',8);L('M-6 8 L-28 20 L-40 18',8);L('M8 28 L-4 48 L-18 56',9);L('M18 28 L24 48 L18 66',9);L('M24 18 C50 24 56 -4 40 -8 C32 -8 34 4 44 2',5);g.restore()}
const SH=g=>{g.moveTo(-.21,.27);g.quadraticCurveTo(0,.31,.21,.27);g.bezierCurveTo(.22,0,.15,-.2,0,-.34);g.bezierCurveTo(-.15,-.2,-.22,0,-.21,.27)};
function makeShield(p,tab){const g=grp(p),shape=new THREE.Shape();SH(shape);
 const c1=tab!=0x8c2420?['#e4e4e4','#8c8c8c']:['#2d4878','#1f2024'];
 const t=canvas(256,384,c=>{c.fillStyle=c1[0];c.fillRect(0,0,256,384);c.fillStyle=c1[1];c.beginPath();c.moveTo(0,0);c.lineTo(256,384);c.lineTo(0,384);c.fill();griffin(c,128,180,1.45);c.strokeStyle='#d8d0c0';c.lineWidth=3;c.stroke(new Path2D('M186 268v46M168 290h36'));for(let i=0;i<60;i++){c.strokeStyle='rgba(20,15,10,.35)';c.lineWidth=1;const x=R()*256,y=R()*384;c.beginPath();c.moveTo(x,y);c.lineTo(x+R()*24-12,y+R()*24-12);c.stroke()}});
 const geo=new THREE.ShapeGeometry(shape,20),uv=geo.attributes.uv,q=geo.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i);uv.setXY(i,(x+.22)/.44,(y+.34)/.65);q.setZ(i,.045-x*x*1.3)}geo.computeVertexNormals();
 const face=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:t,roughness:.55,metalness:.25,side:THREE.DoubleSide}));face.castShadow=true;g.add(face);
 const pts=shape.getPoints(16).map(v=>new V(v.x,v.y,.047-v.x*v.x*1.3));mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),64,.017,6,true),GOLD,g);
 pts.filter((_,i)=>i%5==0).forEach(v=>ball(.011,STEEL,g,v.x,v.y,v.z+.016));return g}
function merge(root){root.children.slice().forEach(o=>{if(o.isGroup)merge(o)});const by=new Map();root.children.forEach(o=>{if(o.isMesh&&!o.children.length){if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(o)}});
 by.forEach((list,m)=>{if(list.length<2)return;const A={position:[],normal:[],uv:[]};for(const o of list){o.updateMatrix();const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix);for(const k in A)A[k].push(...g.attributes[k].array);root.remove(o)}
  const g=new THREE.BufferGeometry();for(const k in A)g.setAttribute(k,new THREE.Float32BufferAttribute(A[k],k=='uv'?2:3));const n=new THREE.Mesh(g,m);n.castShadow=n.receiveShadow=true;root.add(n)})}
function knight(tab){const root=grp(scene),body=grp(root);
 const legs=[-.11,.11].map(x=>{const h=grp(body,x,.96,0),sd=x<0?-1:1;
  mail(.075,.065,.44,h,-.22);lathe([[.066,-.42],[.086,-.3],[.102,-.14],[.098,-.04],[.07,0]],STEEL,h);ring(.088,.008,GOLD,h,-.34);
  const n=grp(h,0,-.46,0);ball(.078,STEEL,n,0,0,.015).scale.z=1.1;const w=cyl(.07,.07,.015,STEEL,n,sd*.085,0,0,16);w.rotation.z=PI/2;ring(.072,.007,GOLD,n,-.06);ring(.072,.007,GOLD,n,.06);
  lathe([[.048,-.42],[.058,-.34],[.082,-.16],[.07,-.07],[.06,-.03]],STEEL,n);box(.008,.3,.012,STEEL,n,0,-.22,.077);
  const foot=n.foot=grp(n,0,-.46,0);ball(.066,STEEL,foot,0,0,.02).scale.set(1,.75,1.3);for(let i=0;i<3;i++){const r=.062-i*.008;cyl(r-.006,r,.05,STEEL,foot,0,-.012-i*.006,.08+i*.045,12).rotation.x=PI/2}const tip=mesh(new THREE.ConeGeometry(.036,.13,12),STEEL,foot,0,-.03,.26);tip.rotation.x=PI/2;tip.scale.z=.7;box(.12,.025,.26,LEATH,foot,0,-.055,.07);
  return[h,n]});
 const torso=grp(body,0,.98,0);
 mail(.15,.2,.3,torso,-.04);
 for(let i=0;i<3;i++){lathe([[.19-i*.008,0],[.165-i*.008,.055]],STEEL,torso,0,-.03+i*.045,0,.78);ring(.19-i*.008,.005,DARK,torso,-.03+i*.045,.78)}
 for(const [x,z,ry] of [[-.11,.135,-.3],[.11,.135,.3],[-.11,-.13,.3],[.11,-.13,-.3]]){const t=cyl(.075,.1,.22,STEEL,torso,x,-.14,z,7);t.scale.z=.22;t.rotation.y=ry;box(.19,.014,.014,GOLD,torso,x,-.245,z+Math.sign(z)*.015).rotation.y=ry;box(.025,.09,.012,LEATH,torso,x,-.03,z*1.15)}
 lathe([[.152,.1],[.165,.14]],LEATH,torso,0,0,0,.8);box(.06,.05,.02,GOLD,torso,0,.12,.137);box(.03,.13,.012,LEATH,torso,.05,.04,.17);
 lathe([[.15,.13],[.175,.22],[.22,.34],[.23,.43],[.2,.5],[.09,.56]],STEEL,torso,0,0,0,.74,28);box(.008,.36,.012,STEEL,torso,0,.33,.165);
 for(const [a,h,r] of [[0,.11,0],[-.022,.085,.6],[.022,.085,-.6],[0,.055,0]])box(.012,h>.1?.07:.04,.008,GOLD,torso,a,.39+(h-.085),.178).rotation.z=r;
 for(const x of [-.14,.14]){const l=grp(torso,x,.52,.13);ball(.038,GOLD,l,0,0,0).scale.z=.6;ring(.038,.01,GOLD,l,0).rotation.x=0;ball(.012,LEATH,l,-.012,.006,.024);ball(.012,LEATH,l,.012,.006,.024)}
 for(let i=0;i<=10;i++){const u=i/5-1;ball(.009,GOLD,torso,u*.12,.46+u*u*.05,.172-u*u*.02)}
 lathe([[.13,.52],[.075,.58],[.068,.63]],STEEL,torso);ring(.075,.008,GOLD,torso,.58);
 const head=grp(torso,0,.71,0);
 if(tab==0x8c2420){lathe([[.118,-.13],[.128,-.06],[.132,.05],[.126,.11],[.095,.15],[.05,.172],[.002,.18]],DARK,head,0,0,0,1.08,28);
  const band=(r,h,y,c,a0,al)=>{const m=mesh(new THREE.CylinderGeometry(r,r,h,28,1,true,a0,al),c,head,0,y,0);m.scale.z=1.08;return m};
  band(.1345,.022,.03,0x111111,-1.15,2.3);band(.137,.016,.05,GOLD,-1.25,2.5);band(.137,.012,.011,GOLD,-1.25,2.5);ring(.13,.008,GOLD,head,-.125,1.08);
  box(.018,.15,.012,GOLD,head,0,-.06,.14);box(.012,.11,.012,GOLD,head,0,.11,.138).rotation.x=-.3;
  for(const sd of[-1,1])for(let r=0;r<3;r++)for(let c=0;c<3;c++){const a=sd*(.22+c*.17);ball(.007,0x111111,head,Math.sin(a)*.131,-.03-r*.028,Math.cos(a)*.142)}}
 else{
 lathe([[.098,-.1],[.116,-.05],[.12,.03],[.108,.09],[.072,.135],[.002,.155]],STEEL,head,0,0,0,1.08,24);
 const cr=mesh(new THREE.TorusGeometry(.128,.011,6,20,PI),STEEL,head,0,.022,0);cr.rotation.y=PI/2;
 box(.17,.018,.02,0x111111,head,0,.035,.124);box(.19,.012,.022,STEEL,head,0,.054,.124);
 lathe([[.11,-.085],[.132,-.03],[.128,.018]],STEEL,head,0,0,.008,1.08);for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){const a=i*.2;ball(.006,0x111111,head,Math.sin(a)*.131,-.01-j*.023,.008+Math.cos(a)*(.14-j*.008))}
 const nk=cyl(.12,.17,.06,STEEL,head,0,-.02,-.07,16);nk.scale.z=.6;nk.rotation.x=.5;
 }
 const arm=x=>{const sd=x<0?-1:1,s=grp(torso,x,.49,0);
  for(let i=0;i<4;i++){const c=mesh(new THREE.SphereGeometry(.112-i*.008,18,8,0,PI*2,0,PI*.5),STEEL,s,sd*(.008+i*.006),.015-i*.045,0);c.rotation.z=-sd*.35;const t=ring(.112-i*.008,.006,i%3?DARK:GOLD,s,.015-i*.045);t.position.x=c.position.x;t.rotation.y=sd*.35}
  mail(.055,.05,.28,s,-.15);lathe([[.052,-.26],[.068,-.14],[.06,-.08]],STEEL,s);
  const e=grp(s,0,-.3,0);ball(.062,STEEL,e,0,0,0);const w=cyl(.055,.055,.012,STEEL,e,sd*.068,0,0,14);w.rotation.z=PI/2;
  lathe([[.04,-.25],[.05,-.18],[.062,-.07],[.05,-.03]],STEEL,e);ring(.056,.007,GOLD,e,-.08);ring(.045,.007,GOLD,e,-.23);
  const h=grp(e,0,-.29,0);cyl(.052,.038,.07,STEEL,h,0,.035,0,10);box(.07,.07,.075,DARK,h,0,-.01,0);for(let i=0;i<4;i++){box(.078,.014,.022,STEEL,h,0,-.04+i*.02,.038);box(.02,.014,.06,STEEL,h,.035*sd,-.04+i*.02,.01)}
  return{s,e,h}};
 const r=arm(-.27),l=arm(.27),shield=makeShield(l.e,tab);
 const sb=grp(torso,.19,.08,-.05);sb.rotation.set(.35,0,.14);cyl(.025,.012,.78,LEATH,sb,0,-.4,0,8).scale.z=.5;cyl(.013,.002,.07,GOLD,sb,0,-.82,0,8);
 merge(root);
 return{root,body,torso,head,legs,r,l,shield,wm:null,pos:root.position,yaw:0,pose:GUARD.slice(),vel:GUARD.map(()=>0),walk:0}}

const GUARD=[0,.05,-.35,-.2,-.9,.6,-.5,-1.3],REST=[0,.02,-.12,-.24,-.4,1.85,-.45,-1.45],BLOCK=[.15,.05,-.9,.45,-.9,.3,-1.15,-1.25];
const SWINGS={bolt:[[-.25,-.25,-2.9,0,-.2,0,-.6,-1],[0,.22,-1.5,0,-.05,.95,-.3,-.5]],slam:[[0,-.35,-3,0,-.15,-.15,-2.7,-.3],[0,.75,-.55,0,-.1,1,-.6,-.3]],wave:[[-1.6,-.15,-1.5,-1.4,-.2,.2,-1.2,-.9],[1.6,.25,-1.4,1.1,-.05,.25,.3,-.4]],light:[[-.9,0,-1.4,-1,-.5,.4,-.5,-1],[.8,.15,-1.3,.3,-.15,.3,-.2,-.6]],
 back:[[.9,0,-1.3,.7,-1,.4,-.5,-1],[-.8,.15,-1.3,-.7,-.15,.3,-.3,-.8]],
 heavy:[[-.3,-.25,-2.8,-.1,-.6,0,-.6,-1],[.15,.45,-.8,0,-.15,.85,-.2,-.6]]};

const STYLE={
mongor:{n:3,lw:.32,hw:.62,arc:.25,push:.35,step:2,crush:1,stun:.32},
sword:{n:4,lw:.27,hw:.45,arc:.6,push:.2,step:2.2,crush:1,stun:.26},
mace:{n:2,lw:.48,hw:.82,arc:.4,push:.6,step:2.6,crush:2.2,stun:.45},
staff:{n:4,lw:.24,hw:.55,arc:.7,harc:-1.1,push:.5,step:.8,crush:.7,stun:.3},
doom:{n:2,lw:.52,hw:.9,arc:.1,push:.6,step:1.2,crush:1.4,stun:.45}};
for(const [k,list] of Object.entries({
mongor:[[[-.9,0,-1.4,-1,-.5,.4,-.5,-1],[.8,.15,-1.3,.3,-.15,.3,-.2,-.6]],[[.9,0,-1.3,.7,-1,.4,-.5,-1],[-.8,.15,-1.3,-.7,-.15,.3,-.3,-.8]],[[-1.4,-.2,-2.6,-.6,-.4,.2,-.9,-1],[1.2,.45,-.8,.4,-.1,.8,-.3,-.6]],[[-.3,-.3,-2.9,-.1,-.5,0,-2.4,-.7],[.2,.6,-.7,0,-.1,.95,-.8,-.4]]],
sword:[[[-.5,0,-.5,-.3,-1.7,1.4,-.9,-1.3],[.45,.15,-1.55,0,-.05,1.5,-.6,-1.2]],[[-.9,0,-1.5,-1.1,-.6,.5,-.7,-1.3],[.7,.1,-1.3,.3,-.1,.4,-.6,-1.2]],[[.7,0,-1.4,.6,-1.1,.4,-.7,-1.3],[-.6,.1,-1.3,-.8,-.1,.4,-.6,-1.2]],[[-.4,-.1,-.3,-.2,-2,1.5,-1,-1.2],[.6,.35,-1.6,0,0,1.55,-.3,-.9]],[[.8,-.15,-.3,-.2,-1.2,.8,-.4,-1.9],[-.6,.4,-.2,-.3,-.9,.8,-1.6,-.15]]],
mace:[[[-1.1,-.15,-2.1,-1,-1.2,0,-.5,-1],[.8,.35,-.9,.3,-.2,.8,-.2,-.6]],[[.8,-.3,-.4,-.1,-.8,.8,-.5,-1],[-.3,-.2,-2.5,.2,-.5,.1,-.3,-.8]],[[-.2,-.5,-3.1,0,-1,-.2,-2.6,-.6],[.1,.85,-.5,0,-.1,1.1,-.8,-.3]]],
staff:[[[-.6,0,-.8,-.2,-1.5,1.5,-1,-1.4],[.3,.2,-1.5,0,-.05,1.55,-1.4,-.2]],[[.7,0,-.9,.3,-1.3,1.4,-.8,-1.2],[-.4,.2,-1.5,0,-.05,1.5,-1.3,-.3]],[[-.2,-.1,-1,-.1,-1.6,1.6,-1,-1.5],[.2,.4,-1.6,0,0,1.6,-1.6,0]],[[-1,-.1,-1.6,-.9,-.8,1.2,-1.4,-.7],[.9,.25,-1.2,.7,-.1,1.3,-.8,-.5]],[[-1.7,-.1,-1.4,-1.3,-.3,1,-1.3,-.9],[1.7,.2,-1.4,1.1,-.1,1,-.6,-.5]]],
doom:[[[-1.5,-.1,-1.6,-1.4,-.4,.3,-1.3,-.8],[1.4,.3,-1.1,.8,-.1,.6,-.4,-.5]],[[1.5,-.1,-1.8,1,-.8,.2,-1.4,-.8],[-1.3,.35,-1,-1,-.1,.6,-.5,-.6]],[[-.6,-.45,-3.1,-.3,-1.3,-.3,-2.7,-.8],[.4,.9,-.4,.1,0,1.2,-.7,-.2]]]}))
 list.forEach((p,i)=>SWINGS[k+'_'+(i==list.length-1?'h':i)]=p);
function equip(a,k){if(a.wm)a.wm.parent.remove(a.wm);a.k=k;a.w=W[k];a.wm=weapon(k,a.r.h);rim(a);a.shield.visible=a.w.shield}
function reset(a,x,z){a.pos.set(x,0,z);Object.assign(a,{hp:100,st:100,state:'idle',t:0,dodge:new V,blockAt:-9,combo:0})}

let hs=0,slow=0,ts=1,orbit=0,orbA=0;
const DOWN=new V(0,-1,0),Q=()=>new THREE.Quaternion(),aim=(v,from=DOWN)=>Q().setFromUnitVectors(from,v.clone().normalize());
const BL={light:[[-.6,.7,-.4],[0,.1,1],[.8,-.2,.5]],back:[[.7,.6,-.4],[0,.1,1],[-.8,-.2,.5]],heavy:[[0,.5,-1],[0,.1,1],[0,-.8,.6]]};
function mocap(a,dt){const on=!String(a.swing).includes('_')&&a.swing!='bolt'&&a.swing!='slam'&&a.swing!='wave'&&(a.state=='windup'||a.state=='active'||a.state=='recover'&&a.hit!==undefined&&a.t<a.dur*.85);
 a.mw=Math.max(0,Math.min(1,(a.mw||0)+dt*(on?10:-6)));
 if(on){const u=Math.min(1,a.t/a.dur);a.mt=a.state=='windup'?u*.38:a.state=='active'?.38+u*.14:.52+u*.48;a.ms=a.swing}
 if(!a.mw)return;const c=MC[a.ms],x=a.mt*30,i=Math.min(29,x|0),g=x-i,v=j=>new V(...[0,1,2].map(k=>c[i][j+k]*(1-g)+c[i+1][j+k]*g));
 const tq=Q().setFromEuler(new THREE.Euler(Math.atan2(v(0).z,v(0).y),c[i][3],0,'YXZ'));a.torso.quaternion.slerp(tq,a.mw);
 const inv=a.torso.quaternion.clone().invert();
 for(const [arm,j] of [[a.r,4],[a.l,10]]){if(arm==a.l&&a.w.shield)continue;const up=aim(v(j).applyQuaternion(inv)),lo=aim(v(j+3).applyQuaternion(inv).applyQuaternion(up.clone().invert()));arm.s.quaternion.slerp(up,a.mw);arm.e.quaternion.slerp(lo,a.mw)}
 const b=BL[a.ms],k=a.mt<.45?0:1,f=Math.max(0,Math.min(1,k?(a.mt-.45)/.4:(a.mt-.3)/.15)),bd=new V(...b[k]).lerp(new V(...b[k+1]),f);
 const chain=a.torso.quaternion.clone().multiply(a.r.s.quaternion).multiply(a.r.e.quaternion).invert();a.wm.quaternion.slerp(aim(bd.applyQuaternion(chain),new V(0,0,1)),a.mw)}
function legs(a,dt){const d=a.pos.clone().sub(a.prev);a.prev.copy(a.pos);const sp=Math.hypot(d.x,d.z)/dt,C=sp>4.6?MC.run:MC.walk,mv=sp>.3;
 if(mv)a.walk+=sp*dt/C.stride;const fr=C.f[(a.walk*24|0)%24];
 const run=sp>4.6;a.run=run&&a.state!='dodge';if(run)a.ph=(a.ph||0)+dt*sp*1.55;
 const rel=mv?Math.atan2(d.x,d.z)-a.yaw:0,up=new V(0,1,0);a.body.position.y=run?-.13+Math.abs(Math.cos(a.ph))*.07:mv?fr[4]-.05:-.05;
 a.legs.forEach(([h,n],i)=>{const side=run?(i?.2:-.2):i?.17:-.17,along=run?Math.sin(a.ph+i*PI)*.48:mv?fr[i*2]:(i?.17:-.13),lift=run?Math.max(0,Math.cos(a.ph+i*PI))*.3:mv?fr[i*2+1]:0;
  const want=new V(Math.sin(rel)*along+side,0,Math.cos(rel)*along).multiplyScalar(a.root.scale.x).applyAxisAngle(up,a.yaw).add(a.pos),F=a.feet[i];
  const contact=!run&&lift<.05;if(run){F.p.copy(want);F.lock=false}
  if(F.p.distanceTo(want)>(mv?.55:.3))F.lock=false;
  if(!(contact&&F.lock)){F.p.lerp(want,1-Math.exp(-dt*(mv?30:12)));F.lock=contact&&F.p.distanceTo(want)<.12}
  const y=.07+(F.lock?0:Math.max(lift,mv?0:Math.min(.12,F.p.distanceTo(want)*.5)));
  const T=F.p.clone().sub(a.pos).divideScalar(a.root.scale.x).applyAxisAngle(up,-a.yaw-a.body.rotation.y);T.y=y;
  const H=new V(h.position.x,h.position.y+a.body.position.y,0),u=T.sub(H),L=Math.max(.15,Math.min(.895,u.length()));u.normalize();
  const nrm=new V(0,0,1).addScaledVector(u,-u.z).normalize(),A=Math.acos(Math.max(-1,Math.min(1,(.2116+L*L-.1936)/(.92*L))));
  const th=u.clone().multiplyScalar(Math.cos(A)).addScaledVector(nrm,Math.sin(A)),sh=u.multiplyScalar(L).addScaledVector(th,-.46);
  h.quaternion.copy(aim(th));n.quaternion.copy(aim(sh.applyQuaternion(h.quaternion.clone().invert())));
  n.foot.quaternion.copy(h.quaternion.clone().multiply(n.quaternion).invert())})}
const CW=9,CH=11;
function cape(a,c){const col=a===P?'#6e1620':'#182a55';const t=canvas(256,512,g=>{g.fillStyle=col;g.fillRect(0,0,256,512);for(let i=0;i<9000;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.12)':'rgba(255,255,255,.05)';g.fillRect(R()*256,R()*512,2,2)}
  g.strokeStyle='#a98a3e';g.lineWidth=5;g.strokeRect(5,-10,246,512);g.strokeRect(20,-10,216,497);for(let y=8;y<500;y+=18){g.strokeRect(9,y,7,7);g.strokeRect(240,y,7,7)}for(let x=26;x<230;x+=18)g.strokeRect(x,491,7,7);griffin(g,56,440,.45);griffin(g,200,440,.45);
  const d=g.createLinearGradient(0,400,0,512);d.addColorStop(0,'rgba(60,45,30,0)');d.addColorStop(1,'rgba(60,45,30,.6)');g.fillStyle=d;g.fillRect(0,400,256,112)});
 const g=new THREE.PlaneGeometry(1,1,CW-1,CH-1),m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide,roughness:.95}));m.frustumCulled=false;m.castShadow=true;scene.add(m);a.cape={g,p:null}}
function cloth(a,dt){const C=a.cape;a.root.updateMatrixWorld(true);const top=i=>a.torso.localToWorld(new V((i/(CW-1)-.5)*.5,.54-Math.abs(i/(CW-1)-.5)*.06,-.2+Math.abs(i/(CW-1)-.5)*.14));
 if(!C.p||C.p[0].distanceTo(top(0))>3){C.p=[];for(let j=0;j<CH;j++)for(let i=0;i<CW;i++){const q=top(i);q.y-=j*.135;C.p.push(q)}C.o=C.p.map(q=>q.clone())}
 C.p.forEach((q,k)=>{const o=C.o[k],v=q.clone().sub(o).multiplyScalar(.95);o.copy(q);q.add(v);q.y-=9.8*dt*dt;q.x+=Math.sin(now*2+k)*dt*.002});
 for(let it=0;it<4;it++){for(let i=0;i<CW;i++)C.p[i].copy(top(i));
  C.p.forEach((q,k)=>{for(const [n,L] of [[k%CW<CW-1?k+1:-1,(.062+.04*(k/CW|0)/CH*2)*a.root.scale.x],[k+CW,.135*a.root.scale.x]]){const b=C.p[n];if(n<0||!b)continue;const d=b.clone().sub(q),l=d.length()||1,f=(l-L)/l/2;d.multiplyScalar(f);if(k>=CW)q.add(d);b.sub(d)}})}
 const f=fwd(a);C.p.forEach((q,k)=>{if(k<CW)return;const z=(q.x-a.pos.x)*f.x+(q.z-a.pos.z)*f.z;if(z>-.23&&a.state!='dead')q.addScaledVector(f,-.23-z);q.y=Math.max(.04,q.y)});
 const at=C.g.attributes.position;C.p.forEach((q,k)=>at.setXYZ(k,q.x,q.y,q.z));at.needsUpdate=true;C.g.computeVertexNormals()}
const rimM=new Map();
function rim(a){a.root.traverse(o=>{if(!o.isMesh)return;const boss=a===E,key=o.material.uuid+boss;if(o.material.userData.r)return;let m=rimM.get(key);if(!m){m=o.material.clone();m.customProgramCacheKey=()=>'rim'+boss;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.rgb+='+(boss?'vec3(1.,.22,.08)*1.6':'vec3(.55,.65,1.)*.6')+'*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);\n#include <tonemapping_fragment>')};m.userData={r:1};rimM.set(key,m)}o.material=m})}
const flash=new THREE.PointLight(0xffb050,0,7);scene.add(flash);

let now=0,shake=0,msgT=0,level=1,running=false;
const sparks=[];let ac;
function say(s,t=1.2){$('msg').textContent=s;msgT=t}
function clang(f,d=.15){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f*(.9+R()*.2);g.gain.setValueAtTime(.2,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
const pfx=new THREE.Group();scene.add(pfx);
const sg=new THREE.BoxGeometry(.01,.01,1),dg=new THREE.SphereGeometry(1,7,5),rock=new THREE.DodecahedronGeometry(1,0);
const GLOWY={blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false};
const heat=[0xfffbe8,0xffc24a,0xe8561a].map(c=>new THREE.MeshBasicMaterial(Object.assign({color:c},GLOWY)));
const bloodM=new THREE.MeshStandardMaterial({color:0x3d0203,roughness:.12,metalness:.1,envMapIntensity:1.2}),rockM=new THREE.MeshStandardMaterial({color:0x4d4840,roughness:1});
const splatT=canvas(128,128,g=>{g.fillStyle='#fff';const dot=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()};dot(64,64,22);for(let i=0;i<60;i++){const a=R()*7,d=14+R()*R()*46;dot(64+Math.cos(a)*d,64+Math.sin(a)*d,Math.max(1,(62-d)*.14*R()+1))}});
const splatG=new THREE.PlaneGeometry(1,1),splats=[];
function splat(x,z,r){const m=new THREE.Mesh(splatG,new THREE.MeshStandardMaterial({map:splatT,color:0x360203,roughness:.18,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));m.rotation.set(-PI/2,0,R()*7);m.position.set(x,.062+R()*.004,z);m.scale.setScalar(r);scene.add(m);splats.push({m,t:20});if(splats.length>70){const o=splats.shift();scene.remove(o.m);o.m.material.dispose()}}
function part(o,p,v,t,x){pfx.add(o);o.position.copy(p);sparks.push(Object.assign({m:o,v,t,life:t,g:0,drag:0},x))}
const puff=(p,v,t,c,size,grow,op,glowing)=>part(new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color:c,transparent:true,depthWrite:false,opacity:op,blending:glowing?THREE.AdditiveBlending:THREE.NormalBlending})),p,v,t,{puff:1,size,grow,op,drag:2.5});
const rv=k=>new V(R()-.5,R()-.5,R()-.5).multiplyScalar(k);
function burst(p,c,n){const at=new V(p.x,1.3,p.z),dir=p===P.pos?P.pos.clone().sub(E.pos):E.pos.clone().sub(P.pos);dir.y=0;dir.normalize();
 if(c==0x9c1f1a){for(let i=0;i<n*5;i++){const m=new THREE.Mesh(dg,bloodM),r=.006+R()*R()*.028;m.scale.setScalar(r);m.castShadow=true;part(m,at.clone().add(rv(.15)),dir.clone().multiplyScalar(.5+R()*4).add(rv(2.4)).add(new V(0,R()*2.4,0)),1.6,{blood:1,r,g:11,drag:.4})}
  for(let i=0;i<14;i++)puff(at,dir.clone().multiplyScalar(R()*2.5).add(rv(1.6)),.35+R()*.3,0x5a0406,.12,.6,.75)}
 else if(c>>16==255){flash.position.copy(at);flash.intensity=5;puff(at,new V,.1,0xfff0c8,.9,.6,1,true);
  for(let i=0;i<n*13;i++){const m=new THREE.Mesh(sg,heat[0]);part(m,at,rv(2).add(new V(R()-.5,R()-.35,R()-.5).normalize().multiplyScalar(3+R()*R()*10)),.25+R()*.55,{spark:1,g:13,drag:1.2})}
  for(let i=0;i<4;i++)puff(at,rv(.8).add(new V(0,.7,0)),.6,0x8a8680,.15,.7,.35)}
 else{for(let i=0;i<n*3;i++){const v=rv(5);v.y=Math.abs(v.y)*.6;puff(at.clone().add(rv(.3)),v,.4+R()*.7,[0xe8fbff,0x55c8ff,0x2a5cff][i%3],.06+R()*.12,0,1,true)}puff(at,new V,.25,0x55c8ff,.6,1.6,.9,true)}}
function quake(c){for(let i=0;i<45;i++){const a=R()*PI*2,d=new V(Math.cos(a),0,Math.sin(a)),m=new THREE.Mesh(rock,rockM),r=.03+R()*R()*.14;m.scale.setScalar(r);m.castShadow=true;part(m,c.clone().addScaledVector(d,R()).setY(.1),d.clone().multiplyScalar(1+R()*4).setY(2+R()*5),1.8,{rock:1,r,g:12})}
 for(let i=0;i<30;i++){const a=i*PI/15,d=new V(Math.cos(a),0,Math.sin(a));puff(c.clone().addScaledVector(d,.6).setY(.3),d.multiplyScalar(5+R()*3).setY(R()),1+R()*.6,0x9a8d7a,.5,1.8,.55)}
 for(let i=0;i<50;i++)puff(c.clone().add(rv(4)).setY(R()*.4),new V(0,1+R()*3,0),.8+R(),i%2?0xffd060:0xfff4c8,.07,0,1,true)}
function parts(dt){for(let i=splats.length;i--;){const o=splats[i];o.m.material.opacity=Math.min(1,(o.t-=dt)/4);if(o.t<0){scene.remove(o.m);o.m.material.dispose();splats.splice(i,1)}}
 for(let i=sparks.length;i--;){const s=sparks[i],m=s.m;s.t-=dt;s.v.y-=s.g*dt;s.v.multiplyScalar(Math.exp(-s.drag*dt));m.position.addScaledVector(s.v,dt);const k=1-s.t/s.life;
  if(s.puff){m.scale.setScalar(s.size+s.grow*k);m.material.opacity=s.op*(1-k)}
  if(s.spark){m.material=heat[k<.25?0:k<.65?1:2];m.lookAt(m.position.clone().add(s.v));m.scale.set(1-k*.6,1-k*.6,Math.max(.02,s.v.length()*.03));if(m.position.y<.07){m.position.y=.07;s.v.y*=-.45}}
  if(s.blood){m.lookAt(m.position.clone().add(s.v));m.scale.set(s.r,s.r,s.r*(1+s.v.length()*.45));if(m.position.y<.07){if(s.r>.011)splat(m.position.x,m.position.z,s.r*(8+R()*10));s.t=-1}}
  if(s.rock){if(m.position.y<s.r){m.position.y=s.r;s.v.multiplyScalar(.5);s.v.y*=-.6}else{m.rotation.x+=dt*7;m.rotation.z+=dt*5}if(s.t<.4)m.scale.setScalar(s.r*Math.max(0,s.t/.4))}
  if(s.t<0){pfx.remove(m);if(s.puff)m.material.dispose();sparks.splice(i,1)}}}
const free=a=>a.state=='idle'||a.state=='block';
function set(a,s,d){a.state=s;a.t=0;a.dur=d}
function attack(a,type){const S=STYLE[a.k],chain=a.state=='recover'&&a.t>a.dur*.45&&a.combo<S.n-1;if(!(free(a)||chain))return;
 const h=type=='heavy',cost=h?26:12;if(a.st<cost)return;a.st-=cost;a.combo=chain?a.combo+1:0;
 a.spec=null;a.type=h?'heavy':'light';a.swing=a.k+'_'+(h?'h':a.combo);a.hit=false;a.seen=false;set(a,'windup',(h?S.hw:chain?S.lw*.7:S.lw)*(a===E?DIFF[diff].wind:.55))}
function block(a){if(a.state=='idle'){set(a,'block',0);a.blockAt=now}}
function dodge(a,dir){if(!free(a)||a.st<22)return;a.st-=22;a.dodge.copy(dir).setY(0).normalize();set(a,'dodge',.36)}
const fwd=a=>new V(Math.sin(a.yaw),0,Math.cos(a.yaw));
function strike(a,d){const to=d.pos.clone().sub(a.pos),dist=to.length();
 if(d.state=='enter'||dist>a.w.reach+.15+(d.boss?.35:0)||fwd(a).dot(to.normalize())<((a.type=='heavy'&&STYLE[a.k].harc)||STYLE[a.k].arc))return;a.hit=true;
 if(d.state=='dodge'&&d.t<.27)return;
 const S=STYLE[a.k],h=a.type=='heavy',fin=!h&&a.combo==S.n-1,rip=a.k=='sword'&&a.rip>now,exe=a.k=='doom'&&d.hp<30,dmg=a.w.dmg*(h?(a.k=='sword'?.9:1.8):fin?1.4:1)*(rip?2:1)*(exe?1.5:1)*(a===E?DIFF[diff].dmg*(a.boss?1.25:1):1)*(d.boss?.6:1),facing=fwd(d).dot(to)<-.2;
 if(d.state=='block'&&facing){
  if(now-d.blockAt<.2){set(a,'stagger',.85);d.rip=now+2;d.st=Math.min(100,d.st+20);hs=.13;slow=.35;burst(a.pos.clone().lerp(d.pos,.6),0xffe28a,22);clang(1500,.35);say(d==P?'Parry!':'Parried!');shake=.15;return}
  d.st-=dmg*(h?2.6:1.1)*S.crush*(h&&a.k=='sword'?2.5:1);hs=.06;burst(a.pos.clone().lerp(d.pos,.6),0xffd070,9);clang(700);d.pos.addScaledVector(to,h?.5:.2);
  if(d.st<=0){d.st=0;set(d,'stagger',1.2);slow=.5,say('Guard broken!')}else set(a,'recover',.5*a.w.spd);return}
 d.hp=Math.max(0,d.hp-dmg);hs=h?.12:.07;if(h)slow=.08;burst(d.pos,0x9c1f1a,12);burst(d.pos,0xffd070,5);clang(180,.2);d.pos.addScaledVector(to,S.push*(h?1.8:1));if(a.k=='doom')a.hp=Math.min(100,a.hp+dmg*.1);if(a.k=='mace'&&h){quake(d.pos);shake=.6}a.rip=0;shake=h?.3:.12;
 if(!(d.state=='windup'&&(d.type=='slam'||d.type=='wave')))set(d,'stagger',h?(a.k=='sword'?1:S.stun*1.8):S.stun);
 if(d.hp<=0)die(d)}
const CD={r:0,f:0},fx=[];
const addFx=(o,dur,fn)=>{scene.add(o);fx.push({o,t:0,dur,fn})};
const lightM=c=>new THREE.MeshBasicMaterial({color:c,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide});
function special(key){if(cine||!P.w.specials||!free(P)||CD[key]>0)return;CD[key]=key=='r'?15:10;cast(P,key)}
function cast(a,key){const r=key=='r';

 const [type,spec,label,color]={mongor:r?['slam',null,blessed?'HEAVENFALL':'Skyfall',0xffd060]:['wave',null,blessed?'ETERNAL WAVE':'Soul Wave',0x55c8ff],
  mace:r?['slam','titan','TITANFALL',0xff9b32]:['wave','seismic','SEISMIC BREAK',0xffa12c],
  staff:r?['bolt',null,'ARCANE LANCE',0x48dfff]:['wave','nova','ASTRAL NOVA',0x48dfff],
  sword:r?['wave','charge','SHIELD CHARGE',0xdde8ff]:['wave','storm','BLADE STORM',0xdde8ff],
  doom:r?['slam','rupture','ABYSSAL RUPTURE',0xff2418]:['wave','rend','SOUL REND',0xff2418]}[a.k];
 a.type=a.swing=type;a.spec=spec;a.hit=false;a.seen=false;a.combo=2;set(a,'windup',r?1.3:1);
 say(label,.9);sigil(a,color,r?3.2:2.3,r?1.35:1.05);if(type=='slam')ghost(a);
}
function shock(c,rad,color){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.09,8,64),lightM(color));m.rotation.x=PI/2;m.position.set(c.x,.18,c.z);
 addFx(m,.55,(o,k)=>{o.scale.setScalar(.2+k*(rad-.2));o.material.opacity=1-k});for(let i=0;i<14;i++){const n=i*PI/7;puff(new V(c.x+Math.sin(n)*rad*.8,.2,c.z+Math.cos(n)*rad*.8),new V(0,1.5+R()*2,0),.45,color,.22,.8,.9,true)}}
function area(d,c,rad,dmg,push,color){shock(c,rad,color);const v=d.pos.clone().sub(c).setY(0);if(d.hp>0&&v.length()<rad){const n=d.hp;hurt(d,dmg*(blessed?1.3:1),v.normalize());if(d.hp<n){d.pos.addScaledVector(v,push);return true}}return false}
function weaponSpecial(a,d){const dir=fwd(a),at=n=>a.pos.clone().addScaledVector(dir,n);
 if(a.spec=='charge'){for(let i=0;i<4;i++)later(i*.06,()=>{if(a.pos.distanceTo(d.pos)>1.3)a.pos.addScaledVector(dir,.9);shock(a.pos,1.2,0xdde8ff)});later(.26,()=>{if(area(d,a.pos.clone(),2.4,18,1.8,0xffffff))set(d,'stagger',1.3);clang(160,.3);shake=.4})}
 else if(a.spec=='storm'){for(let i=0;i<4;i++)later(i*.14,()=>{a.yaw+=PI/2;area(d,a.pos.clone(),2.8,8,.15,0xdde8ff);clang(900+i*150,.15)})}
 else if(a.spec=='titan'){const c=at(1.1);area(d,c,3.6,28,1.4,0xff9b32);quake(c);shake=.8;thunder(.7);later(.35,()=>{area(d,c,5.5,10,.8,0xffd27a);quake(c)})}
 else if(a.spec=='seismic'){let hit=false;[1.6,3.6,5.6].forEach((n,i)=>{const c=at(n);later(.02+i*.18,()=>{if(!hit)hit=area(d,c,2.2,24,1,0xffa12c);else shock(c,2.2,0xffa12c);quake(c);shake=.45;clang(110-i*15,.4)})})}
 else if(a.spec=='nova'){const c=a.pos.clone();area(d,c,5.5,19,2.6,0x45dfff);later(.15,()=>shock(c,7,0xc7f6ff));pillar(c,.5,.8);shake=.45;clang(900,.5)}
 else if(a.spec=='rupture'){let hit=false;for(let i=0;i<5;i++){const c=at(1.2+i*1.5);later(.02+i*.11,()=>{if(!hit)hit=area(d,c,1.7,30,.8,0xff2418);burst(c,0xff2418,14);shake=.4;clang(90,.3)})}thunder(.65)}
 else{const c=at(.8);if(area(d,c,4.2,21,-.6,0xd01008)){a.hp=Math.min(100,a.hp+15);say('Soul taken +15',.8)}shake=.5;slow=.35;clang(70,.6)}
}
const power=()=>({Easy:0,Normal:1,Hard:2,Bot:1})[diff]+Math.min(level-1,4)*.5;
function castBolt(){const p=power();E.type=E.swing='bolt';E.hit=false;E.seen=false;E.combo=2;E.boltCd=({Easy:14,Normal:11,Hard:8.5})[diff]-Math.min(level,5)*.4;
 const dur=1.15-p*.08;set(E,'windup',dur);say(E.boss?'Red Thunder!':'Thunder!',.8);clang(70,.7);
 const g=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry((.55+p*.2)*2,16),lightM(E.boss?0xff2010:0x6a7dff));m.rotation.x=-PI/2;m.position.set(0,.09,8);g.add(m);
 addFx(g,dur,(o,k,dt)=>{o.position.set(E.pos.x,0,E.pos.z);o.rotation.y=E.yaw;if(E.state=='windup'&&E.type=='bolt'&&R()<dt*(4+k*14)){const tip=E.wm.localToWorld(new V(0,0,.9));jag(tip.clone().add(new V((R()-.5)*5,14,(R()-.5)*5)),tip,2+k*4,1.1);jag(tip,tip.clone().add(rv(2.5)),2,.35);flash.position.copy(tip);flash.intensity=3+k*3;shake=Math.max(shake,k*.12)}m.material.opacity=E.state=='windup'&&E.type=='bolt'?.08+k*.3:0;
  if(E.state=='windup'&&R()<.6)puff(E.wm.localToWorld(new V(0,0,.9)),rv(2.5),.2,E.boss?0xff5040:0xb9c8ff,.12+p*.04,0,1,true)})}
function jag(from,to,w,spread,red=E.boss){const g=new THREE.Group(),n=14,pts=[from];for(let i=1;i<=n;i++){const q=from.clone().lerp(to,i/n);if(i<n)q.add(rv(spread));pts.push(q)}
 for(const [wd,c] of[[w,red?0xffd8d0:0xf2f6ff],[w*3.5,red?0xff1408:0x4a5cff]])for(let i=0;i<n;i++){const m=new THREE.Mesh(sg,lightM(c));m.position.copy(pts[i]).add(pts[i+1]).multiplyScalar(.5);m.lookAt(pts[i+1]);m.scale.set(wd,wd,pts[i].distanceTo(pts[i+1]));g.add(m)}
 addFx(g,.14+R()*.1,(o,k)=>o.children.forEach(m=>m.material.opacity=1-k));return pts}
function thunder(v){try{ac=ac||new AudioContext();const n=ac.sampleRate*1.4|0,b=ac.createBuffer(1,n,ac.sampleRate),c=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+(R()*2-1)*.09)/1.02;c[i]=l*3*Math.pow(1-i/n,2.2)+(i<2500?(R()*2-1)*(1-i/2500):0)}const src=ac.createBufferSource(),g=ac.createGain();src.buffer=b;g.gain.value=v;src.connect(g).connect(ac.destination);src.start()}catch(e){}}
const later=(t,fn)=>addFx(new THREE.Group(),t,(o,k)=>{if(k>=1)fn()});
function skyStrike(to,p){const top=to.clone().add(new V((R()-.5)*6,20,(R()-.5)*6)),pts=jag(top,to,7+p*3,1.4);for(let i=3;i<12;i+=3)jag(pts[i],pts[i].clone().add(rv(6)).add(new V(0,-2,0)),2+p,.8);
 const red=E.boss,col=red?0xff3020:0x7f95ff,m=new THREE.Mesh(new THREE.RingGeometry(.8,1,40),lightM(col));m.rotation.x=-PI/2;m.position.copy(to).setY(.1);addFx(m,.5,(o,k)=>{o.scale.setScalar(.3+k*(2+p*.5));o.material.opacity=1-k});
 const c=new THREE.Mesh(new THREE.CylinderGeometry(.15,.5+p*.12,7,16,1,true),lightM(col));c.position.copy(to).setY(3.5);addFx(c,.3,(o,k)=>{o.material.opacity=(1-k)*.6});splat(to.x,to.z,.5);const sc=splats[splats.length-1].m.material;sc.color.set(0x030203);
 for(let i=0;i<14;i++)puff(to.clone().setY(.2),rv(7).setY(R()*5),.3+R()*.5,i%2?col:0xffffff,.1,0,1,true)}
function bolt(a,d){const p=power(),dir=fwd(a),from=a.wm.localToWorld(new V(0,0,.9)),end=a.pos.clone().addScaledVector(dir,16).setY(.6),w=4+p*3;
 let pts;for(let i=0;i<2+(p|0);i++)pts=jag(from,end,w*(i?.5:1),.5+p*.2);
 for(let i=2;i<13;i+=Math.max(1,4-(p|0)))jag(pts[i],pts[i].clone().add(rv(3+p)).setY(.1),w*.35,.4);
 flash.position.copy(from);flash.intensity=9+p*3;shake=.45+p*.15;thunder(.8);const fl=$('flash');fl.style.transition='none';fl.style.background=a.boss?'#ff5040':'#dfe6ff';fl.style.opacity=.55;requestAnimationFrame(()=>requestAnimationFrame(()=>{fl.style.transition='opacity .5s';fl.style.opacity=0}));
 for(let i=1;i<=3+(p|0);i++){const q=a.pos.clone().addScaledVector(dir,i*16/(4+(p|0))).add(new V((R()-.5),.1,(R()-.5)));later(.07*i,()=>{skyStrike(q,p);shake=.25;if(i%2)thunder(.3)})}
 for(let i=1;i<3;i++)later(.09*i,()=>{jag(from,end,w*.7,.8+p*.2);flash.intensity=7});skyStrike(end.clone().setY(.1),p);burst(end,a.boss?0xffd070:0x38c8ff,6+p*4);
 const rel=d.pos.clone().sub(a.pos),along=rel.dot(dir),off=Math.abs(rel.x*dir.z-rel.z*dir.x);
 if(along<0||along>16||off>.55+p*.2)return;
 if(d.state=='block'&&fwd(d).dot(dir)<0){d.st=Math.max(0,d.st-25-p*8);clang(900);burst(d.pos,0xffd070,6)}else hurt(d,9+p*4,dir)}
function hurt(d,dmg,dir){if(d.hp<=0||d.state=='enter'||d.state=='dodge'&&d.t<.27)return;d.hp=Math.max(0,d.hp-dmg*(d.boss?.6:1));d.pos.addScaledVector(dir,.8);if(!(d.state=='windup'&&(d.type=='slam'||d.type=='wave')))set(d,'stagger',.7);burst(d.pos,0x38c8ff,16);hs=.12;shake=.35;if(d.hp<=0)die(d)}
let wings,zoom=0,charge=0;
function makeWings(){wings=grp(P.torso,0,.4,-.21);
 const mk=(c,e)=>new THREE.MeshStandardMaterial({color:c,metalness:.75,roughness:.2,emissive:e,side:THREE.DoubleSide,envMap:studio,envMapIntensity:1.5}),cols=[mk(0xffffff,0x39331f),mk(0xe8eefc,0x1c2438),mk(0xffd878,0x4a3000),mk(0xfff4d0,0x403018)];
 const f=new THREE.Shape();f.moveTo(0,0);f.quadraticCurveTo(.12,-.3,.07,-.72);f.lineTo(0,-1);f.lineTo(-.025,-.7);f.quadraticCurveTo(-.09,-.32,0,0);const geo=new THREE.ShapeGeometry(f);
 wings.sides=[-1,1].map(sd=>{const w=grp(wings,sd*.04,0,0);
  for(let l=0;l<4;l++){const n=[13,11,9,7][l];for(let i=0;i<n;i++){const t=i/(n-1),m=new THREE.Mesh(geo,cols[l]),L=(.4+t*t*.95)*[1,.72,.48,.28][l];
   m.position.set(sd*t*(1-l*.14),.1+Math.sin(t*PI*.75)*.55-l*.05,-l*.014);m.scale.set(1.05,L,1);m.rotation.z=sd*(.08+t*1.25);
   const dir=new V(0,-1,0).applyQuaternion(m.quaternion);m.userData={q:m.quaternion.clone(),dir,tip:dir.clone().multiplyScalar(L).add(m.position),k:22-t*14+l*4};w.add(m)}}
  halo(w,0xffd878,1.1,sd*.55,.25,-.08).material.opacity=.4;return{w,sd}})}
function featherSim(dt){if(dt<=0)return;P.root.updateMatrixWorld(true);for(const {w} of wings.sides)for(const m of w.children){const u=m.userData;if(!u.tip)continue;
 const root=m.getWorldPosition(new V),rest=w.localToWorld(new V().copy(u.tip));if(!u.p||u.p.distanceTo(rest)>2.5){u.p=rest.clone();u.o=rest.clone()}
 const v=u.p.clone().sub(u.o).multiplyScalar(.88);u.o.copy(u.p);u.p.add(v);u.p.y-=3*dt*dt;u.p.lerp(rest,1-Math.exp(-u.k*dt));u.p.sub(root).setLength(rest.distanceTo(root)).add(root);
 m.quaternion.setFromUnitVectors(u.dir,w.worldToLocal(u.p.clone()).sub(m.position).normalize()).multiply(u.q)}}
let ghostT=0;
function dashFx(dt){if(P.state!='dodge'&&!P.run)return;if((ghostT+=dt)<(P.state=='dodge'?.045:.13))return;ghostT=0;wings.updateMatrixWorld(true);
 const g=wings.clone(),mat=lightM(blessed?0xffb428:0x6fc8ff),drop=[];wings.matrixWorld.decompose(g.position,g.quaternion,g.scale);g.traverse(o=>{if(o.isMesh)o.material=mat;else if(o.isSprite||o.isLine)drop.push(o)});drop.forEach(o=>o.parent.remove(o));
 addFx(g,.3,(o,k)=>mat.opacity=.3*(1-k));for(let i=0;i<3;i++)puff(g.position.clone().add(rv(1)),rv(1.5),.7,0xfff0c0,.09,0,1,true)}
function angel(dt){if(!wings)makeWings();const a=P,sp=a.state=='windup'||a.state=='active'||a.state=='recover',slam=sp&&a.type=='slam',wave=sp&&a.type=='wave';
 const dash=a.state=='dodge',g=cine?(cine.w||(blessed?2.6:.4)):slam?2.3:dash?1.25:wave?.8:blessed?.58:P.run?.55:.4;wings.scale.setScalar(wings.scale.x+(g-wings.scale.x)*Math.min(1,dt*(dash?14:slam?5:3)));
 const open=Math.max(0,wings.scale.x-.3);wings.position.z=-.19;
 for(const {w,sd} of wings.sides){w.position.x=sd*.04;w.rotation.y=sd*(slam?.5+Math.sin(now*9)*.3:.08+Math.sin(now*2)*.04);w.rotation.z=slam?sd*.12:-sd*.15}
 featherSim(dt);dashFx(dt);
 zoom+=((slam?1:wave?.6:0)-zoom)*Math.min(1,dt*4);
 if((slam||wave)&&a.state=='windup'){slow=Math.max(slow,a.t<.25?.05:0);if((charge+=dt)>.04){charge=0;const to=a.wm.localToWorld(new V(0,0,.9)),d=new V(R()-.5,R()-.2,R()-.5).normalize().multiplyScalar(2.2),m=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color:slam?0xffe29a:0x8fe0ff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));
    addFx(m,.3,(o,k)=>{o.position.copy(to).addScaledVector(d,1-k);o.scale.setScalar(.22*(1-k*.6))})}}}
function sigil(a,c,r,dur){const g=new THREE.Group();for(const [q,n] of[[r,64],[r*.72,6],[r*.72,3]]){const m=new THREE.Mesh(new THREE.RingGeometry(q-.05,q,n),lightM(c));m.rotation.x=-PI/2;g.add(m)}g.position.set(a.pos.x,.09,a.pos.z);
 addFx(g,dur,(o,k)=>{o.rotation.y=k*5;o.scale.setScalar(Math.min(1,k*3));o.children.forEach(m=>m.material.opacity=k<.85?1:(1-k)/.15)})}
function arc(a){for(let i=0;i<3;i++){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.RingGeometry(1.7+i*.55,2.35+i*.75,64,1,0,PI*1.75),lightM([0xe8fbff,0x42b8ff,0x2350ff][i]));m.rotation.x=-PI/2;g.add(m);g.position.set(a.pos.x,1.15-i*.12,a.pos.z);
  addFx(g,.55+i*.12,(o,k)=>{o.rotation.y=a.yaw-2.6+k*4.5;o.scale.setScalar(.6+k*.9);m.material.opacity=1-k*k})}}
function ghost(a){const g=a.wm.clone();g.traverse(o=>{if(o.isMesh)o.material=lightM(0x2a90ff)});const at=a.pos.clone().addScaledVector(fwd(a),1);g.scale.setScalar(3);g.rotation.set(PI/2,0,0);
 addFx(g,1.45,(o,k)=>{o.position.set(at.x,k<.8?10+k:10.8-(k-.8)*34,at.z);o.rotation.set(PI/2,0,k*2)})}
function fire(a,d){a.hit=true;const dir=fwd(a);
 if(a.spec){weaponSpecial(a,d);return}
 if(a.type=='bolt'){bolt(a,d);return}if(a.type=='wave'&&blessed){eternalWave(a,d);return}
 if(a.type=='slam'){const c=a.pos.clone().addScaledVector(dir,1),to=d.pos.clone().sub(c);if(to.length()<3.2){const blocked=d.state=='block';hurt(d,blocked?(blessed?12:9):(blessed?26:20),to.normalize())}
  if(blessed){for(let i=0;i<8;i++){const an=i*PI/4,q=c.clone().add(new V(Math.sin(an)*2.8,0,Math.cos(an)*2.8));later(.06*i,()=>{const g=a.wm.clone();g.traverse(o=>{if(o.isMesh)o.material=lightM(0xffb830)});g.scale.setScalar(1.6);addFx(g,1.3,(o,k)=>{o.position.set(q.x,Math.max(1.9,11-k*40),q.z);o.rotation.set(PI/2,0,an);o.visible=k<.85});later(.24,()=>{burst(q,0xffd070,5);pillar(q,.6,.35);shake=.3;clang(140,.2)})})}thunder(.9)}
  for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.09-i*.02,6,64),lightM(i?0x2a88ff:0xbfefff));m.rotation.x=PI/2;m.position.set(c.x,.15+i*.25,c.z);addFx(m,.6+i*.15,(o,k)=>{o.scale.setScalar(.3+k*(4.5-i*.6));o.material.opacity=1-k})}
  const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.9,9,24,1,true),lightM(0x3aa8ff));p.position.set(c.x,4.5,c.z);addFx(p,.45,(o,k)=>{o.scale.x=o.scale.z=1+k;o.material.opacity=1-k});shake=.8;slow=.9;clang(90,.6);const fl=$('flash');fl.style.transition='none';fl.style.opacity=.7;requestAnimationFrame(()=>requestAnimationFrame(()=>{fl.style.transition='opacity .6s';fl.style.opacity=0}));burst(c,0xfff0c0,30);quake(c);
  for(let i=0;i<9;i++){const g=new THREE.Group(),an=i*PI*2/9+R()*.4;let x=0;for(let j=0;j<4;j++){const L=.6+R()*.4,m=new THREE.Mesh(new THREE.PlaneGeometry(.09-j*.018,L),lightM(0x49c4ff));m.rotation.set(-PI/2,0,(R()-.5)*.8);m.position.set(x,0,x+j*.7+.35);x+=(R()-.5)*.3;g.add(m)}
   g.position.set(c.x,.08,c.z);g.rotation.y=an;addFx(g,2.2,(o,k)=>o.children.forEach(m=>m.material.opacity=1-k*k))}}
 else{arc(a);shake=.3;const g=new THREE.Group();for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(1-i*.12,.12-i*.03,5,32,PI*.8),lightM(i?0x2a78ff:0xcff4ff));m.rotation.set(PI/2,0,PI*.1);m.position.z=-i*.3;g.add(m)}
  g.position.set(a.pos.x,1.1,a.pos.z);g.rotation.y=a.yaw;let done=false;
  let trail=0;addFx(g,.9,(o,k,dt)=>{o.position.addScaledVector(dir,dt*17);o.scale.setScalar(.8+k*.9);if((trail+=dt)>.06){trail=0;const e=o.clone();e.traverse(m=>{if(m.isMesh)m.material=m.material.clone()});addFx(e,.3,(q,u)=>q.children.forEach(m=>m.material.opacity=.45*(1-u)));burst(o.position,0x38c8ff,2)}o.children.forEach(m=>m.material.opacity=1-k*k);
   if(!done&&Math.hypot(o.position.x-d.pos.x,o.position.z-d.pos.z)<1.2){done=true;if(d.state=='block'&&fwd(d).dot(dir)<0){d.st=Math.max(0,d.st-30);clang(700)}else hurt(d,13,dir)}});clang(1100,.4)}}
let gunT=3;
function volley(){const a=WALLGUNS[R()*WALLGUNS.length|0],p=new V(Math.sin(a)*23.4,7.9,Math.cos(a)*23.4),into=new V(-Math.sin(a),.25,-Math.cos(a));
 for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.35,8,6),new THREE.MeshBasicMaterial({color:i?0x8a8a90:0xffb040,transparent:true,depthWrite:false})),v=into.clone().multiplyScalar(i*1.1+.6);m.position.copy(p);
  addFx(m,i?1.8:.18,(o,k,dt)=>{o.position.addScaledVector(v,dt*(1-k));o.position.y+=dt*.5;o.scale.setScalar(1+k*3);o.material.opacity=(i?.6:1)*(1-k)})}clang(60,.5)}
function fxStep(dt){if((gunT-=dt)<=0){gunT=4+R()*5;volley()}for(const k in CD)CD[k]=Math.max(0,CD[k]-dt);for(let i=fx.length;i--;){const e=fx[i];e.t+=dt;const k=Math.min(1,e.t/e.dur);e.fn(e.o,k,dt);if(k>=1){scene.remove(e.o);fx.splice(i,1)}}
 for(const [k,max] of[['r',15],['f',10]])document.querySelectorAll('[data-k="'+k+'"]').forEach(b=>{b.style.setProperty('--p',(CD[k]/max*100)+'%');b.dataset.cd=CD[k]?Math.ceil(CD[k])+'s':'ready';b.style.visibility=P.w.specials?'':'hidden'});
 const abilityNames={mongor:blessed?['Heavenfall','Eternal Wave']:['Skyfall','Soul Wave'],mace:['Titanfall','Seismic Break'],staff:['Arcane Lance','Astral Nova'],doom:['Abyssal Rupture','Soul Rend']};
 document.querySelectorAll('[data-k="r"]').forEach(b=>{b.textContent=abilityNames[P.k][0]+' R'});
 document.querySelectorAll('[data-k="f"]').forEach(b=>{b.textContent=abilityNames[P.k][1]+' F'});}
function die(d){set(d,'dead',99);hs=.18;slow=1.6;orbit=2.8;orbA=camYaw;if(versus){const v=versus;d==E?v.me++:v.them++;say((d==E?'You win':v.n+' wins')+'  '+v.me+' : '+v.them,3.5);setTimeout(spawn,3800)}else if(d==E){level++;say(d.demon?'The Abyss has fallen!':d.boss?"Mongor's son has fallen!":'Victory! A better knight approaches…',4);setTimeout(d.demon?victory:spawn,d.demon?2500:4000)}else{say('You fell. Rise again…',4);setTimeout(()=>{level=Math.max(1,level-1);reset(P,0,8);CD.r=CD.f=0;spawn()},4000)}}

function step(a,d,dt){a.t+=dt;
 if(a.state!='block'&&a.state!='windup')a.st=Math.min(100,a.st+dt*(a.state=='idle'?20:9));else if(a.state=='block')a.st=Math.min(100,a.st+dt*5);
 if(a.state=='windup'){a.pos.addScaledVector(fwd(a),dt*(a.pos.distanceTo(d.pos)>1.4?STYLE[a.k].step:0));if(a.t>=a.dur){set(a,'active',.14);if(a.type=='slam'||a.type=='wave'||a.type=='bolt')fire(a,d);clang(300,.06)}}
 else if(a.state=='active'){if(!a.hit&&d.hp>0)strike(a,d);if(a.state=='active'&&a.t>=a.dur)set(a,'recover',(a.type=='heavy'?.55:.34)*a.w.spd*(a.hit?1:1.35)*(a===P?.65:1))}
 else if(a.state=='dodge'){a.pos.addScaledVector(a.dodge,dt*8);if(a.t>=a.dur)set(a,'idle')}
 else if((a.state=='recover'||a.state=='stagger')&&a.t>=a.dur){set(a,'idle');a.combo=0}}
function collide(a){const p=a.pos,l=Math.hypot(p.x,p.z);if(l>AR){p.x*=AR/l;p.z*=AR/l}
 for(const [x,z,r] of circles){const dx=p.x-x,dz=p.z-z,m=r+.35,q=dx*dx+dz*dz;if(q<m*m&&q>0){const s=m/Math.sqrt(q);p.x=x+dx*s;p.z=z+dz*s}}}
const BACKQ=(()=>{const z=new V(.42,-.9,0).normalize(),y=new V(0,0,-1),x=new V().crossVectors(y,z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))})();
const BACKP=new V(-.3,.72,-.37),ZERO=new V;
function sprint(a){if(!a.run||a.state!='idle'||a.pos.y>0)return;const k=Math.sin(a.ph);
 a.torso.rotation.set(.3,k*.16,0);a.head.rotation.set(-.2,-k*.12,0);
 a.r.s.rotation.set(k*.75-.15,0,-.3);a.r.e.rotation.set(-1.5,0,0);a.l.s.rotation.set(-k*.75-.15,0,.3);a.l.e.rotation.set(-1.5,0,0)}
function carry(a,dt){sprint(a);const sp=a.state=='windup'||a.state=='active'||a.state=='recover',u=a.t/(a.dur||1);
 if(a.state!='dead'&&a.state=='windup'&&a.type=='slam')a.body.position.y+=2.8*(u<.5?Math.sin(u*PI):u<.82?1:Math.max(0,1-(u-.82)/.18));
 if(a.type=='wave'&&(a.state=='active'||a.state=='recover'&&a.t<.4)){const k=Math.min(1,(a.state=='active'?a.t:a.t+.14)/.5);a.body.rotation.y+=PI*2*(1-Math.pow(1-k,3))}
 if(a.wm){const g=sp&&(a.type=='slam'||a.type=='wave')?1.7:1;a.wm.scale.setScalar(a.wm.scale.x+(g-a.wm.scale.x)*Math.min(1,dt*7))}
 if(a.k!='mongor'||cine){return}
 const back=a.state=='idle'&&P.pos.distanceTo(E.pos)>4.5,to=back?a.torso:a.r.h,w=a.wm,f=1-Math.exp(-dt*(back?9:28));
 if(w.parent!==to)to.attach(w);
 w.position.lerp(back?BACKP:ZERO,f);w.quaternion.slerp(back?BACKQ:new THREE.Quaternion().setFromEuler(new THREE.Euler(a.pose[5],0,0)),f)}
function pose(a,dt,moved){let T=a.far&&a.state=='idle'?REST:GUARD,k=12;const sw=SWINGS[a.swing];
 if(a.state=='block'){T=BLOCK;k=22}else if(a.state=='windup'){T=sw[0];k=11/a.w.spd}else if(a.state=='active'||a.state=='recover'&&a.t<(a.swing=='bolt'||a.swing=='slam'||a.swing=='wave'?.5:.12)&&a.hit){T=sw[1];k=30}else if(a.state=='stagger')T=[.3,-.35,-.2,-.7,-.4,.9,-.2,-.3];
 const q=a.pose,v=a.vel,f=1-Math.exp(-k*dt),h=dt/3;for(let j=0;j<3;j++)for(let i=0;i<8;i++){v[i]+=((T[i]-q[i])*k*k-v[i]*1.5*k)*h;q[i]+=v[i]*h}
 const br=a.state=='idle'?Math.sin(now*2.1):0;
 const hv=a.type=='heavy'&&(a.state=='active'||a.state=='windup'||a.state=='recover'),u=Math.min(1,a.t/a.dur);
 if(!cine&&a.k=='mace')a.pos.y=hv&&a.state=='windup'?Math.sin(u*PI)*.7:0;
 if(a.wm.parent===a.r.h)a.wm.rotation.y=a.k=='staff'&&hv&&a.state!='recover'?u*PI*4:0;
 a.torso.rotation.set(q[1]+br*.012+Math.min(.14,moved/dt*.025),q[0],br*.008);a.body.rotation.y=q[0]*.3;a.r.s.rotation.set(q[2]+br*.02,0,q[3]);a.r.e.rotation.x=q[4];if(a.wm.parent===a.r.h)a.wm.rotation.x=q[5];a.l.s.rotation.set(q[6],0,.14);a.l.e.rotation.set(q[7],-.8,0);
 mocap(a,dt);a.head.rotation.y=-new THREE.Euler().setFromQuaternion(a.torso.quaternion,'YXZ').y*.85;
 const inv=a.torso.quaternion.clone().multiply(a.l.s.quaternion).multiply(a.l.e.quaternion).invert();
 a.shield.quaternion.slerp(inv.clone().multiply(Q().setFromEuler(new THREE.Euler(a.state=='block'?-.1:.05,.15,a.state=='block'?-.12:-.38))),f);a.shield.position.set(0,-.2,0).add(new V(0,0,.1).applyQuaternion(inv));
 const dead=a.state=='dead';a.body.rotation.x+=((dead?-1.5:a.state=='dodge'?.25:0)-a.body.rotation.x)*f*.5;if(dead)a.body.position.y=.15*Math.min(1,a.t);
 a.far=P.pos.distanceTo(E.pos)>6;a.root.rotation.y=a.yaw;if(!dead)legs(a,dt);if(a.cape)cloth(a,dt);carry(a,dt)}
const turn=(a,t,r)=>{let d=Math.atan2(Math.sin(t-a.yaw),Math.cos(t-a.yaw));a.yaw+=Math.max(-r,Math.min(r,d))};

const P=knight(0x24498c),E=knight(0x8c2420);equip(P,'mongor');$('wn').textContent='Angel Blade';reset(P,0,8);
for(const [a,c] of [[P,0x1d3b7a],[E,0x7a1c1a]]){a.prev=a.pos.clone();a.feet=[0,1].map(()=>({p:a.pos.clone(),lock:false}));if(a===E)cape(a,c)}

const DIFF={Easy:{skill:.2,slow:.25,parry:0,block:.25,dodge:.32,punish:.12,dmg:.45,wind:1.45,rest:2,spd:.8,counter:.15,lunge:.12},
 Normal:{skill:.5,slow:.09,parry:.07,block:.45,dodge:.58,punish:.45,dmg:.7,wind:1.18,rest:1.35,spd:.92,counter:.5,lunge:.25},
 Hard:{skill:0,slow:0,parry:.3,block:.65,dodge:.83,punish:1,dmg:1,wind:1,rest:1,spd:1,counter:1,lunge:.35}};
let diff='Normal',versus=null;

const BOTS=[[.15,.28,0,.2,.25,.1,.5,1.4,1.9,.8,.1,.1],[.35,.16,.03,.35,.45,.3,.65,1.2,1.5,.9,.3,.18],[.55,.09,.1,.48,.62,.5,.8,1.08,1.25,.96,.55,.25],[.8,.03,.2,.6,.76,.75,.92,1,1,1,.8,.32],[1,0,.34,.68,.86,1,1,.9,.8,1.12,1,.4]];
const KEYS='skill slow parry block dodge punish dmg wind rest spd counter lunge'.split(' ');
function fight(){const L=+$('bl').value,w=$('bw').value,n=['ashen','Vex','Kiro_','NoxBlade','ir0nhide','Sable','Rook','zephyr'][R()*8|0]+(10+R()*89|0);
 versus={L,w,n,me:0,them:0,cd:9};DIFF.Bot=Object.fromEntries(KEYS.map((k,i)=>[k,BOTS[L-1][i]]));diff='Bot';$('lvl').textContent='Lv '+L;$('help').remove();running=true;reset(P,0,8);spawn()}
const AI={think:0,plan:'circle',side:1,react:null,chain:0,habit:{atk:1,block:1,heavy:1},last:''};
function spawn(){P.hp=P.st=100;if(versus){const v=versus;CD.r=CD.f=0;reset(P,0,8);P.yaw=PI;E.root.visible=true;E.boss=E.demon=false;E.tier=[0,0,1,2,2][v.L-1];E.root.scale.setScalar(1.05);reset(E,0,-12);equip(E,v.w);E.yaw=0;set(E,'enter',99);camYaw=PI;lock=true;E.boltCd=1e9;v.cd=8;AI.plan='circle';AI.react=null;
 $('fn').textContent=v.n+' · Lv '+v.L+' ('+E.w.n+')';dress();polish(E.root);say(v.n+'  '+v.me+' : '+v.them,2.5);return}const n=(level-1)%5,s=[1,1.1,1.22,1.5,1.85][n];if(E.state=='dead'&&E.tier<3)leaveCorpse();if(n>=3&&!blessed){awaken();return}E.root.visible=true;E.boss=n>=3;E.demon=n==4;E.tier=n;E.risen=false;E.root.scale.setScalar(s);reset(E,0,-26.5);equip(E,['mace','mace','staff','doom','doom'][n]);E.yaw=0;set(E,'enter',99);camYaw=PI;lock=true;
 $('fn').textContent=['Squire','Man-at-arms','Knight',"Mongor's Son",'The Abyss'][n]+' ('+E.w.n+')';AI.plan='circle';AI.react=null;E.boltCd=E.boss?3:5;dress();polish(E.root);say(E.demon?"THE ABYSS AWAKENS":E.boss?"The Abyss approaches":'Duel '+level,2.5);clang(65,1)}

const doors=[-1,1].map(sd=>{const h=grp(scene,sd*2.1,0,-24.7);box(2.1,5,.22,0x4d3722,h,-sd*1.05,2.5,0);for(const y of[.8,2.5,4.2])box(2.1,.16,.28,0x55585e,h,-sd*1.05,y,0);return{h,sd}});
{const g=grp(scene,0,0,-25.2);for(const x of[-3.7,3.7]){cyl(1.6,1.8,9,0x77736c,g,x,4.5,0,16);mesh(new THREE.ConeGeometry(2,3,16),0x7a2e28,g,x,10.5,0);box(1,2.6,.1,0x8a2a2a,g,x,5,1.75)}
 box(5.4,2.4,1.6,0x77736c,g,0,6.5,0);for(let x=-2.4;x<=2.4;x+=1.2)box(.7,.8,1.6,0x6a665f,g,x,8.1,0);mesh(new THREE.TorusGeometry(2.2,.3,8,24,PI),0x8d877b,g,0,5,.7);
 const hole=new THREE.Mesh(new THREE.PlaneGeometry(5,6),new THREE.MeshBasicMaterial({color:0x050304}));hole.position.set(0,3,-2.3);g.add(hole);merge(g);g.traverse(o=>{if(o.isMesh)o.castShadow=false})}

let demonKit,cine=null,blessed=false;
let kits;
function knightKits(){const mk=(g,m,p,x,y,z)=>{const o=new THREE.Mesh(g,m);o.userData.kit=1;o.castShadow=true;o.position.set(x,y,z);p.add(o);return o},std=(c,me,r)=>new THREE.MeshStandardMaterial({color:c,metalness:me,roughness:r,side:THREE.DoubleSide});
 const tin=std(0x6b6660,.7,.6),iron=std(0x24252a,.9,.38),black=std(0x0c0b10,.85,.26),blood=std(0x4a0307,.6,.35),bone=std(0xb8ab8c,0,.6),fur=std(0x1c140e,0,1),eye=glow(0xff6a10);
 kits=[[],[],[]];const add=(t,o)=>(kits[t].push(o),o),spike=(t,p,m,x,y,z,h,r,rz,rx=0)=>{const o=add(t,mk(new THREE.ConeGeometry(r,h,7),m,p,x,y,z));o.rotation.set(rx,0,rz)};

 add(0,mk(new THREE.SphereGeometry(.14,18,8,0,PI*2,0,PI/2),tin,E.head,0,.07,0));add(0,mk(new THREE.CylinderGeometry(.14,.21,.035,20,1,true),tin,E.head,0,.07,0));
 for(const sd of[-1,1]){

  add(1,mk(new THREE.SphereGeometry(.15,14,8,0,PI*2,0,PI/2),iron,E.torso,sd*.3,.47,0));for(const z of[-.06,.06])spike(1,E.torso,bone,sd*.36,.62,z,.16,.025,-sd*.5);
  for(let i=0;i<7;i++)add(1,mk(new THREE.DodecahedronGeometry(.06),fur,E.torso,sd*(.04+i*.035),.53-i*.008,-.11+(i%2)*.04));

  for(let i=0;i<3;i++){const p=add(2,mk(new THREE.SphereGeometry(.22-i*.028,16,8,0,PI*2,0,PI/2),i%2?blood:black,E.torso,sd*(.33+i*.05),.48-i*.055,0));p.rotation.z=-sd*.4;spike(2,E.torso,iron,sd*(.36+i*.09),.71-i*.1,0,.32-i*.06,.038,-sd*(.35+i*.3))}
  add(2,mk(new THREE.SphereGeometry(.015,8,6),eye,E.head,sd*.045,.03,.147));
  spike(2,E.head,black,sd*.12,.17,0,.3,.035,-sd*.55,-.25);spike(2,E.head,black,sd*.06,.21,-.02,.22,.025,-sd*.2,-.45)}
 spike(1,E.head,iron,0,.22,0,.15,.03,0);
 for(let i=-1;i<=1;i++)spike(2,E.torso,bone,i*.075,.25-Math.abs(i)*.03,.2,.11,.022,PI)}
const studio=(()=>{const e=new THREE.Scene(),g=new THREE.SphereGeometry(30,32,16),p=g.attributes.position,col=[];for(let i=0;i<p.count;i++){const h=p.getY(i)/30,c=h>0?new THREE.Color(0x8aa0c0).lerp(new THREE.Color(0x1d3058),h):new THREE.Color(0x141010);col.push(c.r,c.g,c.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));e.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 for(const [x,y,z,w,h,r,gr,b] of[[14,10,8,3,18,7,7,7],[-16,6,6,2,16,3,5,9],[4,18,-8,14,4,6,5.5,5],[10,4,-18,6,6,10,6,2.5],[-9,3,17,5,9,2.5,2.5,2.8]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(r,gr,b),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}
 return new THREE.PMREMGenerator(ren).fromScene(e).texture})();
function polish(root){root.traverse(o=>{const m=o.material;if(!o.isMesh||!m.isMeshStandardMaterial||m.metalness<.7||m.userData.pol)return;m.userData.pol=1;m.metalness=1;m.roughness=.16;m.roughnessMap=null;m.envMap=studio;m.envMapIntensity=1.35;if(m.normalMap)m.normalScale=new THREE.Vector2(.12,.12);
  const c=m.userData.c;m.color.multiplyScalar(1.7);if(c&&c.isColor)c.multiplyScalar(1.7);m.needsUpdate=true})}

let hero,crown,polT=0;
function shine(dt){if(!hero){const std=c=>new THREE.MeshStandardMaterial({color:c,metalness:.95,roughness:.15,side:THREE.DoubleSide}),silver=std(0xcdd6e8),blue=std(0x1b3f9a),gold=std(0xe0b04a),eye=glow(0x48c8ff);
  const mk=(g,m,p,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.userData.kit=1;p.add(o);return o};
  for(const sd of[-1,1]){for(let i=0;i<3;i++){const o=mk(new THREE.SphereGeometry(.16-i*.022,18,9,0,PI*2,0,PI/2),i==1?blue:silver,P.torso,sd*(.3+i*.035),.49-i*.05,0);o.rotation.z=-sd*.38;mk(new THREE.TorusGeometry(.16-i*.022,.008,6,24),gold,o,0,0,0).rotation.x=PI/2}
    const fin=mk(new THREE.ConeGeometry(.045,.28,4),gold,P.head,sd*.125,.13,-.04);fin.rotation.set(-.6,0,-sd*.45);fin.scale.z=.3;
    mk(new THREE.BoxGeometry(.055,.012,.01),eye,P.head,sd*.04,.034,.14)}
  for(let k=0;k<9;k++){const a=-.6+k*.27,c=mk(new THREE.ConeGeometry(.02,.14,6),blue,P.head,0,.14+Math.cos(a)*.05,-Math.sin(a)*.12);c.rotation.x=-a-.4;c.scale.x=.4}hero=1;P.wm.userData.pol=0}
 if(blessed&&!crown){crown=new THREE.Mesh(new THREE.TorusGeometry(.19,.014,8,48),glow(0xffc830));crown.position.set(0,.29,-.05);crown.rotation.x=PI/2-.25;P.head.add(crown)}
 if(crown)crown.position.y=.29+Math.sin(now*2)*.015;
 if((polT-=dt)<=0){polT=.5;polish(P.root);polish(E.root);tint()}}

const accentDone=new WeakSet();
function tint(){
 P.root.traverse(o=>{const m=o.material;if(!o.isMesh||!m||!m.isMeshStandardMaterial||accentDone.has(m))return;
  accentDone.add(m);

  if(m.metalness>=.65 && m.emissiveIntensity<1.5 && m.emissive.r+m.emissive.g+m.emissive.b<.18){
   m.emissive.setRGB(.018,.024,.035);
   m.emissiveIntensity=.32;
  }
 });
}
function dress(){if(!kits)knightKits();kits.forEach((l,t)=>l.forEach(o=>o.visible=!E.boss&&E.tier==t));const skip=new Set();E.wm.traverse(o=>skip.add(o));E.root.traverse(o=>{const m=o.material;if(!o.isMesh||!m.color||o.userData.kit||skip.has(o))return;const c=m.userData.c||(m.userData.c=m.color.clone());m.color.copy(c);if(E.boss){if(m.metalness==1)m.color.set(0x8a0606);else m.color.multiplyScalar(.14)}else m.color.multiplyScalar([1,.45,.2][E.tier]||1)});
 if(!demonKit){const mk=(g,mat,p)=>{const m=new THREE.Mesh(g,mat);m.userData.kit=1;m.castShadow=true;p.add(m);return m},black=new THREE.MeshStandardMaterial({color:0x0b0809,metalness:.8,roughness:.3}),red=glow(0xff1005),skin=new THREE.MeshStandardMaterial({color:0x4a0508,roughness:.55,side:THREE.DoubleSide,emissive:0x2a0000});
  const wings=grp(E.torso,0,.4,-.22),sides=[-1,1].map(sd=>{const w=grp(wings,sd*.05,0,0),pts=[[0,0],[.45,.55],[1.35,.75],[1.15,.3],[1.2,-.25],[.82,0],[.7,-.55],[.45,-.15],[.2,-.6],[0,-.2]],sh=new THREE.Shape();pts.forEach(([x,y],i)=>i?sh.lineTo(x*sd,y):sh.moveTo(x*sd,y));mk(new THREE.ShapeGeometry(sh),skin,w);
   for(const t of[[.45,.55],[1.35,.75],[1.2,-.25],[.7,-.55],[.2,-.6]]){const a=t[0]==1.35?new V(sd*.45,.55,0):new V(),b=new V(t[0]*sd,t[1],0),d=b.clone().sub(a),m=mk(new THREE.CylinderGeometry(.008,.032,d.length(),6),black,w);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize())}return{w,sd}});
  const bits=[];for(const sd of[-1,1]){const e=mk(new THREE.SphereGeometry(.017,8,6),red,E.head);e.position.set(sd*.045,.03,.146);bits.push(e);
   for(let i=0;i<3;i++){const c=mk(new THREE.ConeGeometry(.045,.3-i*.05,7),black,E.torso);c.position.set(sd*(.3+i*.06),.62-i*.04,-.02);c.rotation.z=-sd*(.35+i*.4);bits.push(c)}}
  const core=mk(new THREE.OctahedronGeometry(.06),red,E.torso);core.position.set(0,.34,.19);bits.push(core);demonKit={wings,sides,bits}}
 demonKit.wings.visible=!!E.demon;demonKit.bits.forEach(b=>b.visible=!!E.boss)}

const white=o=>{const f=$('flash');f.style.transition='none';f.style.background='#fff';f.style.opacity=o};
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function pillar(p,dur,r){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,14,32,1,true),lightM(0xfff0b8));m.position.set(p.x,7,p.z);addFx(m,dur,(o,k)=>{o.material.opacity=Math.sin(k*PI)*.6;o.rotation.y=k*6})}
const corpses=[];
function leaveCorpse(){E.wm.name='wm';const g=E.root.clone(true);g.traverse(o=>{if(o.material)o.material=o.material.clone()});const list=[g];
 if(E.cape){let cm=scene.children.find(o=>o.isMesh&&o.geometry===E.cape.g);if(cm){cm=cm.clone();cm.geometry=cm.geometry.clone();cm.material=cm.material.clone();list.push(cm)}}
 list.forEach(o=>scene.add(o));if(corpses[E.tier])corpses[E.tier].forEach(o=>scene.remove(o));corpses[E.tier]=list}
function awaken(){E.root.visible=false;set(E,'idle');P.r.h.add(P.wm);P.wm.position.set(0,0,0);P.wm.quaternion.identity();P.wm.scale.setScalar(1);const items=[],c={t:0,spin:0,done:0,gold:0};scene.updateMatrixWorld(true);
 const wrap=o=>{const p=new THREE.Group();new THREE.Box3().setFromObject(o).getCenter(p.position);scene.add(p);p.attach(o);items.push({p,from:p.position.clone()})};
 for(const list of corpses){if(!list)continue;const w=list[0].getObjectByName('wm');wrap(list[0]);if(w)wrap(w);list.slice(1).forEach(o=>scene.remove(o))}corpses.length=0;
 items.forEach((it,i)=>{it.orb=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color:i%2?0xfff4c8:0xffb628,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));it.orb.scale.setScalar(.001);scene.add(it.orb)});
 say('Their strength answers you…',4);clang(200,2);const centre=P.pos.clone();
 c.step=dt=>{const t=(c.t+=dt),n=items.length;P.state='cine';c.spin+=dt*(.6+t*t*.42);
  P.pos.y=2.2*(ease((t-5.8)/1.2)-ease((t-8.6)/.9));pose(P,dt,0);P.r.s.rotation.set(-2.9*ease(t/1.5),0,-.15);P.r.e.rotation.set(-.1,0,0);P.wm.rotation.x=0;P.l.s.rotation.set(0,0,ease((t-5.8))*1.1);
  const tip=P.wm.localToWorld(new V(0,0,.9));
  items.forEach((it,i)=>{if(it.gone)return;const a=c.spin+i*PI*2/n,r=3.4-1.4*ease((t-1)/3.5),q=new V(centre.x+Math.sin(a)*r,1.4+Math.sin(a*2+i)*.35,centre.z+Math.cos(a)*r),k=ease((t-3-i*.2)/.9),d=ease((t-5.3-i*.25)/.45);
   q.lerpVectors(it.from,q,ease(t/1.4));q.lerp(tip,d);it.p.position.copy(q);it.p.rotation.x+=dt*t*1.3;it.p.rotation.y+=dt*t;it.p.scale.setScalar(Math.max(.001,1-k));
   it.orb.position.copy(q);it.orb.scale.setScalar(.001+k*(.9-d*.5));if(t>1&&R()<.35)puff(q,new V,.35,0xffc850,.1+k*.2,0,.8,true);
   if(d>=1){it.gone=true;scene.remove(it.p);scene.remove(it.orb);burst(tip,0x38c8ff,4);burst(tip,0xffd070,4);flash.position.copy(tip);flash.intensity=9;shake=.35;clang(300+i*110,.5)}});
  if(t>6.8&&!c.gold){c.gold=1;blessed=true;pillar(P.pos,3,1.6);thunder(.7)}
  white(Math.max(0,1-Math.abs(t-7)*1.3));
  if(t>9.6){cine=null;white(0);P.pos.y=0;set(P,'idle');for(const [k,v] of[['r','Heavenfall'],['f','Eternal Wave']])for(const b of document.querySelectorAll('[data-k="'+k+'"]'))b.textContent=v;CD.r=CD.f=0;spawn();say('Both moves awakened',3)}};
 c.cam=()=>{const a=.5+c.t*.3,r=7-2*ease((c.t-5)/2);cam.position.set(centre.x+Math.sin(a)*r,3,centre.z+Math.cos(a)*r);cam.lookAt(centre.x,1.5+P.pos.y*.7,centre.z)};cine=c}

function winged(){const k=knight(0xf4ecd8);equip(k,'mongor');reset(k,0,0);k.yaw=0;k.prev=k.pos.clone();k.feet=[0,1].map(()=>({p:k.pos.clone(),lock:false}));const keep=wings;makeWings();k.wg=wings;wings=keep;k.torso.add(k.wg);k.wg.scale.setScalar(2);polish(k.root);return k}
function unwing(k){const c=k.cape&&scene.children.find(o=>o.isMesh&&o.geometry===k.cape.g);if(c)scene.remove(c);scene.remove(k.root)}
function flap(k){k.wg.sides.forEach(({w,sd})=>w.rotation.y=sd*(.15+Math.sin(now*3)*.3))}
const raise=(a,k)=>{a.r.s.rotation.set(-2.9*ease(k),0,-.15);a.r.e.rotation.set(-.1,0,0)};
function movie(shots,end){const bars=[0,1].map(i=>{const b=document.createElement('div');b.style.cssText='position:fixed;left:0;right:0;height:10vh;background:#000;z-index:5;pointer-events:none;'+(i?'bottom:0':'top:0');document.body.append(b);return b});
 const sk=document.createElement('button');sk.textContent='Skip';sk.style.cssText='position:fixed;right:14px;bottom:2vh;z-index:9';document.body.append(sk);
 let i=-1,t=0,over=false;const c={w:2},finish=()=>{if(over)return;over=true;bars.forEach(b=>b.remove());sk.remove();cine=null;white(0);end()};sk.onclick=finish;
 c.step=dt=>{if(i<0||(t+=dt)>shots[i].d){if(++i>=shots.length)return finish();t=0;const h=shots[i];if(h.say)say(h.say,h.d);if(h.on)h.on()}
  const h=shots[i];P.state='cine';white(h.f?Math.max(0,1-t*1.6):0);if(h.up)h.up(dt,t,t/h.d)};
 c.cam=()=>{const h=shots[Math.max(0,i)],[a,b,l]=h.c;cam.position.fromArray(a).lerp(new V().fromArray(b),ease(t/h.d));cam.lookAt(...l)};cine=c}
function intro(){const A=winged(),yaw=P.yaw;P.root.visible=E.root.visible=false;A.pos.y=1.6;
 const ang=dt=>{pose(A,dt,0);flap(A)},both=dt=>{pose(P,dt,0);pose(E,dt,0)};
 movie([
 {d:4,say:'Before the kingdom, there was one angel…',c:[[0,1,7],[0,3,4],[0,2.8,0]],up:ang},
 {d:3.5,say:'…but darkness grew inside him.',c:[[1.2,3.2,2.6],[-.6,3.2,2.2],[0,3,0]],up:(dt,t,k)=>{ang(dt);A.pos.x=Math.sin(t*45)*.07*k;raise(A,k);if(R()<k*.5)puff(A.pos.clone().setY(2.5),rv(3),.5,0xaa1020,.5,0,.8,true);shake=k*.08}},
 {d:4,f:1,say:'Light and darkness tore apart.',c:[[0,2.6,6],[0,2.2,7.5],[0,2,0]],on:()=>{unwing(A);equip(E,'doom');E.boss=E.demon=true;E.tier=4;E.root.scale.setScalar(1.4);dress();polish(E.root);reset(P,0,0);reset(E,0,0);set(E,'idle');P.root.visible=E.root.visible=true;thunder(1);shake=.7},
  up:(dt,t)=>{const k=ease(t/1.5);P.pos.set(-2*k,1.2,0);E.pos.set(2*k,1.2,0);P.yaw=k*PI/2;E.yaw=-k*PI/2;both(dt)}},
 {d:3.5,say:'The darkness took a name: MONGOR.',c:[[.2,1.6,3],[.9,2.6,3.6],[2,2.6,0]],up:(dt,t)=>{E.yaw=0;both(dt);raise(E,t/1.2);if(t>1.2&&R()<dt*8)jag(E.pos.clone().setY(5),E.pos.clone().add(rv(3)),3,.3,true)}},
 {d:4.5,say:'He fled behind the castle gate…',c:[[3,3,4],[2,2,-8],[0,2,-25]],on:()=>{E.pos.set(0,0,-8);E.yaw=PI;set(E,'enter',99)},up:(dt,t,k)=>{E.pos.z=-8-19*k;pose(E,dt,dt*4.2);P.pos.y=0;pose(P,dt,0)}},
 {d:3.5,say:'…and the light swore to end him.',c:[[1.6,1.2,2.6],[-1.2,1.7,2.4],[-2,1.5,0]],on:()=>{E.root.visible=false;P.yaw=0},up:(dt,t)=>{pose(P,dt,0);raise(P,t)}}],
 ()=>{unwing(A);white(0);P.root.visible=true;reset(P,0,8);P.yaw=yaw;spawn()})}
function victory(){const a=E.pos.clone(),b=P.pos.clone(),m=a.clone().lerp(b,.5),A=winged();A.root.visible=false;let gs=[];
 const ghost=(src,col)=>{const g=src.root.clone(true),mt=lightM(col);mt.opacity=.45;g.traverse(o=>{if(o.isMesh)o.material=mt});scene.add(g);gs.push(g);return g};
 const at=(p,x,y,z)=>[p.x+x,y,p.z+z],live=dt=>{E.t+=dt;pose(E,dt,0);pose(P,dt,0)};let d,l;
 movie([
 {d:3.5,say:'Mongor falls.',c:[at(a,2,.8,2),at(a,1,2.2,3),at(a,0,.6,0)],up:live},
 {d:4,say:'His darkness leaves the body…',c:[at(a,-3,1,3),at(a,3,3,3),at(a,0,2,0)],on:()=>{d=ghost(E,0xff2030);clang(65,1.5)},up:(dt,t,k)=>{live(dt);d.position.y=a.y+3*ease(k);d.rotation.y+=dt*2}},
 {d:4,say:'…and the light calls it home.',c:[at(m,0,2,8),at(m,4,3,6),at(m,0,3,0)],on:()=>{l=ghost(P,0xffd050)},up:(dt,t,k)=>{live(dt);const e=ease(k);d.position.lerp(new V(m.x,3,m.z),e*.08);l.position.lerp(new V(m.x,3,m.z),e*.08);l.position.y+=dt*(1-k);d.rotation.y+=dt*6*k;l.rotation.y-=dt*6*k;raise(P,k*2)}},
 {d:4.5,f:1,say:'The angel is whole again.',c:[at(m,0,3,6),at(m,0,4,3.5),at(m,0,3.8,0)],on:()=>{gs.forEach(g=>scene.remove(g));A.root.visible=true;A.pos.set(m.x,2.4,m.z);A.yaw=0;thunder(1);pillar(A.pos,3,1.6);shake=.6},up:(dt,t)=>{live(dt);pose(A,dt,0);flap(A);raise(A,t/2)}},
 {d:4,say:'MONGOR IS NO MORE',c:[at(m,0,1,9),at(m,0,1,10),at(m,0,6,0)],up:(dt,t,k)=>{live(dt);A.pos.y=2.4+10*k*k;pose(A,dt,0);flap(A)}}],
 ()=>{gs.forEach(g=>scene.remove(g));unwing(A);set(P,'idle');P.pos.y=0;spawn()})}

let gilded;
function gild(){const au=glow(0xffa814);au.emissiveIntensity=.9;const mk=(g,p,x,y,z)=>{const m=new THREE.Mesh(g,au);m.position.set(x,y,z);p.add(m);return m};
 if(!gilded){gilded=1;for(const sd of[-1,1]){for(const y of[.0,-.09])mk(new THREE.TorusGeometry(.115+y*.2,.008,6,24),P.torso,sd*.29,.5+y,0).rotation.x=PI/2;mk(new THREE.BoxGeometry(.012,.3,.012),P.torso,sd*.09,.33,.172).rotation.z=-sd*.35;
   const c=mk(new THREE.ConeGeometry(.022,.2,6),P.head,sd*.115,.12,0);c.rotation.z=-sd*.7}
  mk(new THREE.OctahedronGeometry(.04),P.torso,0,.4,.19);mk(new THREE.TorusGeometry(.128,.007,6,32),P.head,0,.075,0).rotation.x=PI/2}
 if(P.k=='mongor'&&!P.wm.userData.gold){P.wm.userData.gold=1;for(const x of[-1,1]){mk(new THREE.BoxGeometry(.012,.03,.95),P.wm,x*.092,0,.78);mk(new THREE.BoxGeometry(.012,.03,.42),P.wm,x*.075,0,1.51).rotation.y=-x*.3;halo(P.wm,0xffb020,.35,x*.28,0,.36)}}
 if(wings&&!wings.userData.gold){wings.userData.gold=1;for(const {w} of wings.sides)for(const f of w.children.filter(o=>o.isMesh)){const e=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(0,0,.003),new V(.075,-.5,.003),new V(.02,-1,.003),new V(-.05,-.45,.003)]),new THREE.LineBasicMaterial({color:0xffb414}));f.add(e)}}}
function eternalWave(a,d){const dir=fwd(a);let done=false;shake=.7;slow=.6;thunder(.6);clang(1100,.6);pillar(a.pos,.6,.9);
 for(const [off,sz] of[[0,2.2],[-.38,1.4],[.38,1.4]]){const g=new THREE.Group(),v=dir.clone().applyAxisAngle(new V(0,1,0),off);
  for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(1-i*.1,.15-i*.03,6,40,PI*.85),lightM([0xffffff,0xffd860,0xff9a18,0x55b8ff][i]));m.rotation.set(PI/2,0,PI*.075);m.position.z=-i*.3;g.add(m)}
  g.position.set(a.pos.x,1.1,a.pos.z);g.rotation.y=a.yaw+off;let t=0;
  addFx(g,1.1,(o,k,dt)=>{o.position.addScaledVector(v,dt*19);o.scale.setScalar(sz*(.6+k*.8));o.children.forEach(m=>m.material.opacity=1-k*k);
   if((t+=dt)>.05){t=0;burst(o.position,0x38c8ff,1);puff(o.position.clone().setY(.2),new V(0,3,0),.5,0xffc040,.25,.3,.9,true)}
   if(!done&&Math.hypot(o.position.x-d.pos.x,o.position.z-d.pos.z)<1.1*sz*.8){done=true;burst(d.pos,0xffd070,12);pillar(d.pos,.7,.8);if(d.state=='block'&&fwd(d).dot(v)<0){d.st=Math.max(0,d.st-45);clang(700)}else hurt(d,20,v)}})}}

let horns,storm=0;const skyA=new THREE.Color(0x93a6b8),skyB=new THREE.Color(0x170a12);
function omen(dt){for(const d of doors){const o=E.state=='enter'?1.9:0;d.h.rotation.y+=(d.sd*o-d.h.rotation.y)*Math.min(1,dt*3)}
 if(!horns){horns=grp(E.head,0,.08,0);const m=new THREE.MeshStandardMaterial({color:0x14080a,roughness:.3,metalness:.6,emissive:0x550000});
  for(const sd of[-1,1]){const pts=[new V(sd*.09,0,0),new V(sd*.26,.07,0),new V(sd*.3,.22,.02),new V(sd*.23,.36,.08)];
   for(let i=0;i<9;i++){const c=new THREE.CatmullRomCurve3(pts),a=c.getPoint(i/9),b=c.getPoint((i+1)/9),h=new THREE.Mesh(new THREE.CylinderGeometry(.045*(1-(i+1)/9)+.004,.045*(1-i/9)+.004,a.distanceTo(b)*1.15,8),m);h.position.copy(a).add(b).multiplyScalar(.5);h.quaternion.setFromUnitVectors(new V(0,1,0),b.sub(a).normalize());horns.add(h)}}}
 horns.visible=!!E.boss;const charging=E.boss&&E.type=='bolt'&&(E.state=='windup'||E.state=='active'||E.state=='recover');
 horns.scale.setScalar(horns.scale.x+((charging?2.8:1)-horns.scale.x)*Math.min(1,dt*5));
 if(demonKit)for(const {w,sd} of demonKit.sides)w.rotation.y=sd*(.25+Math.sin(now*2.5)*(charging?.45:.2));
 storm+=((charging?1:E.demon?.45:0)-storm)*Math.min(1,dt*3.5);scene.background.copy(skyA).lerp(skyB,storm);scene.fog.color.copy(scene.background);sun.intensity=2.2-1.8*storm;ren.toneMappingExposure=.78-.22*storm;disc.visible=storm<.4;
 if(charging&&R()<dt*14){const p=E.head.localToWorld(new V((R()<.5?-1:1)*.3,.6,0));jag(p,p.clone().add(rv(2.5)),3,.3,true)}}
function think(dt){const D=DIFF[diff],skill=D.skill||Math.min(1,.4+level*.15),to=P.pos.clone().sub(E.pos),dist=to.length();to.normalize();
 const side=new V(to.z,0,-to.x),mv=new V;if(E.state=='enter'){E.yaw=0;if(E.pos.z>=-9){set(E,'idle');return mv}return mv.set(-E.pos.x,0,3.6)}
 if(E.hp<=0||P.hp<=0)return mv;
 if(E.state=='idle'||E.state=='block')turn(E,Math.atan2(to.x,to.z),dt*8);else if(E.state=='windup'&&!(E.type=='bolt'&&E.t>E.dur*.6))turn(E,Math.atan2(to.x,to.z),dt*3);
 if(versus){versus.cd-=dt;if(versus.cd<=0&&free(E)&&dist<E.w.reach+1.5){versus.cd=16-versus.L*2;cast(E,R()<.5?'r':'f');return mv}}
 E.boltCd-=dt;if(E.boltCd<=0&&free(E)&&dist>2.5&&dist<14){castBolt();return mv}

 if(P.state!=AI.last){const h=AI.habit;if(P.state=='windup'){h.atk++;if(P.type=='heavy')h.heavy++}if(P.state=='block')h.block++;for(const k in h)h[k]*=.95;AI.last=P.state}

 if(P.state=='windup'&&!P.seen&&dist<P.w.reach+1){P.seen=true;AI.react={t:.3-.14*skill+R()*.12+D.slow,r:R()}}
 if(AI.react){AI.react.t-=dt;if(AI.react.t<=0){const r=AI.react.r;
   if(P.state=='windup'){if(r<D.parry){AI.react={t:Math.max(0,P.dur-P.t-.08),r:2}}else if(r==2||r<D.block){block(E);AI.hold=.5}else if(r<D.dodge)dodge(E,side.clone().multiplyScalar(AI.side).sub(to));else if(dist<E.w.reach&&P.type=='heavy')attack(E,'light');AI.react=r<D.parry?AI.react:null}
   else AI.react=null}}
 if(E.state=='block'){AI.hold-=dt;if(AI.hold<=0&&P.state!='windup'&&P.state!='active'){set(E,'idle');if(dist<E.w.reach&&R()<D.counter)attack(E,'light')}}

 if((P.state=='recover'||P.state=='stagger')&&dist<E.w.reach+1&&R()<skill*dt*14*D.punish){if(dist<E.w.reach)attack(E,P.state=='stagger'&&E.st>40?'heavy':'light');else AI.plan='lunge'}
 if(E.state=='recover'&&E.hit&&AI.chain>0&&E.t>E.dur*.5&&dist<E.w.reach){AI.chain--;attack(E,'light')}
 AI.think-=dt;if(AI.think<=0){AI.think=(.35+R()*.6)*D.rest;const h=AI.habit,r=R();if(R()<.3)AI.side*=-1;
   AI.plan=E.st<30?'retreat':r<D.lunge+skill*.1?'lunge':r<.85?'circle':'bait'}
 const ideal=Math.max(P.w.reach,E.w.reach)+(versus&&E.k=='mace'?.1:versus&&E.k=='staff'?1.2:.55);
 if(AI.plan=='lunge'){mv.copy(to);if(dist<E.w.reach-.15&&E.state=='idle'){const blocky=AI.habit.block/(AI.habit.atk+1);AI.chain=diff=='Easy'?0:R()*3*skill|0;attack(E,P.state=='block'||R()<blocky*.4?'heavy':'light');AI.plan=R()<.6?'retreat':'circle';AI.think=.7*D.rest}}
 else if(AI.plan=='retreat'){if(dist<ideal+1.5)mv.copy(to).negate().addScaledVector(side,AI.side*.5)}
 else{mv.copy(side).multiplyScalar(AI.side*.7);if(dist>ideal+.2)mv.addScaledVector(to,1);if(dist<ideal-.3)mv.addScaledVector(to,-.9);if(AI.plan=='bait')mv.addScaledVector(to,Math.sin(now*7))}
 if(dist>12)mv.copy(to);
 if(E.state!='idle'&&E.state!='block')return mv.set(0,0,0);
 return mv.normalize().multiplyScalar(E.state=='block'?1.3:dist>8?4.5:2.6*D.spd)}

const keys={};let camYaw=PI,pitch=.28,lock=true,drag=null,joy={x:0,y:0};
function press(k){keys[k]=true;if(paused||!running||P.hp<=0)return;
 if(k=='j')attack(P,'light');if(k=='k')attack(P,'heavy');if(k=='l')block(P);if(k=='r'||k=='f')special(k);
 if(k==' ')dodge(P,P.move&&P.move.lengthSq()>.01?P.move:fwd(P).negate());
 if(k=='q'){lock=!lock;say(lock?'Locked on':'Free camera',.8)}}
function up(k){keys[k]=false;if(k=='l'&&P.state=='block')set(P,'idle')}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==' ')e.preventDefault();if(!e.repeat)press(k)});
addEventListener('keyup',e=>up(e.key.toLowerCase()));
addEventListener('contextmenu',e=>e.preventDefault());
const cv=ren.domElement;
cv.onpointerdown=e=>{if(e.pointerType=='mouse'){if(e.button==2)press('l');else drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0,m:true}}else drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0}};
addEventListener('pointermove',e=>{if(!drag||e.pointerId!=drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.abs(dx)+Math.abs(dy);if(drag.d>6){camYaw-=dx*.006;pitch=Math.max(.05,Math.min(1,pitch+dy*.004));if(Math.abs(dx)>2)lock=false}});
addEventListener('pointerup',e=>{if(e.button==2)up('l');if(drag&&e.pointerId==drag.id){if(drag.m&&drag.d<6)press('j');drag=null}});
document.querySelectorAll('#pad button,#cd button').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();press(b.dataset.k)};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>up(b.dataset.k)});
const J=$('joy');let jid=null;
function jm(e){const r=J.getBoundingClientRect();joy.x=Math.max(-1,Math.min(1,(e.clientX-r.x-55)/40));joy.y=Math.max(-1,Math.min(1,(e.clientY-r.y-55)/40))}
J.onpointerdown=e=>{jid=e.pointerId;J.setPointerCapture(jid);jm(e)};J.onpointermove=e=>{if(e.pointerId==jid)jm(e)};J.onpointerup=J.onpointercancel=()=>{jid=null;joy={x:0,y:0}};
function setDiff(d){diff=d;$('lvl').textContent=d;document.querySelectorAll('#diff button').forEach(b=>{const on=b.dataset.d==d;b.style.background=on?'#a88f5f':'';b.style.color=on?'#000':'';b.setAttribute('aria-pressed',on)})}
document.querySelectorAll('#diff button').forEach(b=>b.onclick=()=>setDiff(b.dataset.d));
$('lvl').onclick=e=>{if(versus)return;const k=['Easy','Normal','Hard'];setDiff(k[(k.indexOf(diff)+1)%3]);say(diff,.8);e.target.blur()};
setDiff('Normal');
let chosenWeapon='mongor';
document.querySelectorAll('[data-weapon]').forEach(b=>b.onclick=()=>{
 chosenWeapon=b.dataset.weapon;document.querySelectorAll('[data-weapon]').forEach(x=>x.classList.toggle('selected',x===b));
 equip(P,chosenWeapon);polT=0;$('wn').textContent=P.w.n;
});
$('vs').onclick=fight;
$('go').onclick=()=>{$('help').remove();running=true;intro()};

const trails=[P,E].map(a=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(72),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(72),3));
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;scene.add(m);return{a,m,h:[],idx:0}});
function effects(){for(const f of flames){const k=.85+R()*.3,b=f.userData.s||(f.userData.s=f.scale.x);f.scale.set(b*k,b*k*1.4,1)}
 for(const T of trails){const a=T.a,on=a.state=='active'||a.state=='recover'&&a.t<.14;a.root.updateMatrixWorld(true);
  T.h.unshift([a.wm.localToWorld(new V(0,0,.25)),a.wm.localToWorld(new V(0,0,a.w.tip||(a.k=='staff'?1.3:.92))),on?1:0]);if(T.h.length>13)T.h.pop();
  const p=T.m.geometry.attributes.position,c=T.m.geometry.attributes.color,col=a==P?[.25,.55,1]:[1,.35,.12];let n=0;
  for(let i=0;i<12;i++){const A=T.h[i]||T.h[T.h.length-1],B=T.h[i+1]||A;for(const [s,j,v] of [[A,i,0],[A,i,1],[B,i+1,0],[B,i+1,0],[A,i,1],[B,i+1,1]]){p.setXYZ(n,s[v].x,s[v].y,s[v].z);const f=s[2]*(1-j/12)*.6;c.setXYZ(n,col[0]*f,col[1]*f,col[2]*f);n++}}
  p.needsUpdate=c.needsUpdate=true}}

const SUN=new V(.3,.23,-1).normalize(),sunScene=new THREE.Scene(),disc=new THREE.Mesh(new THREE.SphereGeometry(7,20,14),new THREE.MeshBasicMaterial({color:0xfff1c4,fog:false,toneMapped:false}));sunScene.add(disc);
const rt=new THREE.WebGLRenderTarget(512,512),black=new THREE.MeshBasicMaterial({color:0,fog:false}),dark=new THREE.Color(0),sky=scene.background,fog=scene.fog;
const rays=new THREE.ShaderMaterial({uniforms:{t:{value:rt.texture},p:{value:new THREE.Vector2},k:{value:0}},transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:'uniform sampler2D t;uniform vec2 p;uniform float k;varying vec2 u;void main(){vec2 c=u,d=(u-p)/60.;vec3 s=vec3(0.);float w=1.;for(int i=0;i<60;i++){c-=d;s+=texture2D(t,c).rgb*w;w*=.965;}gl_FragColor=vec4(s*k*.035,1.);}'});
const quad=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),rays));
function draw(){mirror();cam.updateMatrixWorld();disc.position.copy(cam.position).addScaledVector(SUN,200);
 const face=cam.getWorldDirection(new V).dot(SUN);
 if(face>0){const vis=v=>{pfx.visible=v;halos.forEach(o=>o.material.visible=v);trails.forEach(t=>t.m.material.visible=v)};vis(false);scene.overrideMaterial=black;scene.background=dark;scene.fog=null;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(rt);ren.render(scene,cam);ren.autoClear=false;ren.render(sunScene,cam);ren.autoClear=true;ren.setRenderTarget(null);scene.overrideMaterial=null;scene.background=sky;scene.fog=fog;ren.shadowMap.autoUpdate=true;vis(true)}
 ren.render(scene,cam);ren.autoClear=false;ren.render(sunScene,cam);
 if(face>0){const q=disc.position.clone().project(cam);rays.uniforms.p.value.set(q.x*.5+.5,q.y*.5+.5);rays.uniforms.k.value=face*face;ren.render(quad,qc)}
 ren.autoClear=true;bloom()}

const floor=scene.children.filter(o=>o.isMesh&&o.frustumCulled&&o.position.y<.06);
function cloud(n,fn){const g=new THREE.BufferGeometry(),a=new Float32Array(n*3),d=[];for(let i=0;i<n;i++){d.push(fn());a.set(d[i],i*3)}g.setAttribute('position',new THREE.BufferAttribute(a,3));return{g,a,d}}
const points=(c,o)=>{const m=new THREE.Points(c.g,new THREE.PointsMaterial(Object.assign({map:soft,transparent:true,depthWrite:false},o)));m.frustumCulled=false;scene.add(m);halos.push(m);return m};
const NR=900,rg=new THREE.BufferGeometry(),ra=new Float32Array(NR*6),drops=[...Array(NR)].map(()=>[R()*40-20,R()*14,R()*40-20]);rg.setAttribute('position',new THREE.BufferAttribute(ra,3));
const rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xaec6e0,transparent:true,opacity:.35,depthWrite:false}));rain.frustumCulled=false;scene.add(rain);halos.push(rain);
const petals=cloud(220,()=>[R()*36-18,R()*7,R()*36-18]);points(petals,{color:0xffa8c0,size:.11});
const torch=i=>{const a=(i%8)*PI/4+PI/8;return[Math.sin(a)*15.2,2.8+R()*2.5,Math.cos(a)*15.2]};
let ti=0;const embers=cloud(200,()=>torch(ti++));points(embers,{color:0xff7a20,size:.09,blending:THREE.AdditiveBlending});
const smoke=[...Array(32)].map((_,i)=>{const o=halo(scene,0x555560,1,...torch(i));o.material.blending=THREE.NormalBlending;o.userData={i,t:i/32};return o});
const beamM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
 vertexShader:'varying vec2 u;varying float e;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);e=abs(dot(normalize(normalMatrix*vec3(normal.x,0.,normal.z)),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',
 fragmentShader:'varying vec2 u;varying float e;void main(){gl_FragColor=vec4(1.,.85,.55,.11*e*e*smoothstep(0.,.3,u.y)*(1.-u.y));}'});
halos.push({material:beamM});
for(const [x,z] of [[-7,-6],[8,-3],[-3,7],[13,10],[-16,-14]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.7,1.6,18,20,1,true),beamM);m.quaternion.setFromUnitVectors(new V(0,1,0),SUN);m.position.set(x,0,z).addScaledVector(SUN,8);scene.add(m)}

const mrt=new THREE.WebGLRenderTarget(512,512),mcam=cam.clone(),TM=new THREE.Matrix4(),clip=[new THREE.Plane(new V(0,1,0),-.05)];
const wet=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:mrt.texture},m:{value:TM},time:{value:0}},
 vertexShader:'uniform mat4 m;varying vec4 q;varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=m*p;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`uniform sampler2D t;uniform float time;varying vec4 q;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 void main(){vec2 n=vec2(0.);float ring=0.;for(int k=0;k<2;k++){vec2 g=w.xz*1.4+float(k)*.5,c=floor(g),f=fract(g)-.5;float a=fract(time*.9+h(c+float(k))),d=length(f),r=sin((d-a*.5)*45.)*smoothstep(.08,0.,abs(d-a*.5))*(1.-a);n+=f/(d+.001)*r;ring+=max(r,0.);}
 vec3 v=normalize(cameraPosition-w);float fr=.22+.6*pow(1.-max(v.y,0.),3.);vec3 c=texture2D(t,q.xy/q.w+n*.025).rgb;gl_FragColor=vec4(c*.9+ring*.25,fr);}`});
const water=new THREE.Mesh(new THREE.CircleGeometry(14,64),wet);water.rotation.x=-PI/2;water.position.y=.055;scene.add(water);
function mirror(){cam.updateMatrixWorld();mcam.copy(cam);mcam.position.y=.11-cam.position.y;const d=cam.getWorldDirection(new V);d.y*=-1;mcam.lookAt(d.add(mcam.position));mcam.updateMatrixWorld();
 TM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
 const off=floor.concat(water),was=off.map(o=>o.visible);off.forEach(o=>o.visible=false);ren.shadowMap.autoUpdate=false;ren.clippingPlanes=clip;ren.setRenderTarget(mrt);ren.render(scene,mcam);ren.setRenderTarget(null);ren.clippingPlanes=[];ren.shadowMap.autoUpdate=true;off.forEach((o,i)=>o.visible=was[i])}
function weather(dt){wet.uniforms.time.value+=dt;const c=P.pos;
 drops.forEach((d,i)=>{d[1]-=dt*16;if(d[1]<0)d[1]+=14;const x=c.x+d[0],z=c.z+d[2];ra.set([x,d[1],z,x+.03,d[1]+.4,z],i*6)});rg.attributes.position.needsUpdate=true;
 petals.d.forEach((d,i)=>{d[0]+=dt*.8;d[1]-=dt*.5;if(d[1]<0){d[1]=7;d[0]=c.x+R()*36-18;d[2]=c.z+R()*36-18}petals.a.set([d[0]+Math.sin(now+i)*.3,d[1],d[2]],i*3)});
 embers.d.forEach((d,i)=>{d[1]+=dt*(.5+i%5*.2);if(d[1]>5.5)d[1]=2.8;embers.a.set([d[0]+Math.sin(now*3+i)*.15*(d[1]-2.8),d[1],d[2]],i*3)});
 petals.g.attributes.position.needsUpdate=embers.g.attributes.position.needsUpdate=true;
 for(const o of smoke){const u=o.userData;u.t=(u.t+dt*.25)%1;const p=torch(u.i);o.position.set(p[0]+u.t*.8,2.9+u.t*3,p[2]);o.scale.setScalar(.4+u.t*1.6);o.material.opacity=.4*(1-u.t)}}

const rtB=()=>new THREE.WebGLRenderTarget(256,256),b0=rtB(),b1=rtB();
const post=(fs,u,o)=>new THREE.ShaderMaterial(Object.assign({uniforms:u,depthTest:false,depthWrite:false,vertexShader:rays.vertexShader,fragmentShader:'uniform sampler2D t;varying vec2 u;'+fs},o));
const bright=post('void main(){vec3 c=texture2D(t,u).rgb;gl_FragColor=vec4(c*smoothstep(.82,1.,max(c.r,max(c.g,c.b))),1.);}',{t:{value:b0.texture}});
const blur=post('uniform vec2 d;void main(){vec3 s=vec3(0.);for(int i=-6;i<=6;i++)s+=texture2D(t,u+d*float(i)).rgb*exp(-float(i*i)/14.);gl_FragColor=vec4(s/6.5,1.);}',{t:{value:null},d:{value:new THREE.Vector2}});
const add=post('void main(){gl_FragColor=vec4(texture2D(t,u).rgb*.7,1.);}',{t:{value:b0.texture}},{blending:THREE.AdditiveBlending,transparent:true});
const pass=(m,to)=>{quad.children[0].material=m;ren.setRenderTarget(to);ren.render(quad,qc)};
function bloom(){const sh=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(b1);ren.render(scene,cam);bright.uniforms.t.value=b1.texture;pass(bright,b0);
 blur.uniforms.t.value=b0.texture;blur.uniforms.d.value.set(1/200,0);pass(blur,b1);blur.uniforms.t.value=b1.texture;blur.uniforms.d.value.set(0,1/200);pass(blur,b0);
 ren.autoClear=false;pass(add,null);ren.autoClear=true;ren.shadowMap.autoUpdate=sh;quad.children[0].material=rays}

let last=performance.now();
var paused;function frame(t){requestAnimationFrame(frame);const raw=Math.max(.001,Math.min(.033,(t-last)/1000));last=t;if(paused)return;
 slow-=raw;ts+=((slow>0?.25:1)-ts)*Math.min(1,raw*(slow>0?20:3));let dt=raw*ts;if(hs>0){hs-=raw;dt=0}flash.intensity*=.82;
 if(running&&dt>0&&cine){now+=dt;cine.step(dt)}else if(running&&dt>0){now+=dt;const a0=P.pos.clone(),b0=E.pos.clone(),dist=P.pos.distanceTo(E.pos);
  const f=new V(Math.sin(camYaw),0,Math.cos(camYaw)),r=new V(-f.z,0,f.x);
  const ix=(keys.d?1:0)-(keys.a?1:0)+joy.x,iy=(keys.w?1:0)-(keys.s?1:0)-joy.y;
  P.move=f.clone().multiplyScalar(iy).addScaledVector(r,ix);if(P.move.length()>1)P.move.normalize();
  if(keys.l&&P.state=='idle')block(P);
  const locked=lock&&dist<14&&E.hp>0,toE=Math.atan2(E.pos.x-P.pos.x,E.pos.z-P.pos.z);
  if(P.state=='idle'||P.state=='block'){const run=keys.shift||!locked&&Math.hypot(joy.x,joy.y)>.9;P.pos.addScaledVector(P.move,dt*(P.state=='block'?1.5:run&&P.st>5?6:3.2));
   if(locked)turn(P,toE,dt*12);else if(P.move.lengthSq()>.01)turn(P,Math.atan2(P.move.x,P.move.z),dt*10)}
  if(locked&&P.state=="windup")turn(P,toE,dt*4);
  if(locked){camYaw+=Math.atan2(Math.sin(toE-camYaw),Math.cos(toE-camYaw))*Math.min(1,dt*5)}
  if(P.hp>0){const m=think(dt);E.pos.addScaledVector(m,dt)}
  step(P,E,dt);step(E,P,dt);
  const sep=E.pos.clone().sub(P.pos),sl=sep.length();if(sl<.75&&sl>0&&P.hp>0&&E.hp>0){sep.multiplyScalar((.75-sl)/sl/2);E.pos.add(sep);P.pos.sub(sep)}
  collide(P);if(E.state!='enter')collide(E);pose(P,dt,P.pos.distanceTo(a0));pose(E,dt,E.pos.distanceTo(b0))}
 omen(dt);shine(dt);angel(dt);if(blessed)gild();fxStep(dt);
 parts(dt);
 const f=new V(Math.sin(camYaw),0,Math.cos(camYaw)),d=4.3+zoom*3.2;
 cam.position.set(P.pos.x-f.x*d-f.z*.7,1.7+pitch*4+zoom*.9,P.pos.z-f.z*d+f.x*.7);
 {const l=Math.hypot(cam.position.x,cam.position.z);if(l>24){cam.position.x*=24/l;cam.position.z*=24/l}}cam.position.x+=(R()-.5)*shake;cam.position.y+=(R()-.5)*shake;shake*=.85;
 cam.lookAt(P.pos.x+f.x*2,1.25+zoom*1.1,P.pos.z+f.z*2);
 if(orbit>0){orbit-=raw;orbA+=raw*1.7;const c=P.pos.clone().lerp(E.pos,.5);cam.position.set(c.x+Math.sin(orbA)*3.6,1.9,c.z+Math.cos(orbA)*3.6);cam.lookAt(c.x,1,c.z)}
 if(cine)cine.cam();
 sun.position.copy(P.pos).addScaledVector(SUN,60);sun.target.position.copy(P.pos);far.position.copy(sun.position);far.target.position.copy(P.pos);
 for(const [a,i] of [[P,1],[E,2]]){$('h'+i).style.width=(a.hp??100)+'%';$('s'+i).style.width=Math.max(0,a.st??100)+'%'}
 if(msgT>0&&(msgT-=dt)<=0)$('msg').textContent='';
 effects();weather(dt);draw()}
equip(E,'sword');reset(E,0,-6);P.yaw=PI;pose(P,.1,0);pose(E,.1,0);requestAnimationFrame(frame);
