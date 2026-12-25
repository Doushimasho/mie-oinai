/* =====================================================
   三重おいない判定エンジン
   Wikipedia日本語版の記事をその場で読み、三重とのゆかりを強い順に並べる。
   lv 3 = 直接のゆかり / 2 = 人や仕事を経由したゆかり / 1 = こじつけ
===================================================== */
(function (root) {
  var API = 'https://ja.wikipedia.org/w/api.php';
  var CITY = '伊賀市,伊勢市,いなべ市,尾鷲市,亀山市,熊野市,桑名市,志摩市,鈴鹿市,津市,鳥羽市,名張市,松阪市,四日市市'.split(',');
  var CATS = ['三重県出身の人物', '三重県出身のスポーツ選手'].concat(CITY.map(function (c) { return c + '出身の人物'; }));
  // 地名。人の名字（桑名さん・鈴鹿さん・志摩さん）を拾わないよう、市や施設名まで含めて見る
  var PLACE = /三重県|三重テレビ|三重大学|三重高校|三重高等学校|三重中京大学|三重交通|(?<![一-龠])津市|四日市|伊勢市|伊勢志摩|伊勢神宮|伊勢湾|宇治山田|松阪|桑名(?:市|郡|城|で)|鈴鹿(?:市|サーキット|8|８|山脈|医療|・|、|で|に|へ|の[^り])|名張|尾鷲|亀山市|鳥羽(?:市|水族館)|熊野市|いなべ|志摩(?:市|郡|スペイン村)|伊賀(?:市|上野|の里|流)|菰野|多気(?:郡|町)|度会|皇學館|ナガシマスパーランド|長島スパーランド|なばなの里|ナガシマリゾート|日生学園|伊勢国|北伊勢|南伊勢|志摩国|伊勢長島|伊勢うどん|伊勢えび|伊勢海老|FM三重/;
  var TEAM = /三重高|海星(?:高|（三重)|四日市(?:中央)?工|四中工|津商|津田学園|菰野高|いなべ総合|宇治山田商|宇治山田高|相可高|白山高|津西高|鈴鹿(?:高|ポイントゲッターズ)|アトレチコ鈴鹿|ヴィアティン三重|FC伊勢志摩|ヴィアティン/;
  // 笑いにしてはいけない文は使わない
  var NG = /死去|亡くな|死亡|自殺|自死|遺体|事故|逮捕|起訴|容疑|有罪|懲役|不倫|離婚|破局|病気|闘病|がん|癌|暴行|被害|虐待|殺|戦死|空襲|震災|豪雨|訴訟|薬物|差別|交際|熱愛|出自|中絶|流産|一揆|処刑|自害|伊賀の乱|討ち取|仮設住宅/;
  var EXCLUDE = /死刑囚|刑死|殺人犯|犯罪者|受刑者|テロリスト|被害者|AV女優|AV監督|ポルノ|ストリッパー|獄死|ヤクザ|暴力団|脱獄|詐欺/;
  var FAMILY = '(?:父|母|祖父|祖母|両親|曾祖|曽祖|先祖|妻|夫|兄|姉|弟|妹|叔父|叔母|伯父|伯母|いとこ|従兄|従姉|実家|家族|ルーツ)';

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function base(t) { return t.replace(/\s*[（(][^（）()]*[）)]\s*$/, ''); }
  function wiki(t) { return 'https://ja.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_')); }
  async function api(p, tries) {
    var u = new URL(API), q = Object.assign({ format: 'json', formatversion: 2, origin: '*' }, p);
    Object.keys(q).forEach(function (k) { u.searchParams.set(k, q[k]); });
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 12000);
    try {
      var r = await fetch(u.toString(), { signal: ctl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) {
      if ((tries || 0) < 1) { await new Promise(function (z) { setTimeout(z, 900); }); return api(p, 1); }
      throw e;
    } finally { clearTimeout(timer); }
  }

  /* 名前 → 記事。同名の別人は候補として返す */
  async function find(name) {
    var exact = await api({ action: 'query', titles: name, redirects: 1, prop: 'categories|pageprops', cllimit: 'max', clshow: '!hidden', ppprop: 'disambiguation' });
    var p = (exact.query && exact.query.pages || [])[0], hit = null, alts = [];
    if (p && !p.missing && !p.invalid) {
      if (!(p.pageprops && 'disambiguation' in p.pageprops)) hit = p.title;
    }
    var s = await api({ action: 'query', list: 'search', srsearch: name, srlimit: 8, srnamespace: 0, srprop: '' });
    alts = (s.query && s.query.search || []).map(function (x) { return x.title; });
    var key = name.replace(/\s/g, '');
    if (!hit) hit = alts.find(function (t) { return base(t).replace(/\s/g, '') === key && !/曖昧さ回避/.test(t); }) || null;
    return { title: hit, alts: alts.filter(function (t) { return t !== hit; }).slice(0, 6) };
  }

  async function article(title) {
    var a = await Promise.all([
      api({ action: 'query', prop: 'extracts', explaintext: 1, titles: title, redirects: 1 }),
      api({ action: 'query', prop: 'categories', titles: title, redirects: 1, cllimit: 'max', clshow: '!hidden' })
    ]);
    var p = a[0].query.pages[0], c = a[1].query.pages[0];
    return { title: p.title, text: p.extract || '', cats: (c.categories || []).map(function (x) { return x.title.replace(/^[^:]+:/, ''); }) };
  }

  /* 記事からリンクしている人のうち、三重出身者（A）と、存命の人（B）を拾う */
  async function links(title) {
    var mie = [], ppl = [], c = {}, n = 0;
    do {
      var r = await api(Object.assign({ action: 'query', generator: 'links', titles: title, redirects: 1, gpllimit: 'max', gplnamespace: 0, prop: 'categories', cllimit: 'max', clcategories: CATS.concat(['存命人物']).map(function (x) { return 'Category:' + x; }).join('|') }, c));
      (r.query && r.query.pages || []).forEach(function (p) {
        if (!p.categories) return;
        var names = p.categories.map(function (x) { return x.title.replace(/^[^:]+:/, ''); });
        if (!/一覧/.test(p.title) && names.some(function (x) { return x !== '存命人物'; })) mie.push(p.title);
        if (names.indexOf('存命人物') >= 0) ppl.push(p.title);
      });
      c = r.continue;
    } while (c && ++n < 9);
    return { mie: uniq(mie), ppl: uniq(ppl) };
  }
  async function backlinks(title) {
    var r = await api({ action: 'query', list: 'search', srlimit: 12, srnamespace: 0, srprop: '', srsearch: 'linksto:"' + title + '" incategory:"' + CATS.join('|') + '"' });
    return (r.query && r.query.search || []).map(function (x) { return x.title; }).filter(function (t) { return !/一覧/.test(t); });
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  function sentences(text) {
    var sec = '', out = [];
    text.split('\n').forEach(function (line) {
      var h = line.match(/^=+\s*(.+?)\s*=+$/);
      if (h) { sec = h[1]; return; }
      if (/^(脚注|出典|参考文献|外部リンク|関連項目|注釈)/.test(sec)) return;
      line.split(/(?<=。)/).forEach(function (s) { s = s.trim(); if (s.length > 3) out.push({ s: s, sec: sec, i: out.length }); });
    });
    return out;
  }
  function clip(s, re, w) {
    w = w || 84; if (s.length <= w) return s;
    var m = typeof re === 'string' ? s.indexOf(re) : s.search(re); if (m < 0) m = 0;
    var a = Math.max(0, m - Math.floor(w * 0.45)), b = Math.min(s.length, a + w); a = Math.max(0, b - w);
    return (a ? '…' : '') + s.slice(a, b) + (b < s.length ? '…' : '');
  }

  /* 文を読んで「どういうゆかりか」を決める */
  function classify(s, sec, early) {
    var P = PLACE.source;
    if (new RegExp(FAMILY + '[^。、]{0,28}(?:' + P + ')').test(s) && /出身|生まれ|実家|育ち|在住|ルーツ|の人/.test(s)) return 'family';
    if (new RegExp('(?:' + P + ')[^。、]{0,14}(?:出身|に生まれ|で生まれ|生まれ)').test(s)) return early ? 'born' : 'bornname';
    if (new RegExp('(?:' + P + ')[^。]{0,26}(?:育|過ごし|移り住|に移住|へ移住|に転居|へ転居|引っ越|引越|在住|に住|で暮ら|居住|疎開)').test(s)) return 'lived';
    if (TEAM.test(s) && /敗れ|敗退|敗北|負け|に敗|敗戦/.test(s)) return 'lost';
    if (TEAM.test(s) && /勝利|破り|破って|下し|に勝|対戦|完封|無安打|戦で|との/.test(s)) return 'versus';
    if (/大学|高等学校|高校|中学|学園/.test(s) && /卒業|入学|進学|中退|編入|転校/.test(s) && new RegExp('(?:' + P + ')[^。]{0,22}(?:学校|高校|大学|学園|中学|高等)').test(s)) return 'school';
    if (/優勝|勝利|ポール|決勝|開幕戦|レース|大会|マラソン|駅伝|選手権|グランプリ/.test(s)) return 'game';
    if (/ロケ|撮影|舞台(?:は|と|に)|ドラマ|映画/.test(s)) return 'loc';
    if (/大使|親善|観光|アンバサダー/.test(s)) return 'pr';
    if (/ライブ|コンサート|公演|ツアー|会館|ホール|文化センター/.test(s)) return 'live';
    if (/番組|テレビ|ラジオ|出演|放送/.test(s)) return 'tv';
    return 'mention';
  }
  var KIND = {
    born:    [3, 100, '出身', '三重の人です', 'とっかかりなど要りません。ようこそ、ではなく、おかえりなさい。'],
    lived:   [3, 92, '暮らし', '三重で暮らしたことがある', '住んだ時点でもう三重の人です。住民票の期間は問いません。'],
    family:  [2, 84, '家族', '家族が三重', '家族が三重なら、だいたい三重です。盆と正月は三重です。'],
    school:  [2, 82, '学校', '三重の学校とつながりがある', '青春が三重に保管されています。'],
    pr:      [2, 78, '大使・PR', '三重をPRしている側', '自分から来てくれました。'],
    lost:    [2, 70, '勝負', '三重の強豪に敗れている', '負けた相手のことは一生忘れません。つまり、一生三重を忘れません。'],
    versus:  [2, 64, '勝負', '三重のチームと戦っている', '同じグラウンドの土を踏んだら、もう地元の仲間です。'],
    bornname:[2, 62, '記事の中', '記事に三重出身の人が出てくる', 'よく見てください。身近に、いました。'],
    game:    [2, 60, '大会', '三重で勝負したことがある', '三重の空気を吸って戦った。汗は三重に染み込んでいます。'],
    loc:     [2, 58, '作品', '作品が三重とつながっている', 'カメラが回った場所は、第二のふるさとです。'],
    live:    [2, 56, 'ライブ', '三重でステージに立っている', '三重の人の拍手を浴びた人は、三重の人です。'],
    tv:      [2, 52, '番組', '三重の番組・番組内の三重', '電波の上では住んでいます。'],
    mention: [2, 44, '記事の中', '記事に三重が出てくる', '本人の記事に「三重」と書いてある。動かぬ証拠です。']
  };

  function relation(s) {
    var m = s.match(/相方|コンビ|トリオ|同期|親友|仲が良|仲の良|親交|友人|師匠|弟子|兄弟子|先輩|後輩|共演|対談|恩師|監督|チームメイト|同級生|ライバル|対戦|メンバー|デュエット|プロデュース|提供|作詞|作曲|カバー|主演|司会/);
    return m ? m[0].replace('仲が良', '仲よし').replace('仲の良', '仲よし') : '';
  }

  /* 三重出身の知り合い */
  function friendReasons(A, mie, people) {
    var ss = A.ss, out = [];
    mie.forEach(function (t) {
      if (t === A.title) return;
      var n = base(t), hit = ss.filter(function (x) { return x.s.indexOf(n) >= 0 && !NG.test(x.s); });
      if (!hit.length || n.length < 2) return;
      hit.sort(function (a, b) { return (relation(b.s) ? 1 : 0) - (relation(a.s) ? 1 : 0) || Math.abs(a.s.length - 60) - Math.abs(b.s.length - 60); });
      var r = relation(hit[0].s), who = people && people[t];
      out.push({ lv: 2, pt: (r ? 58 : 50) + Math.min(hit.length, 6), kind: '知り合い', title: (r ? r + 'に' : '記事に') + '三重出身の' + n + 'さん',
        body: n + 'さんは三重県' + (who && who.c || '') + '出身。' + (hit.length > 2 ? '記事の中で' + hit.length + '回も名前が出てきます。もう身内でしょう。' : '知り合いの地元は、自分の地元みたいなものです。'),
        quote: clip(hit[0].s, n), src: A.title, w: hit.length });
    });
    return out.sort(function (a, b) { return b.pt - a.pt; }).slice(0, 3);
  }
  async function backReasons(A, list, skip) {
    var out = [], me = base(A.title), c = list.filter(function (t) { return t !== A.title && skip.indexOf(t) < 0; }).slice(0, 5);
    var got = await Promise.all(c.map(function (t) { return article(t).catch(function () { return null; }); }));
    got.forEach(function (B) {
      if (!B || EXCLUDE.test(B.cats.join('/'))) return;
      var h = sentences(B.text).filter(function (x) { return x.s.indexOf(me) >= 0 && !NG.test(x.s); })[0];
      if (!h) return;
      var r = relation(h.s), n = base(B.title);
      out.push({ lv: 2, pt: r ? 55 : 48, kind: '向こうから', title: '三重出身の' + n + 'さんの記事に登場', body: n + 'さん側の記事に、ちゃんと名前が載っています。三重のほうから寄ってきました。', quote: clip(h.s, me), src: B.title });
    });
    return out.sort(function (a, b) { return b.pt - a.pt; }).slice(0, 2);
  }
  /* よく一緒にいる人が三重にゆかり */
  async function secondReasons(A, ppl) {
    var cnt = ppl.filter(function (t) { return t !== A.title && base(t).length >= 3; }).map(function (t) { return [t, A.text.split(base(t)).length - 1]; }).filter(function (x) { return x[1] >= 2; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6);
    var got = await Promise.all(cnt.map(function (x) { return article(x[0]).catch(function () { return null; }); })), out = [];
    got.forEach(function (B, k) {
      if (!B || EXCLUDE.test(B.cats.join('/'))) return;
      var best = sentences(B.text).filter(function (x) { return PLACE.test(x.s) && !NG.test(x.s); }).map(function (x) { return [x, KIND[classify(x.s, x.sec, x.i < 30)]]; }).sort(function (a, b) { return b[1][1] - a[1][1]; })[0];
      if (!best) return;
      var n = base(B.title);
      out.push({ lv: 2, pt: 34 + Math.round(best[1][1] / 8), kind: 'よく一緒にいる人', title: 'よく名前が並ぶ' + n + 'さんが、三重とつながっている', body: '記事に' + cnt[k][1] + '回も出てくる' + n + 'さん。その' + n + 'さんの記事に、三重がありました。友だちの友だちは、三重です。', quote: clip(best[0].s, PLACE), src: B.title });
    });
    return out.sort(function (a, b) { return b.pt - a.pt; }).slice(0, 2);
  }

  /* ここから下は通信なしのこじつけ */
  function kojitsuke(info) {
    var D = root.KOJI, out = [], name = info.name.replace(/\s/g, ''), text = info.text || '', chars = Array.from(name), used = 0;
    // 名前の漢字
    chars.map(function (c, i) { return D.KANJI[c] ? [c, D.KANJI[c], i] : null; }).filter(Boolean).filter(function (x, i, a) { return a.findIndex(function (y) { return y[0] === x[0]; }) === i; })
      .sort(function (a, b) { return b[1][2] - a[1][2]; }).slice(0, 2).forEach(function (x) { used++; out.push({ lv: 1, pt: x[1][2], kind: '名前', title: x[1][0].charAt(0) === '「' && x[1][0].indexOf('隠れ') > 0 ? '名前の' + x[1][0] : '名前に' + x[1][0], body: x[1][1], mark: x[0] }); });
    // 読みに「み」「え」
    var yomi = info.yomi || (/^[ぁ-んァ-ヶー・\s]+$/.test(name) ? name : ''), hira = yomi.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); });
    if (hira) {
      var mi = hira.indexOf('み') >= 0, e = hira.indexOf('え') >= 0;
      if (/みえ/.test(hira)) out.push({ lv: 1, pt: 40, kind: '読み', title: '名前にそのまま「みえ」がいる', body: '「' + yomi + '」。隠すつもりもないようです。', mark: 'みえ' });
      else if (mi && e) out.push({ lv: 1, pt: 33, kind: '読み', title: '名前に「み」と「え」がそろっている', body: '「' + yomi + '」から二文字ひろうと「みえ」。並べかえは自由です。', mark: 'みえ' });
      else if (mi) out.push({ lv: 1, pt: 17, kind: '読み', title: '名前に「み」がいる', body: '「' + yomi + '」。みえまで、あと一文字。', mark: 'み' });
      else if (/つ/.test(hira)) out.push({ lv: 1, pt: 16, kind: '読み', title: '名前に「つ」がいる', body: '「' + yomi + '」。県庁所在地が丸ごと入っています。', mark: 'つ' });
    }
    // 生年月日
    if (info.m && info.d) {
      var md = info.m + '月' + info.d + '日', sum = Array.from('' + (info.y || '') + info.m + info.d).reduce(function (a, b) { return a + +b; }, 0);
      if (info.m === 4 && info.d === 18) out.push({ lv: 1, pt: 48, kind: '誕生日', title: '誕生日が三重県民の日', body: '4月18日は三重県民の日。県を挙げて祝われています。本人の知らないところで。' });
      else if (info.m === 3 && info.d === 3) out.push({ lv: 1, pt: 38, kind: '誕生日', title: '誕生日が3月3日', body: '三が重なる日。これを三重と呼ばずに何と呼びますか。' });
      else if (info.m === 3 || info.d === 3 || info.d === 13 || info.d === 23 || info.d >= 30) out.push({ lv: 1, pt: 23, kind: '誕生日', title: '誕生日に「3」がある', body: md + '生まれ。三です。重ねて言いますが、三です。これで三重です。', mark: '3' });
      else if (sum % 3 === 0) out.push({ lv: 1, pt: 21, kind: '誕生日', title: '生年月日を全部足すと' + sum, body: (info.y ? info.y + '年' : '') + md + '。数字を一つずつ足すと' + sum + '、見事に3で割り切れます。割り切れた先が三重です。', mark: '' + sum });
    }
    // 出身地
    if (info.pref && D.PREF[info.pref]) out.push({ lv: 1, pt: D.PREF[info.pref][1], kind: '出身地', title: info.pref + 'は、だいたい三重', body: D.PREF[info.pref][0] });
    // 同い年・同じ名字の三重県人
    var P = root.MIE_PEOPLE || [];
    if (info.sei && info.sei.length >= 2) {
      var same = P.filter(function (p) { return p.t.indexOf(info.sei) === 0 && base(p.t) !== name && base(p.t).length > info.sei.length; }).slice(0, 2);
      if (same.length) out.push({ lv: 1, pt: 31, kind: '名字', title: '三重にも「' + info.sei + '」さんがいる', body: same.map(function (p) { return base(p.t) + 'さん（三重県' + (p.c || '') + '出身）'; }).join('、') + '。名字が同じなら、さかのぼればどこかで親戚です。たぶん。', mark: info.sei });
    }
    if (info.y && !info.dead) {
      var yo = P.filter(function (p) { return p.y === info.y && base(p.t) !== name; }).slice(0, 3);
      if (yo.length) { var pick = yo[(info.d || name.length) % yo.length]; out.push({ lv: 1, pt: 27, kind: '同い年', title: '三重出身の' + base(pick.t) + 'さんと同い年', body: info.y + '年生まれどうし。県が違うだけで、ほぼ同級生です。' }); }
    }
    // 言葉
    var ks = D.KEYWORDS.map(function (k) { var g = new RegExp(k[0].source, 'g'), m = text.match(g); return m ? { k: k, n: m.length, w: k[4] + Math.min(7, Math.log(m.length + 1) * 2.4) } : null; }).filter(Boolean).sort(function (a, b) { return b.w - a.w; }).slice(0, 4);
    ks.forEach(function (x) {
      var s = info.ss && info.ss.filter(function (z) { return x.k[0].test(z.s) && !NG.test(z.s); })[0];
      if (info.ss && !s) return;
      out.push({ lv: 1, pt: Math.round(x.w), kind: '連想', title: x.k[1], body: x.k[2], quote: s ? clip(s.s, x.k[0], 70) : '', src: s ? info.title : '', good: x.k[3] });
    });
    // どうしようもないとき
    var san = (text.match(/三/g) || []).length, n3 = chars.length;
    if (n3 % 3 === 0) out.push({ lv: 1, pt: 15, kind: '文字数', title: '名前が' + n3 + '文字', body: n3 === 3 ? '三文字。三です。' : '3文字が' + (n3 / 3) + '回重なっています。三が重なる、と書いて三重です。', mark: '' + n3 });
    if (san >= 3) out.push({ lv: 1, pt: 12, kind: '数えた', title: '記事に「三」が' + san + '回出てくる', body: 'Wikipediaの記事を最後まで数えました。' + san + '回も三が重なっています。', mark: '三' });
    out.push({ lv: 1, pt: 10, kind: '最終手段', title: 'ご先祖が、たぶん伊勢に来ている', body: '江戸時代の「おかげ参り」には数百万人が伊勢へ向かったといわれます。ご先祖のうち一人くらいは来ています。確認のしようがないので、こちらの勝ちです。' });
    out.push({ lv: 1, pt: 6, kind: '最終手段', title: '見栄を張ったことがある', body: '見栄っ張り。三重っ張り。以上です。' });
    return out;
  }

  function profile(A) {
    var head = A.text.slice(0, 420), o = { name: base(A.title), title: A.title, text: A.text, ss: A.ss };
    var m = head.match(/^([^（(]{1,24})[（(]\s*([ぁ-んァ-ヶー・\s　]+)/);
    if (m) { o.yomi = m[2].trim(); var parts = m[1].trim().split(/[\s　]+/); if (parts.length === 2 && /^[一-龠々ヶ]+$/.test(parts[0])) o.sei = parts[0]; }
    var b = head.match(/(\d{4})年(?:[〈（(][^〉）)]*[〉）)])?\s*(\d{1,2})月(\d{1,2})日/);
    if (b && A.cats.some(function (c) { return c === b[1] + '年生'; })) { o.y = +b[1]; o.m = +b[2]; o.d = +b[3]; }
    o.dead = A.cats.some(function (c) { return /年没$/.test(c); });
    var joined = A.cats.filter(function (c) { return /出身/.test(c); }).join('/');
    o.pref = root.KOJI.PREFS.find(function (p) { return joined.indexOf(p + '出身') >= 0; });
    if (!o.pref) { var e = A.text.slice(0, 2500), hit = null; root.KOJI.PREFS.forEach(function (p) { var i = e.search(new RegExp(p + '[^。、]{0,16}(?:出身|生まれ|に生まれ)')); if (i >= 0 && (hit === null || i < hit[0])) hit = [i, p]; }); if (hit) o.pref = hit[1]; }
    if (!o.sei && /^[一-龠々]{3,4}$/.test(o.name)) o.sei = o.name.slice(0, 2);
    return o;
  }

  async function check(title, onStep) {
    onStep = onStep || function () {};
    onStep('Wikipediaの記事を読んでいます');
    var A = await article(title);
    if (!A.text) return { title: title, empty: true };
    if (EXCLUDE.test(A.cats.join('/'))) return { title: A.title, blocked: true };
    A.ss = sentences(A.text);
    var info = profile(A), out = [], n = info.name, cat = A.cats.filter(function (c) { return CATS.indexOf(c) >= 0; });
    var isMie = cat.length > 0;
    // 1. 出身カテゴリ
    if (isMie) {
      var city = cat.map(function (c) { return c.replace('出身の人物', '').replace('三重県出身のスポーツ選手', ''); }).filter(function (c) { return /市$/.test(c); })[0] || '';
      var q = A.ss.filter(function (x) { return x.i < 40 && PLACE.test(x.s) && /出身|生まれ|育/.test(x.s) && !NG.test(x.s); })[0];
      out.push({ lv: 3, pt: 100, kind: '出身', title: '三重県' + city + 'の人です', body: 'とっかかりなど要りません。どこからどう見ても三重です。おかえりなさい。', quote: q ? clip(q.s, PLACE) : '', src: A.title });
    }
    // 2. 記事の中の三重（種類ごとに1件）
    var best = {}, count = 0;
    A.ss.forEach(function (x) {
      if (!PLACE.test(x.s) && !TEAM.test(x.s)) return; count++;
      if (NG.test(x.s)) return;
      var k = classify(x.s, x.sec, x.i < 30);
      if (isMie && (k === 'born' || k === 'bornname' || k === 'mention')) return;
      var len = Math.abs(x.s.length - 55);
      if (!best[k] || len < best[k].len) best[k] = { x: x, len: len };
    });
    Object.keys(best).forEach(function (k) {
      var K = KIND[k], x = best[k].x, re = PLACE.test(x.s) ? PLACE : TEAM;
      var grp = k === 'born' && A.cats.some(function (c) { return /コンビ|トリオ|グループ|バンド/.test(c); });
      out.push({ lv: K[0], pt: grp ? 96 : K[1], kind: K[2], title: grp ? 'メンバーに三重の人がいる' : K[3], body: grp ? 'ひとり三重がいれば、全員三重です。連帯責任です。' : K[4], quote: clip(x.s, re), src: A.title });
    });
    // 3. ENKO（三重にゆかりのある有名人）本人／知り合い
    var E = root.KOJI.ENKO;
    if (E[n]) out.push({ lv: 2, pt: 88, kind: '家族・学校', title: E[n], body: '調べたら、ちゃんとありました。胸を張って三重と名乗ってください。', src: '三重県出身の人物一覧' });
    // 4. 知り合い
    onStep('知り合いに三重出身がいないか探しています');
    var L = { mie: [], ppl: [] }, BL = [];
    try { var r = await Promise.all([links(A.title), backlinks(A.title)]); L = r[0]; BL = r[1]; } catch (e) {}
    var idx = {}; (root.MIE_PEOPLE || []).forEach(function (p) { idx[p.t] = p; });
    var fr = friendReasons(A, L.mie, idx); out = out.concat(fr);
    Object.keys(E).forEach(function (t) {
      if (t === n || t.length < 3) return; var h = A.ss.filter(function (x) { return x.s.indexOf(t) >= 0 && !NG.test(x.s); });
      if (h.length) out.push({ lv: 2, pt: 42 + Math.min(6, h.length), kind: 'よく一緒にいる人', enko: 1, title: '記事に出てくる' + t + 'さんは、' + E[t], body: t + 'さん経由で三重に到着しました。乗り換え1回です。', quote: clip(h[0].s, t), src: A.title });
    });
    var en = out.filter(function (x) { return x.enko; }).sort(function (a, b) { return b.pt - a.pt; }).slice(2);
    out = out.filter(function (x) { return en.indexOf(x) < 0; });
    try { out = out.concat(await backReasons(A, BL, fr.length ? L.mie : [])); } catch (e) {}
    // 5. 弱ければ、友だちの友だちまで行く
    var top = Math.max.apply(null, out.map(function (x) { return x.pt; }).concat([0]));
    if (top < 60 && out.filter(function (x) { return x.lv > 1; }).length < 4) { onStep('友だちの友だちまで当たっています'); try { out = out.concat(await secondReasons(A, L.ppl)); } catch (e) {} }
    // 6. こじつけ
    onStep('仕上げにこじつけています');
    out = out.concat(kojitsuke(info));
    return finish({ title: A.title, name: n, reasons: out, isMie: isMie, mentions: count });
  }

  function finish(o) {
    var seen = {};
    o.reasons = o.reasons.sort(function (a, b) { return b.pt - a.pt; }).filter(function (r) { var k = r.title; if (seen[k]) return false; seen[k] = 1; return true; });
    var real = o.reasons.filter(function (r) { return r.lv > 1; }), direct = real.some(function (r) { return r.lv === 3; });
    var keep = o.reasons.filter(function (r) { return r.lv === 1 && !(direct && /出身地|名字|同い年|最終手段/.test(r.kind)) && !(real.length && r.kind === '最終手段'); }).slice(0, direct ? 3 : real.length > 4 ? 4 : 6);
    o.reasons = real.concat(keep).sort(function (a, b) { return b.pt - a.pt; });
    var t = o.reasons[0]; o.lv = t.lv;
    // 三重度：いちばん強いゆかり＋積み重ね。3の倍数に丸める
    var add = o.reasons.slice(1).reduce(function (s, r) { return s + r.pt / 34; }, 0);
    o.score = t.pt >= 100 ? 100 : Math.max(3, Math.min(99, Math.round((t.pt + add) / 3) * 3));
    o.rank = t.pt >= 100 ? '正真正銘、三重' : t.lv === 3 ? 'もう三重の人' : t.pt >= 76 ? 'ほぼ三重' : t.lv === 2 && t.pt >= 56 ? '三重の知り合い' : t.lv === 2 ? '三重の知り合いの知り合い' : t.pt >= 30 ? '名誉こじつけ三重' : '見栄っ張り三重';
    return o;
  }

  /* Wikipediaに載っていない人（自分・友だち）用 */
  function manual(f) {
    var bd = (f.birth || '').split('-').map(Number);
    var info = { name: f.name, yomi: f.yomi, pref: f.pref, y: bd[0] || 0, m: bd[1] || 0, d: bd[2] || 0, text: (f.like || '') };
    if (/^[一-龠々]{3,4}$/.test(f.name)) info.sei = f.name.slice(0, 2);
    var out = kojitsuke(info);
    if (f.pref === '三重県') out.push({ lv: 3, pt: 100, kind: '出身', title: '三重県の人です', body: 'こじつける必要がありません。あなたが来るのを待っていました。おかえりなさい。' });
    return finish({ title: f.name, name: f.name, reasons: out, manual: true, isMie: f.pref === '三重県' });
  }

  root.OINAI = { find: find, check: check, manual: manual, wiki: wiki, base: base, _: { classify: classify, sentences: sentences, profile: profile } };
})(typeof window !== 'undefined' ? window : globalThis);
