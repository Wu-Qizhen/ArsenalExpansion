// Chapter 05: a single connection propagates over a spherical network.
function openWebChapter(panel) {
 panel.className = 'web-cut chapter-hold';
 panel.innerHTML = '<canvas aria-hidden="true"></canvas><div class="web-heading"><small>第五章　 /　 WEB</small><b>网站篇</b></div>';
 const canvas = panel.firstElementChild;
 const ctx = canvas.getContext('2d');
 const start = performance.now();
 let exitTime;
 const clamp = value => Math.max(0, Math.min(1,value));
 function smooth(value) {const x=clamp(value);return x*x*(3-2*x)}
 function draw(now) {
  if(!panel.isConnected)return;
  const t=(now-start)/1000;
  if(panel.classList.contains('leaving'))exitTime ??= now;
  const dive=exitTime?smooth((now-exitTime)/710):0;
  const w=panel.clientWidth,h=panel.clientHeight,d=Math.min(devicePixelRatio,1.5);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
  const reveal=smooth(t/2.1), r=Math.min(w*.35,h*.43)*(1.34-.34*reveal)*(1+dive*3);
  const cx=w*(w/h<1?.54:.67),cy=h*(w/h<1?.57:.48);
  const spin=.12*t-.72+.62*smooth(t/2.8);
  function point(lat,lon){
   const x=Math.cos(lat)*Math.sin(lon+spin),z=Math.cos(lat)*Math.cos(lon+spin),y=Math.sin(lat);
   const k=3.8/(3.8-z);
   return {x:cx+r*(x*.98+y*.2)*k,y:cy+r*(y*.98-x*.2)*k,z};
  }
  const rows=16,cols=32;
  function spot(i,j){return point((i/rows-.5)*Math.PI,(j+(i%2)*.5)*2*Math.PI/cols)}
  const focus=spot(7,2);
  ctx.save();ctx.translate((cx-focus.x)*dive,(cy-focus.y)*dive);
  const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.3);
  glow.addColorStop(0,'#66321f70');glow.addColorStop(.77,'#39251c53');glow.addColorStop(1,'transparent');
  ctx.fillStyle=glow;ctx.fillRect(cx-r*1.3,cy-r*1.3,2.6*r,2.6*r);
  for(let i=1;i<rows;i++)for(let j=0;j<cols;j++){
   const p=spot(i,j);
   const dx=Math.min(Math.abs(j-2),cols-Math.abs(j-2));
   const dist=Math.hypot(dx*.88,i-7);
   const power=clamp(t*8-dist);
   const front=clamp((p.z+.2)/1.2);
   const pulse=Math.max(0,1-Math.abs(t*7.5-dist-1)*.62);
   ctx.strokeStyle='rgba(239,143,83,'+((.035+.30*front)*power+pulse*.4)+')';
   ctx.beginPath();
   for(const q of [spot(i,j+1),spot(i+1,j),spot(i+1,j+(i%2?1:-1))]){ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y)}
   ctx.lineWidth=.65+front*.45;ctx.stroke();
   if(p.z>-.15){
    ctx.fillStyle='rgba(255,188,128,'+power*(.18+.65*front)+')';
    ctx.beginPath();ctx.arc(p.x,p.y,(.8+front*.9+pulse*1.5)*Math.min(1.5,r/280),0,Math.PI*2);ctx.fill();
   }
  }
  ctx.strokeStyle='#ffa775';ctx.lineWidth=1.2;
  for(let n=0;n<2;n++){
   const wave=(t*.55+n*.5)%1;
   ctx.globalAlpha=(1-wave)*.85;ctx.beginPath();ctx.arc(focus.x,focus.y,4+wave*r*.13,0,Math.PI*2);ctx.stroke();
  }
  ctx.globalAlpha=1;ctx.fillStyle='#ffe1be';ctx.beginPath();ctx.arc(focus.x,focus.y,3.4,0,Math.PI*2);ctx.fill();ctx.restore();
  requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
}
