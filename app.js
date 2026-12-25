(function () {
  var $ = function (s) { return document.querySelector(s); }, R = $('#result'), sheet = $('#sheet'), form = $('#ask'), inp = $('#q'), self = $('#self-form'), seq = 0, cur = null;
  var SITE = 'https://doushimasho.github.io/mie-oinai/';
  function h(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function track(p) { try { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: p, event: true }); } catch (e) {} }
  function mekuri(t) {
    var n = Array.from(t).length, small = innerWidth <= 760, H = small ? 160 : 320;
    sheet.style.fontSize = Math.max(14, Math.min(small ? 32 : 60, Math.floor(H / Math.max(n, 3) * .95))) + 'px';
    sheet.textContent = t; sheet.classList.remove('flip'); void sheet.offsetWidth; sheet.classList.add('flip');
  }
  function maru(lv, score) {
    return '<svg class="maru" viewBox="0 0 180 180" role="img" aria-label="三重丸判定 ' + lv + '重丸、三重度' + score + '"><circle cx="90" cy="90" r="38"/><circle cx="90" cy="90" r="59" class="' + (lv < 2 ? 'off' : '') + '"/><circle cx="90" cy="90" r="81" class="' + (lv < 3 ? 'off' : '') + '"/><text x="90" y="99">' + score + '</text></svg>';
  }
  var RULE = { 1: '一重丸。直接のゆかりは見つからず、こじつけました。', 2: '二重丸。人や仕事を通じて、三重とつながっています。', 3: '三重丸。文句なしの三重です。' };
  var NUM = ['', '一枚目', '二枚目', '三枚目', '四枚目', '五枚目', '六枚目', '七枚目', '八枚目', '九枚目', '十枚目'];
  function quote(r) { return r.quote ? '<blockquote>' + h(r.quote) + '<cite>Wikipedia「<a href="' + OINAI.wiki(r.src) + '" target="_blank" rel="noopener">' + h(r.src) + '</a>」より</cite></blockquote>' : ''; }
  function setUrl(q) { try { history.replaceState(null, '', q ? '?q=' + encodeURIComponent(q) : location.pathname); } catch (e) {} }

  function goods(list) {
    var keys = [];
    (list || []).forEach(function (r) { if (r.good && keys.indexOf(r.good) < 0) keys.push(r.good); });
    ['azuki', 'beef', 'furusato', 'udon', 'guide', 'baby'].forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    $('#goods').innerHTML = keys.slice(0, 4).map(function (k) {
      var g = GOODS[k];
      return '<li><h3>' + h(g.n) + '</h3><p class="by">' + h(g.by) + '</p><p>' + h(g.s) + '</p><div class="shops">' + shopLinks(g.kw).map(function (s) { return '<a href="' + h(s[1]) + '" target="_blank" rel="noopener sponsored nofollow" data-t="ad/' + k + '/' + s[0] + '">' + s[0] + '</a>'; }).join('') + '</div></li>';
    }).join('');
  }
  function show(o, alts) {
    cur = o; mekuri(o.name);
    var f = o.reasons[0], rest = o.reasons.slice(1, 10);
    document.title = o.name + 'さん、三重にゆかりありますけど？｜三重おいないチェッカー';
    R.innerHTML = '<div class="wrap"><div class="verdict">' + maru(o.lv, o.score) + '<div><p class="who">' + h(o.name) + ' の判定</p><p class="rank">' + h(o.rank) + '</p><p class="rule">三重度 ' + o.score + '。' + RULE[o.lv] + '</p></div></div>'
      + '<div class="first"><p class="kind">一枚目　<b>' + h(f.kind) + '</b></p><h3>' + h(f.title) + '</h3><p>' + h(f.body) + '</p>' + quote(f) + '</div>'
      + '<div class="share"><button class="btn x" id="sx">Xで「おいない」する</button><button class="btn line" id="si">画像を保存</button><button class="btn line" id="sc">リンクをコピー</button></div>'
      + (alts && alts.length ? '<p class="alts">別の人ですか？　' + alts.map(function (a) { return '<button data-title="' + h(a) + '">' + h(a) + '</button>'; }).join('') + '</p>' : '')
      + '<h2 style="margin-top:34px">まだあります</h2><ol class="more">' + rest.map(function (r, i) { return '<li><p class="kind">' + (NUM[i + 2] || '') + '　<b>' + h(r.kind) + '</b></p><h3>' + h(r.title) + '</h3><p class="t">' + h(r.body) + '</p>' + quote(r) + '</li>'; }).join('') + '</ol>'
      + '<p class="small" style="margin-top:18px">' + (o.manual ? '入力した内容は、この端末の中だけで使い、どこにも送っていません。' : '引用はWikipedia日本語版（CC BY-SA 4.0）から自動で抜き出したものです。記事の誤りや、同じ名前の別のものを拾うことがあります。気になったら引用元を確かめてください。') + '</p></div>';
    goods(o.reasons);
    R.querySelectorAll('.alts button').forEach(function (b) { b.onclick = function () { run(b.dataset.title, true); }; });
    $('#sx').onclick = function () { track('share-x'); open('https://x.com/intent/post?text=' + encodeURIComponent(text(o)) + '&url=' + encodeURIComponent(link(o)), '_blank', 'noopener'); };
    $('#si').onclick = function () { track('share-img'); image(o); };
    $('#sc').onclick = function () { var b = this; navigator.clipboard.writeText(link(o)).then(function () { b.textContent = 'コピーしました'; }, function () { prompt('このリンクをコピーしてください', link(o)); }); };
  }
  function link(o) { return o.manual ? SITE : SITE + '?q=' + encodeURIComponent(o.title); }
  function text(o) { return o.name + '、三重にゆかりありますけど？\n\n' + ['', '◯', '◎', '三重丸'][o.lv] + ' ' + o.rank + '（三重度' + o.score + '）\n理由：' + o.reasons[0].title + '\n\nおいない！ #三重おいないチェッカー'; }

  function waiting(m) { R.innerHTML = '<div class="wrap wait" role="status"><svg class="maru" viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="30"/><circle cx="90" cy="90" r="55"/><circle cx="90" cy="90" r="80"/></svg><span>' + h(m) + '…</span></div>'; }
  function message(t, b, extra) { R.innerHTML = '<div class="wrap"><div class="note"><h2>' + h(t) + '</h2><p style="margin:0">' + h(b) + '</p>' + (extra || '') + '</div></div>'; }
  async function run(q, exact) {
    q = (q || '').trim().slice(0, 60); if (!q) { inp.focus(); return; }
    var my = ++seq, btn = form.querySelector('button'); inp.value = q; btn.disabled = true; mekuri(OINAI.base(q)); setUrl(q);
    waiting('三重を探しています'); R.scrollIntoView({ block: 'start' });
    try {
      var t = q, alts = [];
      if (!exact) { var f = await OINAI.find(q); if (my !== seq) return; t = f.title; alts = f.alts; }
      if (!t) {
        message(q + ' は、Wikipediaに見つかりませんでした', '見つからなくても、こじつけることはできます。下の欄に出身地や好きなものを入れてください。', (alts.length ? '<p class="alts" style="margin-top:12px">もしかして　' + alts.map(function (a) { return '<button data-title="' + h(a) + '">' + h(a) + '</button>'; }).join('') + '</p>' : '') + '<p style="margin:14px 0 0"><a class="btn" href="#self">手でこじつける</a></p>');
        R.querySelectorAll('.alts button').forEach(function (b) { b.onclick = function () { run(b.dataset.title, true); }; });
        self.name.value = q; return;
      }
      var o = await OINAI.check(t, function (m) { if (my === seq) waiting(m); });
      if (my !== seq) return;
      if (o.blocked) { message('この項目は、判定していません', '事件や人の尊厳にかかわる記事は、こじつけの対象から外しています。別の名前でどうぞ。'); return; }
      if (o.empty) { message('記事の中身を読めませんでした', '別の書き方（フルネームなど）で試してください。'); return; }
      show(o, alts); track('check/' + o.title);
    } catch (e) {
      if (my !== seq) return;
      message('Wikipediaにつながりませんでした', '混み合っているか、通信が切れています。少し待ってから、もう一度押してください。');
    } finally { if (my === seq) btn.disabled = false; }
  }

  /* シェア用の画像 */
  async function image(o) {
    var W = 1200, H = 630, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    var D = '"Dela Gothic One",sans-serif', B = '"Zen Kaku Gothic New",sans-serif', F = '"Yuji Boku",serif', f = o.reasons[0];
    try { await Promise.all([document.fonts.load('60px "Dela Gothic One"', o.rank + f.title), document.fonts.load('700 26px "Zen Kaku Gothic New"', f.body), document.fonts.load('60px "Yuji Boku"', o.name)]); } catch (e) {}
    x.fillStyle = '#0a5a62'; x.fillRect(0, 0, W, H);
    for (var i = 0; i < W; i += 108) { x.fillStyle = '#d42c1c'; x.fillRect(i, 0, 36, 18); x.fillStyle = '#fff'; x.fillRect(i + 36, 0, 36, 18); }
    x.fillStyle = '#1d1512'; x.fillRect(56, 62, 248, 14); x.fillStyle = '#fff'; x.fillRect(72, 76, 216, 488); x.fillStyle = '#d42c1c'; x.fillRect(72, 554, 216, 10);
    var ch = Array.from(o.name), s = Math.min(96, Math.floor(430 / ch.length)); x.fillStyle = '#12262b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = s + 'px ' + F;
    ch.forEach(function (k, j) { var y = 315 + (j - (ch.length - 1) / 2) * s; if (/[ー〜～()（）\-]/.test(k)) { x.save(); x.translate(180, y); x.rotate(Math.PI / 2); x.fillText(k, 0, 0); x.restore(); } else x.fillText(k, 180, y); });
    x.fillStyle = '#fff'; x.beginPath(); x.arc(1050, 180, 106, 0, 7); x.fill();
    [38, 62, 86].forEach(function (r, j) { x.beginPath(); x.arc(1050, 180, r, 0, 7); x.lineWidth = j < o.lv ? 9 : 2; x.strokeStyle = j < o.lv ? '#d42c1c' : '#b9c9c8'; x.stroke(); });
    x.fillStyle = '#d42c1c'; x.font = '30px ' + D; x.fillText(o.score, 1050, 182);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.font = '700 28px ' + B; x.fillText('三重にゆかり、ありますけど？', 350, 116);
    var z = 58; x.font = z + 'px ' + D; while (x.measureText(o.rank).width > 560 && z > 30) { z -= 2; x.font = z + 'px ' + D; } x.fillStyle = '#f4c430'; x.fillText(o.rank, 350, 196);
    function lines(t, w, max) { var out = [], l = ''; Array.from(t).forEach(function (k) { if (x.measureText(l + k).width > w && !/[。、」）]/.test(k)) { out.push(l); l = k; } else l += k; }); out.push(l); if (out.length > max) { out = out.slice(0, max); out[max - 1] = out[max - 1].slice(0, -1) + '…'; } return out; }
    x.fillStyle = '#fff'; x.font = '38px ' + D; var y = 330; lines(f.title, 780, 2).forEach(function (l) { x.fillText(l, 350, y); y += 54; });
    x.font = '700 25px ' + B; y += 6; lines(f.body, 780, 3).forEach(function (l) { x.fillText(l, 350, y); y += 40; });
    x.font = '700 21px ' + B; x.fillStyle = '#d5e6e4'; x.fillText('三重おいないチェッカー　doushimasho.github.io/mie-oinai', 350, 580);
    c.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = '三重おいない_' + o.name.replace(/[\\/:*?"<>|]/g, '') + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }, 'image/png');
  }

  form.onsubmit = function (e) { e.preventDefault(); run(inp.value); };
  document.querySelectorAll('[data-q]').forEach(function (b) { b.onclick = function () { run(b.dataset.q); }; });
  self.onsubmit = function (e) {
    e.preventDefault(); seq++; form.querySelector('button').disabled = false; var g = function (k) { return self.elements[k].value.trim(); };
    if (!g('name')) { self.elements.name.focus(); return; }
    setUrl(''); show(OINAI.manual({ name: g('name').slice(0, 24), yomi: g('yomi'), pref: g('pref'), birth: g('birth'), like: g('like') })); track('check-self'); R.scrollIntoView({ block: 'start' });
  };
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-t]'); if (a) track(a.dataset.t); });
  goods([]);
  var q0 = new URLSearchParams(location.search).get('q'); if (q0) run(q0);
  window.__oinai = { run: run, image: image, cur: function () { return cur; } };
})();
