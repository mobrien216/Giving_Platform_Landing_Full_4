/* Registration account page (LPL design), demo version: no sign-in.
   - greets the person by the name they registered with (tcf_registration), or a demo name
   - views by link: #/overview, #/for-you, #/impact-map, #/impact-calculator
   - plays the welcome animation only when arriving from registration
   Stand-ins for the staging site's controllers: nav toggle, profile menu, tag overflow. */
(function(){
  'use strict';
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function(t){ return String(t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };

  /* ---------- who is this ---------- */
  var reg = null; try { reg = JSON.parse(localStorage.getItem('tcf_registration') || 'null'); } catch(e){}
  var name = (reg && reg.name && reg.name.trim()) || 'Jamie Sullivan';
  var role = reg && reg.segment === 'advisor' ? 'Professional Advisor' : 'Community Member';
  var first = name.split(/\s+/)[0];
  var initials = name.split(/\s+/).map(function(p){ return p[0]; }).join('').slice(0, 2).toUpperCase();
  $('#avatar').textContent = initials;
  $('#whoName').textContent = name;
  $('#whoRole').textContent = role;
  $('#welcomeRole').textContent = role;
  $('#welcomeName').textContent = 'Welcome, ' + first;
  $('#profileButton').setAttribute('aria-label', name + ', ' + role + ', profile menu');

  /* ---------- stories (first three as saved from the staging site; then the prototype's featured three) ---------- */
  var HUE = {'Arts & Culture':'orange','Philanthropy':'red','Community & Economic Development':'aqua','Education':'blue','Human Services':'pink','Health':'red'};
  var STORIES = [
    { title:'September 18-19: Anisfield-Wolf Book Awards to Celebrate 2026 Winners with Weekend of Community Events', img:'../assets/account/img/anisfield-wolf.jpg', hue:'orange', tags:['Arts & Culture'],
      text:'The Anisfield-Wolf Book Awards, the only national juried prize for literature that explores race and diversity, marks its 91st year with series of events September 18-19 that will bring the 2026 winners to Cleveland for the annual award ceremony, readings and conversations across the city.' },
    { title:'Lake Geauga Fund awards $325,000 to transformative projects in Lake and Geauga counties', img:'../assets/account/img/lake-geauga.jpg', hue:'red', tags:['Philanthropy','Community & Economic Development'],
      text:'First grants supporting new focus areas mark new era of the Fund, stewarded by the Cleveland Foundation' },
    { title:'Plenitude Art Gallery Opening', img:'../assets/account/img/plenitude.jpg', hue:'orange', tags:['Arts & Culture'],
      text:'Join the Cleveland Foundation for the opening of Plenitude — a community art exhibition celebrating food as a cultural backbone of community, memory, and belonging. At the heart of the gallery is a...' },
    { title:'A summer job became a career on Euclid Avenue', img:'../assets/img/stories/summer-job.jpg', hue:'blue', tags:['Education','Human Services'],
      text:'A summer job on Euclid Avenue turned into a career. Our workforce grantees placed 1,180 young people in paid roles last year, and two-thirds were still employed twelve months later.' },
    { title:'Hough’s newest homeowners built more than houses', img:'../assets/img/stories/hough-homeowners.jpg', hue:'aqua', tags:['Community & Economic Development'],
      text:'Twelve families closed on homes built with neighborhood labor, and the block club that organized the effort is now advising three other wards.' },
    { title:'See how the Midline is redefining the future with good jobs', img:'../assets/img/stories/midline.jpg', hue:'aqua', tags:['Community & Economic Development'],
      text:'See how the Midline is redefining the future with good jobs.' }
  ];
  function badge(t){
    return '<span class="badge badge--tag badge--single hue-' + (HUE[t] || 'blue') + '" title="' + esc(t) + '"><span class="badge__swatch" aria-hidden="true"></span><span class="badge__label">' + esc(t) + '</span></span>';
  }
  function tagRow(tags, id){
    var more = tags.length - 1;
    return '<div class="tag-row"><ul class="tag-row__list">'
      + '<li class="tag-row__item">' + badge(tags[0]) + '</li>'
      + (more > 0 ? '<li class="tag-row__more"><button type="button" class="tag-row__toggle" aria-expanded="false" aria-controls="tags-' + id + '" data-tags>+' + more + '<span class="sr-only"> more tags</span></button></li>' : '')
      + '</ul>' + (more > 0 ? '<div class="tag-row__panel" id="tags-' + id + '" hidden><ul class="tag-row__panel-list">' + tags.slice(1).map(function(t){ return '<li>' + badge(t) + '</li>'; }).join('') + '</ul></div>' : '')
      + '</div>';
  }
  function card(s, i, where){
    return '<article class="card card--link card--hued card--fill hue-' + s.hue + ' acct-story" data-story="' + i + '">'
      + '<div class="media"><img alt="" loading="lazy" width="900" height="619" src="' + s.img + '"></div>'
      + '<div class="card__body"><h3 class="card__title mb-2"><a href="#/for-you" data-story-link="' + i + '">' + esc(s.title) + '</a></h3>'
      + '<p class="card__text">' + esc(s.text) + '</p>'
      + '<div class="mt-auto pt-4">' + tagRow(s.tags, where + i) + '</div></div></article>';
  }
  $('#overviewStories').innerHTML = STORIES.slice(0, 3).map(function(s, i){ return card(s, i, 'o'); }).join('');
  var filter = 'All';
  var causes = ['All'].concat(STORIES.reduce(function(a, s){ s.tags.forEach(function(t){ if (a.indexOf(t) < 0) a.push(t); }); return a; }, []));
  function renderAll(){
    $('#storyFilters').innerHTML = causes.map(function(c){ return '<button type="button" aria-pressed="' + (c === filter) + '" data-filter="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
    $('#allStories').innerHTML = STORIES.map(function(s, i){ return (filter === 'All' || s.tags.indexOf(filter) > -1) ? card(s, i, 'a') : ''; }).join('');
  }
  renderAll();
  $('#storyFilters').addEventListener('click', function(e){ var b = e.target.closest('[data-filter]'); if (b){ filter = b.getAttribute('data-filter'); renderAll(); } });

  /* tag overflow ("+1") and opening a story */
  var reader = $('#reader');
  document.addEventListener('click', function(e){
    var t = e.target.closest('[data-tags]');
    if (t){
      e.preventDefault(); e.stopPropagation();
      var panel = document.getElementById(t.getAttribute('aria-controls')), open = t.getAttribute('aria-expanded') === 'true';
      t.setAttribute('aria-expanded', !open); panel.hidden = open;
      return;
    }
    var c = e.target.closest('[data-story]');
    if (c && !e.target.closest('.tag-row__panel')){
      e.preventDefault();
      var s = STORIES[+c.getAttribute('data-story')];
      $('#readerImg').src = s.img;
      $('#readerTitle').textContent = s.title;
      $('#readerText').textContent = s.text;
      $('#readerTags').innerHTML = '<ul class="tag-row__list">' + s.tags.map(function(x){ return '<li class="tag-row__item">' + badge(x) + '</li>'; }).join('') + '</ul>';
      reader.showModal();
    }
  });
  $('#readerClose').addEventListener('click', function(){ reader.close(); });
  reader.addEventListener('click', function(e){ if (e.target === reader) reader.close(); });

  /* ---------- views ---------- */
  var VIEWS = ['overview', 'for-you', 'impact-map', 'impact-calculator'];
  function setNav(open){ $('#navToggle').setAttribute('aria-expanded', open ? 'true' : 'false'); }
  function show(){
    var v = (location.hash || '').replace(/^#\/?/, '');
    if (VIEWS.indexOf(v) < 0) v = 'overview';
    $$('.acct-view').forEach(function(sec){ sec.hidden = sec.getAttribute('data-view') !== v; });
    $$('.side-nav__link').forEach(function(a){ if (a.getAttribute('data-view') === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var frame = $('.acct-view[data-view="' + v + '"] iframe[data-src]');
    if (frame && !frame.getAttribute('src')) frame.src = frame.getAttribute('data-src');
    document.title = ({ 'overview':'Your account', 'for-you':'Stories for you', 'impact-map':'Impact Map', 'impact-calculator':'Impact Calculator' })[v] + ' | Cleveland Foundation';
    window.scrollTo(0, 0);
    setNav(false);
  }
  window.addEventListener('hashchange', show);
  show();

  /* ---------- mobile menu, profile menu ---------- */
  var toggle = $('#navToggle');
  toggle.addEventListener('click', function(e){ e.stopPropagation(); setNav(toggle.getAttribute('aria-expanded') !== 'true'); });
  var menu = $('#profileMenu');
  document.addEventListener('click', function(e){
    if (!e.target.closest('.side-nav')) setNav(false);
    if (menu.open && !e.target.closest('#profileMenu')) menu.open = false;
  });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape'){ setNav(false); menu.open = false; } });
  var toastT;
  $('#settingsBtn').addEventListener('click', function(){
    menu.open = false;
    var t = $('#toast'); t.textContent = 'Settings aren’t part of this demo.'; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.remove('show'); }, 2800);
  });

  /* ---------- embedded tools grow to their content, so the page scrolls as one ---------- */
  $$('.acct-frame').forEach(function(f){
    f.addEventListener('load', function(){
      try {
        var d = f.contentDocument, fit = function(){ var h = d.documentElement.scrollHeight; if (h > 200) f.style.height = h + 'px'; };
        fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(d.body); else setInterval(fit, 1000);
      } catch(e){}
    });
  });

  /* ---------- welcome animation, after registration only ---------- */
  var root = document.documentElement, intro = $('#intro');
  function finishIntro(){
    if (!root.classList.contains('intro-pending')) return;
    try { sessionStorage.removeItem('tcf_intro_next'); } catch(e){}
    intro.classList.add('lift');
    var end = function(){ root.classList.remove('intro-pending'); intro.classList.remove('lift'); $('#introFrame').removeAttribute('src'); };
    intro.addEventListener('animationend', end, { once:true });
    setTimeout(end, 900);
  }
  if (root.classList.contains('intro-pending')){
    $('#introFrame').src = '../assets/intro/welcome.html?v=20261110c';
    $('#introSkip').addEventListener('click', finishIntro);
    window.addEventListener('message', function(e){ if (e.origin === location.origin && e.data && e.data.tcf === 'intro-done') finishIntro(); });
    setTimeout(finishIntro, 9000);   /* in case the animation never reports back */
  }
})();
