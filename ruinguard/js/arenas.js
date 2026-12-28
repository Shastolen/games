/* Ruinguard by Shaurya */
{
const size=w=>{R=w<=5?12:w<=10?14.5:18;ring.scale.setScalar((R+.6)/12.6);sc.children.forEach(o=>{if(o.userData.base)o.position.copy(o.userData.base).multiplyScalar(R/12).setY(o.userData.base.y)});
 Object.assign(sun.shadow.camera,{left:-R-4,right:R+4,top:R+4,bottom:-R-4});sun.shadow.camera.updateProjectionMatrix()};
const wave6=wave;wave=function(){size(S.wave+1);wave6()};

const base=['Sword','Axe','Revolver','Staff','Greatsword'],pre={fire:'Ember',ice:'Frost',nature:'Grove'};
for(const el in SETS)SETS[el]=['sword','axe','gun','staff','lava'].map((t,i)=>[t,pre[el]+' '+base[i].toLowerCase()]);
const made={},model0=model;
model=function(type,el){const k=type+el;if(!made[k]){made[k]=model0(type,el);if(el!='fire')made[k].traverse(o=>{if(o.isMesh&&o.material.map)fire(o.material,RAMP[el],GL[el])})}const c=made[k].clone(true);c.userData.h=made[k].userData.h;return c};

let ps=[];
const P_=()=>P.position,D=()=>S.dir.clone(),C=()=>LC[EL],after=(t,f)=>later.push({t,f}),times=(n,gap,f)=>{for(let i=0;i<n;i++)after(i*gap+.001,()=>f(i))};
const fit=p=>{if(p.length()>R)p.setLength(R);return p},go=m=>fit(P_().addScaledVector(S.dir,m)),ahead=m=>fit(P_().clone().addScaledVector(S.dir,m));
const aimAt=m=>{const f=nearest(m+4);return f?f.o.position.clone():ahead(m)};
const near=(at,r)=>foes.filter(f=>!f.rise&&!f.drop&&Math.hypot(f.o.position.x-at.x,f.o.position.z-at.z)<r+f.r);
const each=(at,r,d,fn)=>{for(const f of near(at,r)){hit(f,d);if(fn&&foes.includes(f))fn(f)}smash(at,r)};
const cut=(r,cos,d,fn)=>{const v=D();for(const f of near(P_(),r))if(f.o.position.clone().sub(P_()).setY(0).normalize().dot(v)>cos){hit(f,d);if(fn&&foes.includes(f))fn(f)}arc(P_(),v,r,C(),Math.acos(Math.max(-1,cos)));if(EL=='nature')for(const a of[-.8,0,.8]){const q=P_().clone().addScaledVector(v.clone().applyAxisAngle(Y,a),r*.8);if(a)flower(q,.14,.8,1);else vine(q,.7,.8)}smash(P_(),r)};
const nova=(at,r,d,fn,big=1.4)=>{bloom(at,r);wave_fx(at,r,C());boom(at.clone().setY(.8),big,EL);each(at,r,d,fn)};
const line=(len,wd,d,fn)=>{const v=D();for(const f of[...foes]){const q=f.o.position.clone().sub(P_()).setY(0),a=q.dot(v);if(a>0&&a<len&&q.addScaledVector(v,-a).length()<f.r+wd){hit(f,d);if(fn&&foes.includes(f))fn(f)}}for(let i=1;i<len;i++){ember(P_().clone().addScaledVector(v,i).setY(1),wd,2,EL);if(i%3==0)smash(P_().clone().addScaledVector(v,i),wd)}};
const ice=(s=1.5)=>f=>{if(f.k!='totem')f.frozen=f.boss?s*.35:s},burn=f=>f.burn=4,shove=m=>f=>{if(!f.boss&&f.k!='totem')fit(f.o.position.add(f.o.position.clone().sub(P_()).setY(0).setLength(m)))},pull=(at,k)=>f=>{if(!f.boss&&f.k!='totem')f.o.position.lerp(at,k)},heal=n=>S.hp=Math.min(100,S.hp+n);

const fly=(ang,d,o={})=>{const s=sprite(BOOK[EL][2],o.size||1.6);s.position.copy(P_()).setY(1.1);sc.add(s);ps.push({s,d,o,v:D().applyAxisAngle(Y,ang).multiplyScalar(o.speed||18),t:o.life||1,seen:new Set()})};
const rnd=()=>V(P_().x+Math.random()*12-6,0,P_().z+Math.random()*12-6),target=i=>foes.length?foes[i%foes.length].o.position.clone():rnd();
let n=0;
const shard=(geo,at,y,o,life)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:o,transparent:true,depthWrite:false}));m.position.set(at.x,y,at.z);sc.add(m);parts.push({m,t:life,l:life*.6});return m};
const facet=(pts,n)=>{const g=new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),n).toNonIndexed();g.computeVertexNormals();return g};
const crystal=facet([[0,0],[.16,.02],[.2,.45],[.13,.76],[0,1]],6),core=facet([[0,0],[.07,.3],[0,.92]],4),frost=new T.CircleGeometry(1,7);
const sprout=(m,life,grow=.16)=>{const full=m.scale.clone();m.scale.multiplyScalar(.01);sc.add(m);parts.push({m,t:life,l:life*.6});anims.push({t:0,f:a=>{const k=Math.min(1,a.t/grow),q=k-1;m.scale.copy(full).multiplyScalar(Math.max(.01,1+2.7*q*q*q+1.7*q*q));return k<1}})};
const spike=(at,h=1.8,life=1)=>{const ice=(color,emissive,opacity)=>new T.MeshStandardMaterial({color,emissive,roughness:.08,metalness:.35,transparent:true,opacity});
 const floor=new T.Mesh(frost,new T.MeshBasicMaterial({color:0x1d4258,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));floor.rotation.x=-Math.PI/2;floor.position.set(at.x,.06,at.z);floor.scale.setScalar(h*.45);sprout(floor,life*.9);
 for(let i=0;i<5;i++){const q=i*1.35+Math.random(),k=i?.35+Math.random()*.3:1,m=new T.Mesh(crystal,ice(i%2?0xd8f6ff:0x86ccff,i%2?0x2f7fb8:0x145a9c,.92));
  m.position.set(at.x+(i?Math.cos(q)*h*.18:0),0,at.z+(i?Math.sin(q)*h*.18:0));m.scale.set(h*k*.85,h*k,h*k*.85);if(i)m.rotation.set(Math.sin(q)*.55,q,-Math.cos(q)*.55);sprout(m,life)}
 const c=new T.Mesh(core,new T.MeshBasicMaterial({color:0xffffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));c.position.set(at.x,.05,at.z);c.scale.set(h,h,h);sprout(c,life*.7);ember(V(at.x,h,at.z),.4,2,'ice')};

const leafGeo=new T.SphereGeometry(.12,6,4).scale(1.6,.25,.8),petal=new T.CircleGeometry(.11,8).scale(1.5,.8,1).translate(.14,0,0),dot=new T.SphereGeometry(.07,8,6);
const vineGeo=[0,1,2].map(n=>new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:7},(_,i)=>{const u=i/6,a=u*7+n*2,r=.35*(1-u*.6);return V(Math.cos(a)*r,u*1.6,Math.sin(a)*r)})),32,.055,5));
const green=(c,e=0x123008)=>new T.MeshStandardMaterial({color:c,emissive:e,roughness:.6,side:2,transparent:true});
const vine=(at,h=1,life=1.3)=>{const n=Math.random()*3|0,g=new T.Group();g.position.set(at.x,0,at.z);g.rotation.y=Math.random()*6.28;
 const stem=new T.Mesh(vineGeo[n],green(0x3f7a28));stem.position.copy(g.position);stem.rotation.y=g.rotation.y;stem.scale.setScalar(h);sprout(stem,life,.3);
 for(let i=1;i<6;i++){const u=i/6,a=u*7+n*2,r=.35*(1-u*.6)+.1,m=new T.Mesh(leafGeo,green(i%2?0x6fbf3a:0x4c9a30));m.position.set(Math.cos(a)*r,u*1.6,Math.sin(a)*r).multiplyScalar(h).applyAxisAngle(Y,g.rotation.y).add(g.position);m.rotation.set(.4,g.rotation.y-a,.3);m.scale.setScalar(h);sprout(m,life,.35)}};
const flower=(at,y=.14,size=1,life=1.5)=>{const col=[0xff8fc0,0xfff0f6,0xffd84a,0xc79bff][Math.random()*4|0],turn=Math.random()*6.28;
 for(let i=0;i<5;i++){const m=new T.Mesh(petal,green(col,new T.Color(col).multiplyScalar(.3)));m.position.set(at.x,y,at.z);m.rotation.set(-Math.PI/2,0,turn+i*1.257);m.scale.setScalar(size*1.5);sprout(m,life,.3)}
 const c=new T.Mesh(dot,green(0xffb020,0x805000));c.position.set(at.x,y+.04,at.z);c.scale.setScalar(size);sprout(c,life,.3)};
const bloom=(at,r)=>{if(EL!='nature'||parts.length>420)return;const n=Math.min(7,2+r|0),o=at.clone();for(let i=0;i<n;i++){const a=i/n*6.283+Math.random(),d=r*(.45+Math.random()*.5),q=V(o.x+Math.cos(a)*d,0,o.z+Math.sin(a)*d);if(i%2)flower(q,.14,.8+Math.random()*.5);else vine(q,.6+Math.random()*.5)}flower(o,.16,1.3)};
const ringS=(c,r,n,h=1.8)=>{const o=c.clone();for(let i=0;i<n;i++)spike(o.clone().add(V(Math.cos(i/n*6.283)*r,0,Math.sin(i/n*6.283)*r)),h)};
let trails=[],seedlings=[];
const trail=(from,v,len,wd,life=3)=>{const m=new T.Mesh(new T.PlaneGeometry(len,wd*2),new T.MeshBasicMaterial({color:0x1b4a6e,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:2}));m.rotation.set(-Math.PI/2,0,Math.atan2(-v.z,v.x));m.position.copy(from).addScaledVector(v,len/2).setY(.09);sc.add(m);parts.push({m,t:life,l:1});trails.push({from:from.clone().setY(0),v:v.clone(),len,wd,t:life})};

const beam=(len,wd,d,ang=0)=>{const v=D().applyAxisAngle(Y,ang),from=P_().clone(),mid=from.clone().addScaledVector(v,len/2+.5);
 for(const[w,col]of[[wd*1.6,0x2f8fff],[wd*.6,0xffffff]]){const m=shard(new T.BoxGeometry(len,w*.5,w),mid,1.1,col,.35);m.rotation.y=Math.atan2(-v.z,v.x);m.material.blending=T.AdditiveBlending}
 for(let i=2;i<=len;i+=2.2)if(parts.length<500)spike(from.clone().addScaledVector(v,i),.9+Math.random()*.7);
 for(const f of[...foes]){const q=f.o.position.clone().sub(from).setY(0),a=q.dot(v);if(a>0&&a<len&&q.addScaledVector(v,-a).length()<f.r+wd){f.slow=2;hit(f,d)}}
 for(let i=1;i<len;i+=2)smash(from.clone().addScaledVector(v,i),wd);trail(from,v,len,wd)};
const fanB=(n,step_,len,wd,d,turn=0)=>{for(let i=0;i<n;i++)beam(len,wd,d,turn+(i-(n-1)/2)*step_)};

const plant=at=>{if(seedlings.length>=8)sc.remove(seedlings.shift().g);const g=new T.Group();g.position.set(at.x,0,at.z);
 const pod=new T.Mesh(dot,green(0xa8e04a,0x3a6010));pod.position.y=.12;pod.scale.setScalar(2.2);g.add(pod);
 const stem=new T.Mesh(vineGeo[0],green(0x3f7a28));stem.scale.setScalar(.05);g.add(stem);sc.add(g);seedlings.push({g,stem,age:0})};
const grow=dt=>{seedlings=seedlings.filter(q=>{const at=q.g.position;q.age+=dt;
 if(!q.prey){q.stem.scale.setScalar(Math.min(.8,.05+q.age*.5));if(q.age>1.5){const f=near(at,2.6).find(f=>!(f.rooted>0));if(f){q.prey=f;q.left=2;f.rooted=f.boss?1:2;vine(f.o.position,Math.max(1.2,f.r*1.6),f.rooted);flower(f.o.position,.2,1.4,2)}}return q.age<12||(sc.remove(q.g),false)}
 const f=q.prey;q.left-=dt;q.stem.scale.setScalar(1.1);if((q.tick=(q.tick||0)-dt)<0&&foes.includes(f)){q.tick=.5;hit(f,.8,true)}
 if(q.left>0&&foes.includes(f))return true;sc.remove(q.g);return false})};

const MOVES={fire:[
 [.34,()=>{const big=++n%3==0;cut(big?3.6:2.4,big?-.3:.2,big?2:1,burn);if(big)boom(ahead(2).setY(.8),1.5,'fire')},'Phoenix dash',7,()=>{S.inv=.5;times(6,.05,()=>{go(1.1);nova(P_().clone(),1.8,.8,burn,1)})}],
 [.6,()=>{cut(2.8,0,1.8);after(.15,()=>nova(ahead(2.2),1.6,1,burn))},'Volcano leap',10,()=>{S.inv=1;const f=nearest(9);go(f?Math.min(6,f.o.position.distanceTo(P_())):5);after(.2,()=>{shake=.8;nova(P_().clone(),4.5,5,burn,3)})}],
 [.5,()=>fly(0,2.4,{burst:2}),'Fan the hammer',8,()=>times(8,.07,i=>fly((i%2?1:-1)*i*.04,1.6,{burst:1.4}))],
 [.6,()=>{for(const a of[-.25,0,.25])fly(a,1.4,{speed:14})},'Fire pillar',10,()=>{const at=aimAt(6);times(6,.3,()=>nova(at,2.6,1.6,burn,2.2))},'Meteor storm',()=>times(16,.13,i=>nova(target(i),3,4,burn,2.8))],
 [.65,()=>{cut(3.4,-.2,2.2,burn);fly(0,1.5,{pierce:1,life:.45,size:2.6})},'Magma fissure',11,()=>times(9,.07,i=>nova(ahead(i*1.3+1.5),1.7,3,burn,2)),'Inferno',()=>times(4,.3,i=>nova(P_().clone(),3+i*2.5,4,burn,3))]],
ice:[
 [.45,()=>beam(7,.6,1.2),'Cross frost',6,()=>fanB(4,1.57,8,.7,2.5)],
 [.8,()=>fanB(3,.5,6,.6,1.4),'Glacier ring',8,()=>fanB(8,.785,7,.7,2.5)],
 [.55,()=>beam(14,.35,1.5),'Triple lance',6,()=>times(3,.14,()=>beam(15,.5,2))],
 [.75,()=>beam(13,.9,2),'Blizzard orb',8,()=>fly(0,.7,{pierce:1,tick:.25,speed:5,life:2.4,size:7,fx:ice(1.2)}),'Absolute zero',()=>{fanB(12,.524,R*1.6,1,4);for(const f of near(P_(),R*2))ice(3)(f)}],
 [.9,()=>beam(10,1.4,2.8),'Glacier fan',9,()=>fanB(5,.3,12,.9,3),'Blizzard',()=>times(16,.25,i=>fanB(2,3.14,12,.8,1.5,i*.4))]],
nature:[
 [.24,()=>{go(.3);cut(2.3,.25,.7,()=>heal(1))},'Life drain',6,()=>nova(P_().clone(),4.5,2,()=>heal(7),2.5)],
 [.55,()=>cut(2.9,0,1.4,()=>heal(1.5)),'Bark shield',10,()=>{S.inv=4;heal(15);times(8,.5,i=>{wave_fx(P_(),1.8,C());const a=i*2.4;vine(P_().clone().add(V(Math.cos(a),0,Math.sin(a))),1,.8);flower(P_(),2.3,1,.5)});nova(P_().clone(),3.5,1,shove(2),2)}],
 [.3,()=>fly(0,.9,{seek:1,size:1.2,fx:()=>heal(.6)}),'Healing bloom',9,()=>{const at=P_().clone();times(8,.5,()=>{wave_fx(at,3.5,C());burst(at,'nature',14);bloom(at,3.5);if(P_().distanceTo(at)<3.5)heal(5)})}],
 [.55,()=>{for(const a of[-.6,.6])fly(a,1.3,{seek:1,life:1.6,fx:()=>heal(.8)})},'Vine snare',7,()=>{const at=aimAt(5);times(8,.1,i=>nova(at,5,i==7?3:.2,pull(at,.25),1));heal(10)},'Sanctuary',()=>{const at=P_().clone();times(16,.4,()=>{nova(at,4.5,.8,null,1);if(P_().distanceTo(at)<4.5)heal(5)})}],
 [.5,()=>cut(3.2,-.5,1.8,()=>heal(2)),'Root spiral',9,()=>times(18,.06,i=>nova(fit(P_().clone().add(V(Math.cos(i*.8)*(1+i*.35),0,Math.sin(i*.8)*(1+i*.35)))),1.6,2,f=>{f.slow=3;heal(.5)},1)),'World tree',()=>{times(3,.6,i=>nova(P_().clone(),4+i*3,4,shove(2),3));after(.1,()=>heal(60))}]]};

const act7=act;
act=function(k){if(paused||!run||S.hp<=0)return;if(k=='d')return act7(k);const i=S.w,w=WP[i],m=MOVES[EL][i],ranged=w.k=='gun'||w.k=='staff';
 if(k=='a'){if(S.atk>0)return;const prey=nearest(ranged||EL!='fire'?15:w.range+1.5);S.atk=m[0];tone(ranged?500:200,.12,'triangle',.09);m[1]();if(EL=='nature'&&!ranged)plant(prey?prey.o.position:ahead(w.range))}
 else if(k=='e'){if(S.sp>0)return;S.sp=m[3];S.atk=.55;nearest(12);say(m[2]);tone(160,.6,'sawtooth',.1,600);m[4]()}
 else if(k=='r'){if(S.ex>0||!m[6])return;S.ex=16;S.atk=.6;S.inv=1.2;say(m[5]);shake=.6;tone(80,1.4,'sawtooth',.15,400);m[6]()}};
const equip1=equip;equip=function(i){equip1(i);const m=MOVES[EL][i];$('e').textContent=m[2];$('r').textContent=m[5]||'';$('r').style.display=m[6]?'':'none'};
const step7=step;
step=function(dt){const held=foes.filter(f=>f.rooted>0).map(f=>{f.rooted-=dt;f.wind=0;f.cd=Math.max(f.cd,.4);return[f,f.o.position.x,f.o.position.z]});step7(dt);
 for(const[f,x,z]of held){f.o.position.x=x;f.o.position.z=z}
 trails=trails.filter(q=>{q.t-=dt;for(const f of foes){const d=f.o.position.clone().sub(q.from).setY(0),a=d.dot(q.v);if(a>0&&a<q.len&&d.addScaledVector(q.v,-a).length()<f.r+q.wd)f.slow=Math.max(f.slow||0,.3)}return q.t>0});grow(dt);ps=ps.filter(p=>{const q=p.s.position,o=p.o;p.t-=dt;
 if(o.seek){const f=near(q,6)[0];if(f)p.v.lerp(f.o.position.clone().sub(q).setY(0).setLength(o.speed||18),Math.min(1,dt*6))}
 if(o.back&&p.t<.7){p.v.copy(P_()).sub(q).setY(0).setLength(o.speed);if(!p.turned){p.turned=1;p.seen.clear()}}
 if(o.tick&&(p.clock=(p.clock||0)-dt)<0){p.clock=o.tick;p.seen.clear()}
 q.addScaledVector(p.v,dt);let gone=p.t<=0;
 if(o.bounce&&Math.hypot(q.x,q.z)>R){const u=V(q.x,0,q.z).normalize();p.v.addScaledVector(u,-2*p.v.dot(u));p.seen.clear();if(--o.bounce<1)o.bounce=0}
 for(const f of near(q,.4)){if(p.seen.has(f))continue;p.seen.add(f);hit(f,p.d);if(o.fx&&foes.includes(f))o.fx(f);if(!o.pierce&&!o.bounce){gone=true;break}}
 smash(q.clone().setY(0),.4);if(Math.random()<.5)ember(q,.2,1,EL);if(EL=='ice'&&(p.ice=(p.ice||0)-dt)<0){p.ice=.2;const v=p.v.clone().setY(0).normalize();trail(q,v,1.6,1.3)}if(EL=='nature'&&(p.trail=(p.trail||0)-dt)<0&&parts.length<420){p.trail=.09;flower(q,q.y,.6,.45)}
 if(gone){if(o.burst)nova(q.clone().setY(0),o.burst,p.d*.5,burn,1.2);sc.remove(p.s)}return!gone})};
const start7=start;start=function(f=1){trails=[];seedlings.forEach(q=>sc.remove(q.g));seedlings=[];ps.forEach(p=>sc.remove(p.s));ps=[];start7(f)};
}
