/* Featured Game panel: moving spotlight + metrics that count up on scroll.
   Shared by index.html and games.html. Degrades to the static panel if
   JS is off or the visitor prefers reduced motion. */
(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var panel = document.getElementById('featured');
  if (!panel || calm) return;

  /* --- spotlight travels across the three screenshots --- */
  var shots = panel.querySelectorAll('.feat-shot');
  if (shots.length > 1) {
    var at = 1, timer = null;                       // starts on the middle one
    panel.classList.add('feat-cycling');            // CSS hands control to .is-active

    function light(i) {
      if (i === at) return;
      shots[at].classList.remove('is-active');
      at = i;
      shots[at].classList.add('is-active');
    }
    function step()  { light((at + 1) % shots.length); }
    function start() { if (!timer) timer = setInterval(step, 2600); }
    function stop()  { clearInterval(timer); timer = null; }
    function restart() { stop(); start(); }         // full dwell on a new pick

    shots[at].classList.add('is-active');

    // pointing at or tapping a shot moves the spotlight there; it keeps
    // cycling afterwards rather than freezing while the cursor is over it
    Array.prototype.forEach.call(shots, function (shot, i) {
      shot.addEventListener('mouseenter', function () { light(i); restart(); });
      shot.addEventListener('click',      function () { light(i); restart(); });
    });

    // only run while the panel is actually on screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es[0].isIntersecting ? start() : stop();
      }, { threshold: 0.2 }).observe(panel);
    } else { start(); }
  }

  /* --- metrics count up once, when the panel first comes into view --- */
  var nums = panel.querySelectorAll('.cu');
  if (!nums.length) return;

  function run() {
    nums.forEach(function (el) {
      var to = parseInt(el.dataset.to, 10);
      if (isNaN(to)) return;
      var dur = 1100, t0 = null;
      function frame(t) {
        if (t0 === null) t0 = t;
        var p = Math.min((t - t0) / dur, 1);
        p = 1 - Math.pow(1 - p, 3);                 // ease out
        el.textContent = Math.round(to * p);
        if (p < 1) requestAnimationFrame(frame);
        else el.textContent = to;
      }
      el.textContent = '0';
      requestAnimationFrame(frame);
    });
  }

  if ('IntersectionObserver' in window) {
    var once = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { run(); once.disconnect(); }
    }, { threshold: 0.35 });
    once.observe(panel.querySelector('.feat-metrics') || panel);
  } else { run(); }
})();
