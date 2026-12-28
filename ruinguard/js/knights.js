/* Ruinguard by Shaurya */
{
const KIT={fire:{label:'Ember',e:'Blazing charge',r:'Meteor storm'},ice:{label:'Frost',e:'Glacial guard',r:'Absolute zero'},nature:{label:'Grove',e:'Vine snare',r:'Sanctuary'}};
let busy=false,swapAt=0,combo=0,fireShots=[],seeds=[];
const clampP=p=>{if(p.length()>R)p.setLength(R);return p};
const near=(at,r)=>foes.filter(f=>!f.rise&&!f.drop&&f.o.position.distanceTo(at)<r+f.r);
const freeze=(f,s)=>{if(f.k=='totem')return;f.frozen=f.boss?s*.35:s;f.chill=0;wave_fx(f.o.position,f.r+1,LC.ice)};
const hit5=hit;
hit=function(f,d,quiet){if(!foes.includes(f))return;if(quiet||busy)return hit5(f,d,quiet);
 if(EL=='ice'&&f.frozen>0)d*=1.6;
 hit5(f,d);if(!run)return;const alive=foes.includes(f);
 if(EL=='fire'&&alive){f.burn=3;if((f.marks=(f.marks||0)+1)%3==0){busy=true;boom(f.o.position.clone().setY(1),1.6,'fire');area(f.o.position.clone(),2.4,1);busy=false}}
 if(EL=='ice'&&alive){f.slow=2;if(!(f.frozen>0)&&(f.chill=(f.chill||0)+1)>=3)freeze(f,2)}
 if(EL=='nature')S.hp=Math.min(100,S.hp+1.2)};
const act0=act;
act=function(k){if(paused||!run||S.hp<=0)return;const w=WP[S.w],ranged=['gun','bow','staff'].includes(w.k),p=P.position;
 if(k=='a'){if(S.atk>0)return;nearest(ranged?15:w.range+1.2);const d=S.dir.clone();tone(EL=='ice'?220:EL=='fire'?420:640,.12,'triangle',.09);
  if(ranged){S.atk=EL=='ice'?.75:EL=='fire'?.55:.38;
   if(EL=='fire'){const s=shoot(muzzle(),d,'fire',true,w.dmg*1.1,.36);fireShots.push(s)}
   else if(EL=='ice'){for(let n=1;n<=11;n++)later.push({t:n*.012,f:()=>ember(p.clone().addScaledVector(d,n).setY(1.1),.3,1,'ice')});
    for(const f of[...foes]){const v=f.o.position.clone().sub(p).setY(0),a=v.dot(d);if(a>0&&a<12&&v.addScaledVector(d,-a).length()<f.r+.45)hit(f,w.dmg*1.3)}}
   else for(const a of[-.45,0,.45]){const s=shoot(muzzle(),d.clone().applyAxisAngle(Y,a),'nature',true,w.dmg*.45,.18);s.t=1.4;seeds.push(s)}
   return}
  const swing=(r,cone,dmg,col)=>{for(const f of near(p,r)){const v=f.o.position.clone().sub(p).setY(0).normalize();if(v.dot(d)>cone)hit(f,dmg)}smash(p,r);arc(p,d,r,col)};
  if(EL=='fire'){S.atk=.38;const last=++combo%3==0;swing(w.range+(last?.8:0),last?-.2:.2,w.dmg*(last?1.8:1),LC.fire);if(last){const at=p.clone().addScaledVector(d,2);boom(at.clone().setY(.8),1.8,'fire');area(at,1.8,w.dmg*.6);shake=.35}}
  else if(EL=='ice'){S.atk=.7;swing(w.range+.7,-1.1,w.dmg*1.5,LC.ice);wave_fx(p,w.range+.7,LC.ice)}
  else{S.atk=.26;clampP(p.addScaledVector(d,.35));swing(w.range,.25,w.dmg*.65,LC.nature);later.push({t:.1,f:()=>swing(w.range+.3,.25,w.dmg*.35,0xd8ff90)})}
  return}
 if(k=='d'){if(S.dash>0)return;
  if(EL=='fire'){act0('d');for(let n=1;n<5;n++)later.push({t:n*.06,f:()=>{const at=p.clone();boom(at.clone().setY(.4),.8,'fire');for(let j=1;j<4;j++)later.push({t:j*.4,f:()=>area(at,1.3,.4)})}})}
  else if(EL=='ice'){const from=p.clone();clampP(p.addScaledVector(S.dir,5));S.dash=.85;S.inv=.4;for(const at of[from,p.clone()]){wave_fx(at,3,LC.ice);boom(at.clone().setY(1),1.2,'ice');for(const f of near(at,2.5))freeze(f,1.2)}}
  else{S.dash=.55;S.lunge=.14;S.inv=.3;burst(p,'nature',14)}
  tone(600,.15,'sine',.05,200);return}
 if(k=='e'){if(S.sp>0)return;S.atk=.5;const o=p.clone(),d=S.dir.clone();tone(160,.6,'sawtooth',.1,600);
  if(EL=='fire'){S.sp=6;S.lunge=.35;S.inv=.6;for(let n=1;n<7;n++)later.push({t:n*.055,f:()=>{boom(p.clone().setY(.8),1.5,'fire');area(p,2,1.5)}})}
  else if(EL=='ice'){S.sp=9;S.inv=3;for(let n=0;n<6;n++)later.push({t:n*.5,f:()=>{wave_fx(p,3.5,LC.ice);for(const f of near(p,3.5)){hit(f,.6);if(foes.includes(f))freeze(f,1)}}})}
  else{S.sp=7;nearest(12);const at=clampP(o.addScaledVector(d,5));wave_fx(at,5,LC.nature);for(let n=0;n<8;n++)later.push({t:n*.1,f:()=>{for(const f of near(at,5)){if(!f.boss&&f.k!='totem')f.o.position.lerp(at,.22);f.slow=2;if(n==7)hit(f,3)}burst(at,'nature',10)}})}
  return}
 if(k=='r'){if(S.ex>0||S.w<3)return;S.ex=16;S.atk=.6;S.inv=1.2;say(KIT[EL].r);shake=.6;tone(80,1.4,'sawtooth',.15,400);
  if(EL=='fire')for(let n=0;n<16;n++)later.push({t:n*.13,f:()=>{const f=foes[n%foes.length],at=f?f.o.position.clone():V(Math.random()*20-10,0,Math.random()*20-10);boom(at.setY(.8),2.8,'fire');area(at,3,4)}});
  else if(EL=='ice'){wave_fx(p,R*2,LC.ice);for(const f of[...foes]){boom(f.o.position.clone().setY(1),2,'ice');freeze(f,4);hit(f,4)}}
  else{const at=p.clone();for(let n=0;n<16;n++)later.push({t:n*.4,f:()=>{wave_fx(at,4.5,LC.nature);area(at,4.5,1.2);if(p.distanceTo(at)<4.5)S.hp=Math.min(100,S.hp+3)}})}}};

const bar=document.createElement('div');bar.style.cssText='position:fixed;left:14px;top:calc(106px + env(safe-area-inset-top,0px));display:flex;gap:6px;z-index:5';
const btns=Object.keys(KIT).map((el,i)=>{const b=document.createElement('button');b.textContent=(i+1)+' '+KIT[el].label;b.style.cssText='padding:8px 10px;border-radius:8px;border:2px solid #'+LC[el].toString(16).padStart(6,'0')+';color:#fff;font-weight:800';b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();swap(el)};bar.append(b);return[el,b]});
document.body.append(bar);
const paintBtns=()=>btns.forEach(([el,b])=>b.style.background=el==EL?'#'+LC[el].toString(16).padStart(6,'0')+'99':'#1b1020cc');
function swap(el){if(el==EL||paused||performance.now()<swapAt)return;swapAt=performance.now()+900;const old=[pm.map,pm.emissiveMap];setKnight(el);old.forEach(x=>x&&x!==origMap&&x!==pm.map&&x!==pm.emissiveMap&&x.dispose());
 if(run){equip(S.w);S.atk=.2;boom(P.position.clone().setY(1),1.6,el);say(KIT[el].label+' knight')}}
addEventListener('keydown',e=>{const el={Digit1:'fire',Digit2:'ice',Digit3:'nature'}[e.code];if(el)swap(el)});
const equip0=equip;equip=function(i){equip0(i);$('e').textContent=KIT[EL].e;$('r').textContent=KIT[EL].r;$('r').style.display=i>=3?'':'none';paintBtns()};
const menu0=menu;menu=function(){menu0();[...$('kn').children].forEach((b,i)=>{b.disabled=false;b.textContent=['Ember','Frost','Grove'][i]+' knight'});paintBtns()};
menu();

const strike5=strike;
strike=function(f,d){if(f.who!='king'||f.shade)return strike5(f,d);const p=f.o.position,e=['fire','ice','nature'][Math.floor(f.n++/2)%3],rage=f.hp<f.max/2,from=p.clone().addScaledVector(d,2).setY(1.2);
 if(!f.blades){const h=f.o.userData.B[5].children.at(-1);h.children.forEach(c=>c.visible=false);f.blades={};for(const[el,type]of[['fire','lava'],['ice','lava'],['nature','lava']]){const m=model(type,el);m.position.y=-.25;h.add(m);f.blades[el]=m}}
 for(const q in f.blades)f.blades[q].visible=q==e;
 say(KIT[e].label+' stance');arc(p,d,6,LC[e]);if(P.position.distanceTo(p)<5.5)hurtP(16);
 if(f.n%2){if(e=='fire'){const to=P.position.clone();for(let n=1;n<6;n++)zone(p.clone().lerp(to,n/5),2,.6+n*.14,16,'fire')}
  else if(e=='ice'){zone(P.position,4,1.1,18,'ice');later.push({t:1.1,f:()=>{if(S.hp>0)S.chill=2.5}})}
  else{for(let i=-2;i<=2;i++){const s=shoot(from,d.clone().applyAxisAngle(Y,i*.6),'nature',false,9,.4);s.home=1.6;s.t=3.5}}}
 else{if(e=='fire')for(let i=0;i<(rage?9:6);i++)zone(i?V(Math.random()*20-10,0,Math.random()*20-10):P.position,2.2,1+i*.15,18,'fire');
  else if(e=='ice')for(let i=-3;i<=3;i++)shoot(from,d.clone().applyAxisAngle(Y,i*.16),'ice',false,11,.45);
  else{const at=P.position.clone();zone(at,3.5,1.4,22,'nature');S.hole={at,t:1.4};f.hp=Math.min(f.max,f.hp+f.max*.03)}}};

const tomb=()=>{const g=new T.Group(),s=rock(0x8b8593),d=rock(0x45414f),gold=new T.MeshStandardMaterial({color:0xc9a050,metalness:.95,roughness:.3}),iron=new T.MeshStandardMaterial({color:0x22222a,metalness:.8,roughness:.45}),
  glow=new T.MeshStandardMaterial({color:0x12001c,emissive:0xa030ff,emissiveIntensity:.3}),B=(x,y,z)=>new T.BoxGeometry(x,y,z);
 [[4.4,4.6,.11],[3.8,4,.31],[3.2,3.4,.51]].forEach(([x,z,y])=>part(g,B(x,.2,z),d,0,y,0));
 part(g,B(1.5,.7,2.5),s,0,.95,.2);for(const x of[-.78,.78])for(let z=-.8;z<=1.2;z+=.5)part(g,B(.1,.6,.14),d,x,.95,z);
 const lid=new T.Group();g.add(lid);part(lid,B(1.75,.18,2.75),d,0,1.39,.2);part(lid,B(.6,.22,1.6),s,0,1.58,.4);part(lid,new T.SphereGeometry(.24,10,8),s,0,1.66,-.62);part(lid,new T.TorusGeometry(.22,.04,6,12),gold,0,1.72,-.66).rotation.x=Math.PI/2;
 part(lid,B(.08,.06,1.5),gold,0,1.72,.5);part(lid,B(.5,.06,.08),gold,0,1.72,0);
 const a=new T.Shape();a.moveTo(-1.1,0);a.lineTo(1.1,0);a.lineTo(1.1,2);a.quadraticCurveTo(1,3,0,3.6);a.quadraticCurveTo(-1,3,-1.1,2);
 part(g,new T.ExtrudeGeometry(a,{depth:.34,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:1}),s,0,.6,-1.75);
 part(g,new T.TorusGeometry(.42,.07,8,24),gold,0,2.95,-1.3);for(let i=-2;i<=2;i++)part(g,new T.ConeGeometry(.07,.34-Math.abs(i)*.05,4),gold,i*.16,2.95,-1.28);
 for(const x of[-1.55,1.55]){part(g,B(.45,3,.45),d,x,2.1,-1.6);part(g,new T.ConeGeometry(.4,.8,4),s,x,4,-1.6).rotation.y=Math.PI/4;
  part(g,B(.1,1.3,.04),iron,x*.55,1.25,1.95);part(g,B(.7,.1,.12),gold,x*.55,1.9,1.95);
  for(const z of[.5,1.5]){part(g,new T.CylinderGeometry(.07,.08,.4,8),gold,x,.81,z);const f=sprite(BOOK.void[2],.5);f.position.set(x,1.15,z);g.add(f)}}
 for(const[x,y,r]of[[0,2.25,.3],[.3,1.75,-.7],[-.3,1.6,.8],[.1,1.3,0]])part(g,B(.06,.8,.03),glow,x,y,-1.3).rotation.z=r;
 g.userData={glow,lid};g.position.set(0,0,-6);sc.add(g);return g};
const progress0=progress;
progress=function(dt){if(S.wave==19){if(!S.grave){S.grave=tomb();S.gt=5;S.hp=100;say('The King is buried... is it over?')}
  const u=S.grave.userData,k=Math.max(0,1-S.gt/5);u.glow.emissiveIntensity=.3+k*3+Math.sin(t*9)*k;if(k>.6){u.lid.position.x=(k-.6)*2;u.lid.rotation.z=-(k-.6)*.5}}
 progress0(dt)};

const step5=step;
step=function(dt){const held_=foes.filter(f=>f.frozen>0).map(f=>{f.wind=0;f.cd=Math.max(f.cd,.4);return[f,f.o.position.x,f.o.position.z]}),x=P.position.x,z=P.position.z;
 for(const s of seeds){const f=foes.find(f=>f.o.position.distanceTo(s.o.position)<6);if(f){const v=f.o.position.clone().setY(s.o.position.y).sub(s.o.position).setLength(16);s.v.lerp(v,Math.min(1,dt*6))}}
 step5(dt);
 for(const[f,a,b]of held_){f.frozen-=dt;f.o.position.x=a;f.o.position.z=b;if(Math.random()<.3)ember(f.o.position.clone().setY(1.2),f.r,1,'ice')}
 if(S.chill>0){S.chill-=dt;P.position.x=x+(P.position.x-x)*.5;P.position.z=z+(P.position.z-z)*.5}
 seeds=seeds.filter(s=>shots.includes(s));
 fireShots=fireShots.filter(s=>{if(shots.includes(s))return true;busy=true;boom(s.o.position.clone(),1.3,'fire');area(s.o.position.clone().setY(0),2,s.dmg*.5);busy=false;return false})};
}
