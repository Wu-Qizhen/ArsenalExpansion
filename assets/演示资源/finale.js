function mountFinale(main, title, lead, openLibrary) {
 const copy = document.getElementById('copy');
 document.getElementById('visual').replaceChildren();
 main.className = 'finale-stage';
 copy.innerHTML = `<section class="finale-screen" aria-label="片尾">
  <video muted playsinline preload="auto" aria-hidden="true"></video>
  <canvas class="cosmic-field" aria-hidden="true"></canvas>
  <canvas class="final-orbit" aria-hidden="true"></canvas>
  <div class="finale-caption" inert>
   <p></p><h1></h1><div class="finale-lead"></div>
   <button class="primary">翻阅完整装备库 ↗</button>
  </div>
  <button class="skip-film">跳过片尾 →</button>
 </section>`;
 const screen = copy.firstElementChild;
 const video = screen.querySelector('video');
 const caption = screen.querySelector('.finale-caption');
 const skip = screen.querySelector('.skip-film');
 const [setup, payoff] = title.split('<br>');
 caption.querySelector('p').textContent = setup;
 caption.querySelector('h1').textContent = payoff;
 caption.querySelector('.finale-lead').textContent = lead;
 caption.querySelector('button').onclick = openLibrary;
 function reveal() {
  caption.inert = false;
  screen.classList.add('signed');
  skip.hidden = true;
 }
 const orbit=screen.querySelector('.final-orbit');
 const surface=screen.querySelector('.cosmic-field');
 const field=createAccretionField(surface);
 if(!field)surface.hidden=true;
 const disc=new Image();
 let handle,ended=false;
 // Wall-clock cues: accelerate the ribbon collapse, ease into the orbit,
 // then settle to real time as the closing title appears.
 const speedCues=[[0,1.45],[.4,1.45],[1.25,3],[2.5,3],[3.65,1.55],[8.25,1.55],[9.25,1]];
 function finaleClock(elapsed){
  let time=0;
  for(let i=1;i<speedCues.length;i++){
   const [start,from]=speedCues[i-1], [end,to]=speedCues[i];
   const span=end-start, u=Math.min(1,(elapsed-start)/span);
   // Integral of smoothstep keeps the video rate and canvas clock aligned.
   time+=span*(from*u+(to-from)*u*u*u*(1-u/2));
   if(elapsed<=end)return {time,rate:from+(to-from)*u*u*(3-2*u)};
  }
  return {time:time+elapsed-speedCues.at(-1)[0],rate:1};
 }
 const start=performance.now();
 const app=document.getElementById('app');
 let impact, fired=false;
 function strike(){
  fired=true;
  // Compositor-driven kick remains visible even when the star field drops frames.
  const frames=[
   [0,0,0,1.025,0],[.055,-2.8,1.8,1.115,-.95],[.16,2.2,-1.18,1.085,.72],
   [.28,-1.55,.85,1.065,-.45],[.41,1.0,-.61,1.044,.29],
   [.55,-.55,.38,1.025,-.18],[.70,.26,-.18,1.014,.09],
   [.84,-.10,.075,1.005,-.035],[1,0,0,1,0]
  ];
  impact=app.animate(frames.map(([offset,x,y,k,angle])=>({
   offset,transform:'translate('+x+'vw,'+y+'vh) scale('+k+') rotate('+angle+'deg)',
   easing:'cubic-bezier(.2,.75,.35,1)'
  })),{duration:1050});
 }
 function settle() {
  ended=true;impact?.cancel();
  cancelAnimationFrame(handle);
  video.pause();video.hidden=true;
  surface.style.opacity=1;drawFinalOrbit(orbit,disc,19,field);
  reveal();
 }
 function tick(now){
  const elapsed=(now-start)/1000;
  const {time:t,rate}=finaleClock(elapsed);
  if(!video.hidden && Math.abs(video.playbackRate-rate)>.01)video.playbackRate=rate;
  surface.style.opacity=Math.max(0,Math.min(1,(t-3.9)/3.35));
  if(!fired && t>=15.38)strike();
  drawFinalOrbit(orbit,disc,t,field);
  if(t>=7.4&&!video.hidden){video.pause();video.hidden=true}
  if(t>=16.45 && !screen.classList.contains('signed'))reveal();

  handle=requestAnimationFrame(tick);
 }
 disc.onload=()=>{if(ended)drawFinalOrbit(orbit,disc,19,field)};
 disc.src='./assets/演示资源/finale-star-disk.jpg';
 const resize=new ResizeObserver(()=>{if(ended)drawFinalOrbit(orbit,disc,19,field)});
 resize.observe(screen);
 skip.onclick=settle;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){settle()}else{
  video.src='./assets/演示资源/finale-refraction.mp4';
  video.defaultPlaybackRate=speedCues[0][1];
  video.playbackRate=speedCues[0][1];
  video.play().catch(()=>{video.hidden=true});
  handle=requestAnimationFrame(tick);
 }
 return () => {
  impact?.cancel();cancelAnimationFrame(handle);resize.disconnect();disc.onload=null;field?.dispose();
  video.pause();
  video.removeAttribute('src');
  video.load();
 };
}
