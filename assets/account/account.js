/* Registration account page (LPL design), demo version: no sign-in.
   - greets the person by the name they registered with (tcf_registration), or a demo name
   - views by link: #/overview, #/for-you, #/community-stories, #/your-giving, #/impact-map, #/impact-calculator
   - demo only: the contact forms send nothing and the receipts are samples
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
      + '<div class="card__body"><div class="acct-clamp"><h3 class="card__title mb-2"><a href="#/for-you" data-story-link="' + i + '">' + esc(s.title) + '</a></h3>'
      + '<p class="card__text">' + esc(s.text) + '</p></div>'
      + '<button type="button" class="acct-more" aria-expanded="false" hidden>Read more…</button>'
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
  $('#storyFilters').addEventListener('click', function(e){ var b = e.target.closest('[data-filter]'); if (b){ filter = b.getAttribute('data-filter'); renderAll(); fitClamps(); } });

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
    var more = e.target.closest('.acct-more');
    if (more){
      e.preventDefault(); e.stopPropagation();
      var open = more.getAttribute('aria-expanded') !== 'true';
      more.setAttribute('aria-expanded', open); more.textContent = open ? 'Show less' : 'Read more…';
      more.previousElementSibling.classList.toggle('is-open', open);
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

  /* ---------- Community Stories: the Local Legends feature, one Clevelander a month (data: assets/portal/data.js) ---------- */
  var LEG = window.LEGENDS || (typeof LEGENDS !== 'undefined' ? LEGENDS : []);
  var LEG_HUE = { green:'green', blue:'blue', red:'red', orange:'orange', purple:'pink', teal:'aqua', gold:'goldenrod', pink:'pink', aqua:'aqua' };
  var legInitials = function(n){   /* first and last name: "Frederick Harris Goff" -> FG, "Carl B. Stokes" -> CS */
    var w = n.replace(/\(.*?\)/g, '').split(/\s+/).filter(function(x){ return /^[A-Z][a-z]/.test(x) && !/^(Jr|Sr)\.?$/.test(x); });
    return w.length > 1 ? w[0][0] + w[w.length - 1][0] : (w[0] || n).slice(0, 2).toUpperCase();
  };
  var MONTH = new Date().toLocaleString('en-US', { month:'long', year:'numeric' });
  var thisMonth = LEG[0];                 /* this month's story: Frederick Goff, the Foundation's founder */
  function renderLegend(l){
    if (!l) return;
    $('#legendFeature').innerHTML = '<div class="card__body"><div class="palette-art palette-art--corner" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>'
      + '<div class="relative max-w-3xl">'
      + '<p class="eyebrow mb-4">' + (l === thisMonth ? 'This month’s story · ' + esc(MONTH) : 'Community Story') + '</p>'
      + '<div class="flex items-center gap-5"><span class="acct-legend__avatar" aria-hidden="true">' + esc(legInitials(l.name)) + '</span>'
      + '<div><h2 class="mt-0 mb-1">' + esc(l.name) + '</h2><p class="mb-0 text-sm">' + esc(l.years) + ' · ' + esc(l.cat) + '</p></div></div>'
      + '<p class="acct-legend__quote">“' + esc(l.quote) + '”</p>'
      + '<p class="lede">' + esc(l.story) + '</p>'
      + '<p class="mb-0"><strong>Legacy:</strong> ' + esc(l.legacy) + '</p>'
      + (l === thisMonth ? '' : '<p class="mt-6 mb-0"><button type="button" class="btn btn--inverse btn--md" data-legend="' + thisMonth.id + '">Back to this month’s story</button></p>')
      + '</div></div>';
    $$('#legendGrid [data-legend]').forEach(function(b){ if (+b.getAttribute('data-legend') === l.id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  $('#legendGrid').innerHTML = LEG.map(function(l){
    return '<button type="button" class="acct-legend-card" data-legend="' + l.id + '"><span class="card"><span class="card__body flex items-start gap-4">'
      + '<span class="acct-legend__avatar hue-' + (LEG_HUE[l.color] || 'green') + '" aria-hidden="true">' + esc(legInitials(l.name)) + '</span>'
      + '<span><span class="card__title block mb-1">' + esc(l.name) + '</span><span class="block text-sm">' + esc(l.cat) + '</span><span class="block text-sm acct-note">' + esc(l.years) + '</span></span>'
      + '</span></span></button>';
  }).join('');
  renderLegend(thisMonth);
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-legend]'); if (!b) return;
    var id = +b.getAttribute('data-legend');
    renderLegend(LEG.filter(function(x){ return x.id === id; })[0]);
    $('#legendFeature').scrollIntoView({ behavior:'smooth', block:'start' });
  });

  /* ---------- Your giving (sample gifts; nothing here is real) ---------- */
  var GIFTS = [
    { date:'2026-12-01', to:'Unrestricted-TCF Pool', status:'Processing', amount:25 },
    { date:'2026-11-04', to:'Greater Cleveland Neighborhoods Fund', status:'Completed', amount:50 },
    { date:'2026-09-19', to:'Anisfield-Wolf Book Awards Fund', status:'Completed', amount:100 },
    { date:'2026-06-01', to:'Greatest Needs Fund', status:'Completed', amount:25 }
  ];
  var money = function(n){ return '$' + n.toLocaleString('en-US'); };
  var day = function(d){ return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }); };
  function giftRow(g, i){
    return '<tr><td>' + day(g.date) + '</td><td>' + esc(g.to) + '</td>'
      + '<td><span class="badge ' + (g.status === 'Processing' ? 'status-info' : 'status-success') + '">' + esc(g.status) + '</span></td>'
      + '<td class="is-numeric">' + money(g.amount) + '</td>'
      + '<td><a href="#" data-receipt="' + i + '">View receipt</a></td></tr>';
  }
  $('#givingRecent tbody').innerHTML = GIFTS.slice(0, 1).map(giftRow).join('');
  $('#givingAll tbody').innerHTML = GIFTS.map(giftRow).join('');
  var yr = GIFTS.filter(function(g){ return g.date.slice(0, 4) === '2026'; });
  $('#givingTotals').innerHTML = [
    ['Given in 2026', money(yr.reduce(function(a, g){ return a + g.amount; }, 0))],
    ['Gifts', String(GIFTS.length)],
    ['Funds supported', String(GIFTS.map(function(g){ return g.to; }).filter(function(t, i, a){ return a.indexOf(t) === i; }).length)]
  ].map(function(s){ return '<section class="card"><div class="card__body"><p class="eyebrow mb-1">' + s[0] + '</p><p class="h2 mb-0">' + s[1] + '</p></div></section>'; }).join('');
  var receipt = $('#receipt');
  document.addEventListener('click', function(e){
    var a = e.target.closest('[data-receipt]'); if (!a) return;
    e.preventDefault();
    var g = GIFTS[+a.getAttribute('data-receipt')];
    $('#receiptBody').innerHTML = [['Donor', name], ['Date', day(g.date)], ['Designation', g.to], ['Amount', money(g.amount)], ['Status', g.status],
      ['Receipt no.', 'DEMO-' + g.date.replace(/-/g, '') + '-' + (100 + GIFTS.indexOf(g))]]
      .map(function(r){ return '<div class="flex justify-between gap-4 py-2"><dt>' + r[0] + '</dt><dd class="m-0 text-right">' + esc(r[1]) + '</dd></div>'; }).join('');
    receipt.showModal();
  });
  $('#receiptClose').addEventListener('click', function(){ receipt.close(); });
  $('#receiptPrint').addEventListener('click', function(){ window.print(); });
  receipt.addEventListener('click', function(e){ if (e.target === receipt) receipt.close(); });

  /* ---------- Take your giving further: contact us (demo, nothing is sent) ---------- */
  var CONTACT = {
    advisor: { kick:'Philanthropy team', title:'Talk with an advisor', who:'a philanthropic advisor',
               lede:'Tell us a little about what you care about and a philanthropic advisor will reach out to help you find the right way to give.',
               msg:'I’d like help deciding where and how to give.' },
    planned: { kick:'Planned giving', title:'Explore planned giving', who:'our planned giving team',
               lede:'Gifts through a will, retirement account, life insurance or other assets can support Greater Cleveland for generations. Our planned giving team can walk you through the options.',
               msg:'I’d like to learn about leaving a gift through my will or other assets.' },
    fund:    { kick:'Donor advised funds', title:'Learn about funds', who:'our philanthropy team',
               lede:'A donor advised fund lets you give to it now and recommend grants to the causes you care about over time. You can open one online, or ask us to reach out first.',
               msg:'I’d like to talk about opening a donor advised fund.' }
  };
  var contact = $('#contact'), cKind = 'advisor';
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-contact]'); if (!b) return;
    cKind = b.getAttribute('data-contact'); var c = CONTACT[cKind];
    $('#contactKick').textContent = c.kick; $('#contactTitle').textContent = c.title; $('#contactLede').textContent = c.lede;
    $('#contactFundStart').hidden = cKind !== 'fund';
    $('#cName').value = name; $('#cEmail').value = (reg && reg.email) || 'jamie.sullivan@example.org';
    $('#cPhone').value = ''; $('#cMsg').value = c.msg;
    $('#contactForm').hidden = false; $('#contactDone').hidden = true;
    contact.showModal();
  });
  $('#contactForm').addEventListener('submit', function(e){
    e.preventDefault();
    $('#contactDoneText').textContent = 'Thanks, ' + ($('#cName').value.trim().split(/\s+/)[0] || first) + '. In the real platform, ' + CONTACT[cKind].who
      + ' would get your note and reply within two business days. (Demo: nothing was sent.)';
    $('#cPhone').value = '';     /* never kept */
    $('#contactForm').hidden = true; $('#contactDone').hidden = false;
  });
  $('#contactCancel').addEventListener('click', function(){ contact.close(); });
  $('#contactClose').addEventListener('click', function(){ contact.close(); });
  contact.addEventListener('click', function(e){ if (e.target === contact) contact.close(); });

  /* ---------- long text: cap at the height of the Impact Map / Impact Calculator cards, with Read more ---------- */
  function fitClamps(){
    var feature = $('.card--hued.hue-blue');
    var h = feature && feature.offsetHeight;
    if (h) document.documentElement.style.setProperty('--story-cap', h + 'px');
    $$('.acct-clamp').forEach(function(box){
      if (!box.offsetParent) return;                  /* hidden view: measured when shown */
      var btn = box.nextElementSibling, open = box.classList.contains('is-open');
      box.classList.toggle('is-open', false);
      var long = box.scrollHeight > box.clientHeight + 4;
      box.classList.toggle('is-open', open);
      box.classList.toggle('is-clamped', long);
      btn.hidden = !long;
    });
  }
  var fitT; window.addEventListener('resize', function(){ clearTimeout(fitT); fitT = setTimeout(fitClamps, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitClamps);

  /* ---------- views ---------- */
  var VIEWS = ['overview', 'for-you', 'community-stories', 'your-giving', 'impact-map', 'impact-calculator'];
  function setNav(open){ $('#navToggle').setAttribute('aria-expanded', open ? 'true' : 'false'); }
  function show(){
    var v = (location.hash || '').replace(/^#\/?/, '');
    if (VIEWS.indexOf(v) < 0) v = 'overview';
    $$('.acct-view').forEach(function(sec){ sec.hidden = sec.getAttribute('data-view') !== v; });
    $$('.side-nav__link').forEach(function(a){ if (a.getAttribute('data-view') === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (window.TCFAccountTools) window.TCFAccountTools.show(v);
    fitClamps();   /* the map sizes itself once it is visible */
    document.title = ({ 'overview':'Your account', 'for-you':'Stories for you', 'community-stories':'Community Stories', 'your-giving':'Your Giving', 'impact-map':'Impact Map', 'impact-calculator':'Impact Calculator' })[v] + ' | Cleveland Foundation';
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
