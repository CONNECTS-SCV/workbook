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

  function setStructVisible(plugin, structRef, visible) {
    if (!structRef || !structRef.components) { return; }
    var toToggle = structRef.components.filter(function (c) {
      var hidden = !!(c.cell && c.cell.state && c.cell.state.isHidden);
      return visible ? hidden : !hidden;
    });
    if (toToggle.length) {
      plugin.managers.structure.component.toggleVisibility(toToggle);
    }
  }

  function colorStruct(plugin, structRef, hexColor) {
    if (!structRef || !structRef.components || !structRef.components.length) { return Promise.resolve(); }
    return plugin.managers.structure.component.updateRepresentationsTheme(
      structRef.components,
      { color: 'uniform', colorParams: { value: hexColor } }
    );
  }

  function makeSiteSticks(plugin, structRef, hexColor) {
    if (!structRef || !structRef.components || !structRef.components.length) { return Promise.resolve(); }
    var jobs = [];
    structRef.components.forEach(function (comp) {
      if (!comp || !comp.cell) { return; }
      jobs.push(
        plugin.builders.structure.representation.addRepresentation(comp.cell, {
          type: 'ball-and-stick',
          color: 'uniform',
          colorParams: { value: hexColor },
          typeParams: { sizeFactor: 0.30 }
        }).catch(function () {})
      );
    });
    return Promise.all(jobs);
  }

  function initFig(fig) {
    if (fig.getAttribute('data-ready')) { return; }
    fig.setAttribute('data-ready', '1');
    var mode = fig.getAttribute('data-compare');
    var host = fig.querySelector('.compare-canvas');
    var data = window.ALIGNED_STRUCTURES || {};
    if (typeof molstar === 'undefined' || !host) { return; }

    var cfg = null;
    if (mode === 'pd1' && data.pd1_wt_pdb) {
      cfg = {
        fmt: 'pdb',
        a: data.pd1_wt_pdb, b: data.pd1_a132l_pdb,
        siteA: data.pd1_wt_site_pdb, siteB: data.pd1_a132l_site_pdb,
        la: 'WT (Ala132)', lb: 'A132L (Leu132)',
        ca: 0x94a3b8, cb: 0x2563eb,
        sca: 0x475569, scb: 0x1d4ed8,
        focus: data.pd1_focus,
        autoFocus: true
      };
    } else if (mode === 'egfr' && data.egfr_wt_pdb) {
      cfg = {
        fmt: 'pdb',
        a: data.egfr_wt_pdb, b: data.egfr_t790m_pdb,
        siteA: data.egfr_wt_site_pdb, siteB: data.egfr_t790m_site_pdb,
        la: 'WT (Thr790 + Erlotinib)', lb: 'T790M (Met790 + Erlotinib)',
        ca: 0x94a3b8, cb: 0xd97706,
        sca: 0x475569, scb: 0xd97706,
        focus: data.egfr_focus,
        autoFocus: true
      };
    } else if (mode === 'admet' && data.terfenadine_sdf) {
      cfg = {
        fmt: 'sdf',
        a: data.terfenadine_sdf + '\n$$$$\n',
        b: data.fexofenadine_sdf + '\n$$$$\n',
        siteA: null, siteB: null,
        la: 'Terfenadine', lb: 'Fexofenadine',
        ca: 0x94a3b8, cb: 0x0d9488,
        sca: 0x94a3b8, scb: 0x0d9488,
        focus: data.admet_focus,
        autoFocus: false
      };
    }
    if (!cfg) { return; }

    var box2d = fig.querySelector('.compare-2d');
    var cbA = fig.querySelector('input[data-slot="a"]');
    var cbB = fig.querySelector('input[data-slot="b"]');
    var molReady = false;
    var molPlugin = null;

    function focusSite(plugin, ms) {
      if (cfg.focus && cfg.focus.center) {
        plugin.managers.camera.focusSphere(
          { center: cfg.focus.center, radius: cfg.focus.radius || 9 },
          { durationMs: ms }
        );
      } else {
        plugin.managers.camera.reset();
      }
    }

    function launchMol() {
      if (molReady) { return; }
      molReady = true;
      molstar.Viewer.create(host, OPTS).then(function (viewer) {
        var note = host.querySelector('.mol-note');
        if (note) { note.remove(); }
        var plugin = viewer.plugin;
        molPlugin = plugin;

        var p = viewer.loadStructureFromData(cfg.a, cfg.fmt, { dataLabel: cfg.la })
          .then(function () { return viewer.loadStructureFromData(cfg.b, cfg.fmt, { dataLabel: cfg.lb }); });
        if (cfg.siteA && cfg.siteB) {
          p = p.then(function () { return viewer.loadStructureFromData(cfg.siteA, 'pdb', { dataLabel: cfg.la + ' site' }); })
               .then(function () { return viewer.loadStructureFromData(cfg.siteB, 'pdb', { dataLabel: cfg.lb + ' site' }); });
        }
        return p.then(function () {
          var structs = plugin.managers.structure.hierarchy.current.structures;
          var sA = structs[0], sB = structs[1];
          var sAs = structs[2] || null, sBs = structs[3] || null;
          var jobs = [
            colorStruct(plugin, sA, cfg.ca),
            colorStruct(plugin, sB, cfg.cb)
          ];
          if (sAs) { jobs.push(makeSiteSticks(plugin, sAs, cfg.sca)); }
          if (sBs) { jobs.push(makeSiteSticks(plugin, sBs, cfg.scb)); }
          return Promise.all(jobs).then(function () {
            if (cfg.autoFocus) {
              setTimeout(function () { focusSite(plugin, 0); }, 150);
            } else {
              plugin.managers.camera.reset();
            }
            syncVisibility();
            var btnFocus = fig.querySelector('button[data-act="focus"]');
            var btnAll = fig.querySelector('button[data-act="all"]');
            if (btnAll) {
              btnAll.addEventListener('click', function () { plugin.managers.camera.reset(); });
            }
            if (btnFocus) {
              btnFocus.addEventListener('click', function () { focusSite(plugin, 350); });
            }
          });
        });
      }).catch(function (err) {
        console.error(err);
        var n = host.querySelector('.mol-note');
        if (n) { n.textContent = '3D 비교 구조를 불러오지 못했습니다.'; }
      });
    }

    function syncVisibility() {
      if (box2d) {
        var pA = box2d.querySelector('[data-pane="a"]');
        var pB = box2d.querySelector('[data-pane="b"]');
        if (pA && cbA) { pA.classList.toggle('hidden', !cbA.checked); }
        if (pB && cbB) { pB.classList.toggle('hidden', !cbB.checked); }
      }
      if (molPlugin) {
        var structs = molPlugin.managers.structure.hierarchy.current.structures;
        if (cbA) {
          setStructVisible(molPlugin, structs[0], cbA.checked);
          if (structs[2]) { setStructVisible(molPlugin, structs[2], cbA.checked); }
        }
        if (cbB) {
          setStructVisible(molPlugin, structs[1], cbB.checked);
          if (structs[3]) { setStructVisible(molPlugin, structs[3], cbB.checked); }
        }
      }
    }

    [cbA, cbB].forEach(function (cb) {
      if (!cb) { return; }
      cb.addEventListener('change', function () {
        var lbl = cb.closest('.compare-tog');
        if (lbl) { lbl.classList.toggle('off', !cb.checked); }
        syncVisibility();
      });
    });

    if (mode === 'admet' && box2d && data.terfenadine_svg) {
      box2d.innerHTML =
        '<div class="compare-2d-pane" data-pane="a">' +
          '<div class="compare-2d-title"><span>Terfenadine</span><span class="compare-2d-tag">hERG 0.976 · BBB 0.638</span></div>' +
          data.terfenadine_svg +
        '</div>' +
        '<div class="compare-2d-pane" data-pane="b">' +
          '<div class="compare-2d-title"><span>Fexofenadine</span><span class="compare-2d-tag accent">hERG 0.682 · BBB 0.168</span></div>' +
          data.fexofenadine_svg +
        '</div>';
      var mBtns = fig.querySelectorAll('button[data-mode-btn]');
      Array.prototype.forEach.call(mBtns, function (b) {
        b.addEventListener('click', function () {
          var targetMode = b.getAttribute('data-mode-btn');
          Array.prototype.forEach.call(mBtns, function (x) { x.classList.toggle('primary', x === b); });
          if (targetMode === '3d') {
            box2d.style.display = 'none';
            host.style.display = '';
            launchMol();
          } else {
            host.style.display = 'none';
            box2d.style.display = '';
          }
        });
      });
    } else {
      launchMol();
    }
  }

  function start() {
    var figs = document.querySelectorAll('.compare-fig');
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(figs, initFig);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          io.unobserve(entry.target);
          initFig(entry.target);
        }
      });
    }, { rootMargin: '300px 0px' });
    Array.prototype.forEach.call(figs, function (f) { io.observe(f); });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
