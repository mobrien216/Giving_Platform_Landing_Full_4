/* Account page tools, matching tcfgivingplatform.org (saved 12-07-2026):
   - Impact Calculator: monthly or one-time gift, years, annual rate; compounded monthly,
     monthly gifts made at the end of each month; results card with stat strip and line chart.
   - Impact Map: Leaflet map of the 250 grants (assets/account/map-data.js) with clustered pins,
     search, focus-area filters, a list beside the map, a map key and a grant detail card.
   account.js calls TCFAccountTools.show(view) when a view opens (the map needs to be visible
   before Leaflet can size it). */
(function(){
  'use strict';
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function(t){ return String(t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var money0 = function(n){ return '$' + Math.round(n).toLocaleString('en-US'); };
  var money2 = function(n){ return '$' + n.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2}); };
  var moneyK = function(n){ return n >= 1e6 ? '$' + (n/1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1000 ? '$' + (n/1000).toFixed(1).replace(/\.0$/, '') + 'K' : money0(n); };
  var num = function(v){ return (Math.round(v * 10) / 10).toString(); };

  /* =================== IMPACT CALCULATOR =================== */
  var RANGES = { monthly:{min:25, max:1000, step:25, suffix:'/mo'}, onetime:{min:25, max:10000, step:25, suffix:''} };
  var form = $('#calcForm');
  function renderRange(box){
    var input = $('input', box), v = +input.value, min = +input.min, max = +input.max;
    var pre = box.getAttribute('data-prefix') || '';
    var show = function(x){ return pre + (pre === '$' ? Math.round(x).toLocaleString('en-US') : num(x)) + ((x === 1 && box.getAttribute('data-suffix-one')) ? box.getAttribute('data-suffix-one') : box.getAttribute('data-suffix')); };
    $('[data-out]', box).textContent = show(v);
    $('[data-min]', box).textContent = show(min);
    $('[data-max]', box).textContent = show(max);
    input.style.setProperty('--range-fill', max > min ? (v - min) / (max - min) : 0);
    input.setAttribute('aria-valuetext', show(v).replace('/mo', ' per month'));
  }
  function calc(){
    var mode = $('input[name="mode"]:checked', form).value;
    var gift = +$('#gift').value, years = +$('#years').value, rate = +$('#rate').value;
    var r = rate / 100 / 12, pts = [], contrib = [];
    for (var y = 0; y <= years; y++){
      var n = 12 * y;
      if (mode === 'monthly'){
        pts.push(r ? gift * (Math.pow(1 + r, n) - 1) / r : gift * n);
        contrib.push(gift * n);
      } else {
        pts.push(gift * Math.pow(1 + r, n));
        contrib.push(gift);
      }
    }
    var total = pts[years], put = contrib[years], added = total - put, pct = put ? Math.round(added / put * 100) : 0;
    var giftLabel = money0(gift) + (mode === 'monthly' ? '/mo' : '');
    var max = Math.max(total, put) || 1;
    var xy = function(arr){ return arr.map(function(v, i){ return (years ? +(i / years * 100).toFixed(2) : 0) + ',' + +(50 - v / max * 50).toFixed(2); }).join(' '); };
    var line = xy(pts), mid = Math.round(years / 2);
    var note = mode === 'monthly'
      ? 'Assumes ' + num(rate) + '% yearly growth, compounded monthly, with each monthly gift made at the end of the month. It leaves out fees and inflation.'
      : 'Assumes ' + num(rate) + '% yearly growth, compounded monthly. It leaves out fees and inflation.';
    var yrs = years + (years === 1 ? ' year' : ' years');
    $('#calcResults').innerHTML =
      '<section class="card on-dark"><div class="card__body">'
      + '<h3 class="visually-hidden">What your gift could become</h3>'
      + '<p class="caps mb-1 text-xs">Your ' + giftLabel + ' gift over ' + yrs + '</p>'
      + '<p class="h1 mb-1">' + money0(total) + '</p>'
      + '<p class="mb-6 text-sm">Your gift grows from ' + money0(put) + ' to ' + money2(total) + ' with ' + num(rate) + '% yearly growth.</p>'
      + '<div class="stat-strip">'
      +   '<div class="stat-strip__cell"><div class="stat"><span class="stat__number">' + money0(put) + '</span><span class="stat__label">Total contributed</span></div></div>'
      +   '<div class="stat-strip__cell"><div class="stat"><span class="stat__number">' + money0(added) + '</span><span class="stat__label">Added by growth</span></div></div>'
      +   '<div class="stat-strip__cell"><div class="stat"><span class="stat__number">+' + pct + '%</span><span class="stat__label">Increase</span></div></div>'
      + '</div>'
      + '<p class="caps mt-8 mb-4 text-xs">Growth over time</p>'
      + '<figure class="chart"><div class="chart__plot">'
      +   '<div class="chart__y" aria-hidden="true"><span>' + moneyK(max) + '</span><span>' + moneyK(max / 2) + '</span><span>$0</span></div>'
      +   '<svg class="chart__svg" viewBox="0 0 100 50" preserveAspectRatio="none" role="img" aria-label="Line chart: your gift grows from ' + money0(put) + ' contributed to ' + money0(total) + ' over ' + yrs + '.">'
      +     '<line class="chart__grid" x1="0" x2="100" y1="0" y2="0"></line><line class="chart__grid" x1="0" x2="100" y1="25.0" y2="25.0"></line><line class="chart__grid" x1="0" x2="100" y1="50.0" y2="50.0"></line>'
      +     '<polyline class="chart__line chart__line--dashed" points="' + xy(contrib) + '"></polyline>'
      +     '<polygon class="chart__area" points="0,50 ' + line + ' 100,50"></polygon>'
      +     '<polyline class="chart__line" points="' + line + '"></polyline>'
      +   '</svg></div>'
      +   '<div class="chart__x" aria-hidden="true"><span>Today</span>' + (years > 1 ? '<span>Year ' + mid + '</span>' : '') + '<span>Year ' + years + '</span></div>'
      +   '<figcaption class="chart__legend"><span class="chart__legend-item"><span class="chart__key chart__key--dashed"></span>Total contributed</span>'
      +   '<span class="chart__legend-item"><span class="chart__key"></span>With ' + years + '-year growth</span></figcaption>'
      + '</figure>'
      + '<p class="mt-6 mb-0 text-xs">' + note + '</p>'
      + '</div></section>';
    $('#calcStatus').textContent = 'Over ' + yrs + ', your ' + giftLabel + ' grows from ' + money0(put) + ' to ' + money2(total) + ', a +' + pct + '% increase.';
  }
  if (form){
    form.addEventListener('input', function(e){
      if (e.target.name === 'mode'){
        var R = RANGES[e.target.value], g = $('#gift'), box = g.closest('[data-range]');
        g.min = R.min; g.max = R.max; g.step = R.step;
        g.value = Math.min(R.max, Math.max(R.min, +g.value));
        box.setAttribute('data-suffix', R.suffix);
      }
      $$('[data-range]', form).forEach(renderRange);
      calc();
    });
    $$('[data-range]', form).forEach(renderRange);
    calc();
  }

  /* =================== IMPACT MAP =================== */
  var D = window.TCF_ACCOUNT_MAP, map = null, cluster = null, markers = {}, selected = null;
  var AREA = {};   /* hue -> impact area name, from the map key */
  if (D) D.key.forEach(function(g){ g.items.forEach(function(it){ AREA[it.hue] = it.n; }); });
  var chosen = function(){ return $$('#mapCategories input:checked').map(function(i){ return i.value; }); };

  function buildFilters(){
    var counts = {}; D.grants.forEach(function(g){ counts[g.cat] = (counts[g.cat] || 0) + 1; });
    var opt = function(i, val, label, on){
      return '<div class="option-list__group"><label class="option-list__item" for="category_' + i + '"><input class="option-list__input" type="checkbox" id="category_' + i + '" name="category[]" value="' + val + '"' + (on ? ' checked' : '') + '><span class="option-list__text"><span>' + esc(label) + '</span></span></label></div>';
    };
    $('#mapCategories').insertAdjacentHTML('beforeend', opt(0, 'all', 'All (' + D.grants.length + ')', true)
      + D.categories.map(function(c, i){ return opt(i + 1, c.k, c.n + ' (' + (counts[c.k] || 0) + ')', false); }).join(''));
    $('#mapKey').innerHTML = D.key.map(function(g){
      return '<div role="group" aria-label="' + esc(g.group) + '"><p class="caps m-0 mb-2">' + esc(g.group) + '</p><ul class="m-0 flex list-none flex-col gap-2 p-0">'
        + g.items.map(function(it){ return '<li class="hue-' + it.hue + ' flex items-center gap-2"><span class="dot" aria-hidden="true"></span>' + esc(it.n) + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    $('#mapList').innerHTML = D.grants.map(function(g){
      return '<li class="hue-' + g.hue + '" data-id="' + g.id + '"><a href="#/impact-map" data-grant="' + g.id + '"><span class="dot" aria-hidden="true"></span>'
        + '<span class="impact-map__row"><span class="impact-map__name">' + esc(g.name) + '</span><span class="impact-map__meta">' + esc(g.catName) + ' · ' + esc(g.city) + '</span></span></a></li>';
    }).join('');
    $('#mapNote').textContent = D.note;
  }

  function visible(){
    var q = ($('#grant_search').value || '').trim().toLowerCase(), cats = chosen();
    var all = !cats.length || cats.indexOf('all') > -1;
    return D.grants.filter(function(g){
      return (all || cats.indexOf(g.cat) > -1) && (!q || (g.search + ' ' + g.title.toLowerCase() + ' ' + g.catName.toLowerCase()).indexOf(q) > -1);
    });
  }
  function apply(){
    var show = visible(), ids = {};
    show.forEach(function(g){ ids[g.id] = 1; });
    $$('#mapList li').forEach(function(li){ li.hidden = !ids[li.getAttribute('data-id')]; });
    $('#mapCount').textContent = show.length + (show.length === 1 ? ' grant' : ' grants');
    var cats = chosen().filter(function(c){ return c !== 'all'; });
    $('#mapChosen').textContent = cats.length ? ' · ' + cats.length : '';
    if (cluster){
      cluster.clearLayers();
      cluster.addLayers(show.map(function(g){ return markers[g.id]; }));
    }
  }

  function pinIcon(g, on){
    return L.divIcon({ className:'impact-map__pin hue-' + g.hue + (on ? ' impact-map__pin--selected' : ''), html:'<span class="impact-map__pulse"></span><span class="impact-map__dot"></span>', iconSize:[24, 24] });
  }
  function initMap(){
    if (map || !window.L) return;
    map = L.map('mapCanvas', { scrollWheelZoom:false, zoomControl:true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom:18, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    map.fitBounds(D.bounds, { padding:[16, 16] });
    cluster = L.markerClusterGroup({ showCoverageOnHover:false, maxClusterRadius:44,
      iconCreateFunction:function(c){ var n = c.getChildCount(), s = n < 10 ? 32 : n < 50 ? 38 : 46;
        return L.divIcon({ className:'impact-map__cluster', html:'<span>' + n + '</span>', iconSize:[s, s] }); } });
    D.grants.forEach(function(g){
      var m = L.marker([g.lat, g.lng], { icon:pinIcon(g, false), title:g.name + ', ' + g.city, keyboard:true });
      m.on('click', function(){ choose(g.id, false); });
      markers[g.id] = m;
    });
    map.addLayer(cluster);
    apply();
  }

  function choose(id, fromList){
    var g = D.grants.filter(function(x){ return x.id === id; })[0];
    if (!g) return;
    if (selected && markers[selected]) markers[selected].setIcon(pinIcon(D.grants.filter(function(x){ return x.id === selected; })[0], false));
    selected = id;
    if (markers[id]){
      markers[id].setIcon(pinIcon(g, true));
      if (fromList && cluster) cluster.zoomToShowLayer(markers[id], function(){ map.setView([g.lat, g.lng], Math.max(map.getZoom(), 13)); });
    }
    $$('#mapList a[aria-current]').forEach(function(a){ a.removeAttribute('aria-current'); });
    var link = $('#mapList a[data-grant="' + id + '"]');
    if (link){ link.setAttribute('aria-current', 'true'); if (!fromList) link.scrollIntoView({ block:'nearest' }); }
    $('#grantDetail').innerHTML =
      '<section class="card card--hued hue-' + g.hue + '"><div class="card__body">'
      + '<p class="eyebrow mb-1">' + esc(AREA[g.hue] || 'Grant') + '</p>'
      + '<h3 class="mt-0 mb-1">' + esc(g.name) + '</h3>'
      + '<p class="mb-3">' + esc(g.title) + '</p>'
      + '<p class="mb-0 text-sm">' + esc(g.catName) + ' · ' + esc(g.city) + (g.zip ? ' ' + esc(g.zip) : '') + '</p>'
      + (g.url ? '<p class="mt-4 mb-0"><a class="btn btn--secondary btn--md" href="' + esc(g.url) + '" target="_blank" rel="noopener noreferrer">Visit their website<span class="visually-hidden"> (opens in a new tab)</span></a></p>' : '')
      + '</div></section>';
    $('#grantDetail').scrollIntoView({ block:'nearest', behavior:'smooth' });   /* like the staging page: the detail comes into view */
  }

  if (D && $('#mapList')){
    buildFilters();
    $('#grant_search').addEventListener('input', apply);
    $('#mapCategories').addEventListener('change', function(e){
      var all = $('#mapCategories input[value="all"]');
      if (e.target.value === 'all'){ if (all.checked) $$('#mapCategories input:not([value="all"])').forEach(function(i){ i.checked = false; }); }
      else { all.checked = !$$('#mapCategories input:not([value="all"]):checked').length; }
      apply();
    });
    $('#mapList').addEventListener('click', function(e){
      var a = e.target.closest('[data-grant]');
      if (a){ e.preventDefault(); choose(a.getAttribute('data-grant'), true); }
    });
    document.addEventListener('click', function(e){ var f = $('#mapFilter'); if (f.open && !e.target.closest('#mapFilter')) f.open = false; });
    apply();
  }

  window.TCFAccountTools = {
    show: function(view){
      if (view === 'impact-map' && D){
        if (!map) initMap(); else map.invalidateSize();
      }
    }
  };
})();
