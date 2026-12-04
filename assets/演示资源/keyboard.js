function mountKeyboard(main) {
 main.className = 'key-stage';
 const page = document.getElementById('copy');
 document.getElementById('visual').replaceChildren();
 page.innerHTML = '<div class="key-heading"><div><small>指尖行程　/　KEYMAP 7.1</small><h1>一键，多用</h1></div><p><span class="key-legend">MT 双模敲击</span><span class="key-legend">DKS 动态按键</span></p></div><div class="key-field"><div class="key-board"></div></div><div class="key-note" id="keyTip" role="tooltip" popover="manual"></div>';
 const data = {
 '1':['F1',[["通用", "查看帮助"], ["VS Code", "命令面板"]]],
 '2':['Ctrl + S → Enter',[["编辑器", "保存后确认"]]],
 '3':['Alt + F7',[["IDEA", "查找用法"]]],
 '4':['Ctrl + Alt + T',[["IDEA", "环绕代码块"]]],
 '5':['F5',[["IDEA", "复制文件或类"], ["浏览器", "刷新页面"], ["VS Code", "启动或继续调试"]]],
 '6':['F9',[["IDEA", "继续调试"], ["VS Code", "切换断点"]]],
 '7':['Ctrl + F12',[["IDEA", "文件结构"]]],
 '8':['打开 GitHub',[["浏览器", "访问 GitHub"]]],
 '9':['填充学号',[["课程表单", "填写学号"]]],
 '0':['填充邮箱',[["报名表单", "填写邮箱"]]],
 '-':['填充手机号 1',[["联系信息", "填写常用号码"]]],
 '=':['填充手机号 2',[["联系信息", "填写备用号码"]]],
 Ins:['Ctrl + Alt + Ins',[["IDEA", "在当前目录新建"]]],
 Caps:['Shift + F6',[["IDEA", "重构/重命名"]]],
 'R Shift':['Ctrl + Shift + K',[["IDEA", "Git 推送"], ["Typora", "插入代码块"], ["VS Code", "删除行"], ["Edge", "复制当前标签页"]],'DKS 点按'],
 'R Alt':['Alt + Enter',[["IDEA", "快速修复"]],'DKS 点按'],
 '←':['Alt + ←',[["IDEA", "左侧标签页"], ["浏览器", "后退"]]],
 '→':['Alt + →',[["IDEA", "右侧标签页"], ["浏览器", "前进"]]],
 '↑':['F7',[["IDEA", "单步进入"]]],
 '↓':['F8',[["IDEA", "单步跳过"], ["VS Code", "下一个错误或警告"]]],
 PgUp:['Home',[["编辑器", "跳到行首"], ["Edge", "跳到页首"]]],
 PgDn:['End',[["编辑器", "跳到行尾"], ["Edge", "跳到页尾"]]],
 Copilot:['Ctrl + N ／ 打开 Codex',[["点按", "新建 Codex 对话"], ["长按", "打开 Codex"]],'MT 点按／长按'],
 '触控条':['左滑 ／ 右滑 ／ 双击',[["左滑", "Win + Shift + [ · 上一处差异"], ["右滑", "Win + Shift + ] · 下一处差异"], ["双击", "Enter · 确认当前提示"]],'手势']
 };
 const rows = [
 ['Esc',...'1234567890-=', ['Backspace',2],'Ins'],
 [['Tab',1.5],...'QWERTYUIOP[]',['\\',1.5],'Del'],
 [['Caps',1.75],..."ASDFGHJKL;'",['Enter',2.25],'PgUp'],
 [['Shift',2.25],...'ZXCVBNM,./',['R Shift',1.75],'↑','PgDn'],
 [['Ctrl',1.25],['Win',1.25],['Alt',1.25],['Space',5.5],['R Alt',1.25],['Fn',1.25],['Copilot',1.25],'←','↓','→']
 ];
 const board = page.querySelector('.key-board'), note = page.querySelector('.key-note');
 const symbols = {Backspace:'⌫',Enter:'↵',Copilot:'✧',Win:'⊞',Space:'━',Shift:'⇧','R Shift':'⇧','R Alt':'Alt'};
 let anchor, tipFrame;
 function hide(){
  cancelAnimationFrame(tipFrame);
  anchor?.classList.remove('active');
  anchor?.removeAttribute('aria-describedby');
  anchor=null;
  if(note.matches(':popover-open')) note.hidePopover();
 }
 function position(){
  if(!anchor?.isConnected || !note.matches(':popover-open')) return;
  const rect=anchor.getBoundingClientRect(), bubble=note.getBoundingClientRect();
  const center=rect.left+rect.width/2;
  const left=Math.max(8,Math.min(innerWidth-bubble.width-8,center-bubble.width/2));
  const below=rect.top < bubble.height+16;
  note.classList.toggle('below',below);
  note.style.left=left+'px';
  note.style.top=(below ? rect.bottom+12 : rect.top-bubble.height-12)+'px';
  note.style.setProperty('--pointer',Math.min(bubble.width-14,Math.max(14,center-left))+'px');
  tipFrame=requestAnimationFrame(position);
 }
 function key(name, units=1) {
  const info = data[name], el = document.createElement(info?'button':'span');
  el.className = 'key-cap'; el.style.gridColumn='span '+(units*4); el.textContent=symbols[name]||name;
  el.setAttribute('aria-label',name);
  if(symbols[name] && name!=='R Alt') el.classList.add('symbol');
  if(info){
   el.classList.add(name==='触控条'?'gesture':info[2]?.includes('DKS')?'dks':'mt');
   const show = () => {
    hide(); anchor=el; el.classList.add('active'); el.setAttribute('aria-describedby','keyTip');
    note.replaceChildren();
    for(const [tag,txt] of [['small',name+'　/　'+(info[2]||'MT 长按')],['strong',name==='触控条'?'Codex':info[0]]]){
     const part=document.createElement(tag); part.textContent=txt; note.append(part);
    }
    const list=document.createElement('dl');
    for(const [scene, action] of info[1]){
     const label=document.createElement('dt'), value=document.createElement('dd');
     label.textContent=scene; value.textContent=action; list.append(label,value);
    }
    note.append(list);
    note.dataset.kind=el.classList.contains('dks')?'dks':'mt';
    note.showPopover(); position();
   };
   el.onpointerleave=e=>{if(e.pointerType!=='touch' && anchor===el) hide()};
   el.onblur=()=>{if(anchor===el) hide()};
   el.onkeydown=e=>{if(e.key==='Escape') hide()};
   el.onpointerenter=el.onfocus=el.onclick=show;

  }
  return el;
 }
 board.append(key('触控条'));
 for(const row of rows){
  const line=document.createElement('div'); line.className='key-row';
  for(const item of row) line.append(Array.isArray(item)?key(...item):key(item));
  board.append(line);
 }
 page.onpointerdown=e=>{if(!e.target.closest('button'))hide()};
 const field=page.querySelector('.key-field');
 field.onpointermove=e=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const r=field.getBoundingClientRect();
  board.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*5+'deg');
 };
 field.onpointerleave=()=>board.style.removeProperty('--tilt');
}
