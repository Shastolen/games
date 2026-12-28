/* Mongor by Shaurya */
(()=>{let bus,wet,nbuf,voices=0,muted=false,next=0,bar=0;
const init=()=>{ac=ac||new AudioContext();if(ac.state=='suspended')ac.resume();if(bus)return;
 const comp=ac.createDynamicsCompressor();comp.connect(ac.destination);bus=ac.createGain();bus.gain.value=.8;bus.connect(comp);
 const n=ac.sampleRate*2|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}
 wet=ac.createConvolver();wet.buffer=ir;const w=ac.createGain();w.gain.value=.25;wet.connect(w).connect(bus);
 nbuf=ac.createBuffer(1,n,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1};

function v(type,f,f2,vol,dur,{at=0,a=.004,rev=.3,filter}={}){if(voices>40)return;const t=ac.currentTime+at,g=ac.createGain(),noise=type=='noise';let s,out;
 if(noise){s=ac.createBufferSource();s.buffer=nbuf;s.loop=true;const q=ac.createBiquadFilter();q.type=filter||'bandpass';q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(f2,t+dur);s.connect(q);out=q}
 else{s=ac.createOscillator();s.type=type;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(f2,t+dur);out=s}
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur);out.connect(g);g.connect(bus);
 if(rev){const r=ac.createGain();r.gain.value=rev;g.connect(r).connect(wet)}
 voices++;s.onended=()=>{voices--;g.disconnect()};s.start(t,noise?Math.random():0);s.stop(t+dur+.05)}
const safe=fn=>(...x)=>{try{init();fn(...x)}catch(e){}};
clang=safe((f,d=.15)=>{if(f<120){v('sine',f*1.8,f*.6,.6,1.4);v('sawtooth',f,f*.98,.1,1.6,{a:.3});return}
 v('noise',5000,2500,.25,.06);[1,2.76,5.4,8.9].forEach((m,i)=>v(i?'sine':'triangle',f*m*(.97+Math.random()*.06),f*m*.99,.16/(i+1),d*2.5/(1+i*.3),{rev:.5}))});
thunder=safe(x=>{v('noise',3000,200,x*.5,.25,{filter:'lowpass'});v('noise',600,50,x*.9,2.2,{a:.05,filter:'lowpass'});v('sine',70,30,x*.6,1.2)});
const swish=safe(h=>v('noise',h?300:700,h?2000:3500,h?.3:.18,h?.35:.2,{a:h?.12:.07,rev:.15}));
const thud=safe(()=>{v('sine',150,45,.55,.2);v('noise',1200,200,.3,.12)});
const oa=attack;attack=(a,type)=>{const s=a.t,st=a.state;oa(a,type);if(a.state!=st||a.t!=s)swish(type=='heavy')};
const od=dodge;dodge=(a,...x)=>{const st=a.state;od(a,...x);if(a.state=='dodge'&&st!='dodge')swish()};
const oh=hurt;hurt=(d,...x)=>{const h=d.hp;oh(d,...x);if(d.hp<h)thud()};
const ol=legs;legs=(a,dt)=>{const s=Math.floor(a.walk*2);ol(a,dt);if(ac&&bus&&Math.floor(a.walk*2)!=s){v('noise',500,150,a===P?.09:.06,.09,{rev:.05,filter:'lowpass'})}};

const hz=m=>440*Math.pow(2,(m-69)/12),chords=[[50,57,65],[46,53,62],[53,60,69],[48,55,64]];
setInterval(()=>{if(!bus||ac.currentTime<next-.3)return;next=Math.max(next,ac.currentTime)+4;const c=chords[bar++%4],at=.05;
 c.forEach(m=>v('triangle',hz(m),hz(m),.035,4.6,{at,a:1.4,rev:.6}));v('sine',hz(c[0]-12),hz(c[0]-12),.07,4,{at,a:.5});
 for(let i=0;i<8;i++)if(Math.random()<.45){const f=hz(c[Math.random()*3|0]+12);v('sine',f,f,.045,.9,{at:at+i*.5,rev:.8})}
 if(E.boss)for(let i=0;i<8;i+=2)v('sine',90,40,.18,.3,{at:at+i*.5})},100);
const b=document.createElement('button');b.textContent='🔊';b.style.cssText='position:fixed;left:8px;bottom:8px;z-index:9';document.body.append(b);
b.onclick=()=>{init();muted=!muted;bus.gain.value=muted?0:.8;b.textContent=muted?'🔇':'🔊';b.blur()};
$('go').addEventListener('click',safe(()=>{}));

const done=new Set();scene.traverse(o=>{const g=o.geometry;if(!o.isMesh||!o.frustumCulled||done.has(g)||g.type=='PlaneGeometry'||g.type=='PlaneBufferGeometry')return;done.add(g);const n=g.attributes.normal;
 if(n&&n.array instanceof Float32Array&&!n.isInterleavedBufferAttribute)g.setAttribute('normal',new THREE.BufferAttribute(Int8Array.from(n.array,x=>Math.round(x*127)),3,true))});

setInterval(()=>{const far=cam.position.distanceTo(E.pos)>11;E.root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius<.045)o.layers.set(far?1:0)})},400);
})();
