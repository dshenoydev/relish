/*! DashOpens 1.0.0 - the kit "opens" engine. Everything opens: terms, phrases, concepts, images, numbers.
    Plain ES2018, no framework. Spec: docs/OPENS.md. Owner: dashboard-on-dashboards. */
(function (global) {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';
  var VERSION = '1.0.0';
  var SKIP = 'a,button,h1,code,pre,kbd,samp,input,textarea,select,option,script,style,noscript,template,title,desc,' +
    '[data-opens-skip],.opn,.opn-layer,.opn-imgbox,[data-opens-number],[data-opens-image],' +
    '[contenteditable=""],[contenteditable="true"]';
  var GREEK = { alpha: '\u03b1', beta: '\u03b2', gamma: '\u03b3', delta: '\u03b4', epsilon: '\u03b5', zeta: '\u03b6',
    eta: '\u03b7', theta: '\u03b8', iota: '\u03b9', kappa: '\u03ba', lambda: '\u03bb', mu: '\u03bc', nu: '\u03bd',
    xi: '\u03be', omicron: '\u03bf', pi: '\u03c0', rho: '\u03c1', sigma: '\u03c3', tau: '\u03c4', upsilon: '\u03c5',
    phi: '\u03c6', chi: '\u03c7', psi: '\u03c8', omega: '\u03c9' };
  var GREEK_REV = {};
  Object.keys(GREEK).forEach(function (k) { GREEK_REV[GREEK[k]] = k; });
  var SEP = '[\\s\\u00a0\\-\\u2010-\\u2013]+';
  var BEFORE = '(?<![\\p{L}\\p{N}])', AFTER = '(?![\\p{L}\\p{N}])';
  var PREMARK = /\[\[([^\]|]+?)(?:\|([^\]]+?))?\]\]/g;
  var LABELS = { why: 'Why it matters here', how: 'How it works', means: 'What it means here',
    evidence: 'How we know', disagree: 'Who disagrees, and why' };
  var KIND_LABEL = { term: 'Term', phrase: 'Phrase', concept: 'Concept', number: 'Number', image: 'Picture',
    person: 'Person', place: 'Place' };
  var MARK_KINDS = { term: 1, phrase: 1, concept: 1, number: 1, person: 1, place: 1 };

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }
  function warn() {
    if (global.console && console.warn) console.warn.apply(console, ['[DashOpens]'].concat([].slice.call(arguments)));
  }
  function h(tag, cls, text, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (attrs) for (var k in attrs) if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]);
    return e;
  }
  function sv(tag, attrs, text) {
    var e = document.createElementNS(SVGNS, tag);
    if (attrs) for (var k in attrs) if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function plural(a) {
    if (!/[A-Za-z]$/.test(a)) return esc(a);
    if (/[^aeiouAEIOU]y$/.test(a)) return esc(a.slice(0, -1)) + '(?:y|ies)';
    return esc(a) + '(?:e?s)?';
  }
  function tokenAlts(tok, last) {
    var low = tok.toLowerCase(), alts = [tok];
    if (GREEK[low]) alts.push(GREEK[low]);
    if (GREEK_REV[low]) alts.push(GREEK_REV[low]);
    return alts.map(function (a) { return last ? plural(a) : esc(a); }).join('|');
  }
  function namePattern(name) {
    var toks = name.trim().split(/[\s\-\u2010-\u2013]+/).filter(Boolean);
    if (!toks.length) return null;
    return toks.map(function (t, i) { return '(?:' + tokenAlts(t, i === toks.length - 1) + ')'; }).join(SEP);
  }
  function isShortForm(name) {
    var letters = name.replace(/[^A-Za-z0-9\u0370-\u03ff]/g, '');
    return letters.length <= 4 && /[A-Z0-9]/.test(name);
  }
  function clip(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '\u2026' : s; }

  function init(opts) {
    opts = opts || {};
    var skipSel = opts.skip ? SKIP + ',' + opts.skip : SKIP;
    var entries = {}, order = [], data = null, base = 'opens/cards/';
    var cache = {}, pending = {}, failed = {};
    var ciRe = null, csRe = null, ciOwn = [], csOwn = [];
    var rootEl = null, observer = null, timer = null, pendingRoots = [];
    var ready = false, destroyed = false, queue = [];
    var stack = [], opener = null, firstId = null, token = 0, layer = null, ui = {};
    var mql = global.matchMedia ? global.matchMedia('(max-width: 699px)') : { matches: false };
    var listeners = [];
    function on(t, ev, fn, cap) { t.addEventListener(ev, fn, cap); listeners.push([t, ev, fn, cap]); }

    /* ---------- data ---------- */
    function setData(d) {
      data = d || {};
      base = data.base || 'opens/cards/';
      if (!/\/$/.test(base)) base += '/';
      entries = {}; order = [];
      (data.index || []).forEach(addEntry);
      var cards = data.cards || {};
      Object.keys(cards).forEach(function (id) {
        var c = cards[id]; if (!c.id) c.id = id;
        if (!entries[id]) addEntry(c);
      });
      buildMatchers();
    }
    function addEntry(e) {
      if (!e || !e.id) return;
      entries[e.id] = { id: e.id, kind: e.kind || 'term', term: e.term || e.id, aliases: e.aliases || [],
        line: e.line || '', scope: e.scope || '', basic: !!e.basic };
      order.push(e.id);
    }
    function buildMatchers() {
      var ci = [], cs = [], seen = {};
      order.forEach(function (id) {
        var e = entries[id];
        if (e.kind === 'image') return;
        [e.term].concat(e.aliases || []).forEach(function (name) {
          if (!name || String(name).trim().length < 2) return;
          name = String(name);
          var short = isShortForm(name), key = (short ? 'S:' : 'I:') + name.toLowerCase().replace(/[\s\-]+/g, ' ');
          if (seen[key]) return; seen[key] = 1;
          var pat = namePattern(name); if (!pat) return;
          (short ? cs : ci).push({ pat: pat, id: id, len: name.length });
        });
      });
      function comp(list, flags, own) {
        if (!list.length) return null;
        list.sort(function (a, b) { return b.len - a.len; });
        own.length = 0;
        var src = BEFORE + '(?:' + list.map(function (x) { own.push(x.id); return '(' + x.pat + ')'; }).join('|') + ')' + AFTER;
        try { return new RegExp(src, flags); } catch (err) { warn('matcher failed to compile', err); return null; }
      }
      ciRe = comp(ci, 'giu', ciOwn);
      csRe = comp(cs, 'gu', csOwn);
    }
    function entryFor(id) { return entries[id] || null; }

    function loadCard(id) {
      if (cache[id]) return Promise.resolve(cache[id]);
      if (pending[id]) return pending[id];
      var idx = entries[id] || {};
      var inline = data && data.cards && data.cards[id];
      if (inline) { cache[id] = Object.assign({}, idx, inline); return Promise.resolve(cache[id]); }
      var url = base + encodeURIComponent(id) + '.json';
      pending[id] = fetch(url).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (c) {
        cache[id] = Object.assign({}, idx, c); return cache[id];
      }).catch(function (err) {
        failed[id] = 1; warn('card not loaded:', id, err && err.message);
        cache[id] = entries[id] ? Object.assign({}, idx, { partial: true }) : null;
        return cache[id];
      });
      return pending[id];
    }

    /* ---------- matching ---------- */
    function scopeOk(e, ctx) {
      if (!e.scope) return true;
      try { return !!(ctx && ctx.closest && ctx.closest(e.scope)); } catch (err) { return true; }
    }
    function runRe(re, own, text, ctx, exclude, out) {
      if (!re) return;
      re.lastIndex = 0;
      var m;
      while ((m = re.exec(text))) {
        if (!m[0].length) { re.lastIndex++; continue; }
        var gi = -1;
        for (var i = 1; i < m.length; i++) if (m[i] !== undefined) { gi = i - 1; break; }
        if (gi < 0) continue;
        var id = own[gi], e = entries[id];
        if (id === exclude || !e || !scopeOk(e, ctx)) continue;
        out.push({ s: m.index, e: m.index + m[0].length, id: id, kind: e.kind, text: m[0] });
      }
    }
    function findMatches(text, ctx, exclude) {
      var res = [], pre = [], m;
      PREMARK.lastIndex = 0;
      while ((m = PREMARK.exec(text))) {
        var pid = m[1].trim(), pe = entries[pid];
        pre.push({ s: m.index, e: m.index + m[0].length, id: pid, kind: pe ? pe.kind : 'term',
          text: m[2] ? m[2].trim() : (pe ? pe.term : pid), plain: pid === exclude, pre: true });
      }
      var cand = [];
      if (text.length > 1) { runRe(ciRe, ciOwn, text, ctx, exclude, cand); runRe(csRe, csOwn, text, ctx, exclude, cand); }
      cand = cand.filter(function (c) {
        return !pre.some(function (p) { return c.s < p.e && c.e > p.s; });
      });
      cand.sort(function (a, b) { return (b.e - b.s) - (a.e - a.s) || a.s - b.s; });
      var acc = pre.slice();
      cand.forEach(function (c) {
        if (!acc.some(function (a) { return c.s < a.e && c.e > a.s; })) acc.push(c);
      });
      acc.sort(function (a, b) { return a.s - b.s; });
      return acc;
    }

    /* ---------- marking ---------- */
    function markEl(svg, id, kind, text) {
      var k = MARK_KINDS[kind] ? kind : 'term';
      var s = svg ? sv('tspan') : document.createElement('span');
      s.setAttribute('class', 'opn opn-' + k);
      s.setAttribute('role', 'button'); s.setAttribute('tabindex', '0');
      s.setAttribute('data-opens', id); s.setAttribute('aria-haspopup', 'dialog');
      var e = entries[id];
      if (e && e.line) s.setAttribute('title', clip(e.line, 140));
      s.textContent = text;
      return s;
    }
    function collect(root, card) {
      var nodes = [];
      var tw = document.createTreeWalker(root, 5, {
        acceptNode: function (n) {
          if (n.nodeType === 1) {
            if (n.matches && n.matches(skipSel)) return 2; // reject subtree
            return 3; // skip, descend
          }
          if (!/\S/.test(n.nodeValue)) return 2;
          var p = n.parentNode;
          if (p && p.namespaceURI === SVGNS && !(p.closest && p.closest('text'))) return 2;
          return 1;
        }
      });
      var n; while ((n = tw.nextNode())) nodes.push(n);
      return nodes;
    }
    function scanNode(root, o) {
      o = o || {};
      if (!ready || destroyed || !root || root.nodeType !== 1) return 0;
      if (!o.card && root.closest && root.closest(skipSel) && !root.matches('[data-opens-image],[data-opens-number]')) return 0;
      var made = 0;
      var nodes = (o.card || !root.matches(skipSel)) ? collect(root, o.card) : [];
      nodes.forEach(function (node) {
        var text = node.nodeValue, ctx = node.parentNode;
        var ms = findMatches(text, ctx, o.exclude);
        if (!ms.length) return;
        var svg = ctx.namespaceURI === SVGNS, frag = document.createDocumentFragment(), pos = 0;
        ms.forEach(function (m) {
          if (m.s > pos) frag.appendChild(document.createTextNode(text.slice(pos, m.s)));
          if (m.plain) frag.appendChild(document.createTextNode(m.text));
          else { frag.appendChild(markEl(svg, m.id, m.kind, m.pre ? m.text : text.slice(m.s, m.e))); made++; }
          pos = m.e;
        });
        if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
        ctx.replaceChild(frag, node);
      });
      if (!o.card) { made += scanNumbers(root); scanImages(root); }
      return made;
    }
    function within(root, sel) {
      var list = [].slice.call(root.querySelectorAll(sel));
      if (root.matches && root.matches(sel)) list.unshift(root);
      return list;
    }
    function scanNumbers(root) {
      var c = 0;
      within(root, '[data-opens-number]:not(.opn)').forEach(function (n) {
        var id = n.getAttribute('data-opens-number');
        n.classList.add('opn', 'opn-number');
        n.setAttribute('role', 'button'); n.setAttribute('tabindex', '0');
        n.setAttribute('data-opens', id); n.setAttribute('aria-haspopup', 'dialog');
        c++;
      });
      return c;
    }
    function scanImages(root) {
      within(root, '[data-opens-image]:not([data-opens-ready])').forEach(function (w) {
        var id = w.getAttribute('data-opens-image');
        var pic = w.matches('img,svg,picture') ? w : w.querySelector('picture,img,svg');
        if (!pic) return;
        w.setAttribute('data-opens-ready', '1');
        var box = h('span', 'opn-imgbox opn opn-image');
        pic.parentNode.insertBefore(box, pic); box.appendChild(pic);
        box.setAttribute('role', 'button'); box.setAttribute('tabindex', '0');
        box.setAttribute('data-opens', id); box.setAttribute('aria-haspopup', 'dialog');
        var alt = pic.getAttribute('alt') || w.getAttribute('aria-label') || '';
        box.setAttribute('aria-label', (alt ? alt + ' - ' : '') + 'open details');
        loadCard(id).then(function (card) {
          var parts = card && card.picture && card.picture.parts;
          if (parts && parts.length && !destroyed) {
            box.removeAttribute('role'); box.removeAttribute('tabindex'); box.removeAttribute('aria-label');
            box.removeAttribute('aria-haspopup'); box.removeAttribute('data-opens');
            box.classList.remove('opn'); box.classList.add('opn-hasparts');
            addParts(box, id, card, alt);
          }
        });
      });
    }
    function addParts(box, id, card, alt) {
      var ov = h('span', 'opn-parts');
      card.picture.parts.forEach(function (p) {
        var b = h('button', 'opn-part', null, { type: 'button', 'data-opens': p.card || id,
          'aria-label': p.label + ' - open details' });
        b.style.left = (p.x * 100) + '%'; b.style.top = (p.y * 100) + '%';
        b.style.width = (p.w * 100) + '%'; b.style.height = (p.h * 100) + '%';
        b.appendChild(h('span', 'opn-part-label', p.label));
        ov.appendChild(b);
      });
      var info = h('button', 'opn-part opn-info', 'i', { type: 'button', 'data-opens': id,
        'aria-label': 'About this picture' + (alt ? ': ' + alt : '') });
      ov.appendChild(info);
      box.appendChild(ov);
    }

    /* ---------- card UI ---------- */
    function mkLayer() {
      layer = h('div', 'opn-layer'); layer.hidden = true;
      var bd = h('div', 'opn-backdrop');
      var card = h('section', 'opn-card', null, { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'opn-title', tabindex: '-1' });
      var head = h('header', 'opn-head');
      var back = h('button', 'opn-back', '\u2190 Back', { type: 'button' });
      var trail = h('nav', 'opn-trail', null, { 'aria-label': 'Trail of opened cards' });
      var close = h('button', 'opn-close', '\u00d7', { type: 'button', 'aria-label': 'Close' });
      head.appendChild(back); head.appendChild(trail); head.appendChild(close);
      var body = h('div', 'opn-body');
      var kind = h('p', 'opn-kind');
      var title = h('h2', 'opn-title', null, { id: 'opn-title', tabindex: '-1' });
      var content = h('div', 'opn-content');
      body.appendChild(kind); body.appendChild(title); body.appendChild(content);
      card.appendChild(head); card.appendChild(body);
      var status = h('div', 'opn-sr', null, { role: 'status', 'aria-live': 'polite' });
      layer.appendChild(bd); layer.appendChild(card); layer.appendChild(status);
      document.body.appendChild(layer);
      ui = { bd: bd, card: card, back: back, trail: trail, close: close, kind: kind, title: title, content: content, status: status };
      on(back, 'click', function () { api.back(); });
      on(close, 'click', function () { api.close(); });
      on(bd, 'click', function () { if (mql.matches) api.close(); });
    }
    function announce(msg) { ui.status.textContent = ''; setTimeout(function () { if (ui.status) ui.status.textContent = msg; }, 30); }
    function lock(on_) { document.documentElement.classList.toggle('opn-lock', !!on_ && mql.matches); }
    function labelOf(id) { var e = entries[id]; return e ? e.term : id; }

    function setTrail() {
      ui.trail.textContent = '';
      if (stack.length > 1) stack.forEach(function (id, i) {
        if (i) ui.trail.appendChild(h('span', 'opn-sep', '\u203a', { 'aria-hidden': 'true' }));
        if (i === stack.length - 1) ui.trail.appendChild(h('span', 'opn-crumb opn-here', clip(labelOf(id), 22), { 'aria-current': 'step' }));
        else {
          var b = h('button', 'opn-crumb', clip(labelOf(id), 22), { type: 'button' });
          (function (n) { b.addEventListener('click', function () { stack.length = n + 1; render('Back to'); }); })(i);
          ui.trail.appendChild(b);
        }
      });
      ui.back.hidden = stack.length < 2;
    }
    function field(parent, label, text, id) {
      if (!text) return;
      var s = h('div', 'opn-sec');
      s.appendChild(h('h3', 'opn-lab', label));
      var p = h('p', 'opn-txt', text); s.appendChild(p); parent.appendChild(s);
      scanNode(p, { card: true, exclude: id });
    }
    function chipBtn(id) { return h('button', 'opn-chipbtn', labelOf(id), { type: 'button', 'data-opens': id }); }
    function linkRow(parent, label, ids, id) {
      ids = (ids || []).filter(function (x) { return x && x !== id; });
      if (!ids.length) return;
      var s = h('div', 'opn-sec'); s.appendChild(h('h3', 'opn-lab', label));
      var row = h('div', 'opn-chips');
      ids.forEach(function (x) {
        if (/^(#|\/|https?:)/.test(x)) { var a = h('a', 'opn-chipbtn', x.replace(/^https?:\/\//, ''), { href: x }); row.appendChild(a); }
        else row.appendChild(chipBtn(x));
      });
      s.appendChild(row); parent.appendChild(s);
    }
    function picture(parent, card, id) {
      var p = card.picture; if (!p) return;
      var src = p.src || (p.svg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(p.svg) : '');
      if (!src) return;
      var fig = h('figure', 'opn-fig');
      var box = h('span', 'opn-imgbox opn-imgbox-card');
      var img = h('img', null, null, { src: src, alt: p.alt || card.term || '' });
      box.appendChild(img);
      if (p.parts && p.parts.length) {
        var ov = h('span', 'opn-parts');
        p.parts.forEach(function (pt) {
          var b = h('button', 'opn-part', null, { type: 'button', 'data-opens': pt.card || id, 'aria-label': pt.label + ' - open details' });
          b.style.left = (pt.x * 100) + '%'; b.style.top = (pt.y * 100) + '%';
          b.style.width = (pt.w * 100) + '%'; b.style.height = (pt.h * 100) + '%';
          b.appendChild(h('span', 'opn-part-label', pt.label)); ov.appendChild(b);
        });
        box.appendChild(ov);
      }
      fig.appendChild(box);
      if (p.credit) fig.appendChild(h('figcaption', 'opn-credit', p.credit));
      parent.appendChild(fig);
    }
    function numberBlock(parent, card) {
      var n = card.number; if (!n) return;
      var box = h('div', 'opn-num');
      box.appendChild(h('div', 'opn-numval', String(n.value) + (n.unit ? ' ' + n.unit : '')));
      var dl = h('dl', 'opn-dl');
      function row(k, v) { if (v == null || v === '') return; dl.appendChild(h('dt', null, k)); dl.appendChild(h('dd', null, String(v))); }
      row('Measured by', n.measured); row('Sample (n)', n.n);
      if (n.source) {
        dl.appendChild(h('dt', null, 'Source'));
        var dd = h('dd');
        dd.appendChild(n.url ? h('a', null, n.source, { href: n.url, target: '_blank', rel: 'noopener' }) : document.createTextNode(n.source));
        if (n.read) dd.appendChild(readChip(n.read));
        dl.appendChild(dd);
      } else if (n.read) { dl.appendChild(h('dt', null, 'Read method')); var d2 = h('dd'); d2.appendChild(readChip(n.read)); dl.appendChild(d2); }
      box.appendChild(dl); parent.appendChild(box);
    }
    function readChip(r) {
      return h('span', 'opn-chip opn-read-' + String(r).toLowerCase().replace(/\s+/g, '-'), String(r) + (/read$/i.test(r) ? '' : ' read'));
    }
    function sourcesBlock(parent, card) {
      var list = card.sources; if (!list || !list.length) return;
      var s = h('div', 'opn-sec'); s.appendChild(h('h3', 'opn-lab', 'Sources'));
      var ul = h('ul', 'opn-src');
      list.forEach(function (x) {
        var li = h('li');
        li.appendChild(x.url ? h('a', null, x.label || x.url, { href: x.url, target: '_blank', rel: 'noopener' }) : h('span', null, x.label || ''));
        if (x.read) li.appendChild(readChip(x.read));
        ul.appendChild(li);
      });
      s.appendChild(ul); parent.appendChild(s);
    }
    function conceptMap(parent, card, id) {
      var mem = (card.members || []).filter(function (m) { return m && m !== id; });
      if (!mem.length) return;
      var n = mem.length, W = 320, H, cx = 160, cy, pos = [], nw, nh = 44;
      if (n <= 6) { H = 250; cy = 125; nw = 96;
        mem.forEach(function (m, i) { var a = (-90 + 360 * i / n) * Math.PI / 180; pos.push([cx + 118 * Math.cos(a), cy + 84 * Math.sin(a)]); });
      } else { nw = 140; cy = 32; H = 92 + Math.ceil(n / 2) * 56 + 10;
        mem.forEach(function (m, i) { pos.push([i % 2 ? 235 : 85, 104 + Math.floor(i / 2) * 56]); });
      }
      var wrap = h('div', 'opn-sec'); wrap.appendChild(h('h3', 'opn-lab', 'Map: where this idea shows up'));
      var svg = sv('svg', { 'class': 'opn-map', viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': 'Map of cards that use ' + (card.term || id) });
      pos.forEach(function (p) { svg.appendChild(sv('line', { x1: cx, y1: cy, x2: p[0], y2: p[1], 'class': 'opn-edge' })); });
      function label(g, txt, x, y) {
        var words = txt.split(/\s+/), l1 = txt, l2 = '';
        if (txt.length > 13 && words.length > 1) {
          var best = 1, bd = 99;
          for (var i = 1; i < words.length; i++) { var d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } }
          l1 = words.slice(0, best).join(' '); l2 = words.slice(best).join(' ');
        }
        var t = sv('text', { x: x, y: l2 ? y - 4 : y + 4, 'text-anchor': 'middle' });
        t.appendChild(sv('tspan', { x: x }, clip(l1, 15)));
        if (l2) t.appendChild(sv('tspan', { x: x, dy: 13 }, clip(l2, 15)));
        g.appendChild(t);
      }
      var cg = sv('g', { 'class': 'opn-node opn-center' });
      cg.appendChild(sv('rect', { x: cx - 56, y: cy - 22, width: 112, height: 44, rx: 22 }));
      label(cg, card.term || id, cx, cy); svg.appendChild(cg);
      mem.forEach(function (m, i) {
        var g = sv('g', { 'class': 'opn-node', role: 'button', tabindex: '0', 'data-opens': m, 'aria-label': 'Open ' + labelOf(m) });
        g.appendChild(sv('rect', { x: pos[i][0] - nw / 2, y: pos[i][1] - nh / 2, width: nw, height: nh, rx: 10 }));
        label(g, labelOf(m), pos[i][0], pos[i][1]);
        g.appendChild(sv('title', null, labelOf(m)));
        svg.appendChild(g);
      });
      wrap.appendChild(svg); parent.appendChild(wrap);
    }
    function draw(card, id) {
      var c = ui.content; c.textContent = '';
      if (!card) {
        ui.kind.textContent = ''; ui.title.textContent = labelOf(id);
        c.appendChild(h('p', 'opn-txt', 'This card could not be loaded. Check the connection and try again.'));
        var again = h('button', 'opn-chipbtn', 'Try again', { type: 'button' });
        again.addEventListener('click', function () { delete failed[id]; delete cache[id]; delete pending[id]; render(); });
        c.appendChild(again); return;
      }
      ui.kind.textContent = (KIND_LABEL[card.kind] || 'Card') + (card.basic ? ' \u00b7 basics' : '');
      ui.title.textContent = card.term || id;
      var line = h('p', 'opn-line', card.line || ''); c.appendChild(line);
      scanNode(line, { card: true, exclude: id });
      if (card.kind === 'concept' || (card.members && card.members.length)) conceptMap(c, card, id);
      picture(c, card, id);
      numberBlock(c, card);
      field(c, LABELS.means, card.means, id); field(c, LABELS.evidence, card.evidence, id);
      field(c, LABELS.disagree, card.disagree, id);
      field(c, LABELS.why, card.why, id); field(c, LABELS.how, card.how, id);
      if (card.partial) c.appendChild(h('p', 'opn-note', 'Only the short version is available right now.'));
      if (card.basic) c.appendChild(h('p', 'opn-note', 'A basic idea: the explanation stops here.'));
      sourcesBlock(c, card);
      linkRow(c, 'Related', card.links, id);
      linkRow(c, 'Also used in', card.where, id);
    }
    function render(verb) {
      var id = stack[stack.length - 1], tok = ++token;
      setTrail();
      var cached = cache[id] !== undefined;
      if (!cached) { ui.kind.textContent = ''; ui.title.textContent = labelOf(id); ui.content.textContent = ''; ui.content.appendChild(h('p', 'opn-txt opn-loading', 'Loading\u2026')); }
      return loadCard(id).then(function (card) {
        if (tok !== token || destroyed) return;
        draw(card, id); ui.card.scrollTop = 0; ui.card.querySelector('.opn-body').scrollTop = 0;
        try { ui.title.focus({ preventScroll: true }); } catch (e) { ui.title.focus(); }
        announce((verb || 'Opened') + ': ' + (card ? (card.term || id) : id) + (stack.length > 1 ? '. Level ' + stack.length : ''));
      });
    }
    function focusables() {
      return [].slice.call(ui.card.querySelectorAll('button,a[href],[role=button][tabindex],[tabindex="0"]')).filter(function (e) {
        return !e.hidden && (e.offsetParent !== null || e.namespaceURI === SVGNS);
      });
    }

    /* ---------- public actions ---------- */
    var api = {
      open: function (id, from) {
        if (destroyed || !ready) { queue.push(function () { api.open(id, from); }); return Promise.resolve(); }
        id = String(id);
        if (!layer) mkLayer();
        if (!stack.length) {
          opener = from || (document.activeElement !== document.body ? document.activeElement : null);
          firstId = id;
        }
        var i = stack.indexOf(id);
        if (i === stack.length - 1 && i >= 0) return Promise.resolve();
        if (i >= 0) stack.length = i + 1; else stack.push(id);
        layer.hidden = false; layer.classList.add('opn-open'); lock(true);
        return render();
      },
      back: function () {
        if (!stack.length) return;
        if (stack.length === 1) return api.close();
        stack.pop(); render('Back to');
      },
      close: function () {
        if (!stack.length) return;
        stack = []; token++;
        layer.hidden = true; layer.classList.remove('opn-open'); lock(false);
        announce('Closed');
        var tgt = opener;
        if (!tgt || !document.contains(tgt)) {
          var q = document.querySelectorAll('[data-opens="' + (firstId || '').replace(/"/g, '') + '"]');
          tgt = null;
          for (var i = 0; i < q.length; i++) if (!layer.contains(q[i])) { tgt = q[i]; break; }
        }
        opener = null;
        if (tgt && tgt.focus) { try { tgt.focus({ preventScroll: false }); } catch (e) { tgt.focus(); } }
      },
      scan: function (root) {
        var el = resolve(root) || rootEl;
        if (!el) return 0;
        if (!ready) { queue.push(function () { api.scan(el); }); return 0; }
        var n = scanNode(el); if (observer) observer.takeRecords();
        return n;
      },
      rescan: function () { return api.scan(rootEl); },
      destroy: function () {
        destroyed = true;
        if (observer) observer.disconnect();
        clearTimeout(timer);
        listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); });
        listeners = [];
        if (layer) { lock(false); layer.remove(); layer = null; }
        [].slice.call(document.querySelectorAll('.opn[data-opens]')).forEach(function (m) {
          if (m.hasAttribute('data-opens-number')) {
            ['role', 'tabindex', 'data-opens', 'aria-haspopup'].forEach(function (a) { m.removeAttribute(a); });
            m.classList.remove('opn', 'opn-number');
          } else if (m.classList.contains('opn-imgbox')) { /* leave pictures wrapped */ }
          else m.replaceWith(document.createTextNode(m.textContent));
        });
        if (rootEl) rootEl.normalize();
        if (global.DashOpens && global.DashOpens.instance === api) global.DashOpens.instance = null;
      },
      stats: function () {
        var marks = [].slice.call(document.querySelectorAll('.opn[data-opens],.opn-part[data-opens]')).filter(function (m) { return !layer || !layer.contains(m); });
        var kinds = {}, ids = {}, unresolved = {};
        marks.forEach(function (m) {
          var k = (m.className.baseVal !== undefined ? m.className.baseVal : m.className).match(/opn-(term|phrase|concept|number|person|place|image|part)\b/);
          k = k ? k[1] : 'other'; kinds[k] = (kinds[k] || 0) + 1;
          var id = m.getAttribute('data-opens'); ids[id] = 1;
          if (!entries[id] && !(data && data.cards && data.cards[id])) unresolved[id] = 1;
        });
        return { version: VERSION, ready: ready, marks: marks.length, kinds: kinds, ids: Object.keys(ids),
          unresolved: Object.keys(unresolved), indexSize: order.length, cardsLoaded: Object.keys(cache).filter(function (k) { return cache[k]; }).length,
          loadFailed: Object.keys(failed), open: stack.length > 0, depth: stack.length, trail: stack.slice() };
      }
    };
    function resolve(r) { return !r ? null : (typeof r === 'string' ? document.querySelector(r) : r); }

    /* ---------- events ---------- */
    on(document, 'click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-opens]') : null;
      if (!t || e.defaultPrevented) return;
      e.preventDefault(); e.stopPropagation();
      api.open(t.getAttribute('data-opens'), layer && layer.contains(t) ? undefined : t);
    }, true);
    on(document, 'keydown', function (e) {
      var open = stack.length > 0;
      if (open && e.key === 'Escape') { e.preventDefault(); api.back(); return; }
      if ((e.key === 'Enter' || e.key === ' ') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var t = e.target.closest ? e.target.closest('[role=button][data-opens]') : null;
        if (t && t === e.target && t.tagName !== 'BUTTON') { e.preventDefault(); api.open(t.getAttribute('data-opens'), layer && layer.contains(t) ? undefined : t); return; }
      }
      if (open && e.key === 'Tab' && mql.matches) {
        var f = focusables(); if (!f.length) return;
        var first = f[0], last = f[f.length - 1], a = document.activeElement;
        if (e.shiftKey && (a === first || a === ui.title || a === ui.card)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
        else if (!layer.contains(a)) { e.preventDefault(); first.focus(); }
      }
    }, true);

    function startObserver() {
      if (!rootEl || !global.MutationObserver) return;
      observer = new MutationObserver(function (recs) {
        recs.forEach(function (r) {
          var els = [];
          if (r.type === 'childList') [].slice.call(r.addedNodes).forEach(function (n) { els.push(n.nodeType === 1 ? n : n.parentElement); });
          else if (r.type === 'characterData') els.push(r.target.parentElement);
          els.forEach(function (el) {
            if (!el || (layer && layer.contains(el)) || (el.closest && el.closest('.opn-layer'))) return;
            if (pendingRoots.indexOf(el) < 0) pendingRoots.push(el);
          });
        });
        if (!pendingRoots.length) return;
        clearTimeout(timer);
        timer = setTimeout(function () {
          var list = pendingRoots; pendingRoots = [];
          list.forEach(function (el) { if (document.contains(el)) scanNode(el); });
          observer.takeRecords();
        }, 120);
      });
      observer.observe(rootEl, { childList: true, subtree: true, characterData: true });
    }
    function start(d) {
      setData(d);
      ready = true;
      rootEl = resolve(opts.root);
      if (opts.root && !rootEl) warn('root not found:', opts.root);
      if (rootEl) { scanNode(rootEl); startObserver(); if (observer) observer.takeRecords(); }
      var q = queue; queue = []; q.forEach(function (f) { f(); });
    }
    var done;
    if (typeof opts.data === 'string') {
      done = fetch(opts.data).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(start).catch(function (err) { warn('data failed to load, no marks will appear:', opts.data, err && err.message); });
    } else if (opts.data && typeof opts.data === 'object') {
      try { start(opts.data); } catch (err) { warn('data could not be used:', err); }
      done = Promise.resolve();
    } else { warn('init needs data: url or object'); done = Promise.resolve(); }
    api.ready = done;
    api.version = VERSION;
    if (global.DashOpens) global.DashOpens.instance = api;
    return api;
  }

  global.DashOpens = { init: init, version: VERSION, instance: null,
    stats: function () { return global.DashOpens.instance ? global.DashOpens.instance.stats() : null; } };
})(typeof window !== 'undefined' ? window : this);
