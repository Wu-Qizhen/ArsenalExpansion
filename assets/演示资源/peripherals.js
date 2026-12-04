function revealPeripherals(panel) {
 panel.className = 'peripheral-cut chapter-hold';
 panel.innerHTML = '<canvas class="travel-field" aria-hidden="true"></canvas><div class="travel-title"><small>特别篇　 /　外设</small><b>指尖行程</b></div>';
 const canvas = panel.firstElementChild;
 const ctx = canvas.getContext('2d');
 const start = performance.now();
 const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tau = 2*Math.PI;
 function smooth(n) {
  n = Math.max(0, Math.min(1,n));
  return n*n*(3-2*n);
 }
 function paint(now) {
  if (!panel.isConnected) return;
  const w=panel.clientWidth,h=panel.clientHeight,d=Math.min(devicePixelRatio,1.5);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  }
  ctx.setTransform(d,0,0,d,0,0);
  ctx.clearRect(0,0,w,h);
  const t=still?4:(now-start)/1000;
  const release=smooth((t-1.14)/1.12);
  const squeeze=1-.87*smooth(t/1.12)*(1-release);
  const recoil=t>1.14?Math.sin((t-1.14)*6)*Math.exp(-(t-1.14)*2):0;
  const portrait=w<h;
  const x0=w*(portrait?.5:.71),y0=h*(portrait?.38:.51);
  const r=Math.min(w*(portrait?.37:.24),h*.34);
  const gradient=ctx.createLinearGradient(x0-r,y0-r,x0+r,y0+r);
  gradient.addColorStop(0,'#82aab5');gradient.addColorStop(.28,'#c4d7cf');
  gradient.addColorStop(.51,'#ff965a');gradient.addColorStop(.72,'#dfa788');gradient.addColorStop(1,'#718b9c');
  ctx.strokeStyle=gradient;
  ctx.globalCompositeOperation='lighter';
  // Each strand wraps once around a band with a half twist.
  for(let j=0;j<65;j++){
   const band=(j-32)/32;
   ctx.beginPath();
   for(let k=0;k<=144;k++){
    const a=tau*k/144;
    const phase=a*.5+t*.18;
    const radius=1+band*.34*Math.cos(phase)+.10*Math.sin(3*a-t*.38);
    const x=radius*Math.cos(a);
    const z=radius*Math.sin(a);
    const y=band*.48*Math.sin(phase)+.25*Math.sin(2*a+t*.34);
    const depth=1/(1.18-z*.19);
    const px=x0+r*(x*1.36+z*.23)*depth;
    const py=y0+r*((y+z*.48)*squeeze*(1+recoil*.22)-x*.27)*depth;
    if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
   }
   ctx.globalAlpha=(.19+.43*Math.pow(Math.cos(j*.19+t*.5),8))*smooth(t/.55);
   ctx.lineWidth=j%8===0?1.45:.76;
   ctx.stroke();
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  if(!still)requestAnimationFrame(paint);
 }
 requestAnimationFrame(paint);
}
