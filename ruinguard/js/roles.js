/* Ruinguard by Shaurya */
{
const ROLE={Ember:'Damage over time',Frost:'Pierces all, leaves slowing ice',Grove:'Auto-aim, strangling seeds, heals'};
for(const b of document.querySelectorAll('button')){const m=b.textContent.match(/^\d (Ember|Frost|Grove)$/);if(!m)continue;const s=document.createElement('small');s.textContent=ROLE[m[1]];s.style.cssText='display:block;font-weight:600;font-size:10px;max-width:92px';b.append(s);b.style.verticalAlign='top'}

const LOOK=[[0xffffff,0x67645c],[0x9fd08a,0x4f6344],[0xa990d8,0x3d3352]];
let walls=null,gate,beacon,built=-1,starting=false;
const roomOf=w=>w<=5?0:w<=10?1:2;
function build(){const i=roomOf(S.wave);sc.children.forEach(o=>{if(o.userData.base&&o.userData.base.x==0)o.visible=false});if(i==built&&walls)return;built=i;if(walls)sc.remove(walls);walls=new T.Group();sc.add(walls);
 const[floor,stone]=LOOK[i],m=rock(stone),D_=R+1,n=Math.round(D_*3.4),gap=2.6/D_;fl.material.color.set(floor);
 for(let k=0;k<n;k++){const a=k/n*6.283,x=Math.cos(a)*D_,z=Math.sin(a)*D_;if(i<2&&z<0&&Math.abs(Math.atan2(Math.cos(a),-Math.sin(a)))<gap)continue;const h=z>D_*.2?.6:2.4+(k%2)*.4;part(walls,new T.BoxGeometry(6.283*D_/n+.05,h,.8),m,x,h/2,z).rotation.y=Math.PI/2-a}
 gate=beacon=null;if(i==2)return;
 for(const x of[-2.5,2.5]){part(walls,new T.BoxGeometry(.8,4,1.2),m,x,2,-D_);for(let z=D_+1.4;z<R+9;z+=1.4)part(walls,new T.BoxGeometry(.6,1.6,1.35),m,x,.8,-z)}
 part(walls,new T.BoxGeometry(5.8,.7,1.2),m,0,4.2,-D_);
 gate=new T.Group();walls.add(gate);const iron=new T.MeshStandardMaterial({color:0x2a2a30,metalness:.8,roughness:.4});for(let x=-2;x<=2;x+=.5)part(gate,new T.BoxGeometry(.12,3.8,.12),iron,x,1.9,-D_);for(const y of[1,2.8])part(gate,new T.BoxGeometry(4.3,.12,.14),iron,0,y,-D_);
 beacon=part(walls,new T.RingGeometry(1,1.5,32),new T.MeshBasicMaterial({color:0xffd060,side:2}),0,.06,-(R+7.5));beacon.rotation.x=-Math.PI/2;beacon.visible=false}
const fade=document.createElement('div');fade.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .35s;z-index:9';document.body.append(fade);
const wave9=wave;wave=function(){if(!starting&&(S.wave==5||S.wave==10)&&S.passed!=S.wave){if(S.travel)return;S.travel={r:R};R+=12;say('The gate is open. Walk north.');tone(200,1,'triangle',.1,500);return}wave9();build()};
const progress9=progress;progress=function(dt){if(!S.travel)progress9(dt)};
const start9=start;start=function(f=1){starting=true;built=-1;try{start9(f)}finally{starting=false}S.travel=null};
const step9=step;step=function(dt){step9(dt);
 const tr=S.travel;
 if(tr){const p=P.position,r=tr.r;if(gate&&gate.position.y<3.9)gate.position.y+=dt*3;if(beacon){beacon.visible=true;beacon.scale.setScalar(1+Math.sin(t*5)*.15)}
  if(Math.hypot(p.x,p.z)>r){if(p.z<-r*.9&&Math.abs(p.x)<2.6&&gate.position.y>2)p.x=Math.max(-1.7,Math.min(1.7,p.x));else p.setLength(r)}
  if(p.z<-(r+7)&&!tr.done){tr.done=true;fade.style.opacity=1;later.push({t:.4,f:()=>{R=tr.r;S.passed=S.wave;S.travel=null;wave();P.position.set(0,0,R-3);fade.style.opacity=0}})}}

 for(const f of[...foes]){if(f.who!='shadow'||f.rise||f.drop)continue;const q=f.hp/f.max;
  if((f.ult=(f.ult??3)-dt)>0)continue;f.ult=q<.25?3:q<.5?4.5:6;const k=f.combo=((f.combo||0)+1)%3,p=P.position;
  if(k==1){say('Void collapse');for(let j=0;j<14;j++){const a=j/14*6.283;zone(V(p.x+Math.cos(a)*4.5,0,p.z+Math.sin(a)*4.5),1.4,1,18,'void')}zone(p,2.4,1.7,26,'void')}
  else if(k==2){say('Abyssal lines');const a=Math.random()*3.14;for(const o of[0,1.57])for(let j=-5;j<=5;j++)zone(V(p.x+Math.cos(a+o)*j*2,0,p.z+Math.sin(a+o)*j*2),1.2,1.1+Math.abs(j)*.07,20,'void')}
  else{say('Spiral of ruin');for(let j=0;j<36;j++)later.push({t:j*.06,f:()=>{if(foes.includes(f))for(const o of[0,3.14]){const a=j*.35+o;shoot(f.o.position.clone().setY(1.2),V(Math.cos(a),0,Math.sin(a)),'void',false,11,.4)}}});if(q<.5&&foes.length<5){spawn('assassin');spawn('shield')}}}};
const boss9=boss;boss=function(k){boss9(k);if(k=='shadow'){const f=foes[foes.length-1];f.hp=f.max=f.hp*2.2;f.sp*=1.3;f.cool*=.7}};
const render9=rn.render.bind(rn);rn.render=(s,c)=>{if(s===sc&&run&&S.travel){const q=P.position;c.position.set(q.x*.6,13,q.z+11);c.lookAt(q.x*.6,0,q.z-.5)}render9(s,c)};
}
