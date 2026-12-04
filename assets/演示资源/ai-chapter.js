function openAIChapter(panel) {
 panel.className = 'ai-cut chapter-hold';
 panel.innerHTML = '<canvas></canvas><div class="ai-output"><small>第六章　 /　 INTELLIGENCE</small><b><span>AI</span><span>篇</span></b></div>';
 const canvas = panel.firstElementChild;
 const ctx = canvas.getContext('2d');
 const start = performance.now();
 const counts = [1,5,9,13,9,5,1];
 const clamp = n => Math.max(0,Math.min(1,n));
 function render(now) {
  if (!panel.isConnected) return;
  const t=(now-start)/1000, w=panel.clientWidth,h=panel.clientHeight;
  const d=Math.min(devicePixelRatio,1.6);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  }
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
  const portrait=w<h, mid=h*(portrait?.38:.50);
  const left=w*.065, width=w*(portrait?.86:.53), height=Math.min(h*(portrait?.42:.58),width*.78);
  const layers=counts.map((count,i)=>Array.from({length:count},(_,j)=>{
   const row=count===1?0:j/(count-1)-.5;
   const y=row*height*Math.sin(i*Math.PI/6);
   return [left+width*i/6+y*.18,mid+y+Math.sin(t*.7+i*.65+j*.2)*height*.012];
  }));
  for(let i=0;i<6;i++){
   const strength=clamp((t-.32-i*.25)*3.3);
   if(!strength)continue;
   layers[i].forEach(([x,y],j)=>{
    layers[i+1].forEach(([u,v],k)=>{
     if(i>0 && i<5 && Math.abs(j/(counts[i]-1)-k/(counts[i+1]-1))>.34)return;
     const bend=(u-x)*.52;
     ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+bend,y,u-bend,v,u,v);
     ctx.strokeStyle='rgba(234,129,77,'+(.23*strength)+')';ctx.lineWidth=.9;ctx.stroke();
     const phase=(t-.32-i*.25-j*.045-k*.026)%2.25;
     if(phase<0||phase>.62)return;
     const a=phase/.62,b=1-a;
     const px=b*b*b*x+3*b*b*a*(x+bend)+3*b*a*a*(u-bend)+a*a*a*u;
     const py=y+(v-y)*a*a*(3-2*a);
     ctx.fillStyle='#ffb27a';ctx.fillRect(px-1.6,py-1,3.2,2);
    });
   });
  }
  layers.forEach((nodes,i)=>nodes.forEach(([x,y],j)=>{
   const a=clamp((t-.12-i*.25)*4);
   if(i===0){
    ctx.fillStyle='rgba(255,157,98,'+(.68+.32*Math.cos(t*4))+')';
    ctx.fillRect(x-2,y-10,4,20);return;
   }
   ctx.fillStyle='rgba(255,174,114,'+a*(.75+.23*Math.sin(t*2+j+i))+')';
   ctx.beginPath();ctx.arc(x,y,i===6?5:2.5,0,Math.PI*2);ctx.fill();
  }));
  requestAnimationFrame(render);
 }
 requestAnimationFrame(render);
}
