'use strict';
const $ = id => document.getElementById(id);
const canvas = $('pitch'), ctx = canvas.getContext('2d');
const controls = ['advance','lateral','depth','reach'].map($);
const [advance,lateral,depth,reach] = controls;
const scale=35, X=x=>380+x*scale, Y=y=>70+y*scale;
const degrees=r=>r*180/Math.PI;
let timer=null, shot=null, frame=null, goals=0, saves=0, misses=0;
const aim=$('aim'), limit=$('limit');
let manual=null; const keys=new Set();
const currentGeometry=()=>geometry(+lateral.value,+depth.value,+reach.value,+advance.value/100);

function syncLimit(){const max=Math.max(0,Math.floor((Math.hypot(+lateral.value,+depth.value)-.65)*100+1e-8)/100); const wasFull=+limit.value>=+limit.max-.001; limit.max=max.toFixed(2); if(wasFull)limit.value=limit.max; else limit.value=Math.min(+limit.value,max);}
function scoreboard(){const n=goals+saves+misses;$('score').textContent=`Gols: ${goals} · Defesas: ${saves} · Fora: ${misses} · Aproveitamento: ${n?Math.round(goals/n*100):0}%`;}
// All coordinates are in metres; the goal line is y = 0.
function geometry(ax,ay,width,progress,maxTravel=+limit.value){
  const initial=Math.hypot(ax,ay), r=width/2;
  const t=progress*Math.min(Math.max(0,initial-.65),Math.max(0,maxTravel))/initial;
  const gx=manual?manual.x:ax*t, gy=manual?manual.y:ay*t, d=Math.hypot(ax-gx,ay-gy);
  const left=Math.atan2(-3.66-ax,ay), right=Math.atan2(3.66-ax,ay);
  const center=Math.atan2(gx-ax,ay-gy);
  const half=d<=r?Math.PI:Math.asin(r/d);
  const lo=Math.max(left,center-half), hi=Math.min(right,center+half);
  const total=right-left, blocked=Math.max(0,hi-lo);
  return {ax,ay,gx,gy,d,r,left,right,lo,hi,total,blocked,free:total-blocked,travel:manual?gy:initial*t};
}
function line(x,y,u,v,color,width=2,dash=[]){ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(X(x),Y(y));ctx.lineTo(X(u),Y(v));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([]);}
function circle(x,y,r,color){ctx.beginPath();ctx.arc(X(x),Y(y),r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
function text(s,x,y,color='#fff'){ctx.font='13px system-ui';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(s,X(x),Y(y));}
function render(){
 const g=geometry(+lateral.value,+depth.value,+reach.value,+advance.value/100);
 const {ax,ay,gx,gy,d,r,left,right,lo,hi,total,blocked,free}=g;
 for(let i=0;i<8;i++){ctx.fillStyle=i%2?'#286b42':'#24643e';ctx.fillRect(0,i*80,760,80);}
 ctx.strokeStyle='#d4e9d9';ctx.lineWidth=2;ctx.strokeRect(X(-9.16),Y(0),18.32*scale,5.5*scale);
 line(-11,0,11,0,'#fff',3);
 ctx.fillStyle='#153a29';ctx.fillRect(X(-3.66),Y(-.85),7.32*scale,.85*scale);
 ctx.strokeStyle='#fff';ctx.strokeRect(X(-3.66),Y(-.85),7.32*scale,.85*scale);
 for(let x=-3.66;x<3.66;x+=.45)line(x,-.85,x,0,'#547967',1);
 function cone(a,b,color){if(b<=a)return;ctx.beginPath();ctx.moveTo(X(ax),Y(ay));ctx.lineTo(X(ax+ay*Math.tan(a)),Y(0));ctx.lineTo(X(ax+ay*Math.tan(b)),Y(0));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
 cone(left,right,'rgba(255,224,100,.36)');cone(lo,hi,'rgba(255,85,85,.65)');
 line(ax,ay,-3.66,0,'#f7d96e');line(ax,ay,3.66,0,'#f7d96e');
 if(hi>lo){line(ax,ay,ax+ay*Math.tan(lo),0,'#ff817b',2,[6,4]);line(ax,ay,ax+ay*Math.tan(hi),0,'#ff817b',2,[6,4]);line(ax+ay*Math.tan(lo),0,ax+ay*Math.tan(hi),0,'#ff655f',5);}
 line(ax,ay,gx,gy,'#fff',1,[4,5]);circle(gx,gy,r*scale,'rgba(106,185,255,.25)');
 const ux=(ay-gy)/Math.max(d,.001),uy=-(ax-gx)/Math.max(d,.001);line(gx-r*ux,gy-r*uy,gx+r*ux,gy+r*uy,'#6ab9ff',6);
 circle(gx,gy,11,'#6ab9ff');circle(ax,ay,12,'#fff');circle(ax,ay,5,'#263a32');
 const target=+aim.value;
 line(ax,ay,target,0,'#fff',2,[3,5]);
 line(target-.22,0,target+.22,0,'#fff',2);line(target,-.22,target,.22,'#fff',2);circle(target,0,4,'#ffdf70');
 const bx=shot?shot.x:ax, by=shot?shot.y:ay-.12;
 circle(bx,by,7,'#fff');circle(bx,by,2.8,'#17231e');
 $('aimOut').textContent=target.toFixed(2)+' m';
 text('GOLEIRO',gx,gy-.55,'#b8dcff');text('ATACANTE',ax,ay+.85);text('GOL · 7,32 m',0,-1.2);text('Pequena área · 5,5 m',-5.7,5.15,'#d0e6d5');
 $('distance').textContent=d.toFixed(2)+' m';$('free').textContent=degrees(free).toFixed(1)+'°';$('blocked').textContent=(100*blocked/total).toFixed(0)+'%';
 $('limitOut').textContent=(+limit.value).toFixed(2)+' m';$('advanceOut').textContent=g.travel.toFixed(2)+' m';$('lateralOut').textContent=ax.toFixed(1)+' m';$('depthOut').textContent=ay.toFixed(1)+' m';$('reachOut').textContent=(2*r).toFixed(1)+' m';
 $('shadow').style.left=100*Math.max(0,Math.min(1,(lo-left)/total))+'%';$('shadow').style.width=100*blocked/total+'%';
}
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶ Simular saída';}
controls.forEach(el=>el.addEventListener('input',()=>{manual=null;cancelShot();stop();if(el===depth||el===lateral)syncLimit();render();}));
limit.addEventListener('input',()=>{manual=null;cancelShot();stop();render();});
$('play').addEventListener('click',()=>{if(shot?.active)return;if(timer!==null){stop();return;}manual=null;cancelShot();if(+limit.value===0){advance.value=0;render();return;}if(+advance.value===100)advance.value=0;$('play').textContent='Ⅱ Pausar';timer=setInterval(()=>{advance.value=Math.min(100,+advance.value+1);render();if(+advance.value===100)stop();},45);});
$('reset').addEventListener('click',()=>{manual=null;keys.clear();cancelShot();stop();goals=saves=misses=0;scoreboard();aim.value=2.8;[0,0,5.5,1.8].forEach((v,i)=>controls[i].value=v);syncLimit();limit.value=limit.max;render();});
render();

function cancelShot(){cancelAnimationFrame(frame);shot=null;$('shoot').disabled=false;$('result').textContent='Escolha a mira e chute!';}
function hitSegment(x,y,u,v,g,prev=g){const rx=x-prev.gx,ry=y-prev.gy,dx=u-x-(g.gx-prev.gx),dy=v-y-(g.gy-prev.gy);const t=Math.max(0,Math.min(1,-(rx*dx+ry*dy)/(dx*dx+dy*dy||1)));return Math.hypot(rx+t*dx,ry+t*dy)<=g.r;}
function finish(result){shot.active=false;$('shoot').disabled=false;stop();if(result==='GOL!')goals++;else if(result==='DEFENDEU!')saves++;else misses++;$('result').textContent=result;scoreboard();render();}
$('shoot').onclick=()=>{if(shot?.active)return;const ax=+lateral.value,ay=+depth.value,target=+aim.value;shot={x:ax,y:ay,active:true};$('shoot').disabled=true;$('result').textContent='Bola em movimento…';let last=null,progress=0,prev=currentGeometry();const duration=Math.hypot(target-ax,ay)/18*1000;function tick(now){if(!shot?.active)return;const dt=last===null?0:Math.min(50,now-last);last=now;progress=Math.min(1,progress+dt/duration);const x=ax+(target-ax)*progress,y=ay*(1-progress);const g=geometry(ax,ay,+reach.value,+advance.value/100);if(hitSegment(shot.x,shot.y,x,y,g,prev)){finish('DEFENDEU!');return;}prev=g;shot.x=x;shot.y=y;render();if(progress>=1){finish(Math.abs(target)<=3.66?'GOL!':'FORA!');return;}frame=requestAnimationFrame(tick);}frame=requestAnimationFrame(tick);};
aim.oninput=()=>{if(shot?.active)return;cancelShot();render();};
canvas.addEventListener('pointerdown',e=>{if(shot?.active)return;const rect=canvas.getBoundingClientRect();aim.value=Math.max(-5,Math.min(5,((e.clientX-rect.left)*canvas.width/rect.width-380)/scale));cancelShot();render();});
$('penalty').onclick=()=>{manual=null;keys.clear();cancelShot();stop();lateral.value=0;depth.value=11;advance.value=0;syncLimit();render();};
scoreboard();

// Manual control runs independently of the shot animation.
const movementKeys=['w','a','s','d'];
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input[type=text],textarea,[contenteditable=true]'))return;
 const k=e.key.toLowerCase();
 if(movementKeys.includes(k)){e.preventDefault();if(!manual){const g=currentGeometry();manual={x:g.gx,y:g.gy};}stop();keys.add(k);}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)$('shoot').click();}
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());
let manualLast=null;
function manualTick(now){
 const dt=manualLast===null?0:Math.min(.05,(now-manualLast)/1000);manualLast=now;
 if(manual&&keys.size){
  const dx=Number(keys.has('d'))-Number(keys.has('a')),dy=Number(keys.has('w'))-Number(keys.has('s'));
  const norm=Math.hypot(dx,dy);
  if(norm){const speed=+$('manualSpeed').value;const x=Math.max(-9.16,Math.min(9.16,manual.x+dx/norm*speed*dt));
   const y=Math.max(0,Math.min(+limit.value,manual.y+dy/norm*speed*dt));
   if(Math.hypot(x-+lateral.value,y-+depth.value)>=.65){manual={x,y};}
   render();
  }
 }
 requestAnimationFrame(manualTick);
}
$('manualSpeed').oninput=()=>{$('manualSpeedOut').textContent=(+$('manualSpeed').value).toFixed(1)+' m/s';};
requestAnimationFrame(manualTick);
