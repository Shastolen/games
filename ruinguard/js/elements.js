/* Ruinguard by Shaurya */
{
let tint=null,busy=false,sw=[],bank={};
const tinted=fn=>(...a)=>{const old=tint;tint=EL;try{return fn(...a)}finally{tint=old}};
const boom8=boom;boom=function(at,big=1,kind='fire',noMark){if(tint&&(kind=='fire'||kind=='ghost'))kind=tint;const n=decals.length;boom8(at,big,kind,noMark);
 if(!noMark&&kind!='fire'&&decals.length){const m=decals[decals.length-1].m.material;m.map=DOT;m.color.setHex(LC[kind]);m.opacity=.6}};
const burst8=burst;burst=function(p,c,n){burst8(p,tint&&(c=='fire'||c=='ghost')?tint:c,n)};
const wf8=wave_fx;wave_fx=function(at,r,c){wf8(at,r,tint&&c==0xffa040?LC[tint]:c)};
smash=tinted(smash);

const flat=(geo,color,opacity,order)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity,side:2,depthTest:false,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=order;sc.add(m);return m};
const place=(m,at,dir)=>{m.position.set(at.x,.15,at.z);m.rotation.z=Math.atan2(-dir.z,dir.x)};
const fan=(r0,r1,h)=>new T.RingGeometry(r0,r1,40,1,-h,h*2);
arc=function(at,dir,r,c,half=1.2){if(c==0xffd9a0)return;for(const[g,col,o,k]of[[fan(r*.25,r,half),c,.38,20],[fan(r*.86,r*1.06,half),0x08060c,.7,21],[fan(r*.9,r,half),0xffffff,.95,22]]){const m=flat(g,col,o,k);place(m,at,dir);sw.push({m,o,t:.35})}};

const REACH={fire:[[2.4,1.37],[2.8,1.57],[10,.07],[10,.28],[3.4,1.77]],ice:[[7,.09],[6,.62],[14,.03],[13,.07],[10,.14]],nature:[[2.3,1.32],[2.9,1.57],[9,.1],[9,.6],[3.2,2.09]]};
let guide=null,key='';
const aim=()=>{const k=EL+S.w;if(k!=key){key=k;if(guide)sc.remove(guide);const[r,h]=REACH[EL][S.w];guide=flat(fan(.7,r,h),LC[EL],.13,10);const e=new T.Mesh(fan(r-.09,r,h),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,side:2,depthTest:false,depthWrite:false}));e.renderOrder=11;guide.add(e)}place(guide,P.position,S.dir);guide.visible=run};

const hit8=hit;hit=tinted(function(f,d,quiet){if(quiet)tint=null;if(quiet||busy||!foes.includes(f))return hit8(f,d,quiet);
 const was=f.markT>0?f.mark:null;f.mark=EL;f.markT=6;
 if(!was||was==EL)return hit8(f,d);
 f.markT=0;const pair=[was,EL].sort().join(),at=f.o.position.clone();busy=true;
 if(pair=='fire,ice'){say('Melt!');boom(at.clone().setY(1),2.6,EL);hit8(f,d*3)}
 else if(pair=='fire,nature'){say('Wildfire!');wave_fx(at,4,0xffa020);for(const q of[...foes])if(q.o.position.distanceTo(at)<4){q.burn=5;boom(q.o.position.clone().setY(1),1.5,'fire');hit8(q,d+2)}}
 else{say('Frostbloom!');wave_fx(at,4,0x80ffe0);boom(at.clone().setY(1),2,EL);for(const q of[...foes])if(q.o.position.distanceTo(at)<4){if(q.k!='totem')q.frozen=q.boss?.8:2.2;hit8(q,d+1)}S.hp=Math.min(100,S.hp+10)}
 busy=false});

const set8=setKnight;setKnight=function(el){const live=run&&S&&el!=EL;set8(el);if(!live)return;
  if(t-(S.entry||-9)<5)return;S.entry=t;
 later.push({t:.05,f:tinted(()=>{const p=P.position;wave_fx(p,4,LC[el]);boom(p.clone().setY(1),2.2,el);S.inv=Math.max(S.inv,.6);
  for(const f of[...foes])if(!f.rise&&!f.drop&&f.o.position.distanceTo(p)<4+f.r){if(el=='fire')f.burn=4;if(el=='ice'&&f.k!='totem')f.frozen=f.boss?.5:1.5;if(el=='nature')f.slow=3;hit(f,1.5)}
  if(el=='nature')S.hp=Math.min(100,S.hp+8)})})};

const step8=step;step=function(dt){step8(dt);aim();
 for(const f of foes)if(f.markT>0){f.markT-=dt;if(Math.random()<.35)ember(f.o.position.clone().setY(f.r*2+1.2),.3,.6,f.mark)}
 sw=sw.filter(s=>{s.t-=dt;s.m.material.opacity=s.o*Math.min(1,s.t/.2);if(s.t>0)return true;sc.remove(s.m);return false})};
const start8=start;start=function(f=1){sw.forEach(s=>sc.remove(s.m));sw=[];bank={};key='';if(guide)sc.remove(guide);guide=null;start8(f)};
}
