/* Glory · project data and the two views that use it (home rail, projects page).
   ---------------------------------------------------------------
   TO EDIT A PROJECT: change its entry below. Both the homepage rail and
   the Projects page read from this one list.
   TO REPLACE A SAMPLE: swap the title, desc, href, cover and thumb, then
   delete `sample: true`.
   Images live in assets/img/work/ (real) and assets/img/sample/ (placeholders).
   cats: "web" (web apps), "website", "mobile" (mobile apps).
   cover: 4:3 crop on the Projects page. thumb: 4:5 crop on the home rail.
   pos: focal point for the crop, as CSS object-position. */
(function () {
  var PROJECTS = [
    { title: 'Ya Qalbi', kind: 'Mobile app + Website', cats: ['mobile', 'website'],
      desc: 'A language app that teaches Lebanese Arabic the way families actually speak it.',
      href: 'work/yaqalbi.html', cover: 'assets/img/work/yaqalbi-cover.webp', thumb: 'assets/img/work/yaqalbi-app.webp', pos: '50% 50%' },
    { title: 'Chakra Lounge', kind: 'Website redesign', cats: ['website'],
      desc: 'A calmer, plain-language way into chakra-based self-care, built to grow into an app.',
      href: 'work/chakra-lounge.html', cover: 'assets/img/work/chakra-cover.webp', thumb: 'assets/img/work/chakra-cover.webp', pos: '80% 50%' },
    { title: 'Orlando\u2019s Oasis', kind: 'Web app + Website', cats: ['web', 'website'],
      desc: 'Pool care that shows its price up front, plus a customer web app for every visit.',
      href: 'work/orlandos-oasis.html', cover: 'assets/img/work/oasis-cover.webp', thumb: 'assets/img/work/oasis-mobile.webp', pos: '50% 50%' },
    { title: 'Pachamamas', kind: 'E-commerce website', cats: ['website'],
      desc: 'An online shop for small-batch botanical skincare, told by the woman who makes it.',
      href: 'work/pachamamas.html', cover: 'assets/img/work/pachamamas-cover.webp', thumb: 'assets/img/work/pachamamas-mobile.webp', pos: '50% 50%' },
    { title: 'Sample project one', kind: 'Web app', cats: ['web'], sample: true,
      desc: 'Placeholder description. Replace this entry in assets/js/projects.js.',
      href: 'projects.html', cover: 'assets/img/sample/sample-01.webp', thumb: 'assets/img/sample/sample-01.webp', pos: '50% 50%' },
    { title: 'Sample project two', kind: 'Mobile app', cats: ['mobile'], sample: true,
      desc: 'Placeholder description. Replace this entry in assets/js/projects.js.',
      href: 'projects.html', cover: 'assets/img/sample/sample-02.webp', thumb: 'assets/img/sample/sample-02.webp', pos: '50% 50%' }
  ];
  var ARROW_UR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';

  function flag(p) { return p.sample ? '<span class="sample-flag">Sample</span>' : ''; }

  /* ---------- home rail ---------- */
  var rail = document.querySelector('[data-rail]');
  if (rail) {
    rail.innerHTML = PROJECTS.map(function (p) {
      return '<a class="rail-item" href="' + p.href + '" draggable="false">' +
        '<div class="thumb"><img src="' + p.thumb + '" alt="" width="800" height="1000" loading="lazy" decoding="async" draggable="false" style="object-position:' + p.pos + '"><span class="go" aria-hidden="true">' + ARROW_UR + '</span></div>' +
        '<div class="kind"><span>' + p.kind + '</span>' + flag(p) + '</div>' +
        '<h3>' + p.title + '</h3><p>' + p.desc + '</p></a>';
    }).join('');
  }

  /* ---------- projects page ---------- */
  var grid = document.querySelector('[data-grid]');
  if (grid) {
    var LABEL = { all: 'All', web: 'Web apps', website: 'Websites', mobile: 'Mobile apps' };
    var filters = document.querySelector('[data-filters]');
    var status = document.querySelector('[data-filter-status]');
    grid.innerHTML = PROJECTS.map(function (p, i) {
      return '<a class="p-card" href="' + p.href + '" data-cats="' + p.cats.join(' ') + '">' +
        '<div class="thumb"><img src="' + p.cover + '" alt="" width="1600" height="1000" loading="' + (i < 3 ? 'eager' : 'lazy') + '" decoding="async" style="object-position:' + p.pos + '"></div>' +
        '<div class="kind"><span>' + p.kind + '</span>' + flag(p) + '</div>' +
        '<h3><span>' + p.title + '</span><span class="arrow" aria-hidden="true">\u2197</span></h3><p>' + p.desc + '</p></a>';
    }).join('');
    var cards = Array.prototype.slice.call(grid.children);
    function apply(type) {
      if (!LABEL[type]) type = 'all';
      var n = 0;
      cards.forEach(function (c) {
        var show = type === 'all' || c.dataset.cats.split(' ').indexOf(type) > -1;
        c.hidden = !show; if (show) n++;
      });
      if (filters) filters.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.type === type)); });
      if (status) status.textContent = 'Showing ' + n + ' ' + (type === 'all' ? 'projects' : LABEL[type].toLowerCase());
    }
    if (filters) filters.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      apply(b.dataset.type);
      try { history.replaceState(null, '', b.dataset.type === 'all' ? location.pathname : '?type=' + b.dataset.type); } catch (err) {}
    });
    var q = /[?&]type=(\w+)/.exec(location.search);
    apply(q ? q[1] : 'all');
  }
})();
