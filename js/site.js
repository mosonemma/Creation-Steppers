/* Loads the Staff and Board of Governors from content.json (edited in the Decap dashboard).
   If content.json fails to load, the cards already written in staff.html stay as they are. */
(function () {
  var PLACEHOLDER = 'photos/staffs/Staff_000.webp';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function card(p, cls) {
    var d = el(cls === 'org-node' ? 'div' : 'div', cls);
    var img = el('img');
    img.src = p.photo || PLACEHOLDER;
    img.alt = p.name || '';
    img.loading = 'lazy';
    d.appendChild(img);
    d.appendChild(el('h3', '', p.name));
    d.appendChild(el('p', '', p.role));
    var b = el('button', 'view-profile', 'View Profile');
    b.type = 'button';
    b.dataset.name = p.name || '';
    b.dataset.role = p.role || '';
    b.dataset.bio = p.bio || '';
    d.appendChild(b);
    return d;
  }

  function key(s) { return String(s || '').trim().toLowerCase(); }

  function buildTree(list) {
    var names = {};
    list.forEach(function (p) { names[key(p.name)] = true; });

    var kidsOf = {};
    list.forEach(function (p) {
      var k = key(p.reports_to);
      if (!k || !names[k] || k === key(p.name)) k = '';
      (kidsOf[k] = kidsOf[k] || []).push(p);
    });

    var seen = [];
    function build(parentKey) {
      var kids = kidsOf[parentKey];
      if (!kids) return null;
      var ul = el('ul');
      kids.forEach(function (p) {
        if (seen.indexOf(p) !== -1) return;
        seen.push(p);
        var li = el('li');
        li.appendChild(card(p, 'org-node'));
        var sub = build(key(p.name));
        if (sub) li.appendChild(sub);
        ul.appendChild(li);
      });
      return ul;
    }

    var root = build('') || el('ul');
    // Anyone left out (for example two people pointing at each other) is added at the top level
    list.forEach(function (p) {
      if (seen.indexOf(p) === -1) {
        seen.push(p);
        var li = el('li');
        li.appendChild(card(p, 'org-node'));
        root.appendChild(li);
      }
    });
    return root;
  }

  fetch('content.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d) return;

      var grid = document.querySelector('.staff-grid');
      if (grid && d.team && d.team.length) {
        grid.innerHTML = '';
        d.team.forEach(function (p) { grid.appendChild(card(p, 'staff-card')); });
      }

      var treeBox = document.querySelector('.org-tree');
      if (treeBox && d.board && d.board.length) {
        treeBox.innerHTML = '';
        treeBox.appendChild(buildTree(d.board));
      }
    })
    .catch(function () { /* keep the page as it is */ });
})();
