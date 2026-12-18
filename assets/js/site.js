/* Glory · site behaviour. No dependencies. */
(function () {
  var root = document.documentElement;
  function motionOn() { return !root.classList.contains('no-motion'); }

  /* ---------- year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- header: only shown at the top of the page ---------- */
  var header = document.querySelector('.site-header');
  function headerScroll() {
    if (!header) return;
    var menuOpen = document.querySelector('.nav-list.is-open');
    header.classList.toggle('is-hidden', !menuOpen && window.scrollY > 80 && !header.contains(document.activeElement));
  }
  // keyboard users tabbing into a hidden nav bring it back
  if (header) header.addEventListener('focusin', function () { header.classList.remove('is-hidden', 'over-rail'); });

  /* header sits on a blue section: drop the pill background */
  function headerTone() {
    if (!header) return;
    var under = document.elementsFromPoint(4, 44).filter(function (el) { return !header.contains(el); })[0];
    header.classList.toggle('on-blue', !!(under && under.closest('.hero, .page-head')));
    // keep the nav out of the way while the projects rail is under it
    var overRail = false;
    document.querySelectorAll('.rail-sec').forEach(function (sec) { var r = sec.getBoundingClientRect(); if (r.top < 84 && r.bottom > 84) overRail = true; });
    header.classList.toggle('over-rail', overRail && !header.contains(document.activeElement));
  }
  headerTone();
  window.addEventListener('scroll', headerTone, { passive: true });
  window.addEventListener('resize', headerTone);

  /* ---------- case studies dropdown ---------- */
  document.querySelectorAll('.has-sub').forEach(function (item) {
    var btn = item.querySelector('.sub-btn');
    var set = function (open) { item.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!item.classList.contains('is-open')); });
    document.addEventListener('click', function (e) { if (!item.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && item.classList.contains('is-open')) { set(false); btn.focus(); } });
    item.addEventListener('focusout', function (e) { if (!item.contains(e.relatedTarget)) set(false); });
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('site-menu');
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menu.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('is-open') && !e.target.closest('.nav')) setMenu(false);
    });
    window.matchMedia('(min-width: 761px)').addEventListener('change', function () { setMenu(false); });
  }

  /* ---------- hero: loading sequence + scroll hand-off ---------- */
  var hero = document.querySelector('.hero');
  var sheet = document.querySelector('.sheet');
  if (hero) {
    if (root.classList.contains('js-motion')) {
      // dot -> circle reveal -> scene and headline rise
      var started = false;
      var run = function () {
        if (started) return; started = true;
        requestAnimationFrame(function () {
          hero.classList.add('is-dot');
          setTimeout(function () { hero.classList.add('is-room'); }, 650);
          setTimeout(function () { hero.classList.add('is-in'); }, 1500);
        });
      };
      if (document.fonts && document.fonts.ready) { document.fonts.ready.then(run); setTimeout(run, 1200); } else { run(); }
    } else {
      hero.classList.add('is-dot', 'is-room', 'is-in');
    }
    var desktop = window.matchMedia('(min-width: 861px)');
    var heroTick = function () {
      if (!desktop.matches) { hero.style.setProperty('--hp', 0); if (sheet) sheet.style.setProperty('--sp', 1); hero.classList.remove('is-done'); return; }
      var p = Math.max(0, Math.min(1, window.scrollY / (hero.offsetHeight * 0.85)));
      hero.style.setProperty('--hp', p.toFixed(3));
      if (sheet) sheet.style.setProperty('--sp', p.toFixed(3));
      hero.classList.toggle('is-done', p >= 1);
    };
    window.addEventListener('resize', heroTick);
    var rafHero = 0;
    window.addEventListener('scroll', function () { headerScroll(); if (!rafHero) rafHero = requestAnimationFrame(function () { rafHero = 0; heroTick(); }); }, { passive: true });
    heroTick();
  } else {
    window.addEventListener('scroll', headerScroll, { passive: true });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && motionOn()) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- selected work: heading entrance, card entrance, stacking ---------- */
  var hhs = document.querySelectorAll('[data-hh]');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.stack .feature'));
  if ('IntersectionObserver' in window && motionOn()) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io2.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.2 });
    hhs.forEach(function (el) { io2.observe(el); });
    cards.forEach(function (el) { io2.observe(el); });
  } else {
    hhs.forEach(function (el) { el.classList.add('is-in'); });
    cards.forEach(function (el) { el.classList.add('is-in'); });
  }
  if (cards.length > 1) {
    // each card recedes (smaller, darker) as the next one slides over it
    var stackWide = window.matchMedia('(min-width: 900px)');
    var stackRaf = 0;
    var stackTick = function () {
      stackRaf = 0;
      var on = stackWide.matches && motionOn();
      cards.forEach(function (c, i) {
        var next = cards[i + 1], p = 0;
        if (on && next) {
          var gap = c.offsetHeight + parseFloat(getComputedStyle(c).marginBottom); // distance when apart
          var d = next.getBoundingClientRect().top - c.getBoundingClientRect().top;
          p = Math.max(0, Math.min(1, 1 - d / gap));
        }
        c.style.setProperty('--k', (1 - 0.06 * p).toFixed(4));
        c.style.setProperty('--dim', (0.22 * p).toFixed(3));
      });
    };
    var stackSchedule = function () { if (!stackRaf) stackRaf = requestAnimationFrame(stackTick); };
    window.addEventListener('scroll', stackSchedule, { passive: true });
    window.addEventListener('resize', stackSchedule);
    document.addEventListener('motionchange', stackSchedule);
    stackTick();
  }

  /* ---------- nav: current section on the homepage ---------- */
  var spyTargets = document.querySelectorAll('[data-spy]');
  if (spyTargets.length && 'IntersectionObserver' in window) {
    var links = {};
    document.querySelectorAll('[data-nav]').forEach(function (a) { links[a.dataset.nav] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = links[en.target.dataset.spy];
        if (!a) return;
        if (en.isIntersecting) {
          Object.keys(links).forEach(function (k) { if (links[k].dataset.spyOwned) { links[k].removeAttribute('aria-current'); delete links[k].dataset.spyOwned; } });
          a.setAttribute('aria-current', 'location'); a.dataset.spyOwned = '1';
        } else if (a.dataset.spyOwned) { a.removeAttribute('aria-current'); delete a.dataset.spyOwned; }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    spyTargets.forEach(function (t) { spy.observe(t); });
  }

  /* ---------- horizontal project rail ---------- */
  document.querySelectorAll('[data-rail-wrap]').forEach(function (wrapEl) {
    var rail = wrapEl.querySelector('[data-rail]');
    var prev = wrapEl.querySelector('[data-rail-prev]');
    var next = wrapEl.querySelector('[data-rail-next]');
    var bar = wrapEl.querySelector('[data-rail-bar]');
    if (!rail) return;
    // auto-scroll: a seamless loop made from clones of the cards (skipped for reduced motion)
    var loop = motionOn() && rail.querySelectorAll('.rail-item').length > 1;
    var period = 0, pos = 0, last = 0, inView = false, hovering = false, focused = false, holdUntil = 0;
    var SPEED = 38; // px per second
    if (loop) {
      var originals = Array.prototype.slice.call(rail.querySelectorAll('.rail-item'));
      for (var c = 0; c < 2; c++) originals.forEach(function (it) {
        var cl = it.cloneNode(true);
        cl.setAttribute('aria-hidden', 'true'); cl.setAttribute('tabindex', '-1'); cl.classList.add('is-clone');
        rail.appendChild(cl);
      });
      rail.classList.add('is-loop');
    }
    function measure() {
      if (!loop) return;
      var first = rail.querySelector('.rail-item'), clone = rail.querySelector('.rail-item.is-clone');
      period = clone.offsetLeft - first.offsetLeft;
    }
    function wrapPos() {
      if (!loop || period <= 0) return;
      if (rail.scrollLeft >= period) { rail.scrollLeft -= period; pos = rail.scrollLeft; }
    }
    function hold(ms) { holdUntil = performance.now() + (ms || 3000); }
    function update() {
      var max = rail.scrollWidth - rail.clientWidth;
      var x = rail.scrollLeft;
      if (loop && period > 0) {
        if (prev) prev.disabled = false;
        if (next) next.disabled = false;
        if (bar) { var lw = Math.max(0.12, rail.clientWidth / (period + rail.clientWidth)); bar.style.width = (lw * 100) + '%'; bar.style.transform = 'translateX(' + ((x % period) / period) * (1 / lw - 1) * 100 + '%)'; }
        return;
      }
      if (prev) prev.disabled = x < 4;
      if (next) next.disabled = x > max - 4;
      if (bar) { var w = Math.max(0.12, rail.clientWidth / rail.scrollWidth); bar.style.width = (w * 100) + '%'; bar.style.transform = 'translateX(' + (max > 0 ? (x / max) * (1 / w - 1) * 100 : 0) + '%)'; }
    }
    function step(dir) {
      var item = rail.querySelector('.rail-item');
      var amount = item ? item.getBoundingClientRect().width + 24 : rail.clientWidth * 0.8;
      if (loop) {
        hold(4000);
        if (dir < 0 && rail.scrollLeft < amount + 4) rail.scrollLeft += period;
      }
      rail.scrollBy({ left: dir * amount, behavior: motionOn() ? 'smooth' : 'auto' });
    }
    function tick(t) {
      var dt = last ? Math.min(64, t - last) : 0; last = t;
      var running = inView && !hovering && !focused && !down && !document.hidden && t > holdUntil;
      if (running && period > 0) {
        if (Math.abs(rail.scrollLeft - pos) > 2) pos = rail.scrollLeft; // user moved it
        pos += SPEED * dt / 1000;
        if (pos >= period) pos -= period;
        rail.scrollLeft = pos;
      } else {
        pos = rail.scrollLeft;
      }
      requestAnimationFrame(tick);
    }
    if (loop) {
      measure();
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }).observe(rail);
      rail.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hovering = true; });
      rail.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hovering = false; });
      rail.addEventListener('focusin', function () { focused = true; });
      rail.addEventListener('focusout', function () { focused = false; });
      rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') hold(3000); });
      rail.addEventListener('touchmove', function () { hold(3000); }, { passive: true });
      rail.addEventListener('wheel', function () { hold(3000); }, { passive: true });
      rail.addEventListener('scroll', wrapPos, { passive: true });
      window.addEventListener('resize', measure);
      window.addEventListener('load', measure);
      requestAnimationFrame(tick);
    }
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    rail.addEventListener('scroll', function () { requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    rail.addEventListener('focusin', function (e) { var it = e.target.closest('.rail-item'); if (it) it.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: motionOn() ? 'smooth' : 'auto' }); });
    // mouse drag (touch and trackpad scroll natively)
    var down = false, moved = false, sx = 0, sl = 0;
    rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 6) { moved = true; rail.classList.add('is-drag'); }
      if (moved) rail.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; if (moved) setTimeout(function () { rail.classList.remove('is-drag'); }, 0); });
    rail.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    // content is rendered by projects.js, so measure after it runs
    window.addEventListener('load', update);
    update();
  });

  /* ---------- compare slider ---------- */
  document.querySelectorAll('.compare').forEach(function (cmp) {
    var input = cmp.querySelector('input[type="range"]');
    function set(v) {
      cmp.style.setProperty('--pos', v + '%');
      input.setAttribute('aria-valuetext', v < 35 ? 'Mostly the refined design' : v > 65 ? 'Mostly the AI first draft' : 'Half and half');
    }
    input.addEventListener('input', function () { set(input.value); });
    set(input.value);
  });

  /* ---------- draggable tags (about) ---------- */
  var desk = document.querySelector('.desk');
  if (desk) {
    var stickers = Array.prototype.slice.call(desk.querySelectorAll('.sticker'));
    var z = 1;
    var place = function (el, x, y) {
      var maxX = desk.clientWidth - el.offsetWidth, maxY = desk.clientHeight - el.offsetHeight;
      x = Math.max(0, Math.min(maxX, x)); y = Math.max(0, Math.min(maxY, y));
      el.dataset.x = x; el.dataset.y = y;
      el.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (el.dataset.r || 0) + 'deg)';
    };
    var scatter = function () {
      var w = desk.clientWidth, h = desk.clientHeight;
      stickers.forEach(function (el, i) {
        var fx = parseFloat(el.dataset.fx), fy = parseFloat(el.dataset.fy);
        el.dataset.r = el.dataset.rot || ((i % 2 ? 1 : -1) * (2 + i));
        place(el, fx * (w - el.offsetWidth), fy * (h - el.offsetHeight));
      });
    };
    scatter();
    window.addEventListener('resize', scatter);
    var resetBtn = document.querySelector('[data-desk-reset]');
    if (resetBtn) resetBtn.addEventListener('click', scatter);

    stickers.forEach(function (el) {
      var sx, sy, ox, oy, id = null;
      el.addEventListener('pointerdown', function (e) {
        id = e.pointerId; el.setPointerCapture(id);
        sx = e.clientX; sy = e.clientY; ox = +el.dataset.x; oy = +el.dataset.y;
        el.style.zIndex = ++z; el.classList.add('is-dragging');
      });
      el.addEventListener('pointermove', function (e) {
        if (e.pointerId !== id) return;
        place(el, ox + e.clientX - sx, oy + e.clientY - sy);
      });
      var end = function (e) { if (e.pointerId !== id) return; id = null; el.classList.remove('is-dragging'); };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      // keyboard: arrows move, shift = bigger steps
      el.addEventListener('keydown', function (e) {
        var step = e.shiftKey ? 40 : 10, x = +el.dataset.x, y = +el.dataset.y;
        if (e.key === 'ArrowLeft') x -= step; else if (e.key === 'ArrowRight') x += step;
        else if (e.key === 'ArrowUp') y -= step; else if (e.key === 'ArrowDown') y += step;
        else return;
        e.preventDefault(); el.style.zIndex = ++z; place(el, x, y);
      });
    });
  }

  /* ---------- contact form: validate on blur, clear on fix ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    var fields = form.querySelectorAll('input[required], textarea[required], input[type="email"]');
    var check = function (f) {
      var err = document.getElementById(f.id + '-error');
      var msg = '';
      if (f.validity.valueMissing) msg = 'Add your ' + f.dataset.name + ' so I know how to reply.';
      else if (f.validity.typeMismatch) msg = 'This email looks incomplete. Try name@company.com.';
      f.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg;
      return !msg;
    };
    fields.forEach(function (f) {
      f.addEventListener('blur', function () { if (f.value) check(f); });
      f.addEventListener('input', function () { if (f.getAttribute('aria-invalid') === 'true') check(f); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (f) { if (!check(f) && !firstBad) firstBad = f; });
      if (firstBad) { firstBad.focus(); status.textContent = 'A couple of fields need a look before this can send.'; return; }

      var action = form.getAttribute('action') || '';
      var email = form.dataset.email;
      // no form endpoint configured yet: hand off to the visitor's mail app
      if (!action || action.indexOf('YOUR_FORM_ID') !== -1) {
        var body = form.message.value + '\n\n' + form.name.value + (form.company.value ? ', ' + form.company.value : '');
        window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Project inquiry from ' + form.name.value) + '&body=' + encodeURIComponent(body);
        status.textContent = 'Opening your email app with your message filled in.';
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; status.textContent = 'Sending your message…';
      fetch(action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error();
          form.reset(); status.textContent = 'Thank you. Your message is in my inbox and I will reply within two business days.';
        })
        .catch(function () {
          status.innerHTML = 'That did not send on my end. Please try again, or email me at <a class="link" href="mailto:' + email + '">' + email + '</a>.';
        })
        .then(function () { btn.disabled = false; });
    });
  }
})();
