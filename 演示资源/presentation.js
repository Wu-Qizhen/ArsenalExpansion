const sourceTemplate = document.createElement("template");
sourceTemplate.innerHTML = sourceMarkup;

const $=id=>document.getElementById(id), pad=n=>String(n).padStart(2,'0');
let at=0,storyStep=0,frame=0;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let openingAt=null, openingTimer;
function powerOnWorkbench(panel) {
 panel.className = 'workbench-cut chapter-hold';
 const traces = [];
 for (let i = 0; i < 12; i++) {
  const y = 18 + i * 56;
  const pin = 283 + i * 12;
  const elbow = 190 + (i % 4) * 42;
  const turn = elbow + Math.abs(pin - y);
  const path = 'M -24 '+y+' H '+elbow+' L '+turn+' '+pin+' H 592';
  traces.push('<g style="--delay:'+((i % 4)*72)+'ms"><path class="rail" d="'+path+'"/><path class="charge" pathLength="1" d="'+path+'"/><circle cx="592" cy="'+pin+'" r="3"/></g>');
 }
 const bank = traces.join('');
 panel.innerHTML = '<svg viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g>'+bank+'</g><g transform="translate(1440 0) scale(-1 1)">'+bank+'</g><g class="processor"><rect x="600" y="239" width="240" height="242" rx="18"/><rect x="613" y="252" width="214" height="216" rx="11"/><text x="720" y="386" text-anchor="middle">03</text></g></svg><div class="bench-title"><small>第三章 &nbsp; / &nbsp; WORKBENCH</small><b>工具 / 平台篇</b></div>';
}
function connectPlugin(panel) {
 panel.className = 'plugin-cut chapter-hold';
 panel.innerHTML = '<div class="connector" aria-hidden="true"><div class="socket"></div><div class="cartridge"><span>+</span></div><div class="contact-wave"></div></div><div class="plugin-heading"><small>第四章 &nbsp; / &nbsp; EXTENSIONS</small><b>插件篇</b></div>';
}
function chapterCut(chapter){
 const panel=document.createElement('div');
 panel.id='cut';panel.setAttribute('aria-hidden','true');
 const number=[...new Set(slides.map(s=>s[0]))].indexOf(chapter);
 panel.innerHTML='<small>FIELD KIT &nbsp; / &nbsp; '+pad(number)+'</small><b>'+chapter+'</b><i>'+pad(number)+'</i>';
 if (chapter === '工具 / 平台篇') powerOnWorkbench(panel);
 if (chapter === '插件篇') connectPlugin(panel);
 if (chapter === '网站篇') openWebChapter(panel);
 if (chapter === '指尖行程') revealPeripherals(panel);
 if (chapter === 'AI 篇') openAIChapter(panel);
 document.body.append(panel);
 if (panel.classList.contains('chapter-hold')) { panel.onclick = advance; return; }
 panel.addEventListener('animationend',e=>{if(e.target===panel)panel.remove()});
}
function go(i, showAll = false){
 closeFilm();
 const previous=at;
 clearTimeout(openingTimer);openingAt=null;document.querySelector('#cut')?.remove();
 at=Math.max(0,Math.min(i,slides.length-1));storyStep=0;
 history.replaceState(null,'','#'+(at+1));draw(showAll);
 if(slides[at][4]!=='finale' && at===previous+1 && slides[at][0]!==slides[previous][0] && (!reducedMotion.matches || slides[at][0]==='指尖行程'))chapterCut(slides[at][0]);
}
function retreat() {
 closeFilm();
 if (slides[at][4] === "quote" && storyStep > 0) {
  do { storyStep--; } while (storyStep > 0 && story[storyStep].scene === "thinking");
  draw();
 } else if (at > 0) {
  go(at - 1, true);
 }
}
function startListReveal() {
 const pending = $('visual').querySelector('.list-awaiting');
 if (!pending) return false;
 pending.classList.remove('list-awaiting');
 pending.inert = false;
 pending.querySelectorAll(':scope > li').forEach(item => item.classList.add('auto-build-item'));
 return true;
}
document.querySelector('main').addEventListener('click', startListReveal);
function advance(){
 const transition = document.querySelector('.chapter-hold');
 if (transition) {
  if (!transition.classList.contains('leaving')) {
   transition.classList.add('leaving');
   const fade = transition.animate([{opacity: 1}, {opacity: 0}], {
    duration: 720, easing: 'ease-in-out', fill: 'forwards'
   });
   fade.onfinish = () => transition.remove();
  }
  return;
 }
 if (startListReveal()) return;
 if (cancelFilm) return;
 if(openingAt!==null)return;
 if(at===0&&!reducedMotion.matches){
  openingAt=performance.now();document.querySelector('main').classList.add('opening');
  openingTimer=setTimeout(()=>go(1),700);return;
 }
 if (slides[at][4] === 'quote' && storyStep < story.length - 1) {
  if (story[storyStep].scene === 'answer' && !reducedMotion.matches) { receiveKit(); return; }
  storyStep++;
  draw();

 } else if (at < slides.length - 1) go(at + 1);
}
let storyTimer;
const story = [
 { line: '初到广工，你以为读电子信息最费的是脑子。读了半学期才发现，脑子还没开始费，耐心已经用完了。', scene: 'prologue', autoAfter: 6500 },
 { place: '遇到不会的，你先问老师。', speaker: '老师', line: '这个很简单。', action: '再问问师兄', scene: 'hall' },
 { speaker: '师兄', line: '我当年也是这么过来的。', action: '问：师兄，你当年怎么弄的？', scene: 'hall' },
 { place: '师兄想了半天。', speaker: '师兄', line: '……', scene: 'thinking', autoAfter: 1600 },
 { speaker: '师兄', line: '我当年也是问师兄的。', action: '接过师兄递来的装备库', scene: 'answer' },
 { place: '装备正在加载', speaker: '神级装备库', line: '第一章任务：找到广工的常用入口。', action: '开始第一章', scene: 'loot' }
];
let cancelFilm = null;
function closeFilm() {
 if (cancelFilm) cancelFilm();
 cancelFilm = null;
 document.querySelector('.film-dock')?.classList.remove('film-dock');
}
function receiveKit() {
 cancelFilm = playEquipmentFilm(document.querySelector('main'), () => {
  storyStep++;
  draw();
  const scene=document.querySelector('.loot');
  scene.classList.add('film-dock','received');
  return scene.querySelector('.story-prop');
 }, closeFilm);
}
function drawStory() {
 const beat = story[storyStep];
 const main = document.querySelector('main');
 main.className = 'story-stage';
 $('copy').innerHTML = '<section class="story-scene ' + beat.scene + '">' +
  (beat.place ? '<div class="story-location">' + beat.place + '</div>' : '') +
  '<div class="story-prop" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
  '<div class="dialogue">' + (beat.speaker ? '<b>' + beat.speaker + '</b>' : '') + '<p id="storyLine"></p>' +
  (beat.action ? '<button class="primary" id="action">' + beat.action + '<b> →</b></button>' : '') +
  '</div></section>';
 const line = $('storyLine');
 line.setAttribute('aria-label', beat.line);
 for (const [index, character] of Array.from(beat.line).entries()) {
  const glyph = document.createElement('span');
  glyph.textContent = character;
  glyph.setAttribute('aria-hidden', 'true');
  glyph.style.animationDelay = (index * 32 + 100 + (beat.scene === 'prologue' && index > beat.line.indexOf('。') ? 750 : 0)) + 'ms';
  line.append(glyph);
 }
 if ($('action')) $('action').onclick = advance;
 if (beat.autoAfter) storyTimer = setTimeout(advance, beat.autoAfter);
 $('visual').replaceChildren();
}
let disposeFinale;
function draw(showAll = false){disposeFinale?.();disposeFinale=null;clearTimeout(storyTimer);cancelAnimationFrame(frame);const [chapter,en,title,lead,type,rows]=slides[at];const cover=type==='case',quote=type==='quote';
const main=document.querySelector('main');
main.querySelectorAll('video').forEach(video => video.pause());
if (type === 'finale') {
 disposeFinale=mountFinale(main,title,lead,library);
} else if (type === 'mouse') {
 mountMouse(main);
} else if (type === 'keyboard') {
 mountKeyboard(main);
} else if (type === 'blank') {
 main.className='blank-stage';
 $('copy').innerHTML=rows;
 $('visual').replaceChildren();
} else if (quote) { drawStory(); } else if(slides[at][6]==='6.1.1'){
 mountComputerUse(main,rows);
} else {
main.className=cover?'cover-stage':type;
$('copy').innerHTML='<div class="eyebrow">'+chapter+' &nbsp;/&nbsp; '+en+'</div><h1 class="'+(at===0?'cover':'')+'">'+title+'</h1><p class="lead">'+lead+'</p>'+(cover?'<div class="actions"><button class="primary" id="action">'+(at===0?'打开装备箱':'翻阅完整装备库')+'<b>↗</b></button></div>':'');
if($('action'))$('action').onclick=at===slides.length-1?library:advance;
$('visual').innerHTML=cover?'<div class="plate"></div><canvas role="img" aria-label="橙色立体工具箱"></canvas><div class="serial">FIG. 01 / TOOL CASE</div><div class="caption">Drag to rotate &nbsp; / &nbsp; KIT–01</div>':'<div class="contentbox">'+rows+'</div>';
}
if (type === 'detail' && ['1.1', '1.2.1', '1.2.2'].includes(slides[at][6])) {
 const list = $('visual').querySelector('.contentbox > ol');
 if (list) {
  list.classList.add('list-awaiting');
  list.inert = true;
  const preview = document.createElement('div');
  preview.className = 'list-preview';
  preview.setAttribute('aria-hidden', 'true');
  preview.innerHTML = '<span>?</span>';
  list.before(preview);
  Array.from(list.children).forEach((item, index) => {
   item.style.animationDelay = (230 * index) + 'ms';
  });
 }
}
main.scrollTop=0;
for(const el of [$('copy'),$('visual')]){el.classList.remove('enter');void el.offsetWidth;el.classList.add('enter')}
if(cover)caseArt();$('current').textContent=pad(at+1);$('total').textContent='/ '+pad(slides.length);$('prev').disabled=at===0;$('next').disabled=at===slides.length-1;
[...$('tracks').children].forEach((b,i)=>b.className=slides[+b.dataset.start][0]===chapter?'here':+b.dataset.start<at?'past':'')}
function caseArt(){const c=document.querySelector('canvas'),ctx=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const start=performance.now();
let dragStart=0,dragBase=0,drag=0,held=false;
c.onpointerdown=e=>{held=true;dragStart=e.clientX;dragBase=drag;c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{if(held){drag=Math.max(-.85,Math.min(.85,dragBase+(e.clientX-dragStart)/c.clientWidth*2));if(still)render(performance.now())}};
c.onlostpointercapture=()=>{held=false};
function render(t){const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio,2);if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
const sec=still?0:(t-start)/1000;
const yaw=Math.max(-1.14,Math.min(1.14,-.34+.61*Math.sin(sec*1.06)+drag)),tilt=.38+.10*Math.sin(sec*1.18),s=Math.min(w/6.35,h/5.8),faces=[];
const launch=openingAt===null?0:Math.min(1,(t-openingAt)/650);
const lift=(still?0:.95*Math.pow(Math.max(0,1-sec/1.15),2))+1.15*launch*launch;
const drift=still?0:Math.sin(sec*1.48)*s*.075;
const floor=h*.55+s*1.66;
ctx.save();ctx.translate(w*.5,floor);ctx.scale(1,.18);
const shadow=ctx.createRadialGradient(0,0,1,0,0,2.35*s);
shadow.addColorStop(0,'#0009');shadow.addColorStop(1,'#0000');ctx.fillStyle=shadow;ctx.fillRect(-2.4*s,-2.4*s,4.8*s,4.8*s);
for(let i=0;i<72;i++){
 const a=i*Math.PI/36;ctx.beginPath();ctx.moveTo(Math.cos(a)*s*2.52,Math.sin(a)*s*2.52);const r=s*(i%6===0?2.39:2.46);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);ctx.strokeStyle=i%6===0?'#cb724e':'#5f5549';ctx.lineWidth=2;ctx.stroke();
}
ctx.beginPath();ctx.arc(0,0,s*2.44,yaw-.28,yaw+.28);ctx.lineWidth=5;ctx.strokeStyle='#ff7844';ctx.stroke();ctx.restore();
function project([x,y,z]){const xx=x*Math.cos(yaw)+z*Math.sin(yaw),zz=-x*Math.sin(yaw)+z*Math.cos(yaw);return [w*.5+xx*s,h*.55+drift+(-y*Math.cos(tilt)+zz*Math.sin(tilt))*s,zz*Math.cos(tilt)+y*Math.sin(tilt)]}
function box(x,y,z,a,b,e,pal){if(y>=.56)y+=lift;const pts=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]].map(([i,j,k])=>project([x+i*a,y+j*b,z+k*e]));[[4,5,6,7],yaw<=0?[1,2,6,5]:[0,3,7,4],[3,7,6,2]].forEach((ids,k)=>{let ps=ids.map(i=>pts[i]);faces.push({ps,z:ps.reduce((v,p)=>v+p[2],0)/4,color:pal[k]})})}
const orange=['#f75b29','#b53a18','#ff8952'],black=['#252622','#171915','#474941'],metal=['#c8c6b5','#76786d','#e6e5d7'];
box(-2,-1,-.72,4,1.48,1.44,orange);box(-2.03,.46,-.75,4.06,.10,1.50,black);box(-2,.56,-.72,4,.44,1.44,orange);
for(let x of [-1.84,1.64]){box(x,-1.05,.64,.20,1.48,.13,black);box(x,.58,.66,.20,.41,.12,black);box(x,.95,-.68,.20,.10,1.45,black)}
for(let x of [-1.23,.92]){box(x,.24,.73,.34,.52,.14,black);box(x+.06,.34,.87,.22,.30,.07,metal)}
for(let x of [-.75,.55])box(x,.99,-.15,.2,.47,.32,black);box(-.76,1.39,-.15,1.52,.2,.32,black);
for(let n=0;n<5;n++)box(-1.2+n*.13,-.78,.716,.055,.40,.028,['#bc421e','#a94321','#ee6d3c']);
box(.24,-.68,.72,1.09,.43,.025,black);
// Draw the shell first, then the fittings attached to its exposed faces.
for(const f of faces){ctx.beginPath();f.ps.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle='#231b153d';ctx.lineWidth=.8;ctx.stroke()}
const p=project([.33,-.53,.753]),u=project([1.33,-.53,.753]),v=project([.33,-1.53,.753]);ctx.save();ctx.transform(u[0]-p[0],u[1]-p[1],v[0]-p[0],v[1]-p[1],p[0],p[1]);ctx.fillStyle='#efe9d5';ctx.font='bold .17px monospace';ctx.fillText('KIT—01',0,0);ctx.restore();if(!still)frame=requestAnimationFrame(render)}
render(start)}
function show(title){if(openingAt!==null){clearTimeout(openingTimer);openingAt=null;document.querySelector('main').classList.remove('opening')}$('panelTitle').textContent=title;$('panel').showModal();$('panel').scrollTop=0}
function library(){$('panelBody').className='drawerbody library';$('panelBody').replaceChildren(sourceTemplate.content.cloneNode(true));show('完整装备库 · 原文与链接')}
function index(){$('panelBody').className='drawerbody toc';$('panelBody').replaceChildren();slides.forEach((s,i)=>{const b=document.createElement('button');if(!i||s[0]!==slides[i-1][0]){const h=document.createElement('h3');h.textContent=s[0];$('panelBody').append(h)}const product=s[4]==='detail'?new DOMParser().parseFromString(s[5],'text/html').querySelector('.product'):null;b.innerHTML='<small>'+pad(i+1)+'</small>'+(product?product.textContent:s[2].replace(/<[^>]+>/g,''));b.className=at===i?'selected':'';b.onclick=()=>{$('panel').close();go(i)};$('panelBody').append(b)});show('放映目录')}
async function fullscreen(){try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{alert('请使用浏览器的全屏命令（F11）。')}}
slides.forEach((s,i)=>{if(i&&s[0]===slides[i-1][0])return;const b=document.createElement('button');b.dataset.start=i;b.title=pad(i+1)+' · '+s[0];b.setAttribute('aria-label',b.title);b.onclick=()=>go(i);$('tracks').append(b)});
$('prev').onclick=retreat;$('next').onclick=advance;$('full').onclick=fullscreen;$('index').onclick=index;$('lib').onclick=library;$('close').onclick=()=>$('panel').close();$('panel').onclick=e=>{if(e.target===$('panel')){const r=$('panel').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('panel').close()}};
document.addEventListener('keydown',e=>{if(e.target.matches?.('input[type=range]'))return;if($('panel').open||e.ctrlKey||e.altKey||e.metaKey)return;const fn={ArrowRight:advance,ArrowDown:advance,PageDown:advance,Enter:(slides[at][4]==='quote'&&document.activeElement.tagName!=='BUTTON'?advance:null),' ':advance,ArrowLeft:retreat,ArrowUp:retreat,PageUp:retreat,Home:()=>go(0),End:()=>go(slides.length-1),f:fullscreen,m:index,l:library}[e.key];if(fn){if(e.key===' '&&document.activeElement.tagName==='BUTTON'&&document.activeElement!==$('action'))return;e.preventDefault();fn()}});
const firstSlide=(parseInt(location.hash.slice(1),10)||1)-1;
const intro=$('intro');
if(firstSlide!==0 || reducedMotion.matches){
 intro.remove();go(firstSlide);
}else{
 $('app').inert=true;
 let started=false;
 function showCover(){
  if(!started){started=true;go(0)}
 }
 function finishIntro(){
  clearTimeout(cue);clearTimeout(end);
  showCover();intro.remove();$('app').inert=false;
  document.removeEventListener('keydown',skipKey,true);
 }
 function skipKey(e){
  if(['Escape',' ','Enter','ArrowRight','PageDown'].includes(e.key)){
   e.preventDefault();e.stopImmediatePropagation();finishIntro();
  }
 }
 const cue=setTimeout(()=>{showCover();intro.classList.add('leave')},2050);
 const end=setTimeout(finishIntro,2770);
 $('skipIntro').onclick=finishIntro;
 document.addEventListener('keydown',skipKey,true);
}



const screenshotViewer = document.createElement('dialog');
screenshotViewer.className = 'screenshot-viewer';
screenshotViewer.setAttribute('aria-label', '截图预览');
screenshotViewer.innerHTML = '<button class="close" aria-label="关闭截图">×</button><img alt="">';
document.body.append(screenshotViewer);
const enlargedScreenshot = screenshotViewer.querySelector('img');
let screenshotOrigin;
let screenshotMotion;
function animateScreenshot(closing) {
 const from = screenshotOrigin.getBoundingClientRect();
 const current = closing ? getComputedStyle(enlargedScreenshot) : null;
 const start = current ? {transform:current.transform, opacity:current.opacity} : null;
 screenshotMotion?.cancel();
 const to = enlargedScreenshot.getBoundingClientRect();
 const thumbScale = Math.min(from.width / to.width, from.height / to.height);
 const dx = from.left + from.width / 2 - to.left - to.width / 2;
 const dy = from.top + from.height / 2 - to.top - to.height / 2;
 const thumb = 'translate(' + dx + 'px,' + dy + 'px) scale(' + thumbScale + ')';
 const thumbnail = {transform:thumb,opacity:.55};
 const frames = closing ? [start, thumbnail] : [thumbnail, {transform:'none',opacity:1}];
 return enlargedScreenshot.animate(frames, {
  duration:closing ? 240 : 350, easing:'cubic-bezier(.22,1,.36,1)', fill:'both'
 });
}
function dismissScreenshot() {
 if (screenshotViewer.classList.contains('closing')) return;
 if (reducedMotion.matches || !screenshotMotion || !screenshotOrigin?.isConnected) {
  screenshotViewer.close();
  return;
 }
 screenshotViewer.classList.add('closing');
 screenshotMotion = animateScreenshot(true);
 screenshotMotion.onfinish = () => screenshotViewer.close();
}
screenshotViewer.addEventListener('close', () => {
 screenshotMotion?.cancel();
 screenshotMotion = null;
 screenshotViewer.classList.remove('closing');
});
screenshotViewer.addEventListener('cancel', event => {
 event.preventDefault();
 dismissScreenshot();
});
screenshotViewer.addEventListener('click', event => {
 if (event.target !== enlargedScreenshot) dismissScreenshot();
});
document.addEventListener('click', async event => {
 const link = event.target.closest('.grade-gallery a, a.plugin-shot');
 if (!link || event.defaultPrevented || screenshotViewer.open) return;
 event.preventDefault();
 screenshotOrigin = link.querySelector('img');
 enlargedScreenshot.src = link.href;
 enlargedScreenshot.alt = screenshotOrigin.alt;
 try { await enlargedScreenshot.decode(); } catch { /* Keep the image fallback visible. */ }
 if (!link.isConnected || screenshotViewer.open) return;
 screenshotViewer.showModal();
 if (!reducedMotion.matches && enlargedScreenshot.naturalWidth) screenshotMotion = animateScreenshot(false);
});
