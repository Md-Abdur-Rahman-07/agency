// SaaS page: one product per row, thumbnail on the left and scrollable details on the right.
(function () {
  'use strict';
  var list = document.getElementById('saas-list');
  if (!list) return;
  var status = document.getElementById('saas-status');
  var siteRoot = new URL('../', document.currentScript.src).href;

  function text(value) { return value == null ? '' : String(value).trim(); }
  function node(tag, className, value) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (value) el.textContent = value;
    return el;
  }
  function url(value) {
    if (!text(value)) return '';
    try {
      var parsed = new URL(value, siteRoot);
      return /^https?:$/.test(parsed.protocol) ? parsed.href : '';
    } catch (_) { return ''; }
  }

  function product(item, index) {
    var row = node('article', 'saas-row');
    row.id = 'product-' + (item.id || index + 1);
    var titleId = row.id + '-title';
    row.setAttribute('aria-labelledby', titleId);

    // Title and summary sit above the row.
    var head = node('header', 'saas-head');
    var title = node('h2', '', item.title); title.id = titleId;
    head.append(title);
    if (text(item.summary)) head.append(node('p', 'saas-summary', item.summary));

    // Left: thumbnail and the product link.
    var side = node('div', 'saas-side');
    var media = node('div', 'saas-thumb');
    var src = url(item.background && item.background.url);
    if (src) {
      var img = node('img');
      img.src = src; img.alt = text(item.background.alt); img.loading = index ? 'lazy' : 'eager';
      media.append(img);
    }
    side.append(media);
    var live = url(item.liveUrl);
    if (live) {
      var a = node('a', 'btn btn-burgundy saas-btn', (text(item.liveLabel) || (item.isDemo ? 'Sample live site' : 'Visit product')) + ' ↗');
      a.href = live; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', a.textContent + ' ' + item.title);
      side.append(a);
    }

    var info = node('div', 'saas-info');
    info.tabIndex = 0;
    info.setAttribute('role', 'region');
    info.setAttribute('aria-label', 'About ' + item.title);
    text(item.description).split(/\n{2,}/).filter(Boolean).forEach(function (part) { info.append(node('p', 'saas-text', part)); });

    var details = (Array.isArray(item.details) ? item.details : []).filter(function (d) { return d && text(d.label) && text(d.value); });
    if (details.length) {
      var dl = node('dl', 'saas-details');
      details.forEach(function (d) { var r = node('div'); r.append(node('dt', '', d.label), node('dd', '', d.value)); dl.append(r); });
      info.append(dl);
    }
    var tech = (Array.isArray(item.technologies) ? item.technologies : []).filter(text);
    if (tech.length) {
      var tags = node('ul', 'saas-tech'); tags.setAttribute('aria-label', 'Built with');
      tech.forEach(function (t) { tags.append(node('li', '', t)); });
      info.append(tags);
    }
    var demo = url(item.demoUrl);
    if (demo && !/youtu\.?be|vimeo/.test(demo)) {
      var video = node('video', 'saas-video');
      video.src = demo; video.controls = true; video.preload = 'none'; video.playsInline = true;
      if (url(item.background && item.background.url)) video.poster = url(item.background.url);
      info.append(video);
      if (text(item.demoCaption)) info.append(node('p', 'saas-note', item.demoCaption));
    }
    var body = node('div', 'saas-body');
    body.append(side, info);
    row.append(head, body);
    // Fade the top or bottom edge only while there is more text in that direction.
    function edges() {
      info.classList.toggle('fade-top', info.scrollTop > 2);
      info.classList.toggle('fade-bottom', info.scrollTop + info.clientHeight < info.scrollHeight - 2);
    }
    info.addEventListener('scroll', edges, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(edges).observe(info);
    requestAnimationFrame(edges);
    return row;
  }

  fetch(siteRoot + 'saas/products.json').then(function (response) {
    if (!response.ok) throw new Error('Could not load products');
    return response.json();
  }).then(function (data) {
    var items = (data.projects || []).filter(function (p) { return p && text(p.title); })
      .sort(function (a, b) { return Number(a.id) - Number(b.id); });
    items.forEach(function (p, i) { list.append(product(p, i)); });
    status.hidden = true;
  }).catch(function () {
    status.textContent = 'Products could not be loaded. Please refresh to try again.';
  }).finally(function () { list.setAttribute('aria-busy', 'false'); });
})();
