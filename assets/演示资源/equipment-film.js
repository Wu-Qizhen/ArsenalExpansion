// The foreground emblem and the virtual camera use the same clock.
function playEquipmentFilm(stage, mountReward, finish) {
 const layer = document.createElement('div');
 layer.className = 'equipment-film';
 layer.setAttribute('aria-hidden','true');
 layer.innerHTML = '<canvas></canvas><div class="film-mark"><i></i><i></i><i></i><i></i></div>';
 stage.append(layer);
 const canvas = layer.firstElementChild;
 const mark = layer.lastElementChild;
 const ctx = canvas.getContext('2d');
 const mix = (a,b,t) => a+(b-a)*t;
 function ramp(time,start,end) {
  const n=Math.max(0,Math.min(1,(time-start)/(end-start)));
  return n*n*(3-2*n);
 }
 const revealAt = 5.15;
 const flightMs = 2350;
 const start=performance.now();
 let frame, target;
 function stop(){cancelAnimationFrame(frame);layer.remove()}
 function render(now) {
  const t=(now-start)/1000, w=layer.clientWidth,h=layer.clientHeight;
  const d=Math.min(devicePixelRatio,1.6);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  }
  ctx.setTransform(d,0,0,d,0,0);
  const open=ramp(t,2,3.55),zoom=ramp(t,.35,2.2);
  layer.style.opacity=ramp(t,0,.52);
  canvas.style.opacity=1-ramp(t,revealAt+1.55,revealAt+2.30);
  const yaw=mix(-.96,.46,ramp(t,0,4.6)), pitch=mix(.17,.44,zoom);
  const scale=Math.min(w/6.8,h/3.7)*mix(2.65,1,zoom);
  const centerY=h*mix(.52,.61,zoom)+h*.16*ramp(t,3.1,4.55);
  function project(x,y,z) {
   const X=x*Math.cos(yaw)+z*Math.sin(yaw),Z=z*Math.cos(yaw)-x*Math.sin(yaw);
   const Y=y*Math.cos(pitch)-Z*Math.sin(pitch),depth=Z*Math.cos(pitch)+y*Math.sin(pitch);
   const k=8/(8-depth);
   return [w*.5+X*k*scale,centerY-Y*k*scale,depth];
  }
  const bg=ctx.createRadialGradient(w*.49,h*.5,0,w*.5,h*.5,w*.69);
  bg.addColorStop(0,'rgb('+Math.round(32+22*open)+','+Math.round(33+4*open)+','+Math.round(39-11*open)+')');bg.addColorStop(.55,'#121418');bg.addColorStop(1,'#080a0e');
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  // Ground-plane rings establish the orbit before the camera pulls back.
  ctx.save();ctx.translate(w*.5,centerY+scale*.62);ctx.scale(1,.18);
  for(let i=1;i<=4;i++){ctx.beginPath();ctx.arc(0,0,scale*(1.6+i*.42),0,Math.PI*2);ctx.strokeStyle='rgba(223,141,88,.16)';ctx.lineWidth=1.5;ctx.stroke()}ctx.restore();
  const faces=[];
  const shell=['#c84924','#7d301d','#ed7841'],metal=['#41474a','#24282c','#737777'],dark=['#202529','#191b1d','#41464a'],light=['#ff9e52','#bb4824','#ffe1a0'];
  function box(x,y,z,a,b,c,palette,hinged=false,tiles=1){
   // Short shell sections keep surface-mounted fittings in front during the orbit.
   if (tiles > 1) {
    for(let i=0;i<tiles;i++)box(x+i*a/tiles,y,z,a/tiles,b,c,palette,hinged);
    return;
   }
   const pts=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]].map(([i,j,k])=>{
    let Y=y+j*b,Z=z+k*c;
    if(hinged){const angle=open*1.72,dy=Y-.14,dz=Z+.71;Y=.14+dy*Math.cos(angle)+dz*Math.sin(angle);Z=-.71+dz*Math.cos(angle)-dy*Math.sin(angle)}
    return project(x+i*a,Y,Z);
   });
   for(const [ids,color] of [[[4,5,6,7],0],[[1,0,3,2],0],[[5,1,2,6],1],[[0,4,7,3],1],[[7,6,2,3],2],[[0,1,5,4],1]]){
    const ps=ids.map(i=>pts[i]);const [A,B,C]=ps;
    if((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])>=0)continue;
    faces.push({ps,depth:ps.reduce((sum,p)=>sum+p[2],0)/4,color:palette[color]});
   }
  }
  box(-1.65,-.53,-.72,3.3,.66,1.44,shell,false,20);
  box(-1.67,.09,-.74,3.34,.07,1.48,metal,false,20);
  box(-1.5,.153,-.61,3,.025,1.22,dark);
  box(-1.65,.16,-.72,3.3,.25,1.44,shell,true,20);
  for(const x of [-1.46,1.29]){
   box(x,-.54,.72,.17,.59,.065,dark);box(x,.38,-.69,.17,.08,1.45,metal,true);
  }
  for(const x of [-.98,.77]){
   box(x,-.09-.15*ramp(t,1.72,2.06),.75,.22,.30,.11,metal);
   box(x+.035,.01-.15*ramp(t,1.72,2.06),.86,.15,.055,.02,light);
  }
  for(const x of [-.57,.44])box(x,.40,-.08,.13,.22,.16,dark,true);
  box(-.57,.60,-.08,1.14,.14,.16,metal,true);
  for(let i=0;i<9;i++)box(-.48+i*.105,-.34,.722,.041,.16,.024,dark);
  faces.sort((a,b)=>a.depth-b.depth);
  for(const f of faces){
   ctx.beginPath();f.ps.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
   ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle=f.color;ctx.lineWidth=.65;ctx.stroke();
  }
  // Sweep a soft strip light across the lacquer while preserving its silhouette.
  const sweep=w*mix(-.4,1.35,ramp(t,.12,2.1));
  const strip=ctx.createLinearGradient(sweep,0,sweep+w*.22,h*.09);
  strip.addColorStop(0,'transparent');strip.addColorStop(.55,'rgba(255,215,163,.17)');strip.addColorStop(1,'transparent');
  ctx.fillStyle=strip;ctx.beginPath();
  for(const f of faces){f.ps.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
  ctx.fill();
  const source=project(0,.2,0),rise=ramp(t,2.7,4.25);
  const gather = ramp(t,5.25,6.48);
  const hover = rise * (1-gather);
  const mx = mix(source[0],w*.5,rise) + Math.sin(t*2.8)*h*.009*hover;
  const my = mix(source[1],h*.44,rise) + Math.sin(t*3.6)*h*.013*hover;
  const radiance = ramp(t,2.64,3.34)*(1-ramp(t,5.65,6.52));
  if (radiance > 0) {
   ctx.save();
   ctx.translate(mx,my);
   ctx.globalAlpha=radiance;
   ctx.globalCompositeOperation='lighter';
   const radius=Math.max(1,Math.min(w,h)*.115*(1+.06*Math.sin(t*4)));
   const core=ctx.createRadialGradient(0,0,0,0,0,radius);
   core.addColorStop(0,'#fff2d6');
   core.addColorStop(.09,'#ffcc77');
   core.addColorStop(.27,'#dd7026a8');
   core.addColorStop(1,'#f85b1000');
   ctx.fillStyle=core;ctx.fillRect(-radius,-radius,2*radius,2*radius);
   // Curved filaments turn around the light while its centre hovers.
   for(let i=0;i<4;i++) {
    ctx.beginPath();
    ctx.ellipse(0,0,radius*(.43+.05*i),radius*.17,t*.63+i*.83,t+i*.7,t+i*.7+4.4);
    ctx.strokeStyle='rgba(255,195,114,.62)';ctx.lineWidth=Math.max(1,radius*.018);ctx.stroke();
   }
   ctx.restore();
  }
  const aura=ctx.createRadialGradient(mx,my,0,mx,my,Math.max(1,h*.49));
  aura.addColorStop(0,'rgba(255,173,82,'+(.37*open)+')');aura.addColorStop(1,'transparent');
  ctx.fillStyle=aura;ctx.fillRect(0,0,w,h);
  for(let i=0;i<55;i++){
   const phase=(t*.23+i*.618)%1,angle=i*2.399+t*.15;
   const span=h*(.06+.31*phase);
   ctx.fillStyle='rgba(255,184,119,'+(open*Math.sin(Math.PI*phase)*.65)+')';
   ctx.fillRect(mx+Math.cos(angle)*span,source[1]-phase*h*.56+Math.sin(angle)*span*.14,1.4+i%3,1.1);
  }
  if (t >= revealAt && !target) {
   target = mountReward();
   const scene = layer.getBoundingClientRect();
   const dock = target.getBoundingClientRect();
   const left = dock.left + dock.width/2 - scene.left - target.offsetWidth/2;
   const top = dock.top + dock.height/2 - scene.top - target.offsetHeight/2;
   mark.style.cssText = 'left:'+left+'px;top:'+top+'px;width:'+target.offsetWidth+'px;height:'+target.offsetHeight+'px;gap:7px;visibility:visible';
   const dx = w*.5 - left - target.offsetWidth/2;
   const dy = h*.44 - top - target.offsetHeight/2;
   const hero = 'translate('+dx+'px,'+dy+'px) skewY(-12deg) scale(1.4)';
   const flight = mark.animate([
    {transform:hero,offset:0},
    {transform:hero,offset:.62,easing:'cubic-bezier(.7,0,.18,1)'},
    {transform:'skewY(-12deg)',offset:1}
   ],{duration:flightMs,fill:'both'});
   const spins = [-66,75,-105,100];
   Array.from(mark.children).forEach((tile,i) => {
    const x = i%2 ? '26vw' : '-26vw';
    const y = i<2 ? '-22vh' : '22vh';
    tile.animate([
     {opacity:0,transform:'perspective(500px) translate('+x+','+y+') rotate('+spins[i]+'deg) rotateY(65deg) scale(.25)'},
     {opacity:1,offset:.75},
     {opacity:1,transform:'none'}
    ],{duration:1000,delay:180,easing:'cubic-bezier(.15,.84,.26,1)',fill:'both'});
   });
   const ring=document.createElement('div');
   ring.className='film-focus-ring';
   layer.append(ring);
   ring.animate([
    {opacity:0,transform:'translate(-50%,-50%) scale(.3)'},
    {opacity:.9,offset:.16},
    {opacity:0,transform:'translate(-50%,-50%) scale(1.65)'}
   ],{duration:900,delay:930,easing:'ease',fill:'both'});
   flight.onfinish=()=>{if(layer.isConnected){finish();stop()}};
  }
  frame=requestAnimationFrame(render);
 }
 render(start);
 return stop;
}
