function mountMouse(main) {
 main.className='mouse-stage';
 document.getElementById('visual').replaceChildren();
 const page=document.getElementById('copy');
 const views=[
  {angle:'侧视', x:112, items:[
   ['上侧键','Ctrl + Alt + L','IDEA · 格式化代码',355,143,100],
   ['下侧键','Alt + Tab','Windows · 切换窗口',364,232,285]
  ]},
  {angle:'俯视', x:-92, items:[
   ['电磁滚轮','纵向滚动','长文档 · 快速翻页',185,120,82],
   ['侧滑键','横向滚动','宽表格 · 左右浏览',116,193,308]
  ]}
 ];
 function panel(view,index){
  const left=index===0, labelX=left?8:360;
  const links=view.items.map(([name,shortcut,usage,x,y,row],i)=>{
   const end=left?202:360, bend=left?x-42:x+42;
   const path='M '+x+' '+y+' H '+bend+' L '+(bend+(left?-1:1)*Math.abs(y-row))+' '+row+' H '+end;
   return '<g class="mouse-link" tabindex="0" role="button" aria-pressed="false" aria-label="'+name+'，'+shortcut+'，'+usage+'" style="--delay:'+(.32+i*.18)+'s"><path class="mouse-wire" d="'+path+'" pathLength="1"/><circle class="mouse-ring" cx="'+x+'" cy="'+y+'" r="9"/><circle class="mouse-dot" cx="'+x+'" cy="'+y+'" r="3"/><rect class="mouse-tag" x="'+labelX+'" y="'+(row-39)+'" width="194" height="88" rx="6"/><text x="'+(labelX+14)+'" y="'+(row-17)+'" class="mouse-name">'+name+'</text><text x="'+(labelX+14)+'" y="'+(row+9)+'" class="mouse-binding">'+shortcut+'</text><text x="'+(labelX+14)+'" y="'+(row+33)+'" class="mouse-use">'+usage+'</text></g>';
  }).join('');
  return '<figure class="mouse-view"><figcaption>'+view.angle+'图</figcaption><svg viewBox="0 0 565 410" aria-label="鼠标'+view.angle+'图与键位"><ellipse class="mouse-orbit" cx="'+(view.x+250)+'" cy="335" rx="122" ry="25"/><image class="mouse-product" href="./assets/演示素材/P7 外设篇/鼠标'+view.angle+'图.png" x="'+view.x+'" y="-36" width="500" height="500"/>'+links+'</svg></figure>';
 }
 page.innerHTML='<div class="mouse-head"><small>指尖行程　/　7.2</small><h1>电磁滚轮鼠标</h1></div><div class="mouse-gallery">'+views.map(panel).join('')+'</div>';
 for(const link of page.querySelectorAll('.mouse-link')){
  const toggle=()=>{
   const on=link.getAttribute('aria-pressed')==='false';
   page.querySelectorAll('.mouse-link').forEach(el=>el.setAttribute('aria-pressed','false'));
   link.setAttribute('aria-pressed',String(on));
  };
  link.onclick=toggle;
  link.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();toggle()}};
 }
}
