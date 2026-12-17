/* Slate — release tracker. Vanilla JS, no build step. */
(function () {
  'use strict';

  var STORE_KEY = 'slate.releases.v1';
  var STATUSES = [
    { id: 'idea', label: 'Idea' },
    { id: 'production', label: 'Production' },
    { id: 'post', label: 'Post' },
    { id: 'scheduled', label: 'Scheduled' },
    { id: 'released', label: 'Released' }
  ];
  var STATUS_INDEX = STATUSES.reduce(function (m, s, i) { m[s.id] = i; return m; }, {});

  var CHECKLISTS = {
    music: ['Master delivered', 'Artwork approved', 'Metadata and ISRC', 'Distributor upload', 'Pre-save link live'],
    film: ['Picture lock', 'Sound mix', 'Colour grade', 'Captions', 'Thumbnail and stills', 'Upload or festival entry']
  };

  /* ---------- seed ---------- */
  function seedData() {
    return [
      {
        id: 'monsoon-static', title: 'Monsoon Static', type: 'music', format: 'Single',
        status: 'scheduled', date: '2026-12-19',
        credits: [{ role: 'Written and produced', name: 'A. Rao' }, { role: 'Mix', name: 'K. Menon' }, { role: 'Artwork', name: 'In-house' }],
        deliverables: [true, true, true, true, true],
        links: { listen: '', watch: '' },
        notes: 'Pre-save link goes out with the teaser on the 18th. Hold the visualiser until release day.'
      },
      {
        id: 'paper-lanterns', title: 'Paper Lanterns', type: 'film', format: 'Short film',
        status: 'post', date: '2026-12-28',
        credits: [{ role: 'Directed by', name: 'S. Bhatt' }, { role: 'Score', name: 'A. Rao' }, { role: 'Edit', name: 'R. Iyer' }],
        deliverables: [true, true, false, false, true, false],
        links: { listen: '', watch: '' },
        notes: 'Colour pass 2 with the grade on the 20th. Captions back from the vendor the same week.'
      },
      {
        id: 'a-small-fire', title: 'A Small Fire', type: 'film', format: 'Short film',
        status: 'scheduled', date: '2027-01-02',
        credits: [{ role: 'Directed by', name: 'N. Das' }, { role: 'Sound', name: 'K. Menon' }],
        deliverables: [true, true, true, true, true, false],
        links: { listen: '', watch: '' },
        notes: 'Premiere slot at 7pm. Description and end card are ready in the release folder.'
      },
      {
        id: 'half-light', title: 'Half Light', type: 'music', format: 'EP, 4 tracks',
        status: 'production', date: '2027-01-16',
        credits: [{ role: 'Written and produced', name: 'A. Rao' }, { role: 'Mix', name: 'K. Menon' }],
        deliverables: [false, false, false, false, false],
        links: { listen: '', watch: '' },
        notes: 'Two tracks still need a final vocal. Artwork direction: one lamp, one wall, nothing else.'
      },
      {
        id: 'room-tone', title: 'Room Tone', type: 'film', format: 'Music video',
        status: 'production', date: '2027-01-09',
        credits: [{ role: 'Directed by', name: 'S. Bhatt' }, { role: 'Edit', name: 'R. Iyer' }],
        deliverables: [false, false, false, false, false, false],
        links: { listen: '', watch: '' },
        notes: 'Second shoot day is the 22nd. Cut a 30 second vertical version from the same footage.'
      },
      {
        id: 'the-last-auto-ride', title: 'The Last Auto Ride', type: 'film', format: 'Short film',
        status: 'released', date: '2026-12-05',
        credits: [{ role: 'Directed by', name: 'N. Das' }, { role: 'Score', name: 'A. Rao' }],
        deliverables: [true, true, true, true, true, true],
        links: { listen: '', watch: 'https://www.youtube.com/' },
        notes: 'Live. Pin the best comment. Add the subtitled version when the caption file is approved.'
      },
      {
        id: 'neon-tuesday', title: 'Neon Tuesday', type: 'music', format: 'Single',
        status: 'released', date: '2026-11-21',
        credits: [{ role: 'Written and produced', name: 'A. Rao' }, { role: 'Artwork', name: 'In-house' }],
        deliverables: [true, true, true, true, true],
        links: { listen: '', watch: '' },
        notes: 'Out everywhere. Pitch the acoustic version to the playlist editors in January.'
      },
      {
        id: 'ghar', title: 'Ghar', type: 'music', format: 'Single',
        status: 'released', date: '2026-10-12',
        credits: [{ role: 'Written and produced', name: 'A. Rao' }, { role: 'Mix', name: 'K. Menon' }],
        deliverables: [true, true, true, true, true],
        links: { listen: '', watch: '' },
        notes: 'Best performing release so far. Keep the visualiser as the pinned post.'
      },
      {
        id: 'salt-and-static', title: 'Salt and Static', type: 'music', format: 'Single',
        status: 'idea', date: '2027-02-06',
        credits: [{ role: 'Written and produced', name: 'A. Rao' }],
        deliverables: [false, false, false, false, false],
        links: { listen: '', watch: '' },
        notes: 'Rough voice memo only. Decide if this is a single or part of the next EP.'
      },
      {
        id: 'low-tide', title: 'Low Tide', type: 'music', format: 'EP, 3 tracks',
        status: 'idea', date: '2027-03-13',
        credits: [],
        deliverables: [false, false, false, false, false],
        links: { listen: '', watch: '' },
        notes: ''
      }
    ];
  }

  /* ---------- state ---------- */
  var state = {
    releases: [],
    view: 'list',
    type: 'all',
    status: 'all',
    q: '',
    sort: 'soonest',
    openId: null,
    cursor: -1
  };

  function load() {
    var raw = null;
    try { raw = localStorage.getItem(STORE_KEY); } catch (e) { raw = null; }
    if (!raw) { state.releases = seedData(); save(); return; }
    try {
      var parsed = JSON.parse(raw);
      state.releases = Array.isArray(parsed) && parsed.length ? parsed : seedData();
    } catch (e) {
      state.releases = seedData();
    }
  }

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state.releases)); } catch (e) {}
  }

  function byId(id) {
    for (var i = 0; i < state.releases.length; i++) if (state.releases[i].id === id) return state.releases[i];
    return null;
  }

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function today() {
    var d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
  function parseDate(str) {
    var p = String(str || '').split('-');
    if (p.length !== 3) return null;
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function fmtDate(str) {
    var d = parseDate(str);
    if (!d) return 'No date';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }
  function fmtMonth(str) {
    var d = parseDate(str);
    if (!d) return 'Unscheduled';
    return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  }
  function relative(str) {
    var d = parseDate(str);
    if (!d) return '';
    var days = Math.round((d - today()) / 86400000);
    if (days === 0) return 'today';
    if (days === 1) return 'tomorrow';
    if (days === -1) return 'yesterday';
    if (days > 1) return 'in ' + days + ' days';
    return Math.abs(days) + ' days ago';
  }
  function statusIndex(id) { return STATUS_INDEX[id] == null ? 0 : STATUS_INDEX[id]; }
  function statusLabel(id) { return (STATUSES[statusIndex(id)] || STATUSES[0]).label; }
  function doneCount(r) { return (r.deliverables || []).filter(Boolean).length; }
  function totalCount(r) { return (r.deliverables || []).length || (CHECKLISTS[r.type] || []).length; }
  function slug(title) {
    return String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'release';
  }

  /* ---------- generative cover art ---------- */
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var s = seed || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  function coverArt(r, mode) {
    var hero = mode === 'hero';
    var w = hero ? 800 : 400;
    var h = hero ? 340 : (r.type === 'film' ? 225 : 400);
    var uid = hashStr(r.id + r.type);
    var rand = rng(uid);
    var min = Math.min(w, h);
    var parts = [];
    parts.push('<defs>');
    parts.push('<linearGradient id="g' + uid + '" x1="0" y1="0" x2=".7" y2="1">');
    parts.push('<stop offset="0" stop-color="#171C21"/><stop offset="1" stop-color="#0A0C0E"/></linearGradient>');
    parts.push('<radialGradient id="l' + uid + '" cx="50%" cy="50%" r="50%">');
    parts.push('<stop offset="0" stop-color="#FFC900" stop-opacity=".26"/><stop offset="1" stop-color="#FFC900" stop-opacity="0"/></radialGradient>');
    parts.push('</defs>');
    parts.push('<rect width="' + w + '" height="' + h + '" fill="url(#g' + uid + ')"/>');

    if (r.type === 'music') {
      // record: concentric grooves, one label, one highlight
      var cx = Math.round(w * (0.5 + (rand() - 0.5) * 0.12));
      var cy = Math.round(h * (0.5 + (rand() - 0.5) * 0.1));
      var rings = 6;
      for (var i = 0; i < rings; i++) {
        parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + Math.round(min * (0.2 + i * 0.075)) + '" fill="none" stroke="#F5F3EF" stroke-opacity="' + (0.12 - i * 0.012).toFixed(3) + '" stroke-width="1"/>');
      }
      parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + Math.round(min * 0.115) + '" fill="#FFC900"/>');
      parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + Math.round(min * 0.012) + '" fill="#0A0C0E"/>');
    } else {
      // frame: letterbox bars, a light source, one horizon line
      var bar = Math.round(h * 0.075);
      parts.push('<rect x="0" y="0" width="' + w + '" height="' + bar + '" fill="#060708"/>');
      parts.push('<rect x="0" y="' + (h - bar) + '" width="' + w + '" height="' + bar + '" fill="#060708"/>');
      var lx = Math.round(w * (0.24 + rand() * 0.5));
      var ly = Math.round(h * (0.34 + rand() * 0.24));
      parts.push('<circle cx="' + lx + '" cy="' + ly + '" r="' + Math.round(min * 0.42) + '" fill="url(#l' + uid + ')"/>');
      parts.push('<circle cx="' + lx + '" cy="' + ly + '" r="' + Math.round(min * 0.055) + '" fill="#FFC900" opacity=".85"/>');
      parts.push('<rect x="' + Math.round(w * 0.06) + '" y="' + Math.round(h * 0.63) + '" width="' + Math.round(w * 0.88) + '" height="1" fill="#F5F3EF" opacity=".26"/>');
      parts.push('<rect x="' + Math.round(w * 0.06) + '" y="' + Math.round(h * 0.16) + '" width="' + Math.round(w * 0.88) + '" height="' + Math.round(h * 0.68) + '" fill="none" stroke="#F5F3EF" stroke-opacity=".28"/>');
      parts.push('<rect x="' + Math.round(w * 0.06) + '" y="' + Math.round(h * 0.63) + '" width="' + Math.round(w * 0.88) + '" height="' + Math.round(h * 0.21) + '" fill="#F5F3EF" opacity=".03"/>');
      parts.push('<rect x="' + Math.round(w * 0.36) + '" y="' + Math.round(h * 0.16) + '" width="1" height="' + Math.round(h * 0.68) + '" fill="#F5F3EF" opacity=".10"/>');
      parts.push('<rect x="' + Math.round(w * 0.65) + '" y="' + Math.round(h * 0.16) + '" width="1" height="' + Math.round(h * 0.68) + '" fill="#F5F3EF" opacity=".10"/>');
      parts.push('<rect x="' + Math.round(w * 0.06) + '" y="' + Math.round(h * 0.16) + '" width="' + Math.round(w * 0.09) + '" height="' + Math.round(h * 0.02) + '" fill="#F5F3EF" opacity=".5"/>');
      parts.push('<rect x="' + Math.round(w * 0.85) + '" y="' + Math.round(h * 0.82) + '" width="' + Math.round(w * 0.09) + '" height="' + Math.round(h * 0.02) + '" fill="#F5F3EF" opacity=".5"/>');
    }
    parts.push('<rect width="' + w + '" height="' + h + '" fill="none" stroke="#F5F3EF" stroke-opacity=".07"/>');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + parts.join('') + '</svg>';
  }

  /* ---------- filtering ---------- */
  function visibleReleases() {
    var q = state.q.trim().toLowerCase();
    var list = state.releases.filter(function (r) {
      if (state.type !== 'all' && r.type !== state.type) return false;
      if (state.status !== 'all' && r.status !== state.status) return false;
      if (!q) return true;
      var hay = [r.title, r.format, r.notes, (r.credits || []).map(function (c) { return c.role + ' ' + c.name; }).join(' ')].join(' ').toLowerCase();
      return hay.indexOf(q) > -1;
    });
    list.sort(function (a, b) {
      if (state.sort === 'az') return a.title.localeCompare(b.title);
      var da = parseDate(a.date), db = parseDate(b.date);
      if (!da && !db) return 0;
      if (!da) return 1;
      if (!db) return -1;
      if (state.sort === 'latest') return db - da;
      return da - db;
    });
    return list;
  }

  /* ---------- render: stats ---------- */
  function renderStats() {
    var all = state.releases;
    var pipeline = all.filter(function (r) { return ['idea', 'production', 'post'].indexOf(r.status) > -1; }).length;
    var scheduled = all.filter(function (r) { return r.status === 'scheduled'; }).length;
    var now = today();
    var qStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
    var qEnd = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3 + 3, 1);
    var out = all.filter(function (r) {
      var d = parseDate(r.date);
      return r.status === 'released' && d && d >= qStart && d < qEnd;
    }).length;
    var next = all.filter(function (r) {
      var d = parseDate(r.date);
      return d && d >= today() && r.status !== 'released';
    }).sort(function (a, b) { return parseDate(a.date) - parseDate(b.date); })[0];

    var html = '';
    html += '<div class="stat"><b>' + pipeline + '</b><span>In the pipeline</span></div>';
    html += '<div class="stat"><b>' + scheduled + '</b><span>Scheduled</span></div>';
    html += '<div class="stat"><b>' + out + '</b><span>Out this quarter</span></div>';
    if (next) {
      html += '<div class="stat"><b><em>' + esc(next.title) + '</em></b><span>Next out · ' + esc(relative(next.date)) + '</span></div>';
    }
    $('#stats').innerHTML = html;
  }

  /* ---------- render: list ---------- */
  function statusMarkup(r) {
    var idx = statusIndex(r.status);
    var segs = '';
    for (var i = 0; i < 5; i++) segs += '<i class="' + (i <= idx ? 'on' : '') + '"></i>';
    return '<span class="status ' + (r.status === 'released' ? 'released' : '') + '"><span class="segs" aria-hidden="true">' + segs + '</span>' + statusLabel(r.status) + '</span>';
  }

  function renderList() {
    var items = visibleReleases();
    var list = $('#listView');
    var empty = $('#emptyState');
    if (!items.length) {
      list.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    var ruleShown = false;
    list.innerHTML = items.map(function (r, i) {
      var rule = '';
      var d = parseDate(r.date);
      if (state.sort === 'soonest' && !ruleShown && d && d >= today()) {
        ruleShown = true;
        rule = '<li class="today-rule" role="presentation"><span>Today · ' + today().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</span></li>';
      }
      return rule + '<li style="--i:' + Math.min(i, 12) + '">' +
        '<button class="row" type="button" data-id="' + esc(r.id) + '" aria-label="Open ' + esc(r.title) + '">' +
          '<span class="row-idx">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span class="row-art">' + coverArt(r) + '</span>' +
          '<span class="row-main">' +
            '<span class="row-title">' + esc(r.title) + '</span>' +
            '<span class="row-sub">' + esc(r.format || (r.type === 'film' ? 'Film' : 'Music')) + ' · ' + doneCount(r) + '/' + totalCount(r) + ' deliverables</span>' +
          '</span>' +
          '<span class="typechip ' + r.type + '"><i></i>' + (r.type === 'film' ? 'Film' : 'Music') + '</span>' +
          statusMarkup(r) +
          '<span class="row-date">' + fmtDate(r.date) + '<small>' + (r.status === 'released' ? relative(r.date) : relative(r.date)) + '</small></span>' +
          '<span class="row-chev"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4l6 6-6 6"/></svg></span>' +
        '</button>' +
      '</li>';
    }).join('');
  }

  /* ---------- render: schedule ---------- */
  function renderSchedule() {
    var all = state.releases.slice().sort(function (a, b) { return parseDate(a.date) - parseDate(b.date); });
    var upcoming = all.filter(function (r) { return r.status !== 'released'; });
    var released = all.filter(function (r) { return r.status === 'released'; }).reverse();
    var wrap = $('#scheduleView');

    function group(items) {
      var out = '', month = '';
      items.forEach(function (r) {
        var m = fmtMonth(r.date);
        if (m !== month) { out += '<h3 class="sched-month">' + esc(m) + '</h3>'; month = m; }
        var d = parseDate(r.date);
        out += '<button class="sched-item" type="button" data-id="' + esc(r.id) + '">' +
          '<span class="sched-day">' + (d ? d.getDate() : '–') + '<small>' + (d ? d.toLocaleDateString('en-GB', { weekday: 'short' }) : '') + '</small></span>' +
          '<span class="sched-art">' + coverArt(r) + '</span>' +
          '<span><span class="sched-title">' + esc(r.title) + '</span><span class="sched-sub">' + esc(r.format) + ' · ' + doneCount(r) + '/' + totalCount(r) + ' deliverables</span></span>' +
          '<span class="sched-rel">' + statusLabel(r.status).toUpperCase() + '</span>' +
          '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M7 4l6 6-6 6"/></svg>' +
        '</button>';
      });
      return out;
    }

    var html = '';
    if (upcoming.length) html += '<div class="sched-group">' + group(upcoming) + '</div>';
    if (released.length) html += '<div class="sched-group">' + group(released) + '</div>';
    wrap.innerHTML = html;
  }

  function render() {
    renderStats();
    var head = $('.list-head');
    if (head) head.hidden = state.view !== 'list' || visibleReleases().length === 0;
    if (state.view === 'list') {
      $('#listView').hidden = false;
      $('#scheduleView').hidden = true;
      renderList();
    } else {
      $('#listView').hidden = true;
      $('#scheduleView').hidden = false;
      renderSchedule();
    }
  }

  /* ---------- drawer ---------- */
  var lastFocus = null;

  function openDrawer(id, skipHash) {
    var r = byId(id);
    if (!r) return;
    lastFocus = document.activeElement;
    state.openId = id;
    renderDrawer(r);
    var scrim = $('#scrim'), drawer = $('#drawer');
    scrim.hidden = false;
    drawer.hidden = false;
    requestAnimationFrame(function () {
      scrim.classList.add('is-open');
      drawer.classList.add('is-open');
    });
    document.body.style.overflow = 'hidden';
    var closeBtn = $('.dw-close', drawer);
    if (closeBtn) closeBtn.focus();
    if (!skipHash) {
      try { history.replaceState(null, '', '#r/' + encodeURIComponent(id)); } catch (e) {}
    }
  }

  function closeDrawer() {
    var scrim = $('#scrim'), drawer = $('#drawer');
    scrim.classList.remove('is-open');
    drawer.classList.remove('is-open');
    state.openId = null;
    setTimeout(function () {
      scrim.hidden = true;
      drawer.hidden = true;
      drawer.innerHTML = '';
    }, 320);
    document.body.style.overflow = '';
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function renderDrawer(r) {
    var idx = statusIndex(r.status);
    var steps = STATUSES.map(function (s, i) {
      var cls = i === idx ? 'is-now' : (i < idx ? 'is-done' : '');
      return '<button class="step ' + cls + '" type="button" data-step="' + s.id + '">' + s.label + '</button>';
    }).join('');

    var list = (r.deliverables && r.deliverables.length ? r.deliverables : (CHECKLISTS[r.type] || []).map(function () { return false; }));
    var done = list.filter(Boolean).length;
    var pct = list.length ? Math.round(done / list.length * 100) : 0;
    var checks = list.map(function (on, i) {
      var label = (CHECKLISTS[r.type] || [])[i] || 'Task ' + (i + 1);
      return '<li><label class="check"><input type="checkbox" data-check="' + i + '"' + (on ? ' checked' : '') + '>' +
        '<span class="box"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l2.6 2.5L10 3.5"/></svg></span>' +
        '<span>' + esc(label) + '</span></label></li>';
    }).join('');

    var credits = (r.credits || []).length
      ? '<ul class="credits">' + r.credits.map(function (c) {
          return '<li><span>' + esc(c.role) + '</span><span>' + esc(c.name) + '</span></li>';
        }).join('') + '</ul>'
      : '<p class="dw-count">No credits added yet.</p>';

    var html = '' +
      '<div class="dw-hero">' + coverArt(r, 'hero') +
        '<button class="iconbtn dw-close" type="button" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button>' +
      '</div>' +
      '<div class="dw-head">' +
        '<p class="dw-kind">' + (r.type === 'film' ? 'Film' : 'Music') + ' · ' + esc(r.format || '') + '</p>' +
        '<h2 class="dw-title" id="drawerTitle">' + esc(r.title) + '</h2>' +
        '<div class="dw-meta">' +
          '<span>' + statusLabel(r.status) + '</span><span class="dot"></span>' +
          '<span>' + fmtDate(r.date) + ', ' + esc(relative(r.date)) + '</span><span class="dot"></span>' +
          '<span>' + done + ' of ' + list.length + ' deliverables</span>' +
        '</div>' +
      '</div>' +
      '<div class="dw-body">' +
        '<section class="dw-sec" style="border-top:0;padding-top:6px">' +
          '<div class="dw-sec-head"><span class="dw-label">Status</span><span class="dw-count">' + (idx + 1) + ' of 5</span></div>' +
          '<div class="steps">' + steps + '</div>' +
          '<div class="dw-date"><span>Release date</span><input type="date" value="' + esc(r.date) + '" data-date aria-label="Release date"></div>' +
        '</section>' +
        '<section class="dw-sec">' +
          '<div class="dw-sec-head"><span class="dw-label">Deliverables</span><span class="dw-count" data-progress-label>' + done + '/' + list.length + '</span></div>' +
          '<div class="progress"><i style="width:' + pct + '%" data-progress-bar></i></div>' +
          '<ul class="checklist">' + checks + '</ul>' +
        '</section>' +
        '<section class="dw-sec">' +
          '<div class="dw-sec-head"><span class="dw-label">Credits</span></div>' + credits +
        '</section>' +
        '<section class="dw-sec">' +
          '<div class="dw-sec-head"><span class="dw-label">Links</span></div>' +
          '<div class="linkrows">' +
            '<div class="linkrow"><label for="linkListen">Listen</label><input id="linkListen" type="url" data-link="listen" placeholder="Paste a streaming link" value="' + esc(r.links && r.links.listen || '') + '"></div>' +
            '<div class="linkrow"><label for="linkWatch">Watch</label><input id="linkWatch" type="url" data-link="watch" placeholder="Paste a video link" value="' + esc(r.links && r.links.watch || '') + '"></div>' +
          '</div>' +
        '</section>' +
        '<section class="dw-sec">' +
          '<div class="dw-sec-head"><span class="dw-label">Notes</span></div>' +
          '<textarea class="dw-notes" data-notes placeholder="Anything the next person needs to know">' + esc(r.notes || '') + '</textarea>' +
        '</section>' +
        '<section class="dw-sec">' +
          '<div class="dw-sec-head"><span class="dw-label">Danger zone</span></div>' +
          '<button class="btn btn-danger" type="button" data-delete>Delete release</button>' +
        '</section>' +
      '</div>';

    $('#drawer').innerHTML = '<div class="drawer-in">' + html + '</div>';
  }

  /* ---------- toasts ---------- */
  function toast(message, actionLabel, actionFn) {
    var wrap = $('#toasts');
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<p>' + esc(message) + '</p>' + (actionLabel ? '<button type="button">' + esc(actionLabel) + '</button>' : '');
    wrap.appendChild(el);
    var timer = setTimeout(dismiss, 6500);
    function dismiss() {
      clearTimeout(timer);
      el.classList.add('out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }
    if (actionLabel) {
      $('button', el).addEventListener('click', function () {
        dismiss();
        if (actionFn) actionFn();
      });
    }
    return el;
  }

  /* ---------- status change ---------- */
  function setStatus(r, status) {
    var before = r.status;
    if (before === status) return;
    r.status = status;
    save();
    render();
    if (state.openId === r.id) renderDrawer(r);
    toast(r.title + ' moved to ' + statusLabel(status), 'Undo', function () {
      r.status = before;
      save();
      render();
      if (state.openId === r.id) renderDrawer(r);
    });
  }

  /* ---------- modal ---------- */
  var newType = 'music';

  function openModal() {
    lastFocus = document.activeElement;
    var m = $('#modal');
    m.hidden = false;
    requestAnimationFrame(function () { m.classList.add('is-open'); });
    $('#fTitle').value = '';
    $('#fFormat').value = '';
    $('#fDate').value = new Date(today().getTime() + 21 * 86400000).toISOString().slice(0, 10);
    $('#fStatus').value = 'idea';
    newType = 'music';
    $all('#fType .seg').forEach(function (b) { b.classList.toggle('is-on', b.dataset.type === 'music'); });
    document.body.style.overflow = 'hidden';
    setTimeout(function () { $('#fTitle').focus(); }, 60);
  }

  function closeModal() {
    var m = $('#modal');
    m.classList.remove('is-open');
    setTimeout(function () { m.hidden = true; }, 200);
    document.body.style.overflow = state.openId ? 'hidden' : '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- palette ---------- */
  var paletteCursor = 0;
  var paletteItems = [];

  function paletteActions() {
    return [
      { label: 'New release', meta: 'n', run: openModal },
      { label: state.view === 'list' ? 'Switch to schedule' : 'Switch to list', meta: '', run: function () { setView(state.view === 'list' ? 'schedule' : 'list'); } },
      { label: 'Export releases as CSV', meta: '', run: exportCsv },
      { label: 'Export releases as JSON', meta: '', run: exportJson },
      { label: 'Reset sample data', meta: '', run: resetData }
    ];
  }

  function openPalette() {
    var p = $('#palette');
    p.hidden = false;
    requestAnimationFrame(function () { p.classList.add('is-open'); });
    $('#paletteInput').value = '';
    renderPalette('');
    setTimeout(function () { $('#paletteInput').focus(); }, 40);
  }

  function closePalette() {
    var p = $('#palette');
    p.classList.remove('is-open');
    setTimeout(function () { p.hidden = true; }, 180);
  }

  function renderPalette(q) {
    var query = q.trim().toLowerCase();
    var rels = state.releases.filter(function (r) {
      if (!query) return true;
      return (r.title + ' ' + r.format + ' ' + (r.credits || []).map(function (c) { return c.name; }).join(' ')).toLowerCase().indexOf(query) > -1;
    }).slice(0, 6);
    var acts = paletteActions().filter(function (a) {
      return !query || a.label.toLowerCase().indexOf(query) > -1;
    }).slice(0, 4);

    paletteItems = [];
    var html = '';
    if (rels.length) {
      html += '<li class="pgroup">Releases</li>';
      rels.forEach(function (r) {
        paletteItems.push({ type: 'release', id: r.id });
        html += '<li role="option"><button type="button" data-pal="' + (paletteItems.length - 1) + '">' +
          '<span class="part">' + coverArt(r) + '</span>' +
          '<span>' + esc(r.title) + '</span>' +
          '<span class="pmeta">' + statusLabel(r.status) + ' · ' + fmtDate(r.date) + '</span></button></li>';
      });
    }
    if (acts.length) {
      html += '<li class="pgroup">Actions</li>';
      acts.forEach(function (a) {
        paletteItems.push({ type: 'action', run: a.run });
        html += '<li role="option"><button type="button" data-pal="' + (paletteItems.length - 1) + '">' +
          '<span>' + esc(a.label) + '</span>' +
          (a.meta ? '<span class="pmeta">' + esc(a.meta) + '</span>' : '') + '</button></li>';
      });
    }
    if (!paletteItems.length) html = '<li class="pnone">No matches. Try a title or an action.</li>';
    $('#paletteList').innerHTML = html;
    paletteCursor = 0;
    paintPaletteCursor();
  }

  function paintPaletteCursor() {
    $all('#paletteList button').forEach(function (b, i) {
      b.classList.toggle('is-cursor', i === paletteCursor);
    });
    var cur = $('#paletteList button.is-cursor');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
  }

  function runPaletteItem(i) {
    var item = paletteItems[i];
    if (!item) return;
    closePalette();
    if (item.type === 'release') openDrawer(item.id);
    else item.run();
  }

  /* ---------- export ---------- */
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'text/plain' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function exportCsv() {
    var head = ['title', 'type', 'format', 'status', 'date', 'deliverables_done', 'deliverables_total', 'notes'];
    var rows = state.releases.map(function (r) {
      return [r.title, r.type, r.format, r.status, r.date, doneCount(r), totalCount(r), (r.notes || '').replace(/\s+/g, ' ')]
        .map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(',');
    });
    download('slate-releases.csv', [head.join(',')].concat(rows).join('\n'), 'text/csv');
    toast('CSV exported');
  }

  function exportJson() {
    download('slate-releases.json', JSON.stringify(state.releases, null, 2), 'application/json');
    toast('JSON exported');
  }

  function resetData() {
    var before = JSON.stringify(state.releases);
    state.releases = seedData();
    save();
    render();
    toast('Sample data restored', 'Undo', function () {
      state.releases = JSON.parse(before);
      save();
      render();
    });
  }

  /* ---------- view ---------- */
  function setView(view) {
    state.view = view;
    $all('.viewswitch-btn').forEach(function (b) {
      var on = b.dataset.view === view;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    render();
  }

  function clearFilters() {
    state.type = 'all';
    state.status = 'all';
    state.q = '';
    $('#searchInput').value = '';
    $all('#typeFilter .seg').forEach(function (b) { b.classList.toggle('is-on', b.dataset.type === 'all'); });
    $all('#statusFilter .chip').forEach(function (b) { b.classList.toggle('is-on', b.dataset.status === 'all'); b.setAttribute('aria-pressed', b.dataset.status === 'all' ? 'true' : 'false'); });
    render();
  }

  /* ---------- wiring ---------- */
  function buildStatusChips() {
    var wrap = $('#statusFilter');
    wrap.innerHTML = '<button class="chip is-on" data-status="all" type="button" aria-pressed="true">All statuses</button>' +
      STATUSES.map(function (s) { return '<button class="chip" data-status="' + s.id + '" type="button" aria-pressed="false">' + s.label + '</button>'; }).join('');
  }

  function moveCursor(delta) {
    var rows = $all('#listView .row');
    if (!rows.length) return;
    state.cursor = Math.max(0, Math.min(rows.length - 1, state.cursor + delta));
    rows.forEach(function (r, i) { r.classList.toggle('is-cursor', i === state.cursor); });
    rows[state.cursor].scrollIntoView({ block: 'nearest' });
  }

  function wire() {
    $all('.viewswitch-btn').forEach(function (b) {
      b.addEventListener('click', function () { setView(b.dataset.view); });
    });

    $('#typeFilter').addEventListener('click', function (e) {
      var b = e.target.closest('.seg');
      if (!b) return;
      state.type = b.dataset.type;
      $all('#typeFilter .seg').forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      render();
    });

    $('#statusFilter').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.status = b.dataset.status;
      $all('#statusFilter .chip').forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      render();
    });

    var t = null;
    $('#searchInput').addEventListener('input', function (e) {
      clearTimeout(t);
      var v = e.target.value;
      t = setTimeout(function () { state.q = v; state.cursor = -1; render(); }, 110);
    });

    $('#sortSelect').addEventListener('change', function (e) {
      state.sort = e.target.value;
      render();
    });

    $('#clearFilters').addEventListener('click', clearFilters);
    $('#resetBtn').addEventListener('click', resetData);

    $('#newBtn').addEventListener('click', openModal);
    $('#searchBtn').addEventListener('click', openPalette);

    $('#modalClose').addEventListener('click', closeModal);
    $('#modalCancel').addEventListener('click', closeModal);
    $('#fType').addEventListener('click', function (e) {
      var b = e.target.closest('.seg');
      if (!b) return;
      newType = b.dataset.type;
      $all('#fType .seg').forEach(function (x) { x.classList.toggle('is-on', x === b); });
    });

    $('#newForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var title = $('#fTitle').value.trim();
      if (!title) { $('#fTitle').focus(); return; }
      var date = $('#fDate').value || new Date().toISOString().slice(0, 10);
      var r = {
        id: slug(title) + '-' + Math.random().toString(36).slice(2, 6),
        title: title,
        type: newType,
        format: $('#fFormat').value.trim() || (newType === 'film' ? 'Film' : 'Single'),
        status: $('#fStatus').value,
        date: date,
        credits: [],
        deliverables: (CHECKLISTS[newType] || []).map(function () { return false; }),
        links: { listen: '', watch: '' },
        notes: ''
      };
      state.releases.push(r);
      save();
      closeModal();
      clearFilters();
      render();
      toast(title + ' added', 'Open', function () { openDrawer(r.id); });
    });

    $('#scrim').addEventListener('click', closeDrawer);

    $('#drawer').addEventListener('click', function (e) {
      if (e.target.closest('.dw-close')) { closeDrawer(); return; }
      var step = e.target.closest('[data-step]');
      if (step) { setStatus(byId(state.openId), step.dataset.step); return; }
      if (e.target.closest('[data-delete]')) {
        var r = byId(state.openId);
        if (!r) return;
        var index = state.releases.indexOf(r);
        state.releases.splice(index, 1);
        save();
        closeDrawer();
        render();
        toast(r.title + ' deleted', 'Undo', function () {
          state.releases.splice(index, 0, r);
          save();
          render();
        });
      }
    });

    $('#drawer').addEventListener('change', function (e) {
      var r = byId(state.openId);
      if (!r) return;
      var check = e.target.closest('[data-check]');
      if (check) {
        r.deliverables[Number(check.dataset.check)] = check.checked;
        save();
        var done = doneCount(r), total = totalCount(r);
        var bar = $('[data-progress-bar]', $('#drawer'));
        var label = $('[data-progress-label]', $('#drawer'));
        if (bar) bar.style.width = (total ? Math.round(done / total * 100) : 0) + '%';
        if (label) label.textContent = done + '/' + total;
        render();
        return;
      }
      if (e.target.matches('[data-date]')) {
        r.date = e.target.value;
        save();
        render();
        renderDrawer(r);
        return;
      }
      if (e.target.matches('[data-link]')) {
        r.links = r.links || {};
        r.links[e.target.dataset.link] = e.target.value.trim();
        save();
        toast('Link saved');
      }
    });

    var notesTimer = null;
    $('#drawer').addEventListener('input', function (e) {
      if (!e.target.matches('[data-notes]')) return;
      var r = byId(state.openId);
      if (!r) return;
      clearTimeout(notesTimer);
      var v = e.target.value;
      notesTimer = setTimeout(function () { r.notes = v; save(); }, 400);
    });

    $('#palette').addEventListener('click', function (e) {
      if (e.target === $('#palette')) { closePalette(); return; }
      var b = e.target.closest('[data-pal]');
      if (b) runPaletteItem(Number(b.dataset.pal));
    });

    $('#paletteInput').addEventListener('input', function (e) { renderPalette(e.target.value); });

    $('#modal').addEventListener('click', function (e) {
      if (e.target === $('#modal')) closeModal();
    });

    document.addEventListener('keydown', function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if ($('#palette').hidden) openPalette(); else closePalette();
        return;
      }
      if (e.key === 'Escape') {
        if (!$('#palette').hidden) { closePalette(); return; }
        if (!$('#modal').hidden) { closeModal(); return; }
        if (!$('#drawer').hidden) { closeDrawer(); return; }
        return;
      }
      if ($('#palette').hidden === false) {
        if (e.key === 'ArrowDown') { e.preventDefault(); paletteCursor = Math.min(paletteItems.length - 1, paletteCursor + 1); paintPaletteCursor(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); paletteCursor = Math.max(0, paletteCursor - 1); paintPaletteCursor(); }
        if (e.key === 'Enter') { e.preventDefault(); runPaletteItem(paletteCursor); }
        return;
      }
      if (!$('#drawer').hidden && e.key === 'Tab') {
        var focusables = $all('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])', $('#drawer')).filter(function (el) {
          return el.offsetParent !== null && !el.disabled;
        });
        if (focusables.length) {
          var first = focusables[0], last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
      if (typing) return;
      if (e.key === '/') { e.preventDefault(); $('#searchInput').focus(); return; }
      if (e.key.toLowerCase() === 'n') { e.preventDefault(); openModal(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); moveCursor(1); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); moveCursor(-1); return; }
      if (e.key === 'Enter' && state.cursor > -1) {
        var rows = $all('#listView .row');
        if (rows[state.cursor]) { e.preventDefault(); openDrawer(rows[state.cursor].dataset.id); }
      }
    });

    $('#listView').addEventListener('click', function (e) {
      var row = e.target.closest('.row');
      if (row) openDrawer(row.dataset.id);
    });
    $('#scheduleView').addEventListener('click', function (e) {
      var row = e.target.closest('.sched-item');
      if (row) openDrawer(row.dataset.id);
    });
  }

  /* ---------- routing ---------- */
  function handleHash() {
    var h = location.hash || '';
    if (h.indexOf('#r/') === 0) {
      var id = decodeURIComponent(h.slice(3));
      if (byId(id)) { openDrawer(id, true); return; }
    }
    if (h === '#/schedule') { setView('schedule'); return; }
    if (!$('#drawer').hidden) closeDrawer();
  }

  /* ---------- init ---------- */
  function init() {
    load();
    buildStatusChips();
    $('#fStatus').innerHTML = STATUSES.map(function (s) {
      return '<option value="' + s.id + '">' + s.label + '</option>';
    }).join('');
    wire();
    render();
    if (navigator.platform && /Mac/i.test(navigator.platform)) $('#kbdHint').textContent = '⌘K';
    else $('#kbdHint').textContent = 'Ctrl K';
    window.addEventListener('hashchange', handleHash);
    handleHash();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
