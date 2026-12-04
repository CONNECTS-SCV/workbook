(function () {
  function initFig(fig) {
    if (fig.getAttribute('data-ready')) { return; }
    fig.setAttribute('data-ready', '1');
    var mode = fig.getAttribute('data-compare');
    var host = fig.querySelector('.compare-canvas');
    var data = window.ALIGNED_STRUCTURES || {};
    if (typeof $3Dmol === 'undefined' || !host) { return; }
    var note = host.querySelector('.mol-note');
    if (note) { note.remove(); }
    var v = $3Dmol.createViewer(host, { backgroundColor: '#ffffff' });
    var cbA = fig.querySelector('input[data-slot="a"]');
    var cbB = fig.querySelector('input[data-slot="b"]');
    var btnFocus = fig.querySelector('button[data-act="focus"]');
    var btnAll = fig.querySelector('button[data-act="all"]');

    var mA, mB, styleFn, focusFn;
    if (mode === 'admet' && data.terfenadine_sdf) {
      mA = v.addModel(data.terfenadine_sdf, 'sdf');
      mB = v.addModel(data.fexofenadine_sdf, 'sdf');
      styleFn = function () {
        mA.setStyle({}, cbA.checked ? { stick: { radius: 0.16, colorscheme: { prop: 'elem', map: { C: '#e11d48', N: '#2563eb', O: '#be123c' } } } } : {});
        mB.setStyle({}, cbB.checked ? { stick: { radius: 0.16, colorscheme: { prop: 'elem', map: { C: '#059669', N: '#1d4ed8', O: '#dc2626' } } } } : {});
        v.render();
      };
      focusFn = function () { v.zoomTo({ model: mB, elem: 'O' }, 450); };
      styleFn();
      v.zoomTo();
    } else if (mode === 'pd1' && data.pd1_wt_pdb) {
      mA = v.addModel(data.pd1_wt_pdb, 'pdb');
      mB = v.addModel(data.pd1_a132l_pdb, 'pdb');
      styleFn = function () {
        mA.setStyle({}, {});
        mB.setStyle({}, {});
        if (cbA.checked) {
          mA.setStyle({ chain: 'A' }, { cartoon: { color: '#cbd5e1', opacity: 0.8 } });
          mA.setStyle({ chain: 'B' }, { cartoon: { color: '#94a3b8', opacity: 0.85 } });
          mA.setStyle({ chain: 'B', resi: 92 }, { stick: { radius: 0.24, color: '#64748b' } });
          mA.setStyle({ chain: 'A', resi: [38, 50] }, { stick: { radius: 0.16, color: '#94a3b8' } });
        }
        if (cbB.checked) {
          mB.setStyle({ chain: 'A' }, { cartoon: { color: '#bfdbfe', opacity: 0.65 } });
          mB.setStyle({ chain: 'B' }, { cartoon: { color: '#2563eb', opacity: 0.88 } });
          mB.setStyle({ chain: 'B', resi: 92 }, { stick: { radius: 0.26, color: '#1d4ed8' } });
          mB.setStyle({ chain: 'A', resi: [38, 50] }, { stick: { radius: 0.2, color: '#059669' } });
        }
        v.render();
      };
      focusFn = function () { v.zoomTo({ resi: [92, 38, 50] }, 450); };
      styleFn();
      v.zoomTo({ chain: 'B', resi: 92 }, 0);
      v.zoom(0.55);
    } else if (mode === 'egfr' && data.egfr_wt_pdb) {
      mA = v.addModel(data.egfr_wt_pdb, 'pdb');
      mB = v.addModel(data.egfr_t790m_pdb, 'pdb');
      styleFn = function () {
        mA.setStyle({}, {});
        mB.setStyle({}, {});
        if (cbA.checked) {
          mA.setStyle({ chain: 'A' }, { cartoon: { color: '#cbd5e1', opacity: 0.72 } });
          mA.setStyle({ chain: 'A', resi: [95, 98, 149] }, { stick: { radius: 0.2, color: '#059669' } });
          mA.setStyle({ chain: 'B' }, { stick: { radius: 0.22, color: '#10b981' } });
          mA.setStyle({ hetflag: true }, { stick: { radius: 0.22, color: '#10b981' } });
        }
        if (cbB.checked) {
          mB.setStyle({ chain: 'A' }, { cartoon: { color: '#fecdd3', opacity: 0.55 } });
          mB.setStyle({ chain: 'A', resi: [95, 98, 149] }, { stick: { radius: 0.22, color: '#e11d48' } });
          mB.setStyle({ chain: 'B' }, { stick: { radius: 0.22, color: '#f43f5e' } });
          mB.setStyle({ hetflag: true }, { stick: { radius: 0.22, color: '#f43f5e' } });
        }
        v.render();
      };
      focusFn = function () { v.zoomTo({ hetflag: true }, 450); };
      styleFn();
      v.zoomTo({ hetflag: true }, 0);
      v.zoom(0.65);
    } else {
      return;
    }
    v.render();

    [cbA, cbB].forEach(function (cb) {
      if (!cb) { return; }
      cb.addEventListener('change', function () {
        var lbl = cb.closest('.compare-tog');
        if (lbl) { lbl.classList.toggle('off', !cb.checked); }
        styleFn();
      });
    });
    if (btnFocus) { btnFocus.addEventListener('click', focusFn); }
    if (btnAll) { btnAll.addEventListener('click', function () { v.zoomTo({}, 450); }); }
  }

  function start() {
    Array.prototype.forEach.call(document.querySelectorAll('.compare-fig'), initFig);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
