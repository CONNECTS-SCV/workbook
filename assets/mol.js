(function () {
  var OPTS = {
    layoutIsExpanded: false,
    layoutShowControls: false,
    layoutShowSequence: false,
    layoutShowLog: false,
    layoutShowLeftPanel: false,
    viewportShowExpand: true,
    viewportShowSelectionMode: false,
    viewportShowAnimation: false,
    pdbProvider: 'rcsb',
    emdbProvider: 'rcsb'
  };

  function fail(host, pdb, err) {
    host.removeAttribute('data-ready');
    var note = host.querySelector('.mol-note');
    if (note) { note.textContent = pdb + ' 구조를 불러오지 못했습니다'; }
    if (err) { console.error(err); }
  }

  function init(host) {
    if (host.getAttribute('data-ready')) { return; }
    host.setAttribute('data-ready', '1');
    var pdb = host.getAttribute('data-pdb');
    if (typeof molstar === 'undefined') { fail(host, pdb); return; }
    molstar.Viewer.create(host, OPTS).then(function (viewer) {
      var note = host.querySelector('.mol-note');
      if (note) { note.remove(); }
      return viewer.loadPdb(pdb);
    }).catch(function (err) { fail(host, pdb, err); });
  }

  function start() {
    var hosts = document.querySelectorAll('.mol-view');
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(hosts, init);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          io.unobserve(entry.target);
          init(entry.target);
        }
      });
    }, { rootMargin: '300px 0px' });
    Array.prototype.forEach.call(hosts, function (host) { io.observe(host); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
