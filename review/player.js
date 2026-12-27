// Keeps the poster picture on screen until the video is actually playing,
// so a tap never shows a black box while the iPad loads the file.
(function(){
  var vids = [].slice.call(document.querySelectorAll('.card video'));
  vids.forEach(function(v){
    var poster = v.getAttribute('poster');
    var wrap = document.createElement('div'); wrap.className = 'vwrap';
    v.parentNode.insertBefore(wrap, v); wrap.appendChild(v);
    v.removeAttribute('controls'); v.setAttribute('preload', 'metadata');
    var ov = document.createElement('button');
    ov.type = 'button'; ov.className = 'vover'; ov.setAttribute('aria-label', 'Play video');
    if (poster) ov.style.backgroundImage = 'url("' + poster + '")';
    ov.innerHTML = '<span class="vplay" aria-hidden="true"></span><span class="vspin" aria-hidden="true"></span>';
    wrap.appendChild(ov);
    function reveal(){ if (v.currentTime > 0.05 && !ov.hidden){ ov.hidden = true; v.controls = true; } }
    ov.addEventListener('click', function(){
      vids.forEach(function(o){ if (o !== v && !o.paused) o.pause(); });
      ov.classList.add('loading');
      var p = v.play();
      if (p && p.catch) p.catch(function(){ ov.classList.remove('loading'); v.controls = true; ov.hidden = true; });
    });
    v.addEventListener('timeupdate', reveal);
    v.addEventListener('playing', function(){ setTimeout(reveal, 120); });
    v.addEventListener('play', function(){ vids.forEach(function(o){ if (o !== v && !o.paused) o.pause(); }); });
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
