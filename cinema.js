/* Efeitos cinematográficos: progresso, luz do mouse, parallax e revelação ao rolar. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  // Barra de progresso + parallax
  var bar = document.createElement('div'); bar.id = 'cine-progress'; document.body.appendChild(bar);
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var h = root.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
      root.style.setProperty('--cine-y', Math.round(scrollY));
      if (h > 0 && scrollY >= h - 6) {
        Array.prototype.forEach.call(document.querySelectorAll('.cine-r:not(.cine-v)'), function (el) {
          var r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('cine-v');
        });
      }
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Luz que segue o mouse (só desktop)
  if (!reduce && matchMedia('(hover: hover) and (min-width: 769px)').matches) {
    var light = document.createElement('div'); light.id = 'cine-light'; document.body.appendChild(light);
    var tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, running = false;
    function loop() {
      x += (tx - x) * .12; y += (ty - y) * .12;
      light.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (Math.abs(tx - x) + Math.abs(ty - y) > .5) requestAnimationFrame(loop); else running = false;
    }
    addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY; light.classList.add('on');
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { light.classList.remove('on'); });
  }

  // Revelação ao rolar (blocos dentro de cada seção)
  if (reduce || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('cine-v'); io.unobserve(en.target); }
    });
  }, { threshold: 0.04, rootMargin: '0px 0px 0px 0px' });

  function targetsOf(sec) {
    var c = sec;
    while (c.children.length === 1) c = c.children[0];
    return Array.prototype.slice.call(c.children);
  }
  function prep() {
    var secs = document.querySelectorAll('section[id]:not(#hero-section), footer#main-footer');
    Array.prototype.forEach.call(secs, function (sec) {
      if (sec.__cine) return; sec.__cine = 1;
      targetsOf(sec).forEach(function (el, i) {
        if (el.classList.contains('cine-r') || el.id === 'cine-progress') return;
        var cs = getComputedStyle(el);
        if (cs.filter !== 'none' || cs.position === 'absolute' || cs.position === 'fixed' || cs.pointerEvents === 'none') return;
        el.classList.add('cine-r'); el.style.setProperty('--cine-d', (Math.min(i, 5) * 0.08) + 's');
        io.observe(el);
      });
    });
  }
  // aguarda o app (React) montar as seções
  var tries = 0, t = setInterval(function () {
    prep(); if (document.querySelector('section[id="faq"]') || ++tries > 40) clearInterval(t);
  }, 150);
  // segurança: nada fica escondido se algo falhar
  setTimeout(function () {
    Array.prototype.forEach.call(document.querySelectorAll('.cine-r:not(.cine-v)'), function (el) {
      var r = el.getBoundingClientRect(); if (r.top < innerHeight * 1.2) el.classList.add('cine-v');
    });
  }, 4000);
})();
