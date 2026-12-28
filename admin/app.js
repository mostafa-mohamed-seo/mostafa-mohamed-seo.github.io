/* لوحة تحكم مقالات مصطفى — بدون أي مكتبات خارجية */
(function () {
  'use strict';

  var OWNER = 'mostafa-mohamed-seo';
  var REPO = 'mostafa-mohamed-seo.github.io';
  var BRANCH = 'main';
  var SITE = 'https://mostafa-mohamed-seo.github.io';
  var TOKEN_KEY = 'mseo_gh_token';
  var DRAFT_KEY = 'mseo_local_drafts_v1';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function b64u(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64d(b64) {
    var bin = atob(String(b64).replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function isBlob(v) {
    return typeof Blob !== 'undefined' && v instanceof Blob;
  }
  function dataUrlParts(s) {
    var m = /^data:([^;,]+)?(;base64)?,([\s\S]*)$/.exec(String(s || ''));
    if (!m) return null;
    var mime = m[1] || '';
    var b64 = m[2] ? m[3].replace(/\s/g, '') : b64u(decodeURIComponent(m[3]));
    return { mime: mime, b64: b64, ext: mime === 'image/jpeg' ? 'jpg' : (mime === 'image/png' ? 'png' : 'webp') };
  }
  function hasCover(a) {
    return !!(a && (isBlob(a._coverBlob) || dataUrlParts(a._coverDataUrl) || a.cover));
  }
  // مسارات الصور المحلية تُحفظ دائماً بصيغة /img/... حتى لا تتحول إلى
  // مسار نسبي داخل مجلد المقال أو رابط ناقص بعد اسم الدومين.
  function assetPath(p) {
    p = String(p || '').trim();
    if (!p || /^(https?:|data:|blob:|\/\/)/i.test(p)) return p;
    return '/' + p.replace(/^\.?\//, '');
  }
  function assetUrl(p) {
    var path = assetPath(p);
    return /^(https?:|data:|blob:|\/\/)/i.test(path) ? path : SITE + path;
  }
  function blobToB64(blob) {
    if (!isBlob(blob)) return Promise.reject(new Error('صورة الغلاف مش جاهزة للنشر. ارفع الصورة تاني أو احذفها وحاول مرة أخرى.'));
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { var s = String(fr.result); res(s.slice(s.indexOf(',') + 1)); };
      fr.onerror = function () { rej(new Error('مش قادر أقرأ صورة الغلاف. ارفع الصورة تاني وحاول مرة أخرى.')); };
      fr.readAsDataURL(blob);
    });
  }
  function prepareImage(file) {
    return new Promise(function (res, rej) {
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () {
        var MAX = 1600, w = img.naturalWidth, h = img.naturalHeight;
        if (Math.max(w, h) > MAX) { var k = MAX / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }
        var cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        var types = ['image/webp', 'image/jpeg'];
        (function next(i) {
          if (i >= types.length) return rej(new Error('مش قادر أضغط الصورة'));
          cv.toBlob(function (b) {
            if (!b) return next(i + 1);
            if (b.type !== types[i]) return next(i + 1);
            res({ blob: b, w: w, h: h, type: b.type, name: b.type === 'image/webp' ? 'webp' : 'jpg' });
          }, types[i], 0.82);
        })(0);
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('الملف ده مش صورة صالحة')); };
      img.src = url;
    });
  }
  function kb(n) { return Math.round(n / 1024) + ' كيلو'; }

  function todayISO() { return new Date().toISOString().slice(0, 10); }
  function slugOk(s) { return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s); }
  function words(s) { return String(s || '').trim().split(/\s+/).filter(Boolean).length; }

  var toastTimer = null;
  function toast(msg, kind) {
    var t = $('#toast');
    t.innerHTML = '<div class="' + (kind || '') + '">' + esc(msg) + '</div>';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.innerHTML = ''; }, 6000);
  }

  /* ---------------- GitHub ---------------- */
  function token() { return localStorage.getItem(TOKEN_KEY) || ''; }

  function gh(path, opts) {
    opts = opts || {};
    var headers = {
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };
    if (token()) headers['Authorization'] = 'Bearer ' + token();
    if (opts.body) headers['Content-Type'] = 'application/json';
    if (opts.headers) for (var k in opts.headers) headers[k] = opts.headers[k];
    return fetch('https://api.github.com' + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body,
      cache: 'no-store'
    }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (txt) {
          var m = '';
          try { m = (JSON.parse(txt) || {}).message || ''; } catch (e) { m = txt.slice(0, 120); }
          var err = new Error(m || ('HTTP ' + r.status));
          err.status = r.status;
          throw err;
        });
      }
      if (r.status === 204) return null;
      return r.json();
    });
  }

  function repoPath(p) { return '/repos/' + OWNER + '/' + REPO + '/contents/' + p; }

  function getFile(path) {
    return gh(repoPath(path) + '?ref=' + BRANCH).then(function (j) {
      return { path: path, sha: j.sha, content: b64d(j.content || '') };
    }).catch(function (e) {
      if (e.status === 404) return null;
      throw e;
    });
  }

  function listSources() {
    return gh('/repos/' + OWNER + '/' + REPO + '/contents/content/articles?ref=' + BRANCH)
      .catch(function (e) { if (e.status === 404) return []; throw e; })
      .then(function (files) {
        if (!Array.isArray(files)) return [];
        var names = files.filter(function (f) { return /\.json$/.test(f.name); });
        return Promise.all(names.map(function (f) {
          return getFile(f.path).then(function (file) {
            if (!file) return null;
            try {
              var a = JSON.parse(file.content);
              a._path = file.path;
              a._sha = file.sha;
              return a;
            } catch (e) { return null; }
          });
        })).then(function (list) { return list.filter(Boolean); });
      });
  }

  /* commit many files in one atomic commit; content === null deletes the path */
  function commitFiles(files, message) {
    var headSha, headTree;
    return gh('/repos/' + OWNER + '/' + REPO + '/git/ref/heads/' + BRANCH)
      .then(function (ref) {
        headSha = ref.object.sha;
        return gh('/repos/' + OWNER + '/' + REPO + '/git/commits/' + headSha);
      })
      .then(function (head) {
        headTree = head.tree.sha;
        return Promise.all(files.map(function (f) {
          if (f.content === null) return Promise.resolve({ path: f.path, mode: '100644', type: 'blob', sha: null });
          return gh('/repos/' + OWNER + '/' + REPO + '/git/blobs', {
            method: 'POST',
            body: JSON.stringify({ content: f.b64 != null ? f.b64 : b64u(f.content), encoding: 'base64' })
          }).then(function (blob) {
            return { path: f.path, mode: '100644', type: 'blob', sha: blob.sha };
          });
        }));
      })
      .then(function (tree) {
        return gh('/repos/' + OWNER + '/' + REPO + '/git/trees', {
          method: 'POST',
          body: JSON.stringify({ base_tree: headTree, tree: tree })
        });
      })
      .then(function (t) {
        return gh('/repos/' + OWNER + '/' + REPO + '/git/commits', {
          method: 'POST',
          body: JSON.stringify({ message: message, parents: [headSha], tree: t.sha })
        });
      })
      .then(function (c) {
        return gh('/repos/' + OWNER + '/' + REPO + '/git/refs/heads/' + BRANCH, {
          method: 'PATCH',
          body: JSON.stringify({ sha: c.sha, force: false })
        }).then(function () { return c.sha; });
      });
  }

  /* ---------------- site design (single source of truth) ---------------- */
  var ASSETS = null;
  function assets() {
    if (ASSETS) return Promise.resolve(ASSETS);
    return fetch('/index.html', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('مش قادر أقرا تصميم الموقع (index.html)');
      return r.text();
    }).then(function (html) {
      var css = html.match(/<style>([\s\S]*?)<\/style>/);
      var head = html.match(/<header class="top">[\s\S]*?<\/header>/);
      if (head) { // blog pages: mark المقالات as the current nav item, not الرئيسية
        head = [head[0].replace('<a class="on" aria-current="page" href="/">', '<a href="/">')
                           .replace('<a href="/blog/">', '<a class="on" aria-current="page" href="/blog/">')];
      }
      var foot = html.match(/<footer>[\s\S]*?<\/footer>/);
      if (!css || !head || !foot) throw new Error('تصميم الموقع اتغيّر: مش لاقي الستايل أو الهيدر أو الفوتر');
      ASSETS = {
        css: css[1].replace(/url\((['"]?)fonts\//g, 'url($1/fonts/'),
        header: head[0]
          .replace(/href="#top"/g, 'href="/"')
          .replace(/href="#([A-Za-z][\w-]*)"/g, 'href="/#$1"')
          .replace(/href="en\/"/g, 'href="/en/"'),
        footer: foot[0].replace(/href="#([A-Za-z][\w-]*)"/g, 'href="/#$1"')
      };
      return ASSETS;
    });
  }

  /* ---------------- body renderer ---------------- */
  function cleanHref(href) {
    var h = String(href || '').trim();
    if (!h) return '';
    /* Google Docs wraps links as google.com/url?q=<real>&sa=D... */
    var m = h.match(/^https?:\/\/(?:www\.)?google\.[^/]+\/url\?([^#]*)/i);
    if (m) {
      var q = m[1].match(/(?:^|&)q=([^&]*)/);
      if (q) { try { h = decodeURIComponent(q[1].replace(/\+/g, ' ')); } catch (e) { h = q[1]; } }
    }
    if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(h)) return h;
    return '';
  }

  function inline(t) {
    /* typed HTML links/bold survive: lift them out before escaping */
    var stash = [];
    var src = String(t == null ? '' : t).replace(/<a\s+[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi, function (all, dq, sq, txt) {
      var href = cleanHref(dq || sq || '');
      var label = txt.replace(/<[^>]+>/g, '').trim();
      if (!href || !label) return label;
      stash.push('<a href="' + esc(href) + '" rel="noopener">' + esc(label) + '</a>');
      return '\u0001' + (stash.length - 1) + '\u0002';
    }).replace(/<(strong|b|em|i)>([\s\S]*?)<\/\1>/gi, function (all, tag, txt) {
      var inner = txt.replace(/<[^>]+>/g, '');
      var el = /^(strong|b)$/i.test(tag) ? 'strong' : 'em';
      stash.push('<' + el + '>' + esc(inner) + '</' + el + '>');
      return '\u0001' + (stash.length - 1) + '\u0002';
    });
    var s = esc(src);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    s = s.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:|tel:|\/|#)[^\s)]*)\)/g, function (all, label, href) {
      var h = cleanHref(href.replace(/&amp;/g, '&'));
      return h ? '<a href="' + esc(h) + '" rel="noopener">' + label + '</a>' : label;
    });
    s = s.replace(/\u0001(\d+)\u0002/g, function (all, i) { return stash[+i] || ''; });
    return s;
  }

  /* Google Docs paste: clipboard HTML -> editor markdown, keeping anchor links */
  function htmlToMarkdown(html) {
    var doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
    function styleHas(el, prop, val) {
      var st = (el.getAttribute && el.getAttribute('style')) || '';
      return new RegExp(prop + '\\s*:\\s*[^;]*' + val, 'i').test(st);
    }
    function inl(node) {
      var out = '';
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) { out += n.nodeValue.replace(/\s+/g, ' '); return; }
        if (n.nodeType !== 1) return;
        var tag = n.tagName.toLowerCase();
        if (tag === 'script' || tag === 'style' || tag === 'img') return;
        if (tag === 'br') { out += ' '; return; }
        var inner = inl(n);
        if (tag === 'a') {
          var href = cleanHref(n.getAttribute('href') || '');
          var label = inner.trim().replace(/[\[\]]/g, '');
          out += (href && label) ? '[' + label + '](' + href.replace(/\)/g, '%29') + ')' : inner;
          return;
        }
        var bold = tag === 'strong' || tag === 'b' || styleHas(n, 'font-weight', '(bold|[6-9]00)');
        var italic = tag === 'em' || tag === 'i' || styleHas(n, 'font-style', 'italic');
        var t = inner.trim();
        if (t && bold) inner = inner.replace(t, '**' + t + '**');
        if (t && italic) inner = inner.replace(t, '*' + t.replace(/\*\*/g, '') + '*');
        out += inner;
      });
      return out;
    }
    var blocks = [];
    function walk(node) {
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) {
          if (n.nodeValue.trim()) blocks.push(n.nodeValue.replace(/\s+/g, ' ').trim());
          return;
        }
        if (n.nodeType !== 1) return;
        var tag = n.tagName.toLowerCase();
        if (tag === 'script' || tag === 'style' || tag === 'meta' || tag === 'link') return;
        if (/^h[1-6]$/.test(tag)) {
          var h = inl(n).trim();
          if (h) blocks.push((tag === 'h1' || tag === 'h2' ? '## ' : '### ') + h);
          return;
        }
        if (tag === 'ul' || tag === 'ol') {
          var items = [];
          Array.prototype.forEach.call(n.querySelectorAll(':scope > li'), function (li, i) {
            var clone = li.cloneNode(true);
            Array.prototype.forEach.call(clone.querySelectorAll('ul,ol'), function (sub) { sub.remove(); });
            var txt = inl(clone).trim();
            if (txt) items.push((tag === 'ol' ? (i + 1) + '. ' : '- ') + txt);
            Array.prototype.forEach.call(li.querySelectorAll(':scope > ul > li, :scope > ol > li'), function (sub) {
              var st = inl(sub).trim();
              if (st) items.push('- ' + st);
            });
          });
          if (items.length) blocks.push(items.join('\n'));
          return;
        }
        if (tag === 'blockquote') {
          var bq = inl(n).trim();
          if (bq) blocks.push('> ' + bq);
          return;
        }
        if (tag === 'p' || tag === 'div' || tag === 'section' || tag === 'article' || tag === 'tr') {
          var hasBlock = n.querySelector && n.querySelector('p,div,ul,ol,h1,h2,h3,h4,h5,h6,blockquote,table');
          if (hasBlock && tag !== 'p') { walk(n); return; }
          var txt2 = inl(n).trim();
          if (txt2) blocks.push(txt2);
          return;
        }
        if (tag === 'table' || tag === 'tbody' || tag === 'thead' || tag === 'body' || tag === 'html') { walk(n); return; }
        /* Google Docs wraps everything in <b id="docs-internal-guid-..."> */
        if (n.querySelector && n.querySelector('p,div,ul,ol,h1,h2,h3,h4,h5,h6,blockquote,table')) { walk(n); return; }
        var t3 = inl(n).trim();
        if (t3) blocks.push(t3);
      });
    }
    walk(doc.body);
    return blocks.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function renderBody(text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n');
    var out = [], p = [], list = null;
    function closeP() { if (p.length) { out.push('<p>' + p.join(' ') + '</p>'); p = []; } }
    function closeL() {
      if (list) {
        out.push('<' + list.tag + '>' + list.items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</' + list.tag + '>');
        list = null;
      }
    }
    lines.forEach(function (raw) {
      var line = raw.trim(), m;
      if (!line) { closeP(); closeL(); return; }
      if ((m = line.match(/^#{1,3}\s+(.*)$/))) {
        closeP(); closeL();
        var lvl = line.indexOf('### ') === 0 ? 'h3' : 'h2';
        out.push('<' + lvl + '>' + inline(m[1]) + '</' + lvl + '>');
        return;
      }
      if ((m = line.match(/^[-*•]\s+(.*)$/))) {
        closeP();
        if (!list || list.tag !== 'ul') { closeL(); list = { tag: 'ul', items: [] }; }
        list.items.push(inline(m[1]));
        return;
      }
      if ((m = line.match(/^\d+[.)]\s+(.*)$/))) {
        closeP();
        if (!list || list.tag !== 'ol') { closeL(); list = { tag: 'ol', items: [] }; }
        list.items.push(inline(m[1]));
        return;
      }
      if (line.charAt(0) === '>') {
        closeP(); closeL();
        out.push('<blockquote><p>' + inline(line.replace(/^>\s?/, '')) + '</p></blockquote>');
        return;
      }
      closeL();
      p.push(inline(line));
    });
    closeP(); closeL();
    return out.join('\n');
  }

  /* ---------------- page templates ---------------- */

  var AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function arDigits(x) {
    return String(x).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+c); });
  }
  function arDate(iso) {
    var d = new Date(String(iso || '').slice(0, 10) + 'T00:00:00');
    if (isNaN(d.getTime())) return String(iso || '');
    return arDigits(d.getDate()) + ' ' + AR_MONTHS[d.getMonth()] + ' ' + arDigits(d.getFullYear());
  }
  function cardMeta(a) {
    var pub = String(a.date || '').slice(0, 10);
    var upd = String(a.updated || pub).slice(0, 10);
    var s = 'بقلم مصطفى محمد · نُشر في ' + arDate(pub);
    if (upd && upd !== pub) s += ' · آخر تحديث ' + arDate(upd);
    return '<p class="blog-card-meta">' + s + '</p>';
  }

  function effectiveTitle(a) {
    var t = (a.seoTitle || '').trim();
    return t ? t : ((a.title || '').trim() + ' | مصطفى محمد');
  }

  var ARTICLE_CSS = [
    '.blog-filters{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 0;padding:0;list-style:none}',
    '.blog-filters a{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:6px 16px;border-radius:100px;border:1px solid var(--line);background:var(--s1);color:var(--tx);font-size:14.5px;font-weight:700;line-height:1.3;white-space:nowrap}',
    '.blog-filters a:hover{border-color:var(--acc);color:var(--acc);text-decoration:none}',
    '.blog-filters a[aria-current=page]{background:var(--acc);border-color:var(--acc);color:var(--acc-d)}',
    '.blog-filters a[aria-current=page]:hover{color:var(--acc-d)}',
    '.blog-hub{margin:10px 0 0;color:var(--mut);font-size:14px}',
    '.cat-intro{margin:0 0 14px;max-width:74ch;color:var(--mut);font-size:15.5px;line-height:1.9}',
    '.blog-hub a{color:var(--acc);font-weight:700}',
    'section.blog-library{padding:0;margin-block-start:26px}',
    '.blog-library h2{font-size:clamp(22px,3vw,29px);margin-block-end:16px}',
    '.blog-grid{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;align-items:stretch}',
    '.blog-item{min-width:0;display:flex}',
    '.blog-card{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--line);border-radius:16px;background:var(--s1);transition:border-color .2s}',
    '.blog-card:hover,.blog-card:focus-visible{border-color:var(--acc);text-decoration:none}',
    '.blog-cover{width:100%;aspect-ratio:16/9;display:grid;place-items:center;overflow:hidden;background:#121c30;border-block-end:1px solid var(--line)}',
    '.blog-cover img{display:block;width:100%;height:100%;min-width:0;min-height:0;object-fit:contain}',
    '.blog-card-body{min-width:0;flex:1;display:flex;flex-direction:column;gap:8px;padding:16px 18px}',
    '.blog-card-meta{margin:0;color:var(--mut);font-size:13px;line-height:1.7}',
    '.art-sources{margin-top:44px;border-top:1px solid var(--line);padding-top:24px}',
    '.art-sources h2{font-size:clamp(20px,2.6vw,25px);margin-bottom:12px}',
    '.art-sources ul{margin:0;padding-inline-start:20px;color:var(--mut);font-size:15px;line-height:1.95}',
    '.art-sources a{color:var(--acc);text-decoration:underline;text-underline-offset:3px}',
    '.blog-card h3{margin:0;font-size:clamp(17px,1.55vw,20px);line-height:1.55;overflow-wrap:break-word}',
    '.blog-card p{color:var(--mut);font-size:14px;line-height:1.8;margin:0 0 5px}',
    '.blog-card-more{margin-block-start:auto;color:var(--acc);font-size:14px;font-weight:700}',
    '.blog-pagination{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin:30px 0 4px}',
    '.blog-pagination a,.blog-pagination span{display:inline-flex;align-items:center;justify-content:center;min-width:42px;min-height:42px;padding:6px 13px;border-radius:100px;border:1px solid var(--line);background:var(--s1);color:var(--tx);font-size:14.5px;font-weight:700;line-height:1.3;white-space:nowrap}',
    '.blog-pagination a:hover{border-color:var(--acc);color:var(--acc);text-decoration:none}',
    '.blog-pagination a[aria-current=page]{background:var(--acc);border-color:var(--acc);color:var(--acc-d)}',
    '.blog-pagination .is-disabled{opacity:.45}',
    '.blog-pagination .is-ellipsis{border-color:transparent;background:transparent;min-width:24px;padding-inline:2px;color:var(--mut)}',
    '@media(max-width:639px){.blog-pagination{gap:6px;margin-top:24px}.blog-pagination a,.blog-pagination span{min-width:38px;min-height:38px;padding:5px 10px;font-size:13.5px}}',
    '@media(max-width:1100px){.blog-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    '@media(max-width:639px){.blog-grid{grid-template-columns:1fr;gap:16px}.blog-card-body{padding:15px 16px}}',
    '.art-cat{margin:22px 0 0;color:var(--mut);font-size:14.5px}',
    '.art-cat a{color:var(--acc);font-weight:700}',
    '@media(max-width:639px){.blog-filters{flex-wrap:wrap;overflow:visible;gap:7px;margin:14px 0 22px;padding-bottom:0}.blog-filters a{flex:0 0 auto;min-height:38px;padding:5px 13px;font-size:13.5px}}',
    '.art{padding:clamp(26px,4.5vw,52px) 0}',
    '.crumbs{font-size:14px;color:var(--mut);margin-bottom:18px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.crumbs a{color:var(--mut)}.crumbs a:hover{color:var(--acc)}',
    '.crumbs span{opacity:.6}',
    '.art-head{max-width:76ch}',
    '.art-head h1{font-size:clamp(26px,4.4vw,42px);line-height:1.35;margin-bottom:14px}',
    '.art-meta{display:flex;flex-wrap:wrap;gap:14px;color:var(--mut);font-size:14px;margin-bottom:8px}',
    '.art-body{max-width:74ch;font-size:18px;line-height:2;color:#dbe3f7;margin-top:26px}',
    '.art-body p{margin:0 0 22px}',
    '.art-body h2{font-size:clamp(22px,3vw,29px);margin:38px 0 14px;color:var(--tx)}',
    '.art-body h3{font-size:20px;margin:28px 0 10px;color:var(--tx)}',
    '.art-body ul,.art-body ol{margin:0 0 22px;padding-inline-start:26px}',
    '.art-body li{margin-bottom:10px}',
    '.art-body a{color:var(--acc);text-decoration:underline}',
    '.art-body strong{color:var(--tx)}',
    '.art-body blockquote{border-inline-start:3px solid var(--acc);padding-inline-start:18px;color:var(--mut);margin:0 0 22px}',
    '.art-faq{margin-top:46px}',
    '.art-faq h2{font-size:clamp(22px,3vw,29px);margin-bottom:16px}',
    '.art-faq details{background:var(--s1);border:1px solid var(--line);border-radius:14px;margin-bottom:10px;padding:0 20px}',
    '.art-faq summary{cursor:pointer;padding:15px 0;font-weight:700;list-style:none;display:flex;justify-content:space-between;gap:12px}',
    '.art-faq summary::after{content:"+";color:var(--acc);font-size:21px;line-height:1.4}',
    '.art-faq details[open] summary::after{content:"\\2212"}',
    '.art-faq p{color:var(--mut);padding-bottom:16px;margin:0}',
    '.art-cta{background:linear-gradient(135deg,#14224d,#0d3b33);border:1px solid var(--line);border-radius:20px;padding:clamp(24px,4vw,38px);margin-top:44px;text-align:center}',
    '.art-cta p{color:var(--mut);margin:8px auto 18px;max-width:52ch}',
    '.art-cta .cta{justify-content:center;display:flex;flex-wrap:wrap;gap:12px}',
    '.btn-wa{font-weight:700}',
    '.rel{margin-top:52px}',
    '.rel h2{font-size:clamp(20px,2.6vw,26px);margin-bottom:18px}',
    '.rel ul{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}',
    '.rel li a{display:block;background:var(--s1);border:1px solid var(--line);border-radius:14px;padding:16px 18px;transition:border-color .2s,transform .2s}',
    '.rel li a:hover{border-color:var(--acc);transform:translateY(-3px);text-decoration:none}',
    '.rel li a{display:flex;gap:14px;align-items:flex-start}',
    '.rel-thumb{width:104px;height:78px;object-fit:cover;border-radius:10px;flex:0 0 auto}',
    '.rel-txt{min-width:0}',
    '.rel li b{display:block;font-size:16px;line-height:1.5;margin-bottom:4px}',
    '.rel li span{color:var(--mut);font-size:13px}',
    '.back{display:inline-flex;margin-top:34px;color:var(--mut);font-size:15px}',
    '.back:hover{color:var(--acc)}',
    '.art-cover{margin:0 0 30px;border-radius:18px;overflow:hidden;border:1px solid var(--line)}',
    '.art-cover img{width:100%;height:auto;display:block}',
    '.cluster-summary{text-align:start}.cluster-summary h2{margin-top:0}.cluster-summary p{margin-inline:0;max-width:none}.cluster-summary p:last-child{margin-bottom:0}.cluster-service{margin-top:22px}.cluster-service a{color:var(--acc);text-decoration:underline;text-underline-offset:4px}',
    '@media(max-width:640px){.art-body{font-size:17px;line-height:1.95}.art-cover{border-radius:14px;margin-bottom:24px}}'
  ].join('\n');

  var BURGER = '(function(){var b=document.getElementById("menu-btn"),n=document.getElementById("site-nav");if(!b||!n)return;function set(o){n.classList.toggle("open",o);b.setAttribute("aria-expanded",o);b.setAttribute("aria-label",o?b.dataset.close:b.dataset.open)}b.addEventListener("click",function(){set(!n.classList.contains("open"))});n.addEventListener("click",function(e){if(e.target.closest("a"))set(false)});document.addEventListener("keydown",function(e){if(e.key==="Escape"&&n.classList.contains("open")){set(false);b.focus()}});document.addEventListener("click",function(e){if(n.classList.contains("open")&&!e.target.closest("header.top"))set(false)});})();(function(){var h=document.querySelector("header.top");if(!h)return;function s(){h.classList.toggle("scrolled",window.scrollY>8)}s();window.addEventListener("scroll",s,{passive:true});})();';

  function pageShell(o, A) {
    return '<!DOCTYPE html>\n<html lang="ar" dir="rtl" class="design1">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>' + esc(o.title) + '</title>\n' +
      '<meta name="description" content="' + esc(o.description) + '">\n' +
      '<meta name="author" content="مصطفى محمد">\n' +
      '<meta name="robots" content="index, follow, max-image-preview:large">\n' +
      '<meta name="theme-color" content="#0a0f1f">\n' +
      '<!-- Google Tag Manager -->\n' +
      '<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({"gtm.start":new Date().getTime(),event:"gtm.js"});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!="dataLayer"?"&l="+l:"";j.async=true;j.src="https://www.googletagmanager.com/gtm.js?id="+i+dl;f.parentNode.insertBefore(j,f);})(window,document,"script","dataLayer","GTM-NQDD92TS");</script>\n' +
      '<!-- End Google Tag Manager -->\n' +
      '<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n' +
      '<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">\n' +
      '<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n' +
      '<link rel="canonical" href="' + o.url + '">\n' +
      '<meta property="og:type" content="' + (o.ogType || 'website') + '">\n' +
      (o.ogType === 'article' ? ('<meta property="article:published_time" content="' + esc(o.pubISO || '') + '">\n<meta property="article:modified_time" content="' + esc(o.modISO || '') + '">\n<meta property="article:author" content="مصطفى محمد">\n') : '') +
      '<meta property="og:locale" content="ar_AR">\n' +
      '<meta property="og:title" content="' + esc(o.title) + '">\n' +
      '<meta property="og:description" content="' + esc(o.description) + '">\n' +
      '<meta property="og:url" content="' + o.url + '">\n' +
      '<meta property="og:site_name" content="مصطفى محمد">\n' +
      '<meta property="og:image" content="' + (o.image || (SITE + '/img/og-ar.jpg')) + '">\n' +
      '<meta property="og:image:type" content="' + (o.imageType || 'image/jpeg') + '">\n' +
      '<meta property="og:image:width" content="' + (o.imageW || 1200) + '">\n' +
      '<meta property="og:image:height" content="' + (o.imageH || 630) + '">\n' +
      '<meta property="og:image:alt" content="' + esc(o.imageAlt || 'مصطفى محمد، أخصائي SEO') + '">\n' +
      '<meta name="twitter:card" content="summary_large_image">\n' +
      '<meta name="twitter:title" content="' + esc(o.title) + '">\n' +
      '<meta name="twitter:description" content="' + esc(o.description) + '">\n' +
      '<meta name="twitter:image" content="' + (o.image || (SITE + '/img/og-ar.jpg')) + '">\n' +
      '<link rel="preload" href="/fonts/cairo-ar.woff2" as="font" type="font/woff2" crossorigin>\n' +
      (o.headExtra || '') +
      (o.ld ? '<script type="application/ld+json">' + o.ld + '</script>\n' : '') +
      '<style>\n' + A.css + '\n' + ARTICLE_CSS + ".brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:inherit;white-space:nowrap;min-height:44px}.brand .bname{display:block;line-height:1.2}.brand .bname small{display:block;font-size:10px;letter-spacing:.18em;color:#3DDC97;font-weight:700;margin-top:2px}.mm-mark{width:34px;height:34px;flex:none;overflow:visible}.mm-mark path{fill:none;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}.mm-mark .lg-a{stroke:#fff}.mm-mark .lg-b{stroke:#3DDC97}.mm-mark .lg-dot{fill:#3DDC97;stroke:#0A0F1F;stroke-width:2.2}@media (max-width:640px){.brand{font-size:16px}.mm-mark{width:30px;height:30px}}" + '\n</style>\n<link rel=\"stylesheet\" href=\"/assets/premium.css\">\n<link rel=\"stylesheet\" href=\"/assets/design1.css\">\n</head>\n<body>\n' +
      '<!-- Google Tag Manager (noscript) -->\n<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-NQDD92TS" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>\n<!-- End Google Tag Manager (noscript) -->\n' +
      '<a class="skip" href="#main">تخطي إلى المحتوى</a>\n' +
      A.header + '\n' +
      '<main id="main">\n' + o.main + '\n</main>\n' +
      A.footer + '\n' +
      '<script>' + BURGER + '</script>\n</body>\n</html>\n';
  }

  function articleHtml(a, all, A) {
    var url = SITE + '/blog/' + a.slug + '/';
    var date = a.date || todayISO();
    var desc = a.description || '';
    var body = renderBody(a.body || '');
    var coverSrc = a._coverDataUrl || (a.cover ? assetPath(a.cover) : '');
    var coverUrl = a.cover ? assetUrl(a.cover) : (SITE + '/img/og-ar.jpg');
    var coverType = a.cover ? (/\.webp$/.test(a.cover) ? 'image/webp' : 'image/jpeg') : 'image/jpeg';
    var coverW = a.coverW || 1200, coverH = a.coverH || 630;
    // og/twitter image: some networks (X, LinkedIn) reject WebP, so a JPEG sibling wins when present
    var socialUrl = a.coverJpg ? assetUrl(a.coverJpg) : coverUrl;
    var socialType = a.coverJpg ? 'image/jpeg' : coverType;
    var cluster = a.category === 'salla' && a.howTo && Array.isArray(a.howTo.steps) && a.howTo.steps.length;
    var updated = (a.updated || date).slice(0, 10);
    var rt = Math.max(1, Math.round(words(a.body) / 200));
    var waRef = String(a.title || '').split(':')[0].trim();
    var waMsg = waRef
      ? 'السلام عليكم، رأيت مقال ' + waRef + ' على موقعك وأريد معرفة المزيد'
      : 'السلام عليكم، رأيت موقعك وأريد معرفة المزيد';
    var waHref = 'https://wa.me/201036009578?text=' + encodeURIComponent(waMsg);
    var waAria = 'تواصل معنا الآن على واتساب' + (waRef ? ' بخصوص ' + waRef : '');
    var waBtn = '<a class="btn btn-p btn-wa" href="' + waHref + '" target="_blank" rel="noopener" aria-label="' + esc(waAria) + '">تواصل معنا الآن</a>';
    var rel = all.filter(function (x) { return x.slug !== a.slug && x.status === 'published'; })
      .sort(function (x, y) { return String(y.date || '').localeCompare(String(x.date || '')); })
      .slice(0, 3);

    var graph = [{
      '@type': 'Article',
      '@id': url + '#article',
      'headline': a.title,
      'description': desc,
      'inLanguage': 'ar',
      'mainEntityOfPage': { '@type': 'WebPage', '@id': url },
      'datePublished': date,
      'dateModified': updated,
      'author': { '@id': SITE + '/#person' },
      'publisher': { '@id': SITE + '/#person' },
      'about': [{ '@id': SITE + '/#service' }],
      'image': { '@type': 'ImageObject', 'url': coverUrl, 'width': coverW, 'height': coverH },
      'articleSection': a.category === 'salla' ? 'سلة' : 'SEO',
      'isPartOf': { '@id': SITE + '/blog/#blog' }
    }];
    var kws = (a.keywords && a.keywords.length) ? a.keywords.slice() : [];
    if (a.keyword && kws.indexOf(a.keyword) < 0) kws.unshift(a.keyword);
    if (kws.length) graph[0].keywords = kws;
    graph.push({
      '@type': 'Person',
      '@id': SITE + '/#person',
      'name': 'مصطفى محمد',
      'alternateName': 'Mostafa Mohamed',
      'jobTitle': 'أخصائي SEO',
      'url': SITE + '/',
      'image': SITE + '/img/mostafa.webp',
      'email': 'mostafamohamed7512@gmail.com',
      'telephone': '+201036009578',
      'sameAs': ['https://www.linkedin.com/in/mostafamohamed-seo', 'https://github.com/mostafa-mohamed-seo'],
      'knowsAbout': ['SEO', 'سيو المتاجر الإلكترونية', 'السيو التقني', 'بحث الكلمات المفتاحية',
        'استراتيجية المحتوى', 'Schema Markup', 'سلة', 'زد', 'ووردبريس', 'WooCommerce', 'Shopify']
    }, {
      '@type': 'Service',
      '@id': SITE + '/#service',
      'name': 'سيو المتاجر الإلكترونية',
      'serviceType': 'تحسين محركات البحث للمتاجر الإلكترونية',
      'url': SITE + '/',
      'provider': { '@id': SITE + '/#person' },
      'areaServed': [
        { '@type': 'Country', 'name': 'السعودية' },
        { '@type': 'Country', 'name': 'الكويت' },
        { '@type': 'Country', 'name': 'قطر' },
        { '@type': 'Country', 'name': 'الإمارات' },
        { '@type': 'Country', 'name': 'الأردن' }
      ]
    });
    if (a.faq && a.faq.length) {
      graph.push({
        '@type': 'FAQPage',
        '@id': url + '#faq',
        'mainEntity': a.faq.map(function (f) {
          return { '@type': 'Question', 'name': f.q, 'acceptedAnswer': { '@type': 'Answer', 'text': f.a } };
        })
      });
    }
    if (cluster) {
      graph[0].about = [{ '@type': 'Thing', name: 'سلة' }];
      if (a.keyword) graph[0].about.push({ '@type': 'Thing', name: a.keyword });
      graph.push({ '@type': 'HowTo', '@id': url + '#howto', name: a.howTo.name, inLanguage: 'ar',
        step: a.howTo.steps.map(function (text, i) { return { '@type': 'HowToStep', position: i + 1, text: text }; }) });
    }
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': url + '#breadcrumbs',
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': 'الرئيسية', 'item': SITE + '/' },
        { '@type': 'ListItem', 'position': 2, 'name': 'المقالات', 'item': SITE + '/blog/' },
        cluster ? { '@type': 'ListItem', position: 3, name: 'سلة', item: SITE + '/salla/' } : { '@type': 'ListItem', position: 3, name: a.title, item: url }
      ]
    });

    var main =
      '<article class="art"><div class="wrap">\n' +
      '<nav class="crumbs" aria-label="مسار التنقل"><a href="/">الرئيسية</a><span aria-hidden="true">/</span><a href="/blog/">المقالات</a><span aria-hidden="true">/</span>' + (cluster ? '<a href="/salla/">سلة</a>' : '<span>' + esc(a.title) + '</span>') + '</nav>\n' +
      '<header class="art-head">\n<h1>' + esc(a.title) + '</h1>\n' +
      '<div class="art-meta"><span class="art-author">بقلم مصطفى محمد</span><span>نُشر في <time datetime="' + esc(date) + '">' + esc(arDate(date)) + '</time></span><span>آخر تحديث <time datetime="' + esc(updated) + '">' + esc(arDate(updated)) + '</time></span><span>·</span><span>قراءة ' + arDigits(rt) + ' دقائق</span></div>\n' +
      (desc && !cluster ? '<p class="lede">' + esc(desc) + '</p>\n' : '') +
      '</header>\n' +
      (coverSrc ? '<figure class="art-cover"><img src="' + esc(coverSrc) + '" alt="' + esc(a.coverAlt || a.title) + '" width="' + coverW + '" height="' + coverH + '"></figure>\n' : '') +
      '<div class="art-body">\n' + body + '\n</div>\n' +
      (a.sources && a.sources.length
        ? '<section class="art-sources"><h2>المصادر</h2><ul>' + a.sources.map(function (s) {
            return '<li><a href="' + esc(s.url) + '" rel="noopener" target="_blank">' + esc(s.label) + '</a></li>';
          }).join('') + '</ul></section>\n'
        : '') +
      (a.faq && a.faq.length
        ? '<section class="art-faq" id="faq"><h2>أسئلة شائعة</h2>' + a.faq.map(function (f) {
            return '<details><summary><h3>' + esc(f.q) + '</h3></summary><p>' + esc(f.a) + '</p></details>';
          }).join('') + '</section>\n'
        : '') +
      (cluster && a.summary && a.cta ? '<section class="art-body art-cta cluster-summary"><h2>خلاصة عملية</h2>' + renderBody(a.summary + '\n\n' + a.cta) + '</section>\n' :
      '<div class="art-cta">\n<h2>هل لديك متجر أو موقع يحتاج إلى سيو؟</h2>\n' +
      '<p>أرسل تفاصيل المشروع، وأعود إليك بفحص سريع وخطة واضحة.</p>\n' +
      '<div class="cta">' + waBtn +
      '<a class="btn btn-o" href="/">شاهد باقي الأعمال</a></div>\n</div>\n') +
      (cluster ? '<p class="cluster-service"><a href="/seo-services/">خدمات سيو للمتاجر الإلكترونية ومواقع الخدمات</a></p>\n' : '') +
      catLine(a) +
      (rel.length ? '<section class="rel"><h2>مقالات ذات صلة</h2><ul>' + rel.map(function (r) {
        return '<li><a href="/blog/' + r.slug + '/"><b>' + esc(r.title) + '</b><span>' + (r.date ? esc(arDate(String(r.date).slice(0,10))) : '') + '</span></a></li>';
      }).join('') + '</ul></section>\n' : '') +
      '<a class="back" href="/blog/">→ كل المقالات</a>\n' +
      '</div></article>';

    return pageShell({
      title: effectiveTitle(a),
      description: desc,
      url: url,
      ogType: 'article',
      pubISO: String(date).slice(0, 10) + 'T00:00:00+00:00',
      modISO: String(updated).slice(0, 10) + 'T00:00:00+00:00',
      image: socialUrl,
      imageType: socialType,
      imageW: coverW,
      imageH: coverH,
      imageAlt: a.coverAlt || a.title,
      ld: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }),
      main: main
    }, A);
  }

  var BLOG_CATS = [
    { slug: 'salla', name: 'سلة', nameEn: 'Salla',
      title: 'مقالات متجر سلة: التصميم والسيو والشحن والدفع',
      description: 'كل أدلة متجر سلة في مكان واحد: التصميم والسرعة والسيو والإنشاء، ثم الشحن والدفع والمستودعات والتوثيق. اختر المشكلة التي توقف طلباتك وابدأ بخطواتها العملية',
      h1: 'مقالات سلة',
      lede: 'شرح عملي لإعدادات سلة التي توقف عمل المتجر فعليًا: الشحن، المخزون، والدفع.' },
    { slug: 'zid', name: 'زد', nameEn: 'Zid',
      title: 'مقالات متجر زد: السيو والفهرسة والمنتجات والشحن',
      description: 'أدلة عملية لمتجر زد: الفهرسة في جوجل، وصف المنتجات، إعدادات السيو، إخفاء المتجر، والشحن والتوصيل. اختر سبب ضعف الظهور أو الطلبات وابدأ بالإصلاح الصحيح',
      h1: 'مقالات زد',
      lede: 'شرح عملي لإعدادات زد التي تحدد ظهور متجرك في البحث.',
      intro: ["صفحة زد تجمع ما يفرق فعلا في ظهور متجر زد في جوجل: ما تفعله المنصة عنك تلقائيا مثل خريطة الموقع والروابط الأساسية، وما يبقى عليك أنت مثل عنوان كل منتج وتصنيف ووصفه، ونص التصنيف، والروابط الداخلية، وربط Search Console. المقالات هنا مكتوبة من فحص متاجر زد المنشورة ومن وثائق المنصة نفسها، وكل مقال يبدأ من سؤال يتكرر على أصحاب المتاجر ويصل إلى خطوة تنفيذ محددة. لو كان متجرك جديدا فابدأ بدليل السيو في لوحة التحكم، ولو كانت عندك مشكلة واحدة محددة فافتح مقالها مباشرة. ولو لم تكن تعرف من أين تبدأ، فالمقالات مرتبة بحسب الأثر: الفهرسة أولا، ثم ما يكتب في الصفحة، ثم القياس. وتتحدث الصفحة مع كل تغيير في لوحة زد أو في وثائقها."] },
    { slug: 'shopify', name: 'شوبيفاي', nameEn: 'Shopify',
      title: 'مقالات متجر شوبيفاي: السيو والدفع عند الاستلام',
      description: 'أدلة متجر شوبيفاي العملية: حقول السيو والظهور في جوجل، وإعداد الدفع عند الاستلام وتحصيل الطلبات دون أخطاء. اختر الدليل المناسب لمشكلة متجرك وابدأ الآن',
      h1: 'مقالات شوبيفاي',
      lede: 'شرح عملي لإعدادات شوبيفاي التي تحدد ظهور متجرك في البحث.',
      intro: ["شوبيفاي تعطيك متجرا كاملا، لكنها لا تعطيك سيو جاهزا: عنوان الصفحة ووصفها يكتبان في أكثر من مكان، والتصنيفات تخرج بوصف فارغ، وخريطة الموقع تتولد تلقائيا لكنها لا تصل إلى جوجل دائما. المقالات هنا تتبع الحالات التي توقف ظهور متجر شوبيفاي: أين تجد حقول السيو، وما تولده المنصة عنك، والأخطاء التي تجعل صفحة منتج لا تظهر. كل مقال فيه خطوات من لوحة التحكم نفسها، ومكتوب لصاحب المتجر الذي يدير متجره بنفسه أو يراجع عمل من يديره. وإن كنت تقارن بين منصتين، فمقالات شوبيفاي هنا تعطيك ما ينطبق على المتجر نفسه لا على المنصة وحدها، لأن كثيرا مما يوقف الظهور يتكرر في أي متجر مهما كانت المنصة."] },
    { slug: 'woocommerce', name: 'ووكومرس', nameEn: 'WooCommerce',
      title: 'مقالات متجر ووكومرس: السيو وبوليصة الشحن',
      description: 'أدلة متجر ووكومرس العملية: تحسين الظهور في جوجل، حقول السيو وخريطة الموقع، وإصدار بوليصة الشحن وتتبع الطلبات. اختر مشكلتك وابدأ بخطوات واضحة قابلة للتطبيق',
      h1: 'مقالات الووكومرس',
      lede: 'شرح عملي لإعدادات الووكومرس وووردبريس التي تحدد ظهور متجرك في البحث.',
      intro: ["الووكومرس يعطيك متجرا كاملا داخل ووردبريس، لكن السيو فيه مسؤوليتك: لا حقول عنوان ووصف جاهزة بلا إضافة، وخريطة الموقع تتولد من إضافة، والبيانات المنظمة تحتاج تفعيلا. المقالات هنا تشرح ما يفرق فعلا في ظهور متجر الووكومرس: الحقول الأساسية لكل صفحة، والإضافة التي تحتاجها، والفرق بين ما يولده ووردبريس وما تكتبه بنفسك. مناسبة لمن يدير المتجر بنفسه أو يعمل مع مطور، وفي الحالتين تعرف ما تسأل عنه. وإن كنت تنتقل إلى الووكومرس من منصة أخرى، فابدأ بالمقال الذي يشرح ما يتغير في الفهرسة بعد الانتقال، لأن نقل الروابط من أكثر ما يفقد المتجر ظهوره في هذه الحالة. وكل مقال يشرح الخطوة نفسها بالتفصيل، فتستطيع تنفيذها بنفسك أو مراجعتها مع من ينفذ لك."] },
    { slug: 'ecommerce-seo', name: 'سيو المتاجر', nameEn: 'E-commerce SEO',
      title: 'سيو المتاجر الإلكترونية: أدلة الظهور والمبيعات',
      description: 'تعلم سيو المتاجر الإلكترونية من الفهرسة وصفحات المنتج والتصنيف إلى AEO وGEO، واعرف لماذا لا يظهر متجرك في جوجل وكيف تصلح السبب. ابدأ بالدليل الأقرب',
      h1: 'مقالات سيو المتاجر',
      lede: 'ما يجعل المتجر يظهر في جوجل ويبيع: الأساسيات التقنية، بنية الصفحات، والمحتوى.' }
  ];

  function catBySlug(slug) {
    for (var i = 0; i < BLOG_CATS.length; i++) if (BLOG_CATS[i].slug === slug) return BLOG_CATS[i];
    return null;
  }
  function articleCats(a) {
    var list = (Array.isArray(a.categories) && a.categories.length) ? a.categories : (a.category ? [a.category] : []);
    return BLOG_CATS.filter(function (c) { return list.indexOf(c.slug) >= 0; })
      .map(function (c) { return c.slug; });
  }
  function primaryCategory(a) {
    var cats = articleCats(a || {});
    return cats.length ? cats[0] : '';
  }
  // قائمة المحرر تُبنى من BLOG_CATS نفسها، وهي مصدر تصنيفات الموقع،
  // حتى لا تختفي تصنيفات موجودة على الموقع من الداش بورد.
  function syncCategoryOptions() {
    var select = $('#f-category');
    if (!select) return;
    var current = select.value || '';
    select.innerHTML = '<option value="">بدون تصنيف</option>' + BLOG_CATS.map(function (c) {
      return '<option value="' + esc(c.slug) + '">' + esc(c.name) + '</option>';
    }).join('');
    select.value = catBySlug(current) ? current : '';
    var box = $('#f-categories-extra');
    if (box) {
      var checked = {};
      Array.prototype.slice.call(box.querySelectorAll('input:checked')).forEach(function (x) { checked[x.value] = true; });
      box.innerHTML = BLOG_CATS.map(function (c) {
        return '<label class="check-chip"><input type="checkbox" value="' + esc(c.slug) + '"' + (checked[c.slug] ? ' checked' : '') + '> ' + esc(c.name) + '</label>';
      }).join('');
    }
  }
  function setCategories(cats) {
    if (!Array.isArray(cats) || !cats.length) return BLOG_CATS;
    var sorted = cats.slice().sort(function (a, b) { return (a.order || 99) - (b.order || 99); });
    BLOG_CATS.length = 0;
    sorted.forEach(function (c) { BLOG_CATS.push(c); });
    syncCategoryOptions();
    return BLOG_CATS;
  }
  function loadCategories() {
    return fetch('/content/categories.json', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('categories HTTP ' + r.status);
      return r.json();
    }).then(setCategories).catch(function () { return BLOG_CATS; });
  }
  function chipsHtml(active) {
    return '<nav class="blog-filters" aria-label="تصنيفات المقالات">' +
      '<a href="/blog/"' + (active ? '' : ' aria-current="page"') + '>كل المقالات</a>' +
      BLOG_CATS.map(function (c) {
        return '<a href="/blog/category/' + c.slug + '/"' + (active === c.slug ? ' aria-current="page"' : '') + '>' + esc(c.name) + '</a>';
      }).join('') + '</nav>';
  }
  function blogGrid(pub) {
    return '<ul class="blog-grid" role="list">' + pub.map(function (a) {
      return '<li class="blog-item"><a class="blog-card" href="/blog/' + esc(a.slug) + '/">' +
        (a.cover ? '<div class="blog-cover"><img src="' + esc(assetPath(a.cover)) + '" alt="' + esc(a.coverAlt || '') + '" width="' + (a.coverW || 1600) + '" height="' + (a.coverH || 900) + '" loading="lazy" decoding="async"></div>' : '') +
        '<div class="blog-card-body"><h3>' + esc(a.title) + '</h3><p>' + esc(a.description || '') + '</p>' + cardMeta(a) + '<span class="blog-card-more" aria-hidden="true">اقرأ المقال ←</span></div></a></li>';
    }).join('') + '</ul>';
  }
  var PAGE_SIZE = 10;
  function sortedPublished(all, catSlug) {
    var bySlug = {};
    (all || []).forEach(function (a) {
      if (!a || a.status !== 'published' || !a.slug) return;
      if (catSlug && articleCats(a).indexOf(catSlug) < 0) return;
      if (!bySlug[a.slug] || String(a.updated || a.date || '') > String(bySlug[a.slug].updated || bySlug[a.slug].date || '')) bySlug[a.slug] = a;
    });
    return Object.keys(bySlug).map(function (slug) { return bySlug[slug]; })
      .sort(function (x, y) {
        return String(y.date || '').localeCompare(String(x.date || '')) ||
          String(y.updated || '').localeCompare(String(x.updated || '')) ||
          String(x.slug).localeCompare(String(y.slug));
      });
  }
  function pageCount(total) { return Math.max(1, Math.ceil(total / PAGE_SIZE)); }
  function pageSlice(pub, page) {
    var total = pageCount(pub.length);
    var current = Math.min(Math.max(1, page || 1), total);
    return { items: pub.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE), page: current, total: total };
  }
  function paginationPath(base, page) {
    return page <= 1 ? base : base + 'page/' + page + '/';
  }
  function paginationHtml(base, page, total) {
    if (total <= 1) return '';
    var nums = [];
    if (total <= 7) {
      for (var i = 1; i <= total; i++) nums.push(i);
    } else {
      nums = [1];
      if (page > 3) nums.push('…');
      for (var n = Math.max(2, page - 1); n <= Math.min(total - 1, page + 1); n++) nums.push(n);
      if (page < total - 2) nums.push('…');
      nums.push(total);
    }
    var out = '<nav class="blog-pagination" aria-label="صفحات المقالات">';
    out += page > 1
      ? '<a href="' + paginationPath(base, page - 1) + '" rel="prev">→ السابق</a>'
      : '<span class="is-disabled" aria-disabled="true">→ السابق</span>';
    nums.forEach(function (n) {
      if (n === '…') { out += '<span class="is-ellipsis" aria-hidden="true">…</span>'; return; }
      out += n === page
        ? '<a href="' + paginationPath(base, n) + '" aria-current="page" aria-label="الصفحة ' + arDigits(n) + '">' + arDigits(n) + '</a>'
        : '<a href="' + paginationPath(base, n) + '" aria-label="الصفحة ' + arDigits(n) + '">' + arDigits(n) + '</a>';
    });
    out += page < total
      ? '<a href="' + paginationPath(base, page + 1) + '" rel="next">التالي ←</a>'
      : '<span class="is-disabled" aria-disabled="true">التالي ←</span>';
    return out + '</nav>';
  }
  function catLine(a) {
    var cats = articleCats(a);
    if (!cats.length) return '';
    return '<p class="art-cat"><span>التصنيف:</span> ' + cats.map(function (slug) {
      var c = catBySlug(slug);
      return '<a href="/blog/category/' + c.slug + '/">' + esc(c.name) + '</a>';
    }).join(' · ') + '</p>\n';
  }
  function categoryHtml(cat, all, A, page) {
    var pub = sortedPublished(all, cat.slug);
    var pg = pageSlice(pub, page);
    var base = '/blog/category/' + cat.slug + '/';
    var url = SITE + paginationPath(base, pg.page);
    var main =
      '<section class="art"><div class="wrap">\n' +
      '<nav class="crumbs" aria-label="مسار التنقل"><a href="/">الرئيسية</a><span>/</span><a href="/blog/">المقالات</a><span>/</span>' + (pg.page > 1 ? '<a href="' + base + '">' + esc(cat.name) + '</a><span>/</span><span>صفحة ' + arDigits(pg.page) + '</span>' : '<span>' + esc(cat.name) + '</span>') + '</nav>\n' +
      '<header class="art-head">\n<h1>' + esc(cat.h1) + '</h1>\n<p class="lede">' + esc(cat.lede) + '</p>\n</header>\n' +
      (cat.intro ? cat.intro.map(function (t) { return '<p class="cat-intro">' + esc(t) + '</p>\n'; }).join('') : '') +
      chipsHtml(cat.slug) + '\n' +
      (cat.slug === 'salla' ? '<p class="blog-hub">لدليل سلة الكامل صفحة مستقلة: <a href="/salla/">صفحة سلة</a>.</p>\n' : '') +
      (pub.length
        ? '<section class="blog-library" aria-label="' + esc(cat.h1) + '">' + blogGrid(pg.items) + paginationHtml(base, pg.page, pg.total) + '</section>\n'
        : '<p class="lede" style="margin-top:26px">لا توجد مقالات في هذا التصنيف بعد.</p>\n') +
      '<a class="back" href="/blog/">→ كل المقالات</a>\n' +
      '</div></section>';
    return pageShell({
      title: cat.title + (pg.page > 1 ? ' - صفحة ' + arDigits(pg.page) : '') + ' | مصطفى محمد',
      description: cat.description,
      url: url,
      ld: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [{
          '@type': 'CollectionPage',
          '@id': url + '#page',
          'url': url,
          'name': cat.title + (pg.page > 1 ? ' - صفحة ' + arDigits(pg.page) : ''),
          'description': cat.description,
          'dateModified': pub.map(function (a) { return String(a.updated || a.date || '').slice(0, 10); }).sort().pop() || todayISO(),
          'inLanguage': 'ar',
          'isPartOf': { '@id': SITE + '/#website' },
          'mainEntity': { '@id': url + '#blog' },
          'author': { '@id': SITE + '/#person' },
          'breadcrumb': { '@id': url + '#breadcrumbs' }
        }, {
          '@type': 'Person',
          '@id': SITE + '/#person',
          'name': 'مصطفى محمد',
          'alternateName': 'Mostafa Mohamed',
          'jobTitle': 'أخصائي SEO',
          'url': SITE + '/',
          'image': SITE + '/img/mostafa.webp',
          'email': 'mostafamohamed7512@gmail.com',
          'telephone': '+201036009578',
          'sameAs': ['https://www.linkedin.com/in/mostafamohamed-seo', 'https://github.com/mostafa-mohamed-seo']
        }, {
          '@type': 'Blog',
          '@id': url + '#blog',
          'url': url,
          'name': cat.h1,
          'description': cat.description,
          'inLanguage': 'ar',
          'isPartOf': { '@id': SITE + '/#website' },
          'blogPost': pg.items.map(function (a) {
            return { '@type': 'BlogPosting', 'headline': a.title, 'url': SITE + '/blog/' + a.slug + '/', 'datePublished': a.date || '' };
          })
        }, {
          '@type': 'BreadcrumbList',
          '@id': url + '#breadcrumbs',
          'itemListElement': [
            { '@type': 'ListItem', 'position': 1, 'name': 'الرئيسية', 'item': SITE + '/' },
            { '@type': 'ListItem', 'position': 2, 'name': 'المقالات', 'item': SITE + '/blog/' },
            { '@type': 'ListItem', 'position': 3, 'name': cat.name, 'item': SITE + base }
          ].concat(pg.page > 1 ? [{ '@type': 'ListItem', 'position': 4, 'name': 'صفحة ' + arDigits(pg.page), 'item': url }] : [])
        }]
      }),
      main: main
    }, A);
  }

  function blogIndexHtml(all, A, page) {
    var pub = sortedPublished(all);
    var pg = pageSlice(pub, page);
    var base = '/blog/';
    var url = SITE + paginationPath(base, pg.page);
    var main =
      '<section class="art"><div class="wrap">\n' +
      '<nav class="crumbs" aria-label="مسار التنقل"><a href="/">الرئيسية</a><span>/</span>' + (pg.page > 1 ? '<a href="/blog/">المقالات</a><span>/</span><span>صفحة ' + arDigits(pg.page) + '</span>' : '<span>المقالات</span>') + '</nav>\n' +
      '<header class="art-head">\n<h1>مقالات عن SEO للمتاجر والمواقع</h1>\n' +
      '<p class="lede">شرح عملي من الشغل الفعلي: سيو المتاجر، السيو التقني، المحتوى، والقياس.</p>\n' +
      '</header>\n' + chipsHtml('') + '\n' +
      '<p class="blog-hub">لدليل سلة الكامل صفحة مستقلة: <a href="/salla/">صفحة سلة</a>.</p>\n' +
      (pub.length
        ? '<section class="blog-library" aria-labelledby="blog-list-heading"><h2 id="blog-list-heading">كل المقالات' + (pg.page > 1 ? ' - صفحة ' + arDigits(pg.page) : '') + '</h2>' + blogGrid(pg.items) + paginationHtml(base, pg.page, pg.total) + '</section>\n'
        : '<p class="lede" style="margin-top:26px">لا توجد مقالات منشورة بعد.</p>\n') +
      '<a class="back" href="/">→ رجوع للصفحة الرئيسية</a>\n' +
      '</div></section>';
    return pageShell({
      title: 'مقالات سيو المتاجر الإلكترونية: سلة وزد وشوبيفاي' + (pg.page > 1 ? ' - صفحة ' + arDigits(pg.page) : '') + ' | مصطفى محمد',
      description: 'أدلة عملية لأصحاب المتاجر في السعودية والخليج عن سيو سلة وزد وشوبيفاي وووكومرس، وإنشاء المتجر وتصميمه وتحويل بحث جوجل إلى طلبات. اختر مشكلتك وابدأ',
      url: url,
      ld: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [{
          '@type': 'CollectionPage',
          '@id': url + '#page',
          'url': url,
          'name': 'مقالات سيو المتاجر الإلكترونية: سلة وزد وشوبيفاي' + (pg.page > 1 ? ' - صفحة ' + arDigits(pg.page) : '') + ' | مصطفى محمد',
          'description': 'أدلة عملية لأصحاب المتاجر في السعودية والخليج عن سيو سلة وزد وشوبيفاي وووكومرس، وإنشاء المتجر وتصميمه وتحويل بحث جوجل إلى طلبات. اختر مشكلتك وابدأ',
          'dateModified': pub.map(function (a) { return String(a.updated || a.date || '').slice(0, 10); }).sort().pop() || todayISO(),
          'inLanguage': 'ar',
          'isPartOf': { '@id': SITE + '/#website' },
          'mainEntity': { '@id': url + '#blog' },
          'breadcrumb': { '@id': url + '#breadcrumbs' }
        }, {
          '@type': 'Blog',
          '@id': url + '#blog',
          'url': url,
          'name': 'مقالات سيو المتاجر الإلكترونية: سلة وزد وشوبيفاي',
          'description': 'أدلة عملية لأصحاب المتاجر في السعودية والخليج عن سيو سلة وزد وشوبيفاي وووكومرس، وإنشاء المتجر وتصميمه وتحويل بحث جوجل إلى طلبات. اختر مشكلتك وابدأ',
          'inLanguage': 'ar',
          'isPartOf': { '@id': SITE + '/#website' },
          'publisher': { '@id': SITE + '/#person' },
          'blogPost': pg.items.map(function (a) {
            var post = {
              '@type': 'BlogPosting',
              '@id': SITE + '/blog/' + a.slug + '/#article',
              'url': SITE + '/blog/' + a.slug + '/',
              'headline': a.title,
              'datePublished': a.date || todayISO()
            };
            if (a.cover) post.image = assetUrl(a.cover);
            return post;
          })
        }, {
          '@type': 'BreadcrumbList',
          '@id': url + '#breadcrumbs',
          'itemListElement': [
            { '@type': 'ListItem', 'position': 1, 'name': 'الرئيسية', 'item': SITE + '/' },
            { '@type': 'ListItem', 'position': 2, 'name': 'المقالات', 'item': SITE + '/blog/' }
          ].concat(pg.page > 1 ? [{ '@type': 'ListItem', 'position': 3, 'name': 'صفحة ' + arDigits(pg.page), 'item': url }] : [])
        }]
      }),
      main: main
    }, Object.assign({}, A, { css: A.css + '\n.article-categories{display:block;margin-top:24px;max-width:100%}\n.article-categories h2{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;font-size:21px;margin-bottom:12px}\n.article-categories h2 span[lang=en]{font-size:14px;font-weight:500;color:var(--mut)}\n.article-categories ul{display:flex;flex-wrap:wrap;gap:10px;list-style:none}\n.article-categories a{gap:12px;border-color:var(--acc)}\n.article-categories .category-mark{width:30px;height:30px;flex:0 0 30px;display:grid;place-items:center;background:#fff;border-radius:7px}\n.article-categories .category-mark img{display:block;width:20px;height:20px;object-fit:contain}\n.article-categories a span[lang=en]{font-size:14px;color:var(--mut)}\n.blog-library{margin-block-start:34px}.blog-library h2{font-size:clamp(22px,3vw,29px);margin-block-end:16px}\n.blog-grid{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;align-items:stretch}\n.blog-item{min-width:0;display:flex}.blog-card{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--line);border-radius:16px;background:var(--s1);transition:border-color .2s}\n.blog-card:hover,.blog-card:focus-visible{border-color:var(--acc);text-decoration:none}.blog-card:focus-visible{outline:2px solid var(--acc);outline-offset:3px}\n.blog-cover{width:100%;aspect-ratio:16/9;display:grid;place-items:center;overflow:hidden;background:#121c30;border-block-end:1px solid var(--line)}\n.blog-cover img{display:block;width:100%;height:100%;min-width:0;min-height:0;object-fit:contain}\n.blog-card-body{min-width:0;flex:1;display:flex;flex-direction:column;gap:8px;padding:16px 18px}\n.blog-card h3{margin:0;font-size:clamp(17px,1.55vw,20px);line-height:1.55;overflow-wrap:break-word}\n.blog-card p{color:var(--mut);font-size:14px;line-height:1.8;margin:0 0 5px}\n.blog-card-more{margin-block-start:auto;color:var(--acc);font-size:14px;font-weight:700}\n@media(max-width:1100px){.blog-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media(max-width:639px){.blog-grid{grid-template-columns:1fr;gap:16px}.blog-card-body{padding:15px 16px}}\n' }));
  }

  // The category page stays static and crawlable; only its article list is regenerated.
  function sallaHubHtml(existing, all) {
    var start = '<!-- salla-articles:start -->', end = '<!-- salla-articles:end -->';
    var i = existing.indexOf(start), j = existing.indexOf(end);
    if (i < 0 || j <= i) throw new Error('مش لاقي قائمة تصنيف سلة');
    var pub = all.filter(function (a) { return a.status === 'published' && articleCats(a).indexOf('salla') >= 0; })
      .sort(function (x, y) { return String(y.date || '').localeCompare(String(x.date || '')); });
    var list = pub.map(function (a) {
      return '<li><a class="hub-guide" href="/blog/' + esc(a.slug) + '/"><h3>' + esc(a.title) + '</h3><p>' + esc(a.description || '') + '</p><span aria-hidden="true">اقرأ الدليل ←</span></a></li>';
    }).join('\n') || '<li>لا توجد مقالات منشورة في تصنيف سلة حاليًا.</li>';
    var out = existing.slice(0, i + start.length) + '\n' + list + '\n' + existing.slice(j);
    out = out.replace(/(<h3 data-salla-topic="([a-z0-9-]+)">)([\s\S]*?)(<\/h3>)/g, function (_, open, slug, inner, close) {
      var label = inner.replace(/^<a href="[^"]*">([\s\S]*?)<\/a>$/, '$1');
      return open + (pub.some(function (r) { return r.slug === slug; }) ? '<a href="/blog/' + esc(slug) + '/">' + label + '</a>' : label) + close;
    });
    return out.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, function (_, open, text, close) {
      var schema = JSON.parse(text);
      schema['@graph'].filter(function (n) { return n['@type'] === 'ItemList'; })[0].itemListElement = pub.map(function (a, position) {
        return { '@type': 'ListItem', position: position + 1, name: a.title, url: SITE + '/blog/' + a.slug + '/' };
      });
      return open + JSON.stringify(schema).replace(/</g, '\\u003c') + close;
    });
  }


  function replaceMetaTag(html, attr, name, value) {
    var re = new RegExp('(<meta[^>]+' + attr + '=["\']' + name + '["\'][^>]+content=["\'])[^"\']*(["\'])', 'i');
    if (re.test(html)) return html.replace(re, '$1' + esc(value) + '$2');
    re = new RegExp('(<meta[^>]+content=["\'])[^"\']*(["\'][^>]+' + attr + '=["\']' + name + '["\'])', 'i');
    return html.replace(re, '$1' + esc(value) + '$2');
  }
  function syncCategoryHead(html, cat) {
    var title = cat.title + ' | مصطفى محمد';
    var out = html.replace(/<title>[\s\S]*?<\/title>/i, '<title>' + esc(title) + '</title>');
    out = replaceMetaTag(out, 'name', 'description', cat.description);
    out = replaceMetaTag(out, 'property', 'og:title', title);
    out = replaceMetaTag(out, 'property', 'og:description', cat.description);
    out = replaceMetaTag(out, 'name', 'twitter:title', title);
    out = replaceMetaTag(out, 'name', 'twitter:description', cat.description);
    return out;
  }

  // تحديث صفحة تصنيف موجودة في مكانها: قائمة المقالات وبياناتها المنظمة فقط،
  // مع الحفاظ على عنوان الصفحة ووصفها ومقدمتها وتصميمها الحالي.
  // الصفحة الأولى تحافظ على قالبها الحالي، والصفحات التالية تُولّد كاملة
  // بعنوان وcanonical خاصين بها حتى لا تتكرر الصفحة الأولى في البحث.
  function categoryPageHtml(existing, cat, all, A, page) {
    if ((page || 1) > 1) return categoryHtml(cat, all, A, page);
    if (!existing) return categoryHtml(cat, all, A, 1);
    var pub = sortedPublished(all, cat.slug);
    var pg = pageSlice(pub, 1);
    var base = '/blog/category/' + cat.slug + '/';
    var list = pub.length
      ? '<section class="blog-library" aria-label="' + esc(cat.h1) + '">' + blogGrid(pg.items) + paginationHtml(base, pg.page, pg.total) + '</section>'
      : '<p class="lede" style="margin-top:26px">لا توجد مقالات في هذا التصنيف بعد.</p>';
    var out = syncCategoryHead(existing, cat);
    if (/<section class="blog-library"[^>]*>[\s\S]*?<\/section>/.test(out)) {
      out = out.replace(/<section class="blog-library"[^>]*>[\s\S]*?<\/section>/, list);
    } else if (/<p class="lede" style="margin-top:26px">لا توجد مقالات في هذا التصنيف بعد\.<\/p>/.test(out)) {
      out = out.replace(/<p class="lede" style="margin-top:26px">لا توجد مقالات في هذا التصنيف بعد\.<\/p>/, list);
    } else {
      throw new Error('مش لاقي قائمة مقالات تصنيف ' + cat.name);
    }
    if (out.indexOf('.blog-pagination{') < 0) {
      var paginationCss = ARTICLE_CSS.split('\n').filter(function (line) {
        return line.indexOf('.blog-pagination') >= 0;
      }).join('\n');
      out = out.replace('</style>', '\n' + paginationCss + '\n</style>');
    }
    out = out.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, function (_, open, text, close) {
      var schema;
      try { schema = JSON.parse(text); } catch (e) { return open + text + close; }
      (schema['@graph'] || []).forEach(function (node) {
        if (node['@type'] === 'CollectionPage') {
          node.name = cat.title;
          node.description = cat.description;
          node.dateModified = pub.map(function (a) { return String(a.updated || a.date || '').slice(0, 10); }).sort().pop() || todayISO();
        }
        if (node['@type'] === 'Blog') {
          node.description = cat.description;
          node.blogPost = pg.items.map(function (a) {
            return { '@type': 'BlogPosting', headline: a.title, url: SITE + '/blog/' + a.slug + '/', datePublished: a.date || '' };
          });
        }
      });
      return open + JSON.stringify(schema).replace(/</g, '\\u003c') + close;
    });
    if (out !== existing) {
      out = out.replace(/"dateModified":"[^"]*"/, '"dateModified":"' + todayISO() + '"');
    }
    return out;
  }

  // صفحات Pagination الثابتة: /blog/page/2/ و/blog/category/<cat>/page/2/
  // تُولّد من بيانات المقالات نفسها مع كل نشر/إلغاء نشر/إعادة بناء،
  // وأي صفحة زائدة بعد نقص العدد تُحذف في نفس الـcommit.
  function paginationFiles(all, A) {
    var desired = {};
    var blogTotal = pageCount(sortedPublished(all).length);
    for (var bp = 2; bp <= blogTotal; bp++) {
      desired['blog/page/' + bp + '/index.html'] = blogIndexHtml(all, A, bp);
    }
    BLOG_CATS.forEach(function (cat) {
      var total = pageCount(sortedPublished(all, cat.slug).length);
      for (var cp = 2; cp <= total; cp++) {
        desired['blog/category/' + cat.slug + '/page/' + cp + '/index.html'] = categoryHtml(cat, all, A, cp);
      }
    });
    return desired;
  }
  function probePagination(base) {
    var found = [];
    function next(n) {
      if (n > 200) return Promise.resolve(found);
      var path = base + 'page/' + n + '/index.html';
      return getFile(path).then(function (file) {
        if (!file) return found;
        found.push(file);
        return next(n + 1);
      });
    }
    return next(2);
  }

  function commitWithCategories(files, all, message, A) {
    var paths = ['salla/index.html'].concat(BLOG_CATS.map(function (c) {
      return 'blog/category/' + c.slug + '/index.html';
    }));
    var bases = ['blog/'].concat(BLOG_CATS.map(function (c) {
      return 'blog/category/' + c.slug + '/';
    }));
    return Promise.all([
      Promise.all(paths.map(function (path) { return getFile(path); })),
      Promise.all(bases.map(function (base) { return probePagination(base); }))
    ]).then(function (both) {
      var res = both[0];
      var hub = res[0];
      if (!hub) throw new Error('صفحة تصنيف سلة مش موجودة');
      var updates = [];
      var nextHub = sallaHubHtml(hub.content, all);
      if (hub.content !== nextHub) updates.push({ path: 'salla/index.html', content: nextHub });
      BLOG_CATS.forEach(function (cat, i) {
        var path = 'blog/category/' + cat.slug + '/index.html';
        var current = res[i + 1] ? res[i + 1].content : '';
        var next = categoryPageHtml(current, cat, all, A, 1);
        if (current !== next) updates.push({ path: path, content: next });
      });
      var desired = paginationFiles(all, A);
      var existingPages = {};
      both[1].forEach(function (list) {
        list.forEach(function (file) { existingPages[file.path] = file.content; });
      });
      Object.keys(desired).forEach(function (path) {
        if (existingPages[path] !== desired[path]) updates.push({ path: path, content: desired[path] });
      });
      Object.keys(existingPages).forEach(function (path) {
        if (!desired[path]) updates.push({ path: path, content: null });
      });
      var updatePaths = {};
      updates.forEach(function (f) { updatePaths[f.path] = true; });
      var merged = files.filter(function (f) { return !updatePaths[f.path]; }).concat(updates);
      return commitFiles(merged, message);
    });
  }

  var SM_START = '<!-- articles:start -->';
  var SM_END = '<!-- articles:end -->';

  function seoControlPath(u) {
    var v = String(u || '').trim();
    if (v.indexOf(SITE) === 0) v = v.slice(SITE.length);
    if (v && v.charAt(0) !== '/') v = '/' + v;
    return v;
  }
  function seoControls() {
    return getFile('content/seo-controls.json').then(function (f) {
      if (!f) return { excludedUrls: [], extraUrls: [] };
      try { var d = JSON.parse(f.content); return { excludedUrls: d.excludedUrls || [], extraUrls: d.extraUrls || [] }; }
      catch (e) { return { excludedUrls: [], extraUrls: [] }; }
    }).catch(function () { return { excludedUrls: [], extraUrls: [] }; });
  }
  function sitemapXml(existing, all, controls) {
    // رابط واحد لكل مقال: لو المقال موجود أصلًا يتحدث تاريخه بدل ما يتكرر سطر جديد.
    var bySlug = {};
    all.filter(function (x) { return x.status === 'published'; }).forEach(function (a) {
      if (!bySlug[a.slug] || String(a.updated || a.date || '') > String(bySlug[a.slug].updated || bySlug[a.slug].date || '')) bySlug[a.slug] = a;
    });
    var excluded = {};
    ((controls && controls.excludedUrls) || []).forEach(function (u) { excluded[seoControlPath(u)] = true; });
    var pub = Object.keys(bySlug).map(function (k) { return bySlug[k]; })
      .filter(function (a) { return !excluded['/blog/' + a.slug + '/']; })
      .sort(function (x, y) { return String(y.date || '').localeCompare(String(x.date || '')); });
    var head, tail;
    if (existing) {
      var i = existing.indexOf(SM_START), j = existing.indexOf(SM_END);
      if (i >= 0 && j > i) {
        head = existing.slice(0, i);
        tail = existing.slice(j + SM_END.length);
      } else {
        var k = existing.lastIndexOf('</urlset>');
        if (k < 0) throw new Error('sitemap.xml مش سليم');
        head = existing.slice(0, k);
        tail = existing.slice(k);
      }
      // كتلة articles هي مصدر روابط المقالات الوحيد: أي سطر مقال بره الكتلة
      // (اتضاف يدويًا أو من نشر قديم) يتشال عشان ما يتكررش مع سطر الكتلة.
      var stripBlogUrls = function (s) {
        return s.replace(/[ \t]*<url>[\s\S]*?<\/url>\n?/g, function (m) {
          return m.indexOf('/blog/') >= 0 ? '' : m;
        });
      };
      head = stripBlogUrls(head);
      tail = stripBlogUrls(tail);
    } else {
      head = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
      tail = '</urlset>\n';
    }
    if (head && !/\n$/.test(head)) head += '\n';
    var lines = [];
    var seenUrls = {};
    pub.forEach(function (a) {
      seenUrls['/blog/' + a.slug + '/'] = true;
      lines.push('<url><loc>' + SITE + '/blog/' + a.slug + '/</loc><lastmod>' + String(a.updated || a.date || todayISO()).slice(0, 10) + '</lastmod></url>');
    });
    ((controls && controls.extraUrls) || []).forEach(function (x) {
      var path = seoControlPath(x && x.url);
      if (!/^\/blog\/[a-z0-9-]+\/$/.test(path) || excluded[path] || seenUrls[path]) return;
      seenUrls[path] = true;
      lines.push('<url><loc>' + SITE + path + '</loc><lastmod>' + String((x && x.lastmod) || todayISO()).slice(0, 10) + '</lastmod></url>');
    });
    if (tail && tail.charAt(0) !== '\n') tail = '\n' + tail;
    return head + SM_START + '\n' + lines.join('\n') + '\n' + SM_END + tail;
  }

  // فهرس الخريطة: تاريخ المقالات = أحدث تاريخ مقال منشور، وتاريخ الصفحات يفضل زي ما هو.
  function sitemapIndexXml(existing, all) {
    var dates = all.filter(function (x) { return x.status === 'published' && (x.updated || x.date); })
      .map(function (x) { return String(x.updated || x.date).slice(0, 10); }).sort();
    var artDate = dates.length ? dates[dates.length - 1] : todayISO();
    var pagesDate = '2026-12-28';
    if (existing) {
      var m = existing.match(/sitemap\/pages\.xml<\/loc><lastmod>([^<]+)<\/lastmod>/);
      if (m) pagesDate = m[1];
    }
    return '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      '<sitemap><loc>' + SITE + '/sitemap/pages.xml</loc><lastmod>' + pagesDate + '</lastmod></sitemap>\n' +
      '<sitemap><loc>' + SITE + '/sitemap/articles.xml</loc><lastmod>' + artDate + '</lastmod></sitemap>\n' +
      '</sitemapindex>\n';
  }

  var LLMS_SECTIONS = {
    'salla': 'سلة', 'zid': 'زد', 'shopify': 'شوبيفاي',
    'woocommerce': 'ووكومرس', 'ecommerce-seo': 'السيو والظهور في البحث'
  };

  // llms.txt يتحدث مع النشر: المقال الجديد يدخل قسمه عربي وإنجليزي،
  // والموجود ما يتكررش، واللي اتلغى نشره يتشال.
  function llmsTxt(existing, all) {
    if (!existing) return existing;
    var pub = all.filter(function (x) { return x.status === 'published'; });
    var pubSlugs = {};
    pub.forEach(function (a) { pubSlugs[a.slug] = a; });
    var splitAt = existing.indexOf('\n## English\n');
    var parts = splitAt >= 0
      ? [existing.slice(0, splitAt), existing.slice(splitAt + '\n## English\n'.length)]
      : [existing];
    parts = parts.map(function (part, partIdx) {
      var seen = {};
      var lines = part.split('\n').filter(function (line) {
        var m = line.match(/\/blog\/([a-z0-9-]+)\//);
        if (!m || line.indexOf('/blog/category/') >= 0) return true;
        if (!pubSlugs[m[1]]) return false; // مقال اتلغى نشره أو اتغير رابطه
        if (seen[m[1]]) return false; // سطر مكرر لنفس المقال
        seen[m[1]] = true;
        return true;
      });
      if (partIdx === 0) {
        lines = lines.map(function (line) {
          var m = line.match(/\/blog\/([a-z0-9-]+)\//);
          if (!m || !pubSlugs[m[1]]) return line;
          var a = pubSlugs[m[1]];
          return '- [' + a.title + '](' + SITE + '/blog/' + a.slug + '/)' + (a.description ? ' — ' + a.description : '');
        });
      }
      var text = lines.join('\n');
      pub.forEach(function (a) {
        var url = SITE + '/blog/' + a.slug + '/';
        if (text.indexOf(url) >= 0) return;
        var section = LLMS_SECTIONS[primaryCategory(a)] || 'السيو والظهور في البحث';
        var line = partIdx === 0
          ? '- [' + a.title + '](' + url + ')' + (a.description ? ' — ' + a.description : '')
          : '- ' + a.title + ': ' + url;
        var re = new RegExp('(### ' + section + '\\n\\n(?:- .*\\n)+)');
        if (re.test(text)) {
          text = text.replace(re, '$1' + line + '\n');
        } else {
          text = text.replace(/\n*$/, '\n') + '\n### ' + section + '\n\n' + line + '\n';
        }
      });
      return text;
    });
    return parts.length > 1 ? parts[0] + '\n## English\n' + parts[1] : parts[0];
  }

  // الرابط الرسمي الوحيد للسايت ماب في robots.txt.
  // sitemap/index.xml يفضل نسخة متوافقة، لكن لا يُعلن في robots.
  function robotsTxt(existing) {
    var lines = String(existing || 'User-agent: *\nAllow: /\n').split(/\r?\n/).filter(function (line) {
      return !/^\s*Sitemap\s*:/i.test(line) &&
        !/^\s*https?:\/\/\S*\/sitemap(?:\/index)?\.xml\s*$/i.test(line);
    });
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    return lines.join('\n') + '\n\nSitemap: ' + SITE + '/sitemap.xml\n';
  }

  // ملفات SEO اللي بتتحدث مع كل نشر/إلغاء/إعادة بناء، لو اتغيرت فعلًا بس.
  function seoExtraFiles(all) {
    return Promise.all([getFile('llms.txt'), getFile('sitemap.xml'), getFile('sitemap/index.xml'), getFile('robots.txt')])
      .then(function (res) {
        var files = [];
        var llms = res[0] ? llmsTxt(res[0].content, all) : null;
        if (llms && llms !== res[0].content) files.push({ path: 'llms.txt', content: llms });
        var idx = sitemapIndexXml(res[1] ? res[1].content : null, all);
        if (!res[1] || idx !== res[1].content) files.push({ path: 'sitemap.xml', content: idx });
        if (!res[2] || idx !== res[2].content) files.push({ path: 'sitemap/index.xml', content: idx });
        var robots = robotsTxt(res[3] ? res[3].content : null);
        if (!res[3] || robots !== res[3].content) files.push({ path: 'robots.txt', content: robots });
        return files;
      });
  }

  /* ---------------- state ---------------- */
  var S = { articles: [], local: {}, editing: null, A: null, busy: false };

  function loadLocal() {
    try { S.local = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}') || {}; }
    catch (e) { S.local = {}; }
    // Blob لا يعيش داخل JSON: مسودات قديمة قد تحمل _coverBlob ككائن فارغ.
    // الصورة نفسها محفوظة في _coverDataUrl ونسترجعها منه عند النشر.
    Object.keys(S.local).forEach(function (k) {
      if (S.local[k] && !isBlob(S.local[k]._coverBlob)) delete S.local[k]._coverBlob;
    });
  }
  function saveLocal() {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(S.local)); } catch (e) {}
  }
  function allArticles() {
    var bySlug = {};
    S.articles.forEach(function (a) { bySlug[a.slug] = a; });
    Object.keys(S.local).forEach(function (k) {
      if (!bySlug[k]) bySlug[k] = Object.assign({}, S.local[k], { _local: true });
    });
    return Object.keys(bySlug).map(function (k) { return bySlug[k]; });
  }
  function byDateDesc(a, b) { return String(b.date || '').localeCompare(String(a.date || '')); }

  function show(view) {
    ['gate', 'list', 'edit', 'settings'].forEach(function (v) {
      var el = $('#view-' + v) || $('#' + v);
      if (el) el.classList.toggle('hide', v !== view);
    });
  }

  /* ---------------- connection ---------------- */
  function checkConn() {
    return gh('/repos/' + OWNER + '/' + REPO).then(function (r) {
      var canWrite = r && r.permissions ? !!r.permissions.push : true;
      $('#conn-dot').classList.add('on');
      return canWrite;
    });
  }

  /* ---------------- list ---------------- */
  function renderList() {
    var list = allArticles().sort(byDateDesc);
    var pubCount = list.filter(function (a) { return a.status === 'published' && !a._local; }).length;
    $('#list-sub').textContent = list.length
      ? (list.length + ' مقال · ' + pubCount + ' منشور على الموقع')
      : 'مفيش مقالات لسه';
    $('#empty').classList.toggle('hide', list.length > 0);
    var rows = $('#rows');
    rows.innerHTML = list.map(function (a) {
      var badge = a._local
        ? '<span class="badge draft">مسودة على المتصفح</span>'
        : (a.status === 'published' ? '<span class="badge pub">منشور</span>' : '<span class="badge draft">مسودة</span>');
      return '<div class="row" data-slug="' + esc(a.slug) + '">' +
        '<div><div class="t">' + esc(a.title || '(بدون عنوان)') + '</div>' +
        '<div class="m">' + badge + '<code>/blog/' + esc(a.slug) + '/</code><span>' + esc(a.date || '') + '</span></div></div>' +
        '<div class="acts">' +
        (a._local ? '' : '<a class="btn btn-o btn-sm" href="/blog/' + esc(a.slug) + '/" target="_blank" rel="noopener">فتح</a>') +
        '<button type="button" class="btn btn-o btn-sm" data-act="edit">تعديل</button>' +
        (a._local ? '<button type="button" class="btn btn-danger btn-sm" data-act="discard">حذف المسودة</button>'
                  : '<button type="button" class="btn btn-danger btn-sm" data-act="unpublish">إلغاء النشر</button>') +
        '</div></div>';
    }).join('');
  }

  function refresh() {
    loadLocal();
    return listSources().then(function (list) {
      S.articles = list;
      renderList();
    }).catch(function (e) {
      renderList();
      toast('مشكلة في القراءة من جيت هاب: ' + e.message, 'err');
    });
  }

  /* ---------------- editor ---------------- */
  function emptyArticle() {
    return { title: '', seoTitle: '', slug: '', description: '', keyword: '', keywords: [], body: '', date: todayISO(), status: 'draft', cover: '', coverAlt: '', coverW: 0, coverH: 0, faq: [] };
  }

  function openEditor(a) {
    S.editing = a ? Object.assign({}, a) : emptyArticle();
    $('#edit-title').textContent = a ? 'تعديل: ' + (a.title || '') : 'مقال جديد';
    $('#f-title').value = S.editing.title || '';
    $('#f-seo-title').value = S.editing.seoTitle || '';
    $('#f-slug').value = S.editing.slug || '';
    $('#f-desc').value = S.editing.description || '';
    syncCategoryOptions();
    $('#f-category').value = primaryCategory(S.editing);
    var extraBox = $('#f-categories-extra');
    if (extraBox) Array.prototype.slice.call(extraBox.querySelectorAll('input')).forEach(function (x) { x.checked = articleCats(S.editing).indexOf(x.value) >= 0 && x.value !== primaryCategory(S.editing); });
    $('#f-keyword').value = S.editing.keyword || '';
    $('#f-keywords').value = (S.editing.keywords || []).join('، ');
    $('#f-body').value = S.editing.body || '';
    $('#f-cover-alt').value = S.editing.coverAlt || '';
    $('#f-faq').value = (S.editing.faq || []).map(function (f) { return f.q + ' | ' + f.a; }).join('\n');
    $('#f-cover').value = '';
    renderCoverThumb();
    $('#f-date').value = S.editing.date || todayISO();
    $('#save-state').textContent = '';
    show('edit');
    updateChecks();
    updatePreview();
    $('#f-title').focus();
  }

  function readForm() {
    S.editing = S.editing || emptyArticle();
    var selectedCategory = $('#f-category').value || '';
    var originalCategories = articleCats(S.editing);
    var extraCats = Array.prototype.slice.call(document.querySelectorAll('#f-categories-extra input:checked')).map(function (x) { return x.value; });
    var categories = !selectedCategory ? extraCats
      : [selectedCategory].concat(extraCats.filter(function (x) { return x !== selectedCategory; }));
    return {
      title: $('#f-title').value.trim(),
      seoTitle: $('#f-seo-title').value.trim(),
      slug: $('#f-slug').value.trim().toLowerCase(),
      description: $('#f-desc').value.trim(),
      category: selectedCategory,
      categories: categories,
      keyword: $('#f-keyword').value.trim(),
      keywords: $('#f-keywords').value.split(/[،,\n]/).map(function (x) { return x.trim(); }).filter(Boolean),
      body: $('#f-body').value,
      date: $('#f-date').value || todayISO(),
      status: 'published',
      cover: S.editing.cover || '',
      coverAlt: $('#f-cover-alt').value.trim(),
      faq: parseFaq($('#f-faq').value),
      coverW: S.editing.coverW || 0,
      coverH: S.editing.coverH || 0,
      coverJpg: S.editing.coverJpg || '',
      howTo: S.editing.howTo || null,
      summary: S.editing.summary || '',
      cta: S.editing.cta || '',
      _coverDataUrl: S.editing._coverDataUrl || '',
      _coverBlob: S.editing._coverBlob || null,
      _coverExt: S.editing._coverExt || ''
    };
  }

  function parseFaq(text) {
    return String(text || '').split('\n').map(function (line) {
      var t = line.trim();
      if (!t) return null;
      var i = t.indexOf('|');
      if (i < 1) return null;
      var q = t.slice(0, i).trim().replace(/^س\s*[:.\-]\s*/, '');
      var a = t.slice(i + 1).trim();
      if (!q || !a) return null;
      return { q: q, a: a };
    }).filter(Boolean);
  }

  function slugTaken(slug) {
    return allArticles().some(function (a) {
      return a.slug === slug && !(S.editing && S.editing.slug === slug);
    });
  }

  var DIALECT = ['مش', 'كده', 'كدا', 'كدة', 'خالص', 'بتاع', 'بتاعة', 'بتاعه', 'حاجة', 'حاجه',
    'إزاي', 'ازاي', 'إيه', 'ايه', 'ليه', 'فين', 'عايز', 'عاوز', 'عايزة', 'حابب', 'خلاص', 'برضه',
    'عشان', 'علشان', 'اللي', 'منين', 'لسه', 'دول', 'دي', 'ده', 'دة', 'بقى', 'بقوا', 'بتعمل',
    'بيعمل', 'بتحتاج', 'بيحتاج', 'محتاج', 'محتاجة', 'دلوقتي', 'دايما', 'دايمًا', 'شوية', 'أوي',
    'اوي', 'طب', 'بس', 'عندك', 'معاك', 'شفت', 'شفته', 'بيقول', 'بتقول', 'بيبقى', 'بقيت', 'خد',
    'هات', 'النهارده'];

  // تنبيه لغوي فقط: الكلمات العامية لا تمنع النشر، و«يعني» فصحى وليست في القائمة.
  function dialectHits(t) {
    var seen = {}, out = [];
    String(t || '').split(/[^\u0621-\u064A\u064B-\u0652]+/).forEach(function (w) {
      if (w && DIALECT.indexOf(w) >= 0 && !seen[w]) { seen[w] = 1; out.push(w); }
    });
    return out;
  }

  function problems(a) {
    var out = [];
    if (!a.title) out.push('العنوان مطلوب');
    if (!a.slug) out.push('رابط الصفحة (slug) مطلوب');
    else if (!slugOk(a.slug)) out.push('الرابط لازم حروف إنجليزية صغيرة وأرقام وشرطات بس');
    else if (slugTaken(a.slug)) out.push('الرابط ده مستخدم في مقال تاني');
    if (!a.description) out.push('وصف السيو مطلوب');
    if (!a.keyword) out.push('الكلمة المفتاحية مطلوبة');
    if (words(a.body) < 30) out.push('نص المقال قصير جدًا');
    if (hasCover(a) && !a.coverAlt) out.push('النص البديل للصورة (alt) مطلوب');
    return out;
  }

  function updateChecks() {
    var a = readForm();
    var et = effectiveTitle(a), tl = et.length, dl = a.description.length;
    var bodyHas = a.body.indexOf(a.keyword) >= 0;
    var dh = dialectHits(a.body);
    var items = [
      { ok: tl >= 30 && tl <= 65, t: 'طول عنوان السيو ' + tl + ' حرف (المناسب 30–65)' },
      { ok: dl >= 120 && dl <= 160, t: 'طول الوصف ' + dl + ' حرف (المناسب 120–160)' },
      { ok: !!a.keyword && et.indexOf(a.keyword) >= 0, t: 'الكلمة المفتاحية موجودة في عنوان السيو' },
      { ok: !!a.keyword && a.description.indexOf(a.keyword) >= 0, t: 'الكلمة المفتاحية موجودة في الوصف' },
      { ok: !!a.keyword && bodyHas, t: 'الكلمة المفتاحية موجودة في نص المقال' },
      { ok: dh.length === 0, t: dh.length ? 'تنبيه لغة لا يمنع النشر: كلمات عامية (' + dh.join('، ') + ')' : 'اللغة: فصحى مبسطة بلا كلمات عامية' },
      { ok: !!a.slug && slugOk(a.slug) && !slugTaken(a.slug), t: 'الرابط صالح ومش مستخدم' },
      { ok: !hasCover(a) || !!a.coverAlt, t: hasCover(a) ? 'فيه نص بديل للصورة' : 'مفيش صورة غلاف (اختياري)' }
    ];
    $('#checks').innerHTML = items.map(function (i) {
      return '<li class="' + (i.ok ? 'ok' : 'no') + '"><span class="ic">' + (i.ok ? '✓' : '!') + '</span><span>' + esc(i.t) + '</span></li>';
    }).join('');
    var c = $('#c-desc');
    c.textContent = dl + ' / 160';
    c.classList.toggle('warn', dl > 160 || (dl > 0 && dl < 120));
    var ct = $('#c-title');
    if (ct) {
      ct.textContent = tl + ' / 65';
      ct.classList.toggle('warn', tl > 65 || (tl > 0 && tl < 30));
    }
    $('#h-slug').classList.toggle('err', !!a.slug && !slugOk(a.slug));
  }

  function renderSerp(a) {
    var et = effectiveTitle(a);
    var t = $('#serp-t'), u = $('#serp-u'), d = $('#serp-d');
    if (!t) return;
    var thumb = $('#serp-thumb');
    var src = a._coverDataUrl || assetPath(a.cover);
    if (thumb) {
      if (src) { thumb.src = src; thumb.classList.remove('hide'); }
      else { thumb.removeAttribute('src'); thumb.classList.add('hide'); }
    }
    var oi = $('#og-img'), ot = $('#og-title'), od = $('#og-desc');
    if (ot) {
      ot.textContent = effectiveTitle(a) || 'عنوان المقال';
      od.textContent = a.description || 'وصف السيو هيظهر هنا.';
      oi.innerHTML = src ? '<img src="' + esc(src) + '" alt="">' : '<span>مفيش صورة غلاف</span>';
    }
    t.textContent = et || 'عنوان المقال';
    t.classList.toggle('serp-empty', !et);
    var url = SITE.replace(/^https?:\/\//, '') + ' › blog › ' + (a.slug || 'رابط-الصفحة');
    u.textContent = url;
    d.textContent = a.description || 'وصف السيو هيظهر هنا.';
    d.classList.toggle('serp-empty', !a.description);
  }

  function renderCoverThumb() {
    var box = $('#cover-thumb');
    if (!box) return;
    var src = S.editing._coverDataUrl || assetPath(S.editing.cover);
    box.innerHTML = src
      ? '<img src="' + esc(src) + '" alt="' + esc(S.editing.coverAlt || '') + '">'
      : '<span>مفيش صورة</span>';
    $('#cover-remove').classList.toggle('hide', !src);
    $('#alt-req').style.visibility = src ? 'visible' : 'hidden';
  }

  function handleCoverFile(file) {
    if (!file) return;
    $('#cover-info').textContent = 'بضغط الصورة…';
    prepareImage(file).then(function (out) {
      var fr = new FileReader();
      fr.onload = function () {
        S.editing._coverDataUrl = String(fr.result);
        S.editing._coverBlob = out.blob;
        S.editing._coverExt = out.name;
        S.editing.coverW = out.w;
        S.editing.coverH = out.h;
        S.editing.coverAlt = $('#f-cover-alt').value.trim() || S.editing.coverAlt || '';
        renderCoverThumb();
        $('#cover-info').textContent = 'الصورة: ' + kb(file.size) + ' ← ' + kb(out.blob.size) +
          ' بعد الضغط · ' + out.w + '×' + out.h + ' · ' + (out.name === 'webp' ? 'WebP' : 'JPEG');
        updateChecks(); updatePreview();
      };
      fr.readAsDataURL(out.blob);
    }).catch(function (e) {
      $('#cover-info').textContent = 'مشكلة في الصورة: ' + e.message;
    });
  }

  var pvTimer = null;
  function updatePreview() {
    clearTimeout(pvTimer);
    pvTimer = setTimeout(function () {
      var a = readForm();
      renderSerp(a);
      var ready = S.A ? Promise.resolve(S.A) : assets();
      ready.then(function (A) {
        S.A = A;
        var all = allArticles().filter(function (x) { return x.slug !== a.slug; });
        all.push(a);
        $('#preview').srcdoc = articleHtml(a, all, A);
      }).catch(function (e) {
        console.warn('preview failed', e && e.message);
      });
    }, 350);
  }

  /* ---------------- publish ---------------- */
  function setBusy(on, label) {
    S.busy = on;
    $$('#view-edit .btn').forEach(function (b) { b.disabled = on; });
    if (on && label) toast(label);
  }

  function publishCurrent() {
    if (S.busy) return;
    var a = readForm();
    var p = problems(a);
    if (p.length) { toast(p[0], 'err'); return; }
    var oldSlug = S.editing && S.editing.slug && S.editing.slug !== a.slug ? S.editing.slug : null;
    var oldCover = S.editing && S.editing.cover ? S.editing.cover : '';
    setBusy(true, 'جاري النشر…');
    var A, existing, coverPath = a.cover || '', coverB64 = null;

    var prepCover = Promise.resolve();
    var hasNewCover = false;
    if (isBlob(a._coverBlob)) {
      hasNewCover = true;
      coverPath = 'img/articles/' + a.slug + '-cover.' + (a._coverExt || 'webp');
      prepCover = blobToB64(a._coverBlob).then(function (b64) { coverB64 = b64; });
    } else if (dataUrlParts(a._coverDataUrl)) {
      // مسودة محفوظة: الصورة موجودة كـ data URL بعد ما الـ Blob ضاع في JSON.
      var parts = dataUrlParts(a._coverDataUrl);
      hasNewCover = true;
      coverPath = 'img/articles/' + a.slug + '-cover.' + (a._coverExt || parts.ext);
      coverB64 = parts.b64;
    }
    // غير كده: رابط/مسار صورة موجود يفضل زي ما هو، أو مفيش صورة أصلاً.

    prepCover
      .then(function () { return assets(); })
      .then(function (x) { A = x; return Promise.all([getFile('sitemap/articles.xml'), seoControls()]); })
      .then(function (both) {
        existing = both[0] ? both[0].content : null;
        var controls = both[1];
        var rec = {
          title: a.title, seoTitle: a.seoTitle, slug: a.slug, description: a.description, sources: a.sources,
          keyword: a.keyword, keywords: a.keywords, body: a.body, date: a.date, status: 'published', category: a.category, categories: a.categories,
          faq: a.faq, summary: a.summary, cta: a.cta,
          cover: assetPath(coverPath), coverAlt: a.coverAlt || '',
          coverW: a.coverW || 0, coverH: a.coverH || 0,
          updated: new Date().toISOString()
        };
        if (a.howTo) {
          var lines = String(a.body || '').split(/\r?\n/), i = lines.indexOf('## ' + a.howTo.name);
          var steps = [];
          if (i >= 0) {
            for (var k = i + 1; k < lines.length && !/^## /.test(lines[k]); k++) {
              var step = lines[k].trim().match(/^\d+[.)]\s+(.+)$/);
              if (step) steps.push(step[1]);
            }
          }
          if (steps.length) rec.howTo = { name: a.howTo.name, steps: steps };
        }
        if (a.coverJpg && !hasNewCover) rec.coverJpg = assetPath(a.coverJpg);
        if (hasNewCover) { rec.coverW = a.coverW || 1600; rec.coverH = a.coverH || 900; }
        var all = allArticles().filter(function (x) { return x.slug !== a.slug && x.slug !== oldSlug; });
        all.push(rec);
        var files = [
          { path: 'content/articles/' + a.slug + '.json', content: JSON.stringify(rec, null, 2) + '\n' },
          { path: 'blog/' + a.slug + '/index.html', content: articleHtml(rec, all, A) },
          { path: 'blog/index.html', content: blogIndexHtml(all, A) },
          { path: 'sitemap/articles.xml', content: sitemapXml(existing, all, controls) }
        ];
        if (coverB64) files.push({ path: coverPath.replace(/^\//, ''), b64: coverB64 });
        if (oldCover && assetPath(oldCover) !== assetPath(coverPath)) files.push({ path: oldCover.replace(/^\//, ''), content: null });
        if (oldSlug) {
          files.push({ path: 'content/articles/' + oldSlug + '.json', content: null });
          files.push({ path: 'blog/' + oldSlug + '/index.html', content: null });
        }
        return seoExtraFiles(all).then(function (extra) { return commitWithCategories(files.concat(extra), all, 'نشر مقال: ' + a.title, A); });
      })
      .then(function () {
        delete S.local[a.slug];
        saveLocal();
        return refresh();
      })
      .then(function () {
        setBusy(false);
        var url = SITE + '/blog/' + a.slug + '/';
        toast('اتنشر ✓ الصفحة هتظهر خلال دقيقة تقريبًا: ' + url, 'ok');
        show('list');
      })
      .catch(function (e) {
        setBusy(false);
        var msg = e && e.message ? e.message : '';
        if (/FileReader|Blob|readAsDataURL/i.test(msg)) msg = 'مشكلة في صورة الغلاف. ارفع الصورة تاني أو احذفها وحاول النشر مرة أخرى.';
        toast('النشر فشل: ' + (msg || 'حصلت مشكلة غير متوقعة، حاول مرة أخرى.'), 'err');
      });
  }

  function saveDraft() {
    var a = readForm();
    if (!a.slug) { toast('اكتب رابط الصفحة الأول عشان أقدر أحفظ', 'err'); return; }
    a.status = 'draft';
    // لا نحفظ Blob في localStorage (بيتحول لكائن فارغ وبيكسر النشر بعدين)؛
    // _coverDataUrl كفاية لاسترجاع الصورة.
    var draft = Object.assign({}, a);
    delete draft._coverBlob;
    S.local[a.slug] = draft;
    saveLocal();
    toast('اتحفظت مسودة على المتصفح ده ✓', 'ok');
    refresh();
  }

  function unpublish(slug) {
    if (!confirm('إلغاء نشر "' + slug + '"؟ الصفحة هتتشال من الموقع.')) return;
    var A, existing;
    assets().then(function (x) { A = x; return Promise.all([getFile('sitemap/articles.xml'), seoControls()]); })
      .then(function (both) {
        existing = both[0] ? both[0].content : null;
        var controls = both[1];
        var all = allArticles().filter(function (x) { return x.slug !== slug; });
        var gone = allArticles().filter(function (x) { return x.slug === slug; })[0];
        var files = [
          { path: 'content/articles/' + slug + '.json', content: null },
          { path: 'blog/' + slug + '/index.html', content: null },
          { path: 'blog/index.html', content: blogIndexHtml(all, A) },
          { path: 'sitemap/articles.xml', content: sitemapXml(existing, all, controls) }
        ];
        if (gone && gone.cover) files.push({ path: String(gone.cover).replace(/^\//, ''), content: null });
        return seoExtraFiles(all).then(function (extra) { return commitWithCategories(files.concat(extra), all, 'إلغاء نشر مقال: ' + slug, A); });
      })
      .then(function () { toast('اتشال من الموقع ✓', 'ok'); return refresh(); })
      .catch(function (e) { toast('فشل: ' + e.message, 'err'); });
  }

  function rebuildAll() {
    if (S.busy) return;
    var pub = S.articles.filter(function (a) { return a.status === 'published'; });
    if (!pub.length) { toast('مفيش مقالات منشورة', 'err'); return; }
    if (!confirm('إعادة بناء ' + pub.length + ' صفحة بنفس التصميم الحالي للموقع؟')) return;
    S.busy = true;
    var A, existing;
    assets().then(function (x) { A = x; return Promise.all([getFile('sitemap/articles.xml'), seoControls()]); })
      .then(function (both) {
        existing = both[0] ? both[0].content : null;
        var controls = both[1];
        var files = pub.map(function (a) {
          return { path: 'blog/' + a.slug + '/index.html', content: articleHtml(a, pub, A) };
        });
        files.push({ path: 'blog/index.html', content: blogIndexHtml(pub, A) });
        files.push({ path: 'sitemap/articles.xml', content: sitemapXml(existing, pub, controls) });
        return seoExtraFiles(pub).then(function (extra) { return commitWithCategories(files.concat(extra), pub, 'إعادة بناء صفحات المقالات', A); });
      })
      .then(function () { S.busy = false; toast('اتعملت ✓', 'ok'); })
      .catch(function (e) { S.busy = false; toast('فشل: ' + e.message, 'err'); });
  }

  /* ---------------- events ---------------- */
  function wire() {
    syncCategoryOptions();
    $('#btn-new').addEventListener('click', function () {
      if (!token()) { show('gate'); return; }
      openEditor(null);
    });
    $('#btn-settings').addEventListener('click', function () {
      $('#s-token').value = token();
      $('#s-msg').textContent = '';
      show('settings');
    });
    $('#btn-back').addEventListener('click', function () { show('list'); refresh(); });
    $('#btn-back2').addEventListener('click', function () { show('list'); });
    $('#btn-refresh').addEventListener('click', function () { refresh(); });
    $('#btn-rebuild').addEventListener('click', rebuildAll);
    $('#btn-publish').addEventListener('click', publishCurrent);
    $('#btn-save-draft').addEventListener('click', saveDraft);
    $('#btn-preview').addEventListener('click', function () { updatePreview(); });

    $('#pv-desk').addEventListener('click', function () {
      $('#prev-frame').classList.remove('mob');
      $('#pv-desk').setAttribute('aria-pressed', 'true');
      $('#pv-mob').setAttribute('aria-pressed', 'false');
    });
    $('#pv-mob').addEventListener('click', function () {
      $('#prev-frame').classList.add('mob');
      $('#pv-mob').setAttribute('aria-pressed', 'true');
      $('#pv-desk').setAttribute('aria-pressed', 'false');
    });

    ['#f-title', '#f-seo-title', '#f-slug', '#f-desc', '#f-keyword', '#f-keywords', '#f-body', '#f-date', '#f-faq'].forEach(function (sel) {
      $(sel).addEventListener('input', function () {
        updateChecks();
        updatePreview();
      });
    });

    /* paste from Google Docs: keep anchor-text links, headings, lists, bold */
    $('#f-body').addEventListener('paste', function (e) {
      var cd = e.clipboardData || window.clipboardData;
      if (!cd) return;
      var html = cd.getData('text/html') || '';
      if (!/<(a|h[1-6]|ul|ol|strong|b|em|i)[\s>]/i.test(html)) return;
      var md = '';
      try { md = htmlToMarkdown(html); } catch (err) { md = ''; }
      if (!md) return;
      e.preventDefault();
      var ta = e.target;
      var start = ta.selectionStart == null ? ta.value.length : ta.selectionStart;
      var end = ta.selectionEnd == null ? start : ta.selectionEnd;
      var before = ta.value.slice(0, start), after = ta.value.slice(end);
      var pre = before && !/\n\n$/.test(before) ? (/\n$/.test(before) ? '\n' : '\n\n') : '';
      var post = after && !/^\n\n/.test(after) ? (/^\n/.test(after) ? '\n' : '\n\n') : '';
      ta.value = before + pre + md + post + after;
      var pos = (before + pre + md).length;
      ta.selectionStart = ta.selectionEnd = pos;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      toast('اتلصق المقال بروابطه وتنسيقه ✅ راجع المعاينة قبل النشر');
    });

    $('#f-cover').addEventListener('change', function (e) {
      handleCoverFile(e.target.files && e.target.files[0]);
    });
    $('#cover-remove').addEventListener('click', function () {
      S.editing._coverBlob = null;
      S.editing._coverDataUrl = '';
      S.editing._coverExt = '';
      S.editing.cover = '';
      S.editing.coverW = 0;
      S.editing.coverH = 0;
      $('#f-cover').value = '';
      $('#cover-info').textContent = 'اتشالت. لو رفعتها تاني، بتتصغّر وبتتحوّل WebP قبل النشر.';
      renderCoverThumb(); updateChecks(); updatePreview();
    });
    $('#f-cover-alt').addEventListener('input', function () {
      S.editing.coverAlt = $('#f-cover-alt').value.trim();
      renderCoverThumb(); updateChecks();
    });

    $('#f-title').addEventListener('blur', function () {
      var t = $('#f-title').value.trim();
      if (!$('#f-slug').value && /^[\x20-\x7E]+$/.test(t)) {
        $('#f-slug').value = t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
        updateChecks(); updatePreview();
      }
    });

    $('#rows').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var row = btn.closest('.row');
      var slug = row.getAttribute('data-slug');
      var act = btn.getAttribute('data-act');
      if (act === 'edit') {
        var a = allArticles().filter(function (x) { return x.slug === slug; })[0];
        if (a) openEditor(a);
      } else if (act === 'unpublish') {
        unpublish(slug);
      } else if (act === 'discard') {
        if (confirm('حذف المسودة من المتصفح؟')) { delete S.local[slug]; saveLocal(); refresh(); }
      }
    });

    function saveToken(v) {
      localStorage.setItem(TOKEN_KEY, v.trim());
      return checkConn().then(function (canWrite) {
        if (!canWrite) throw new Error('التوكن شغال بس مالوش صلاحية كتابة على المستودع');
        return true;
      });
    }

    $('#gate-save').addEventListener('click', function () {
      var v = $('#gate-token').value.trim();
      if (!v) { $('#gate-msg').textContent = 'الصق التوكن الأول'; return; }
      $('#gate-msg').textContent = 'بختبر الاتصال…';
      saveToken(v).then(function () {
        $('#gate-msg').textContent = '';
        show('list');
        return refresh();
      }).catch(function (e) {
        localStorage.removeItem(TOKEN_KEY);
        $('#gate-msg').textContent = 'مشكلة: ' + e.message;
      });
    });
    $('#gate-help').addEventListener('click', function () { show('settings'); });

    $('#s-save').addEventListener('click', function () {
      var v = $('#s-token').value.trim();
      if (!v) { $('#s-msg').textContent = 'الصق التوكن الأول'; return; }
      $('#s-msg').textContent = 'بختبر الاتصال…';
      saveToken(v).then(function () {
        $('#s-msg').textContent = 'الاتصال شغال ✓';
        toast('الاتصال شغال ✓', 'ok');
      }).catch(function (e) {
        $('#s-msg').textContent = 'مشكلة: ' + e.message;
      });
    });
    $('#s-clear').addEventListener('click', function () {
      localStorage.removeItem(TOKEN_KEY);
      $('#s-token').value = '';
      $('#conn-dot').classList.remove('on');
      $('#s-msg').textContent = 'اتحذف من المتصفح';
    });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    wire();
    loadLocal();
    loadCategories();
    assets().then(function (A) { S.A = A; }).catch(function (e) { toast(e.message, 'err'); });
    if (!token()) { show('gate'); return; }
    checkConn().then(function (canWrite) {
      show('list');
      if (!canWrite) toast('التوكن مالوش صلاحية كتابة على المستودع', 'err');
      return refresh();
    }).catch(function (e) {
      if (e.status === 401) { show('gate'); return; }
      show('list');
      refresh();
    });
  }

  /* internal hooks: used to render pages outside the editor (build checks) */
  window.MSEO = { loadCategories: loadCategories, setCategories: setCategories, seoControls: seoControls, robotsTxt: robotsTxt, seoExtraFiles: seoExtraFiles, PAGE_SIZE: PAGE_SIZE, paginationHtml: paginationHtml, paginationFiles: paginationFiles, sortedPublished: sortedPublished, pageShell: pageShell, sallaHubHtml: sallaHubHtml, articleHtml: articleHtml, blogIndexHtml: blogIndexHtml, categoryHtml: categoryHtml, categoryPageHtml: categoryPageHtml, primaryCategory: primaryCategory, BLOG_CATS: BLOG_CATS, articleCats: articleCats, sitemapXml: sitemapXml, sitemapIndexXml: sitemapIndexXml, llmsTxt: llmsTxt, assets: assets, renderBody: renderBody, htmlToMarkdown: htmlToMarkdown, effectiveTitle: effectiveTitle };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
