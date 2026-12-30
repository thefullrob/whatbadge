// Our own simple player. Never turns on the browser's built-in controls:
// on an iPad those lay a dark shade over the whole picture for a few seconds.
// The preview picture stays up until the video is really playing, and the play bar sits under the video.
(function(){
  var vids = [].slice.call(document.querySelectorAll('.card video, .ads video'));
  function clock(t){ t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  vids.forEach(function(v){
    var poster = v.getAttribute('poster');
    var wrap = document.createElement('div'); wrap.className = 'vwrap';
    v.parentNode.insertBefore(wrap, v); wrap.appendChild(v);
    v.controls = false; v.removeAttribute('controls'); v.setAttribute('preload', 'metadata');
    v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('disablepictureinpicture', '');

    var ov = document.createElement('button');
    ov.type = 'button'; ov.className = 'vover'; ov.setAttribute('aria-label', 'Play video');
    if (poster) ov.style.backgroundImage = 'url("' + poster + '")';
    ov.innerHTML = '<span class="vplay" aria-hidden="true"></span><span class="vspin" aria-hidden="true"></span>';
    wrap.appendChild(ov);

    var bar = document.createElement('div'); bar.className = 'vbar';
    bar.innerHTML = '<button type="button" class="vbtn" aria-label="Play"></button><input type="range" class="vseek" min="0" max="1000" value="0" aria-label="Position in video"><span class="vtime">0:00</span>';
    wrap.parentNode.insertBefore(bar, wrap.nextSibling);
    var btn = bar.querySelector('.vbtn'), seek = bar.querySelector('.vseek'), time = bar.querySelector('.vtime'), dragging = false;

    function reveal(){ if (v.currentTime > 0.05 && !ov.hidden) ov.hidden = true; }
    function start(){
      if (v.ended) v.currentTime = 0;
      if (!ov.hidden) ov.classList.add('loading');
      var p = v.play();
      if (p && p.catch) p.catch(function(){ ov.classList.remove('loading'); });
    }
    function toggle(){ if (v.paused || v.ended) start(); else v.pause(); }
    function paint(){
      var on = !v.paused && !v.ended;
      btn.classList.toggle('on', on); btn.setAttribute('aria-label', on ? 'Pause' : 'Play');
      if (v.duration && !dragging) seek.value = Math.round(1000 * v.currentTime / v.duration);
      time.textContent = clock(v.currentTime);
    }
    ov.addEventListener('click', start);
    v.addEventListener('click', toggle);
    btn.addEventListener('click', toggle);
    seek.addEventListener('input', function(){ dragging = true; if (v.duration){ v.currentTime = v.duration * seek.value / 1000; time.textContent = clock(v.currentTime); } });
    seek.addEventListener('change', function(){ dragging = false; reveal(); });
    v.addEventListener('timeupdate', function(){ reveal(); paint(); });
    v.addEventListener('playing', function(){ setTimeout(reveal, 120); paint(); });
    v.addEventListener('pause', paint); v.addEventListener('ended', paint);
    v.addEventListener('play', function(){ paint(); vids.forEach(function(o){ if (o !== v && !o.paused) o.pause(); }); });
    v.addEventListener('error', function(){ ov.classList.remove('loading'); });
  });

  // flip-through cards
  [].slice.call(document.querySelectorAll('.flip')).forEach(function(f){
    var track = f.querySelector('.flip-track');
    var slides = [].slice.call(track.children);
    var dots = f.querySelector('.flip-dots');
    slides.forEach(function(s, i){
      var b = document.createElement('button'); b.type = 'button';
      b.setAttribute('aria-label', 'Card ' + (i + 1) + ' of ' + slides.length);
      b.addEventListener('click', function(){ go(i); });
      dots.appendChild(b);
    });
    var idx = 0, moving = 0;
    function cur(){ return moving ? idx : Math.round(track.scrollLeft / track.clientWidth); }
    function go(i){ i = Math.max(0, Math.min(slides.length - 1, i)); idx = i; clearTimeout(moving); moving = setTimeout(function(){ moving = 0; mark(); }, 700); mark(); track.scrollTo({left: i * track.clientWidth, behavior: 'smooth'}); }
    function mark(){
      var c = cur();
      [].slice.call(dots.children).forEach(function(d, i){ d.setAttribute('aria-current', i === c ? 'true' : 'false'); });
      f.querySelector('.flip-prev').disabled = c === 0;
      f.querySelector('.flip-next').disabled = c === slides.length - 1;
    }
    f.querySelector('.flip-prev').addEventListener('click', function(){ go(cur() - 1); });
    f.querySelector('.flip-next').addEventListener('click', function(){ go(cur() + 1); });
    track.addEventListener('scroll', function(){ clearTimeout(track._t); track._t = setTimeout(mark, 60); });
    window.addEventListener('resize', mark);
    mark();
  });
})();
