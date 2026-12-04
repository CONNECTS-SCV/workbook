(function () {
  var key = 'wb-theme';
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem(key); } catch (e) {}
  if (saved === 'dark' || saved === 'light') {
    root.setAttribute('data-theme', saved);
  }
  function current() {
    var attr = root.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') { return attr; }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function updateBtn(btn) {
    if (!btn) { return; }
    var dark = current() === 'dark';
    btn.textContent = dark ? '☀ 라이트' : '☾ 다크';
    btn.setAttribute('aria-label', dark ? '라이트 모드로 전환' : '다크 모드로 전환');
  }
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('theme-toggle');
    updateBtn(btn);
    if (!btn) { return; }
    btn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(key, next); } catch (e) {}
      updateBtn(btn);
    });

    // Copy helper
    function copyText(text, btnEl, doneLabel) {
      var orig = btnEl.textContent;
      function ok() {
        btnEl.textContent = doneLabel || '복사됨 ✓';
        setTimeout(function () { btnEl.textContent = orig; }, 1400);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok).catch(function () { fallbackCopy(text, ok); });
      } else {
        fallbackCopy(text, ok);
      }
    }
    function fallbackCopy(text, cb) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      if (cb) { cb(); }
    }

    // Difficulty filter on index page
    var filterBtns = document.querySelectorAll('.filter-btn');
    if (filterBtns.length) {
      Array.prototype.forEach.call(filterBtns, function (fb) {
        fb.addEventListener('click', function () {
          var lv = fb.getAttribute('data-level');
          Array.prototype.forEach.call(filterBtns, function (x) {
            x.classList.toggle('active', x === fb);
          });
          Array.prototype.forEach.call(document.querySelectorAll('.toc-group'), function (grp) {
            var visible = 0;
            Array.prototype.forEach.call(grp.querySelectorAll('.toc-card'), function (card) {
              var match = (lv === 'all' || card.getAttribute('data-level') === lv);
              card.style.display = match ? '' : 'none';
              if (match) { visible++; }
            });
            grp.style.display = visible > 0 ? '' : 'none';
          });
        });
      });
    }

    // Glossary live search
    var gSearch = document.getElementById('glossary-search');

    // Collapsible right sidebar TOC: hover to peek, click to pin, keep active group open
    var sideGrps = document.querySelectorAll('details.side-toc-grp');
    if (sideGrps.length) {
      Array.prototype.forEach.call(sideGrps, function (det) {
        var timer = null;
        var sum = det.querySelector('summary');
        if (sum) {
          sum.addEventListener('click', function () {
            if (det.getAttribute('data-pinned') === '1' && det.open) {
              det.removeAttribute('data-pinned');
            } else {
              det.setAttribute('data-pinned', '1');
            }
          });
        }
        det.addEventListener('mouseenter', function () {
          clearTimeout(timer);
          timer = setTimeout(function () { det.open = true; }, 110);
        });
        det.addEventListener('mouseleave', function () {
          clearTimeout(timer);
          if (det.getAttribute('data-pinned') !== '1') {
            timer = setTimeout(function () { det.open = false; }, 180);
          }
        });
      });
      var allBtn = document.querySelector('.side-toc-all');
      if (allBtn) {
        allBtn.addEventListener('click', function () {
          var expand = allBtn.getAttribute('data-all') !== '1';
          allBtn.setAttribute('data-all', expand ? '1' : '0');
          allBtn.textContent = expand ? '접기' : '전체 펼치기';
          Array.prototype.forEach.call(sideGrps, function (det) {
            if (expand) {
              det.open = true;
              det.setAttribute('data-pinned', '1');
            } else if (!det.classList.contains('is-current')) {
              det.open = false;
              det.removeAttribute('data-pinned');
            }
          });
        });
      }
    }
    if (gSearch) {
      gSearch.addEventListener('input', function () {
        var q = gSearch.value.trim().toLowerCase();
        Array.prototype.forEach.call(document.querySelectorAll('.gloss-sec'), function (sec) {
          var visible = 0;
          Array.prototype.forEach.call(sec.querySelectorAll('.gloss-item'), function (item) {
            var match = !q || item.textContent.toLowerCase().indexOf(q) !== -1;
            item.style.display = match ? '' : 'none';
            if (match) { visible++; }
          });
          sec.style.display = visible > 0 ? '' : 'none';
        });
      });
    }

    // Add copy buttons to <pre> blocks
    Array.prototype.forEach.call(document.querySelectorAll('article.doc-body pre'), function (pre) {
      var wrap = document.createElement('div');
      wrap.className = 'pre-wrap';
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'copy-btn';
      b.textContent = '복사';
      b.addEventListener('click', function () {
        var code = pre.querySelector('code');
        copyText((code ? code.textContent : pre.textContent).trim(), b);
      });
      wrap.appendChild(b);
    });

    // FASTA data & modal viewer
    var dataEl = document.getElementById('fasta-data');
    if (!dataEl) { return; }
    var FASTA = {};
    try { FASTA = JSON.parse(dataEl.textContent || '{}'); } catch (e) {}

    function parseFasta(raw) {
      var entries = [];
      var cur = null;
      raw.split(/\r?\n/).forEach(function (line) {
        line = line.trim();
        if (!line) { return; }
        if (line.charAt(0) === '>') {
          cur = { header: line, seq: '' };
          entries.push(cur);
        } else if (cur) {
          cur.seq += line;
        }
      });
      return entries;
    }

    var dlg = null;
    function openModal(pdb) {
      var raw = FASTA[pdb];
      if (!raw) { return; }
      var entries = parseFasta(raw);
      if (!dlg) {
        dlg = document.createElement('dialog');
        dlg.className = 'fasta-dlg';
        dlg.addEventListener('click', function (e) {
          if (e.target === dlg) { dlg.close(); }
        });
        document.body.appendChild(dlg);
      }
      var html = '<div class="fasta-dlg-head"><strong>' + pdb + ' 서열 (FASTA)</strong>' +
        '<button type="button" class="fasta-close">닫기</button></div><div class="fasta-dlg-body">';
      entries.forEach(function (ent, i) {
        html += '<div class="fasta-entry">' +
          '<div class="fasta-entry-head">' +
          '<span class="fasta-hdr">' + ent.header.replace(/</g, '&lt;') + ' (' + ent.seq.length + ' aa)</span>' +
          '<span class="fasta-entry-acts">' +
          '<button type="button" class="mini-btn" data-act="seq" data-idx="' + i + '">서열만 복사</button>' +
          '<button type="button" class="mini-btn" data-act="full" data-idx="' + i + '">FASTA 복사</button>' +
          '</span></div>' +
          '<pre class="fasta-seq"><code>' + ent.seq + '</code></pre></div>';
      });
      html += '</div>';
      dlg.innerHTML = html;
      dlg.querySelector('.fasta-close').addEventListener('click', function () { dlg.close(); });
      Array.prototype.forEach.call(dlg.querySelectorAll('.mini-btn'), function (b) {
        b.addEventListener('click', function () {
          var ent = entries[parseInt(b.getAttribute('data-idx'), 10)];
          var txt = b.getAttribute('data-act') === 'full' ? (ent.header + '\n' + ent.seq) : ent.seq;
          copyText(txt, b);
        });
      });
      dlg.showModal();
    }

    Array.prototype.forEach.call(document.querySelectorAll('.fasta-copy-btn'), function (b) {
      b.addEventListener('click', function () {
        var pdb = b.getAttribute('data-pdb');
        var entries = parseFasta(FASTA[pdb] || '');
        if (entries.length === 1) {
          copyText(entries[0].seq, b);
        } else {
          openModal(pdb);
        }
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.fasta-view-btn'), function (b) {
      b.addEventListener('click', function () {
        openModal(b.getAttribute('data-pdb'));
      });
    });
  });
})();
