/* Mongor by Shaurya */
(()=>{

const env=new THREE.Scene();env.background=new THREE.Color(0x56606e);
for(const [c,w,h,x,y,z] of [[0xfff0cc,8,8,6,7,4],[0x9fc4ff,6,10,-8,3,-3],[0x3a2a1c,30,30,0,-8,0]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)}
const pm=new THREE.PMREMGenerator(ren),map=pm.fromScene(env,.04).texture;pm.dispose();
const shineUp=()=>scene.traverse(o=>{const m=o.material;if(m&&m.isMeshStandardMaterial&&m.metalness>=.5&&!m.envMap){m.envMap=map;m.envMapIntensity=.9;m.roughness=Math.max(.18,m.roughness);m.needsUpdate=true}});
shineUp();setInterval(shineUp,700);
const save=(k,v)=>{try{localStorage.setItem('mongor.'+k,v)}catch(e){}},load=k=>{try{return localStorage.getItem('mongor.'+k)}catch(e){return null}};
const d=load('diff');if(d&&DIFF[d])setDiff(d);
const w=document.querySelector('[data-weapon="'+load('weapon')+'"]');if(w)w.click();
let best=+load('best')||1;
const line=document.createElement('p');line.textContent=best>1?'Best run: reached duel '+best:'';$('go').before(line);
document.querySelectorAll('[data-weapon]').forEach(b=>b.addEventListener('click',()=>save('weapon',b.dataset.weapon)));
setInterval(()=>{save('diff',diff);if(level>best)save('best',best=level)},1000);
const q=document.createElement('button');let low=load('quality')=='low';
const apply=()=>{ren.setPixelRatio(low?.8:Math.min(devicePixelRatio,1.5));dispatchEvent(new Event('resize'));q.textContent='Graphics: '+(low?'Fast':'High')};
q.onclick=()=>{low=!low;save('quality',low?'low':'high');apply()};$('pause').append(q);apply();
requestAnimationFrame(()=>requestAnimationFrame(()=>$('boot').remove()));
})();
