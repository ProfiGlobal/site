// Кроковий чек: малює картинку 1080×1350 з кроків за тиждень. Той самий код піде на сайт.
(function (root) {
  var W = 1080, H = 1350, INK = '#23252b';
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function fmt(n, loc) { return new Intl.NumberFormat(loc, { useGrouping: true }).format(n).replace(/[\u00a0\u202f]/g, ' '); }

  // Формат 4:5: у чатах і стрічках видно цілим, нічого не обрізається. Папір трохи похилений, а QR зі значком Google Play рівні: значок не можна нахиляти.
  function draw(cv, d) {
    var c = cv.getContext('2d'), t = d.t, F = d.font, rtl = d.rtl, sum = d.days.reduce(function (a, b) { return a + b; }, 0);
    cv.width = W; cv.height = H; c.direction = rtl ? 'rtl' : 'ltr';
    var r = rng(sum + 7);
    if (d.bg) { c.fillStyle = d.bg; c.fillRect(0, 0, W, H); }

    var pw = 880, ph = 1262, z = 20, teeth = pw / z;           // папір
    var tilt = -0.022; c.save(); c.translate(W / 2 - 6, H / 2 - 6); c.rotate(tilt); c.scale(.985, .985); c.translate(-pw / 2, -ph / 2);
    function paper() {
      c.beginPath(); c.moveTo(0, 0);
      for (var i = 0; i < teeth; i++) { c.lineTo(i * z + z / 2, -12); c.lineTo((i + 1) * z, 0); }
      c.lineTo(pw, ph);
      for (i = teeth; i > 0; i--) { c.lineTo(i * z - z / 2, ph + 12); c.lineTo((i - 1) * z, ph); }
      c.closePath();
    }
    c.save(); c.shadowColor = d.shadow; c.shadowBlur = 0; c.shadowOffsetX = 16; c.shadowOffsetY = 18; c.fillStyle = '#fbfaf6'; paper(); c.fill(); c.restore();
    [296, 847].forEach(function (y) {                          // легкі згини паперу
      var g = c.createLinearGradient(0, y - 60, 0, y + 60);
      g.addColorStop(0, 'rgba(35,37,43,0)'); g.addColorStop(.49, 'rgba(35,37,43,.055)'); g.addColorStop(.51, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, y - 60, pw, 120);
    });

    c.fillStyle = INK; c.textBaseline = 'alphabetic';
    var L = 60, R = pw - 60, y = 0, A = rtl ? R : L, B = rtl ? L : R, a1 = rtl ? 'right' : 'left', b1 = rtl ? 'left' : 'right';   // A початок рядка, B кінець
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

    function lines(s, size, max) {                              // один рядок або два приблизно рівні
      var w = s.split(' '), best = [s], m = wid(s, size); if (m <= max || w.length < 2) return best;
      for (var i = 1; i < w.length; i++) { var a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), k = Math.max(wid(a, size), wid(b, size)); if (k < m) { m = k; best = [a, b]; } }
      return best;
    }

    // шапка: сліди й назва в один рядок
    c.save(); c.direction = 'ltr'; var nm = wid('WALKTALLY', 74), x0 = (pw - nm - 92) / 2;
    c.save(); c.translate(x0, 32); c.scale(1.04, 1.04); c.translate(-20, -13); d.soles.forEach(function (p) { c.fill(new Path2D(p)); }); c.restore();
    txt('WALKTALLY', x0 + 92, 112, 74, 'left', 1.2); c.restore();
    txt(t.sh, pw / 2, 158, 31, 'center');
    rule(y = 186);
    row(t.wk, d.range, y += 44, 32);
    row(t.ca, t.lg, y += 41, 32);
    rule(y += 25);                                             // 296

    // дні
    y += 6;
    d.days.forEach(function (n, i) { txt(d.names[i], A, y += 45, 38, a1); num(fmt(n, d.loc), y, 38); });
    rule(y += 26);                                             // 643

    // разом: подвійна висота, як у касових принтерів
    var tw = wid(fmt(sum, d.loc), 80);
    txt(t.to, A, y += 90, 48, a1, d.sys ? 1.25 : 1.7, R - L - tw - 24);
    num(fmt(sum, d.loc), y, 80, 1.3);
    row(t.di, '≈ ' + new Intl.NumberFormat(d.loc, { maximumFractionDigits: 1 }).format(sum * 0.7 / 1000 * (d.mi ? .621371 : 1)) + ' ' + (d.mi ? 'mi' : t.km), y += 49, 34);
    row(t.ch, t.cv, y += 42, 34);
    rule(y += 25);                                             // 847

    // низ: з одного боку статус і штрихкод, з другого QR прямо в Google Play і під ним офіційний значок тієї ж ширини
    var bg = d.badge, q = 250, bh = bg ? q * bg.naturalHeight / bg.naturalWidth : 74, top = y + 26, end = top + q + 19 + bh, qx = rtl ? L : R - q, n = Math.sqrt(d.qr.length), M = R - L - q - 40;
    function at(i) { return Math.round(i * q / n); }
    c.save(); c.translate(qx + q / 2, (top + end) / 2); c.rotate(-tilt); c.translate(-qx - q / 2, -(top + end) / 2);
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (d.qr[i * n + j] === '1') c.fillRect(qx + at(j), top + at(i), at(j + 1) - at(j) + .7, at(i + 1) - at(i) + .7);
    if (bg) c.drawImage(bg, qx, end - bh, q, bh);
    c.restore();

    var s = d.q[0] + [t.r0, t.r1, t.r2][sum < 21000 ? 0 : sum < 49000 ? 1 : 2] + d.q[1], fs = Math.max(42, Math.min(54, 54 * M / wid(s, 54)));
    txt(t.st, A, y = top + 24, 31, a1, 1, M);
    txt(s, A, y += 66, fs, a1, d.sys ? 1 : 1.25, M);
    y += 12;
    lines(t.nr, 28, M).forEach(function (x) { txt(x, A, y += 36, 28, a1, 1, M); });
    y += 28;
    var sx = rtl ? R - M : L, per = M / 7, mx = Math.max.apply(0, d.days.concat([1]));
    d.days.forEach(function (n, i) {                           // штрихкод: товщина штрихів за кроками кожного дня
      var x = sx + i * per, e = x + per - 3, k = .25 + .75 * n / mx;
      while (x < e) { var w = 2 + Math.floor(r() * 7 * k), g = 3 + Math.floor(r() * 7 * (1.25 - k)); c.fillRect(x, y, Math.min(w, e - x), end - y); x += w + g; }
    });

    // печатка
    var nw = Math.max.apply(0, d.names.map(function (x) { return wid(x, 38); })), vw = Math.max.apply(0, d.days.map(function (x) { return wid(fmt(x, d.loc), 38); }));
    var free = R - L - nw - vw, sw = Math.max(wid(t.s1, 38), wid(t.s2, 38)) + 48, k = Math.max(.62, Math.min(1.15, (free - 20) / (sw * .97 + 26))), mid = L + nw + free / 2;
    c.save(); c.translate(rtl ? pw - mid : mid, 474); c.rotate(-0.24); c.scale(k, k); c.globalAlpha = .9; c.strokeStyle = c.fillStyle = '#0c8f5c';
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
  var key = 'rc-' + dates[6].toDateString(), off = document.createElement('canvas'), btns = [].slice.call(document.querySelectorAll('[data-bg]')), pick = btns[0], badge = new Image();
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
    window.StepReceipt.draw(to, { t: D.t, names: names, days: vals(), loc: loc, range: range, badge: badge.complete && badge.naturalWidth ? badge : null, font: D.font, rtl: D.rtl, sys: D.sys, q: D.q, qr: D.qr, soles: D.soles, mi: mi, bg: see && pick === btns[0] ? null : b, shadow: pick.dataset.sh });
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
    var sum = vals().reduce(function (a, b) { return a + b; }, 0), text = D.t.sm.replace('{n}', new Intl.NumberFormat(loc).format(sum)) + '\n\uD83D\uDC5F ' + D.play;
    file(function (f) { navigator.share({ files: [f], text: text }).catch(function (e) { if (e.name !== 'AbortError') hold(); }); });
  });
  $('rc-save').addEventListener('click', function () {
    if (!ready()) return; if (inApp) return hold();
    file(function (f) { var a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4e3); });
  });
  $('rc-hold').addEventListener('click', function (e) { if (e.target.id !== 'rc-img') $('rc-hold').hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('rc-hold').hidden = true; });
  try { var src = new URLSearchParams(location.search).get('s'), pl = document.querySelector('a.get'); if (src && /^[a-z0-9-]{1,20}$/.test(src)) pl.href = pl.href.replace('utm_source%3Dreceipt', 'utm_source%3D' + src); } catch (e) {}
  badge.onload = draw; badge.src = D.badge;
  draw();
  if (document.fonts && document.fonts.load) Promise.all((D.t.to + D.t.nr + names.join('') + 'Aa1ĄкΩạ').split('').filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (ch) { return document.fonts.load('40px ' + D.font, ch); })).then(draw, draw);
})();
