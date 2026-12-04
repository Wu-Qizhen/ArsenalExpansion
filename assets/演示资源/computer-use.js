function mountComputerUse(main, rows) {
 const links = new DOMParser().parseFromString(rows, 'text/html').querySelector('.product');
 const copy = document.getElementById('copy');
 const backdrop = document.getElementById('visual');
 main.className = 'computer-stage';
 copy.innerHTML = '<div class="eyebrow">AI 篇 / Computer Use</div><h1>妈妈，我的电脑<br>自己操作起来了。</h1><p class="cu-links">' + links.innerHTML + '</p>';
 backdrop.replaceChildren();
 const clips = [['VID_20261130_234139.mp4', 1], ['QQ20261120-212342-left.mp4', 3]];
 const films = clips.map(([file, speed]) => {
  const film = document.createElement('video');
  film.muted = true;
  film.playsInline = true;
  film.preload = 'auto';
  film.defaultPlaybackRate = speed;
  film.playbackRate = speed;
  film.src = './assets/演示素材/P6 AI 篇/ChatGPT/' + file;
  film.setAttribute('aria-hidden', 'true');
  backdrop.append(film);
  return film;
 });
 function play(index) {
  const film = films[index];
  if (!film.isConnected) return;
  film.currentTime = 0;
  film.playbackRate = clips[index][1];
  film.play().then(() => {
   if (!film.isConnected) { film.pause(); return; }
   films.forEach((item,i) => item.classList.toggle('cu-playing', i === index));
  }).catch(() => {});
 }
 films.forEach((film,i) => film.onended = () => play(1-i));
 // Let the chapter card finish before starting the first recording.
 requestAnimationFrame(() => {
  if (!films[0].isConnected) return;
  const card = document.querySelector('.chapter-hold');
  if (!card) { play(0); return; }
  const observer = new MutationObserver(() => {
   if (card.isConnected && films[0].isConnected) return;
   observer.disconnect();
   play(0);
  });
  observer.observe(document.body,{childList:true,subtree:true});
 });
}
