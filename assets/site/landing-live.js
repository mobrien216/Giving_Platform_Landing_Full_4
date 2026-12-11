/* Landing page (supplied from tcfgivingplatform.org, 12-01-2026) — prototype wiring.
   Loads after landing.js and tracks.js. The page markup and stylesheet are the staging
   site's own; this file stands in for its Stimulus controllers (hero film, grants ticker,
   hide-on-scroll header, scroll story) and sends every Register / persona / Give /
   Account button into the prototype's registration windows, welcome animation and apps. */
(function(){
  'use strict';
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s, r){ return (r || document).querySelector(s); };

  /* ---------- Buttons and links → the prototype ---------- */
  var PERSONA = { community_member: function(){ beginRegistration('community'); },
                  grantee: function(){ openPopup('nonprofit'); },
                  professional_advisor: function(){ beginRegistration('advisor'); },
                  business_leader: function(){ beginRegistrationAs('community', 'business-leader'); },
                  new_to_foundation: function(){ beginRegistrationAs('community', 'new'); } };
  document.addEventListener('click', function(e){
    var a = e.target.closest('[data-proto]');
    if (!a || a.tagName === 'FORM') return;
    var what = a.getAttribute('data-proto');
    if (what === 'register'){ e.preventDefault(); openPopup('register'); }
    else if (what === 'give'){ e.preventDefault(); openPopup('give'); }
    else if (what === 'login'){ e.preventDefault(); openPopup('login'); }   /* landing.js sends this to the portal sign-in */
  });
  document.querySelectorAll('form[data-proto="persona"]').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var p = (f.querySelector('input[name="persona"]') || {}).value;
      (PERSONA[p] || PERSONA.community_member)();
    });
  });

  /* ---------- Hero film: play / pause button ---------- */
  var film = $('[data-controller="hero-video"]');
  if (film){
    var v = $('video', film), btn = $('[data-hero-video-target="playButton"]', film);
    var pauseI = $('[data-hero-video-target="pauseIcon"]', film), playI = $('[data-hero-video-target="playIcon"]', film);
    var sync = function(){
      if (pauseI) pauseI.hidden = v.paused; if (playI) playI.hidden = !v.paused;
      if (btn) btn.setAttribute('aria-label', v.paused ? 'Play video' : 'Pause video');
    };
    if (REDUCED){ v.removeAttribute('autoplay'); v.pause(); }
    ['play', 'pause'].forEach(function(ev){ v.addEventListener(ev, sync); });
    if (btn) btn.addEventListener('click', function(){ if (v.paused){ var p = v.play(); if (p && p.catch) p.catch(function(){}); } else v.pause(); });
    sync();
  }

  /* ---------- Grants ticker: pause / play ---------- */
  var ticker = $('[data-controller="ticker"]');
  if (ticker){
    var tb = $('[data-ticker-target="button"]', ticker);
    var tPause = $('[data-ticker-target="pauseIcon"]', ticker), tPlay = $('[data-ticker-target="playIcon"]', ticker);
    if (tb) tb.addEventListener('click', function(){
      var paused = ticker.hasAttribute('data-paused');
      if (paused) ticker.removeAttribute('data-paused'); else ticker.setAttribute('data-paused', '');
      if (tPause) tPause.hidden = !paused; if (tPlay) tPlay.hidden = paused;
      tb.setAttribute('aria-label', paused ? 'Pause scrolling grants' : 'Play scrolling grants');
    });
  }

  /* ---------- Header hides on scroll down, returns on scroll up ---------- */
  var header = $('.site-header'), lastY = window.scrollY;
  if (header){
    window.addEventListener('scroll', function(){
      var y = window.scrollY;
      header.classList.toggle('site-header--hidden', y > lastY && y > 120);
      lastY = y;
    }, { passive: true });
    header.addEventListener('focusin', function(){ header.classList.remove('site-header--hidden'); });
  }

  /* ---------- "Three steps" scroll story: chapters reveal, the line fills ---------- */
  var story = $('[data-controller="story"]');
  if (story){
    var chapters = Array.prototype.slice.call(story.querySelectorAll('.story__chapter'));
    if (REDUCED) story.classList.remove('is-ready'); else story.classList.add('is-ready');
    chapters.forEach(function(c){ c.classList.remove('is-visible'); });
    var layout = function(){
      chapters.forEach(function(c, i){
        var node = c.querySelector('.story__node'), cr = c.getBoundingClientRect(), nr = node.getBoundingClientRect();
        var mid = nr.top + nr.height / 2 - cr.top;
        c.style.setProperty('--line-start', i === 0 ? mid + 'px' : '0px');
        c.style.setProperty('--line-end', i === chapters.length - 1 ? (cr.height - mid) + 'px' : '0px');
      });
      fill();
    };
    var fill = function(){
      var target = window.innerHeight * 0.6;
      chapters.forEach(function(c){
        var r = c.getBoundingClientRect(), node = c.querySelector('.story__node').getBoundingClientRect();
        c.style.setProperty('--fill', (REDUCED ? 1 : Math.min(1, Math.max(0, (target - r.top) / r.height))).toFixed(3));
        c.classList.toggle('is-reached', REDUCED || node.top + node.height / 2 < target);
        if (REDUCED || r.top < window.innerHeight * 0.85) c.classList.add('is-visible');
      });
    };
    window.addEventListener('scroll', fill, { passive: true });
    window.addEventListener('resize', layout);
    window.addEventListener('load', layout);
    layout();
  }

  /* ---------- Impact Map / Impact Calculator tabs (open to everyone, before registration) ----------
     assets/account/tools.js builds both tools; the map is drawn once its tab is on screen. */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tool-tabs [role="tab"]'));
  if (tabs.length){
    var showMap = function(){ if (window.TCFAccountTools && !$('#panel-map').hidden) window.TCFAccountTools.show('impact-map'); };
    var select = function(tab, focus){
      tabs.forEach(function(t){
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
      showMap();
    };
    tabs.forEach(function(t, i){
      t.addEventListener('click', function(){ select(t); });
      t.addEventListener('keydown', function(e){
        var k = e.key, n = tabs.length;
        if (k === 'ArrowRight' || k === 'ArrowLeft'){ e.preventDefault(); select(tabs[(i + (k === 'ArrowRight' ? 1 : n - 1)) % n], true); }
        else if (k === 'Home' || k === 'End'){ e.preventDefault(); select(tabs[k === 'Home' ? 0 : n - 1], true); }
      });
    });
    /* Leaflet needs the map's box on screen to size itself: draw it as the section nears view */
    var toolsSection = $('#tools');
    if ('IntersectionObserver' in window && toolsSection){
      var io = new IntersectionObserver(function(entries){
        if (entries.some(function(en){ return en.isIntersecting; })){ showMap(); io.disconnect(); }
      }, { rootMargin: '300px 0px' });
      io.observe(toolsSection);
    } else showMap();
  }

  /* ---------- index.html#join (used elsewhere in the prototype) opens registration ---------- */
  if (location.hash === '#register') setTimeout(function(){ openPopup('register'); }, 300);
  if (location.hash === '#give') setTimeout(function(){ openPopup('give'); }, 300);   /* the account page's Give button */
})();
