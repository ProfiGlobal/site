// Кроковий чек: малює картинку 1080×1920 з кроків за тиждень. Той самий код піде на сайт.
(function (root) {
  var W = 1080, H = 1920, INK = '#23252b';
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function fmt(n, loc) { return new Intl.NumberFormat(loc, { useGrouping: true }).format(n).replace(/[\u00a0\u202f]/g, ' '); }

  function draw(cv, d) {
    var c = cv.getContext('2d'), t = d.t, F = d.font, rtl = d.rtl, sum = d.days.reduce(function (a, b) { return a + b; }, 0);
    cv.width = W; cv.height = H; c.direction = rtl ? 'rtl' : 'ltr';
    var r = rng(sum + 7);
    // тло
    if (d.bg) { c.fillStyle = d.bg; c.fillRect(0, 0, W, H); }

    var pw = 760, ph = 1664, z = 20, teeth = pw / z;           // папір
    c.save();
    c.translate(W / 2, H / 2); c.rotate(-0.022); c.scale(.95, .95); c.translate(-pw / 2, -ph / 2);
    function paper() {
      c.beginPath(); c.moveTo(0, 0);
      for (var i = 0; i < teeth; i++) { c.lineTo(i * z + z / 2, -13); c.lineTo((i + 1) * z, 0); }
      c.lineTo(pw, ph);
      for (i = teeth; i > 0; i--) { c.lineTo(i * z - z / 2, ph + 13); c.lineTo((i - 1) * z, ph); }
      c.closePath();
    }
    c.save(); c.shadowColor = d.shadow; c.shadowBlur = 0; c.shadowOffsetX = 16; c.shadowOffsetY = 20; c.fillStyle = '#fbfaf6'; paper(); c.fill(); c.restore();
    c.save(); paper(); c.clip();
    // легкі згини паперу
    [0.3185, 0.735].forEach(function (k) {
      var y = ph * k, g = c.createLinearGradient(0, y - 60, 0, y + 60);
      g.addColorStop(0, 'rgba(35,37,43,0)'); g.addColorStop(.49, 'rgba(35,37,43,.055)'); g.addColorStop(.51, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, y - 60, pw, 120);
    });

    c.fillStyle = INK; c.textBaseline = 'alphabetic';
    var L = 62, R = pw - 62, y = 0, A = rtl ? R : L, B = rtl ? L : R, a1 = rtl ? 'right' : 'left', b1 = rtl ? 'left' : 'right';   // A початок рядка, B кінець
    function wid(s, size) { c.save(); c.font = '400 ' + size + 'px ' + F; var m = c.measureText(s).width; c.restore(); return m; }
    function txt(s, x, yy, size, align, sy, lim) {
      c.save(); c.font = '400 ' + size + 'px ' + F; c.textAlign = align || 'left'; c.translate(x, yy); c.scale(1, sy || 1);
      var m = c.measureText(s).width, max = lim || R - L; if (m > max) c.scale(max / m, 1);
      c.fillText(s, 0, 0); c.restore();
    }
    function num(s, yy, size, sy) {                             // вузький проміжок між тисячами
      var p = s.split(' '), x = B; if (p.length < 2 || rtl) return txt(s, B, yy, size, b1, sy);
      c.save(); c.font = '400 ' + size + 'px ' + F; c.textAlign = 'right';
      p.reverse().forEach(function (g) { c.save(); c.translate(x, yy); c.scale(1, sy || 1); c.fillText(g, 0, 0); c.restore(); x -= c.measureText(g).width + size * .2; }); c.restore();
    }
    function row(a, b, yy, size) { var m = wid(a, size) + wid(b, size), max = R - L - 34, k = m > max ? max / m : 1; txt(a, A, yy, size, a1, 1, wid(a, size) * k); txt(b, B, yy, size, b1, 1, wid(b, size) * k); }
    function rule(yy) { c.save(); c.strokeStyle = INK; c.lineWidth = 3; c.setLineDash([13, 9]); c.beginPath(); c.moveTo(L, yy); c.lineTo(R, yy); c.stroke(); c.restore(); }

    // шапка
    c.save(); c.translate(pw / 2 - 58, 52); c.scale(1.62, 1.62); c.translate(-18, -12);
    d.soles.forEach(function (p) { c.fill(new Path2D(p)); }); c.restore();
    txt('WALKTALLY', pw / 2, 276, 66, 'center', 1.25);
    txt(t.sh, pw / 2, 322, 31, 'center');
    y = 384; rule(y);
    row(t.wk, d.range, y += 50, 31);
    row(t.ca, t.lg, y += 44, 31);
    rule(y += 32);

    // дні
    y += 14;
    d.days.forEach(function (n, i) { txt(d.names[i], A, y += 52, 38, a1); num(fmt(n, d.loc), y, 38); });
    rule(y += 36);

    // разом: подвійна висота, як у касових принтерів
    var tw = wid(fmt(sum, d.loc), 80);
    txt(t.to, A, y + 98, 46, a1, d.sys ? 1.25 : 1.7, R - L - tw - 24);
    num(fmt(sum, d.loc), y + 98, 80, 1.35);
    y += 98;
    row(t.di, '≈ ' + new Intl.NumberFormat(d.loc, { maximumFractionDigits: 1 }).format(sum * 0.7 / 1000 * (d.mi ? .621371 : 1)) + ' ' + (d.mi ? 'mi' : t.km), y += 58, 34);
    row(t.pa, t.pv, y += 46, 34);
    row(t.ch, t.cv, y += 46, 34);
    rule(y += 34);

    // статус покупця
    var s = sum < 21000 ? 0 : sum < 49000 ? 1 : 2;
    txt(t.st, pw / 2, y += 56, 31, 'center');
    txt(d.q[0] + [t.r0, t.r1, t.r2][s] + d.q[1], pw / 2, y += 72, 54, 'center', d.sys ? 1 : 1.25);
    txt(t.nr, pw / 2, y += 58, 27, 'center');

    // штрихкод: товщина штрихів за кроками кожного дня
    var bx = rtl ? L + 190 : L, by = y + 38, bh = 108, per = (R - L - 190) / 7, mx = Math.max.apply(0, d.days.concat([1]));
    d.days.forEach(function (n, i) {
      var x = bx + i * per, end = x + per - 3, k = .25 + .75 * n / mx;
      while (x < end) { var w = 2 + Math.floor(r() * 7 * k), g = 3 + Math.floor(r() * 7 * (1.25 - k)); c.fillRect(x, by, Math.min(w, end - x), bh); x += w + g; }
    });
    txt(t.mk, A, by + bh + 40, 27, a1, 1, R - L - 186); txt(d.url, A, by + bh + 78, 30, a1, 1, R - L - 186);
    var n = Math.sqrt(d.qr.length), m = 158 / n, qx = rtl ? L : R - 158, qy = by;
    for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) if (d.qr[a * n + b] === '1') c.fillRect(qx + b * m, qy + a * m, m + .4, m + .4);

    c.restore();
    // печатка
    var nw = Math.max.apply(0, d.names.map(function (x) { return wid(x, 38); })), vw = Math.max.apply(0, d.days.map(function (x) { return wid(fmt(x, d.loc), 38); }));
    var free = R - L - nw - vw, sw = Math.max(wid(t.s1, 38), wid(t.s2, 38)) + 48, k = Math.max(.62, Math.min(1, (free - 20) / (sw * .97 + 26))), mid = L + nw + free / 2;
    c.save(); c.translate(rtl ? pw - mid : mid, 716); c.rotate(-0.24); c.scale(k, k); c.globalAlpha = .9; c.strokeStyle = c.fillStyle = '#0c8f5c';
    c.font = '400 38px ' + F; c.textAlign = 'center';
    c.lineWidth = 6; c.strokeRect(-sw / 2, -66, sw, 124); c.lineWidth = 2; c.strokeRect(-sw / 2 + 9, -57, sw - 18, 106);
    c.fillText(t.s1, 0, -8); c.fillText(t.s2, 0, 36); c.restore();
    c.restore();
  }
  root.StepReceipt = { draw: draw, W: W, H: H };
})(window);

(function () {
  var D = window.RC; if (!D) return;
  var $ = function (i) { return document.getElementById(i); }, cv = $('rc-cv'), day = 864e5, now = new Date(), loc = D.code + '-u-nu-latn';
  var dates = [6, 5, 4, 3, 2, 1, 0].map(function (k) { return new Date(now.getFullYear(), now.getMonth(), now.getDate() - k); });
  var names = dates.map(function (x) { return D.days[(x.getDay() + 6) % 7]; }), SAMPLE = [4120, 6380, 3950, 7240, 5110, 9860, 2740];
  var df = new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'numeric' }), range;
  try { range = df.formatRange(dates[0], dates[6]); } catch (e) { range = df.format(dates[0]) + ' – ' + df.format(dates[6]); }
  range = range.replace(/[\u2009\u202f\u00a0]/g, ' ');
  var key = 'rc-' + dates[6].toDateString(), off = document.createElement('canvas'), btns = [].slice.call(document.querySelectorAll('[data-bg]')), pick = btns[0];
  var ua = navigator.userAgent, inApp = /FBAN|FBAV|FB_IAB|Instagram|Bytedance|musical_ly|TikTok|Line\/|; wv\)/i.test(ua), mi = D.code === 'en' && /^en(-(US|GB))?$/i.test(navigator.language || '');
  var box = $('rc-days'), inputs = names.map(function (n, i) {
    var l = document.createElement('label'), s = document.createElement('span'), f = document.createElement('input');
    s.textContent = n; f.inputMode = 'numeric'; f.autocomplete = 'off'; f.placeholder = SAMPLE[i]; f.enterKeyHint = i < 6 ? 'next' : 'done'; f.dir = 'ltr';
    l.append(s, f); box.append(l); return f;
  });
  try { (JSON.parse(localStorage.getItem(key)) || []).forEach(function (v, i) { if (v) inputs[i].value = v; }); } catch (e) {}
  function digits(v) { return v.replace(/\p{Nd}/gu, function (ch) { var c = ch.codePointAt(0); while (/\p{Nd}/u.test(String.fromCodePoint(c - 1)) && ch.codePointAt(0) - c < 9) c--; return ch.codePointAt(0) - c; }).replace(/\D/g, '').slice(0, 6); }
  function own() { return inputs.some(function (f) { return f.value; }); }
  function vals() { return own() ? inputs.map(function (f) { return +f.value || 0; }) : SAMPLE; }
  function paint(to, see) {                                    // see: на сторінці темно-синє тло прозоре, у картинці завжди залите
    var b = pick.dataset.bg;
    window.StepReceipt.draw(to, { t: D.t, names: names, days: vals(), loc: loc, range: range, url: 'profiglobal.app/receipt', font: D.font, rtl: D.rtl, sys: D.sys, q: D.q, qr: D.qr, soles: D.soles, mi: mi, bg: see && pick === btns[0] ? null : b, shadow: pick.dataset.sh });
    return to;
  }
  function draw() { paint(cv, true); }
  inputs.forEach(function (f, i) {
    f.addEventListener('input', function () { var v = digits(f.value); if (v !== f.value) f.value = v; draw(); try { localStorage.setItem(key, JSON.stringify(inputs.map(function (x) { return x.value; }))); } catch (e) {} });
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inputs[i + 1] ? inputs[i + 1].focus() : f.blur(); } });
  });
  btns.forEach(function (b) { b.addEventListener('click', function () { pick = b; btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); }); });
  function ready() { if (own()) return true; box.classList.remove('ask'); void box.offsetWidth; box.classList.add('ask'); inputs[0].focus(); return false; }
  function file(cb) { paint(off).toBlob(function (b) { cb(new File([b], 'walktally-receipt.png', { type: 'image/png' })); }, 'image/png'); }
  function hold() { $('rc-img').src = paint(off).toDataURL('image/png'); $('rc-hold').hidden = false; }
  var can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: [new File(['1'], 'a.png', { type: 'image/png' })] })); } catch (e) {}
  if (!can) $('rc-share').hidden = true;
  $('rc-share').addEventListener('click', function () {
    if (!ready()) return;
    var sum = vals().reduce(function (a, b) { return a + b; }, 0), text = D.t.sm.replace('{n}', new Intl.NumberFormat(loc).format(sum)) + '\n' + D.url;
    file(function (f) { navigator.share({ files: [f], text: text }).catch(function (e) { if (e.name !== 'AbortError') hold(); }); });
  });
  $('rc-save').addEventListener('click', function () {
    if (!ready()) return; if (inApp) return hold();
    file(function (f) { var a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4e3); });
  });
  $('rc-hold').addEventListener('click', function (e) { if (e.target.id !== 'rc-img') $('rc-hold').hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('rc-hold').hidden = true; });
  try { var src = new URLSearchParams(location.search).get('s'), pl = document.querySelector('a.get'); if (src && /^[a-z0-9-]{1,20}$/.test(src)) pl.href = pl.href.replace('utm_source%3Dreceipt', 'utm_source%3D' + src); } catch (e) {}
  draw();
  if (document.fonts && document.fonts.load) Promise.all((D.t.to + D.t.nr + names.join('') + 'Aa1ĄкΩạ').split('').filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (ch) { return document.fonts.load('40px ' + D.font, ch); })).then(draw, draw);
})();
