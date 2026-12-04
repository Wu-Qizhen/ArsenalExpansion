function drawFinalOrbit(canvas, image, time, field) {
 const ctx=canvas.getContext('2d'), w=canvas.clientWidth,h=canvas.clientHeight;
 const d=Math.min(devicePixelRatio,1.5);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
 }
 if(!w||!h)return;
 ctx.setTransform(d,0,0,d,0,0);
 const smooth=(a,b)=>{const n=Math.max(0,Math.min(1,(time-a)/(b-a)));return n*n*(3-2*n)};
 const emerge=smooth(3.9,7.25),land=smooth(14.7,18.7);
 canvas.style.opacity=emerge;
 if(!emerge)return;
 const portrait=w<h;
 const x=w*(.50+(portrait?0:.22)*land),y=h*(.49-(portrait?.22:.03)*land);
 const size=Math.min(w*1.16,h*1.95)*(1.58-.54*smooth(4,10)-.28*land);
 ctx.clearRect(0,0,w,h);
 if(field){
  field.paint(w,h,x,y,size*.135,time);
 }else{
  ctx.fillStyle='#080c14';ctx.fillRect(0,0,w,h);
  if(image.naturalWidth)ctx.drawImage(image,x-size/2,y-size*.30,size,size*.59);
  ctx.save();ctx.translate(x,y);ctx.rotate(-.17);ctx.scale(1,.20);
  for(let i=0;i<110;i++){
   const r=size*(.10+(i%37)*.008);
   const a=i*2.399+time*.20/(.3+(i%37)*.04);
   ctx.strokeStyle=i%3?'#ffb07865':'#ffe1b992';ctx.lineWidth=1.6;
   ctx.beginPath();ctx.arc(0,0,r,a,a+.08);ctx.stroke();
  }ctx.restore();
 }
 const age=time-15.38;
 const charge=smooth(12.95,15.10)*(1-smooth(15.31,15.38));
 if(charge || (age>=0 && age<1.9)){
  ctx.save();ctx.translate(x,y);
  if(charge){
   // Darken the periphery as inward streaks collapse into a hot, narrow core.
   const vignette=ctx.createRadialGradient(0,0,size*.04,0,0,Math.hypot(w,h)*.56);
   vignette.addColorStop(0,'transparent');vignette.addColorStop(1,'rgba(2,4,9,.88)');
   ctx.globalAlpha=charge;ctx.fillStyle=vignette;ctx.fillRect(-x,-y,w,h);
   ctx.globalCompositeOperation='lighter';
   for(let i=0;i<64;i++){
    const a=i*2.39996, phase=(i*.618+time*.85)%1;
    const r=size*(.022+(1-phase)**2*.56)*(1-.55*charge);
    const reach=size*.045*(1-phase)*charge;
    ctx.globalAlpha=charge*Math.sin(phase*Math.PI)*.68;
    ctx.strokeStyle=i%4?'#edac77':'#e4f3ff';ctx.lineWidth=i%4?1:2;
    ctx.beginPath();ctx.moveTo(r*Math.cos(a),r*Math.sin(a)*.61);
    ctx.lineTo((r+reach)*Math.cos(a),(r+reach)*Math.sin(a)*.61);ctx.stroke();
   }
   ctx.globalAlpha=charge;
   ctx.scale(1,.29);
   const core=ctx.createRadialGradient(0,0,0,0,0,size*.16);
   core.addColorStop(0,'#fff8dc');core.addColorStop(.12,'#ffcb92');core.addColorStop(1,'transparent');
   ctx.fillStyle=core;ctx.fillRect(-size*.16,-size*.16,size*.32,size*.32);
  }else{
   // A broad pressure front outruns the heavier fragments behind it.
   const u=Math.min(1,age/1.9), radius=.025*size+Math.hypot(w,h)*.78*(1-(1-u)**2.4);
   ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-u)**1.8;
   for(let i=0;i<82;i++){
    const a=i*2.39996, r=radius*(.24+.72*((i*.618)%1));
    const tail=r*(.77+.13*((i*.37)%1));
    ctx.strokeStyle=i%5?'#e69a63':'#ffdfab';ctx.lineWidth=i%5?1.2:2.8;
    ctx.beginPath();ctx.moveTo(tail*Math.cos(a),tail*Math.sin(a)*.66);
    ctx.lineTo(r*Math.cos(a),r*Math.sin(a)*.66);ctx.stroke();
   }
   ctx.rotate(-.13);ctx.scale(1,.68);
   const wave=ctx.createRadialGradient(0,0,radius*.74,0,0,radius);
   wave.addColorStop(0,'transparent');wave.addColorStop(.78,'#ff9e592e');
   wave.addColorStop(.94,'#ffc18aaa');wave.addColorStop(.98,'#fff0c9');wave.addColorStop(1,'transparent');
   ctx.fillStyle=wave;ctx.beginPath();ctx.arc(0,0,radius,0,2*Math.PI);ctx.fill();
  }
  ctx.restore();
 }
 const names=['学校','学习','工具','插件','网站','AI','外设'];
 const sweep=smooth(13.15,15.24);
 const fontSize=Math.max(14,Math.min(25,w*.016));
 ctx.save();
 names.forEach((name,i)=>{
  const alpha=smooth(6.2+i*.56,7+i*.56)*(1-smooth(15.12,15.38));
  if(!alpha)return;
  const angle=i*2*Math.PI/names.length+.23+(time-8)*.072;
  const radius=size*(.28-.252*sweep);
  const point=(a,r)=>[x+r*Math.cos(a),y+r*(.45*Math.sin(a)-.17*Math.cos(a))];
  const [px,py]=point(angle,radius);
  // Dust follows the moving chapter. Its outer strands tighten during convergence.
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  for(let j=0;j<32;j++){
   const u=((j/32+1-(time*.27)%1)%1);
   const spread=Math.sin(j*13.7+i)*size*.009*u*(1-.75*sweep);
   const [sx,sy]=point(angle-u*(.34+.47*sweep),radius+spread+u*size*.055*sweep);
   ctx.globalAlpha=alpha*(1-u)**1.6*(j%3===0?.85:.48);
   ctx.fillStyle=j%3===0?'#ffd9a6':'#f99e69';
   ctx.beginPath();ctx.arc(sx,sy,(.65+1.15*(1-u))*Math.min(1.4,w/1100),0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=alpha;
  const glow=ctx.createRadialGradient(px,py,0,px,py,10);
  glow.addColorStop(0,'#ffe3ad');glow.addColorStop(.23,'#ffc17dbb');glow.addColorStop(1,'#ff995500');
  ctx.fillStyle=glow;ctx.fillRect(px-10,py-10,20,20);
  ctx.restore();
  ctx.globalAlpha=alpha;ctx.font='600 '+fontSize+'px "Microsoft YaHei UI",sans-serif';
  ctx.fillStyle='#fff0da';ctx.shadowColor='#17100a';ctx.shadowBlur=4;
  ctx.fillText(name,px+9,py-7);ctx.shadowBlur=0;
 });
 ctx.restore();
}
