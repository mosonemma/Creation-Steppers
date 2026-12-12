/* Loads content.json (edited from the admin dashboard) into the homepage.
   If content.json is missing or fails to load, the HTML already on the page stays as it is. */
(function () {
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fill(selector, items, build) {
    var box = document.querySelector(selector);
    if (!box || !items || !items.length) return;
    box.innerHTML = '';
    items.forEach(function (it) { box.appendChild(build(it)); });
  }

  fetch('content.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d) return;

      fill('.news-grid', d.news, function (n) {
        var a = el('article', 'news-card');
        a.appendChild(el('span', 'news-tag', n.category));
        a.appendChild(el('h3', '', n.title));
        a.appendChild(el('p', '', n.summary));
        var link = el('a', 'news-link', 'Read More ');
        link.href = 'project.html';
        link.appendChild(el('i', 'fa-solid fa-arrow-right'));
        a.appendChild(link);
        return a;
      });

      fill('.testimonial-cards', d.testimonials, function (t) {
        var b = el('blockquote');
        b.appendChild(el('i', 'fa-solid fa-quote-left quote-icon'));
        b.appendChild(el('p', '', t.quote));
        b.appendChild(document.createTextNode(t.author));
        return b;
      });

      fill('.partner-logos', (d.partners || []).filter(function (p) { return p.logo; }), function (p) {
        var img = el('img');
        img.src = p.logo;
        img.alt = p.name;
        img.loading = 'lazy';
        return img;
      });

      if (d.stats) {
        var vals = [d.stats.youths, d.stats.projects, d.stats.partners];
        document.querySelectorAll('.footer-stats h3[data-count]').forEach(function (h, i) {
          var v = vals[i];
          if (v === undefined || v === '' || isNaN(v)) return;
          h.dataset.count = v;
          if (h.textContent.trim() !== '0+') h.textContent = v + '+';
        });
      }
    })
    .catch(function () { /* keep the page as it is */ });
})();
