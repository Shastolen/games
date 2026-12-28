/* Mongor by Shaurya */
paused=false;
(()=>{
const el=(t,id,html,at=document.body)=>{const e=document.createElement(t);e.id=id;e.innerHTML=html;at.append(e);return e};
const low=el('div','low',''),pm=el('div','pause','<h2>Paused</h2>'),pb=el('button','pbtn','II');pb.setAttribute('aria-label','Pause');
const btn=(t,fn)=>{const b=el('button','',t,pm);b.onclick=()=>fn(b);return b};
function toggle(){if($('help'))return;paused=!paused;pm.style.display=paused?'grid':'none';for(const k in keys)keys[k]=false;if(P.state=='block')set(P,'idle')}
btn('Resume',toggle);
btn('Difficulty: '+diff,b=>{$('lvl').click();b.textContent='Difficulty: '+diff});
const snd=[...document.querySelectorAll('body>button')].find(b=>b.textContent=='🔊');
if(snd){snd.style.cssText='';pm.append(snd)}
btn('Back to weapon choice',()=>location.reload());
pb.onclick=()=>{pb.blur();toggle()};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!e.repeat&&(k=='p'||k=='escape'))toggle()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!paused)toggle()});
$('go').addEventListener('click',()=>document.body.classList.add('playing'));
document.querySelectorAll('[data-weapon]').forEach(b=>{const w=W[b.dataset.weapon];
 for(const [n,v] of [['Damage',w.dmg/20],['Speed',.88/w.spd],['Reach',w.reach/3]])el('span','',n+'<i style="--v:'+Math.round(v*100)+'%"></i>',b).className='stat'});
const hit=hurt;
hurt=(d,dmg,dir)=>{const h=d.hp;hit(d,dmg,dir);const n=Math.round(h-d.hp);if(n<=0)return;
 const v=d.pos.clone().setY(2.1).project(cam);if(v.z>1)return;const t=el('div','',n);t.className='dmg';
 t.style.left=(v.x+1)/2*innerWidth+'px';t.style.top=(1-v.y)/2*innerHeight+'px';
 requestAnimationFrame(()=>requestAnimationFrame(()=>{t.style.transform='translateY(-50px)';t.style.opacity=0}));setTimeout(()=>t.remove(),800)};
const ghosts=['h1','h2'].map(id=>{const g=document.createElement('b');$(id).before(g);return [g,$(id)]});
(function tick(){requestAnimationFrame(tick);for(const [g,i] of ghosts)g.style.width=i.style.width||'100%';low.style.opacity=running&&P.hp<30?.8:0})();
})();
