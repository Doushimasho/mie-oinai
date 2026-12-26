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
  NG = new RegExp(NG.source + '|元妻|前妻|元夫|絶縁|不仲|解散|脱退');
  /* ツッコミ。種類ごとに用意し、名前から1つ選ぶ（同じ人なら毎回同じ） */
  var TSU = {
    born: ['なんの面白みもないわ！', '普通に出身やないか！こじつけさせろ！'], bornname: ['本人の話せえ！'], lived: ['それはもう県民や！'],
    family: ['本人やのうて家族やないか！…いや、強いな。', '家族を巻き込むな！…でも強いな。'], school: ['青春を差し押さえるな！', '卒業したら帰してあげて！'],
    lost: ['負けた思い出をほじくるな！', '嫌な思い出やろ、三重！'], versus: ['対戦相手を地元にするな！'], game: ['仕事で来とるだけや！', '汗まで回収するな！'],
    loc: ['撮影が終わったら帰るわ！'], pr: ['それは仕事や！…仕事でも、おおきに！'], live: ['全国ツアーや！全県のもんや！', '47都道府県、みんな同じこと言うてるぞ！'],
    tv: ['電波に戸籍はない！'], mention: ['一回出てきただけやろ！', '書いてあったらええんか！'],
    friend: ['本人やのうて、その人の話やないか！', '人のゆかりを自分のもんにするな！'], second: ['人のゆかりを又貸しするな！', '遠い親戚みたいになっとるぞ！'],
    name: ['漢字に県境はない！', '字ぃだけで判断するな！', 'その字、全国におるぞ！', '命名した人が聞いたらびっくりするわ！'], yomi: ['ひらがな拾うな！', '並べかえたら何でもありや！'],
    birth: ['それはただの日付や！', '365日のうち何日あると思てんねん！'], pref: ['県をまたぐな！', '地図たたんで重ねたやろ！', 'そっちの県に謝れ！'],
    word: ['連想ゲームやないねん！', '風が吹けば三重が儲かるんか！', '途中で一回乗り換えたやろ！', '半分は自分で言うただけや！']
  };
  function pickT(k, seed) { var a = TSU[k] || TSU.word, h = 0; Array.from(seed + k).forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return a[h % a.length]; }
  var FAMILY = '(?:父|母|祖父|祖母|両親|曾祖|曽祖|先祖|妻|夫|兄|姉|弟|妹|叔父|叔母|伯父|伯母|いとこ|従兄|従姉|実家|家族|ルーツ)';

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function base(t) { return t.replace(/\s*[（(][^（）()]*[）)]\s*$/, ''); }
  function wiki(t) { return 'https://ja.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_')); }
  // Wikipediaに負担をかけない：同時に3件まで、同じ問い合わせは使い回し、混雑（429）なら待って再挑戦
  var running = 0, queue = [], memo = {};
  function slot() { return new Promise(function (ok) { if (running < 3) { running++; ok(); } else queue.push(ok); }); }
  function free() { var n = queue.shift(); if (n) n(); else running--; }
  function api(p) { var k = JSON.stringify(p); return memo[k] || (memo[k] = get(p).catch(function (e) { delete memo[k]; throw e; })); }
  async function get(p) {
    var u = new URL(API), q = Object.assign({ format: 'json', formatversion: 2, origin: '*' }, p);
    Object.keys(q).forEach(function (k) { u.searchParams.set(k, q[k]); });
    await slot();
    try {
      for (var t = 0; ; t++) {
        var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 12000), r = null, err = null;
        try { r = await fetch(u.toString(), { signal: ctl.signal }); if (r.ok) return await r.json(); err = new Error('HTTP ' + r.status); } catch (e) { err = e; } finally { clearTimeout(timer); }
        if (t >= 2) throw err;
        await new Promise(function (z) { setTimeout(z, (r && r.status === 429 ? 2500 : 900) * (t + 1)); });
      }
    } finally { free(); }
  }

  /* 名前 → 記事。同名の別人は候補として返す */
  async function find(name) {
    var G = ['お笑いコンビ', 'お笑いトリオ', 'お笑い芸人', 'お笑いグループ'].map(function (x) { return name + ' (' + x + ')'; });
    var g = await api({ action: 'query', titles: G.join('|'), redirects: 1 }), owarai = (g.query && g.query.pages || []).filter(function (x) { return !x.missing && !x.invalid; })[0];
    var exact = await api({ action: 'query', titles: name, redirects: 1, prop: 'categories|pageprops', cllimit: 'max', clshow: '!hidden', ppprop: 'disambiguation' });
    var p = (exact.query && exact.query.pages || [])[0], hit = null, alts = [];
    if (p && !p.missing && !p.invalid) {
      if (!(p.pageprops && 'disambiguation' in p.pageprops)) hit = p.title;
    }
    var s = await api({ action: 'query', list: 'search', srsearch: name, srlimit: 8, srnamespace: 0, srprop: '' });
    alts = (s.query && s.query.search || []).map(function (x) { return x.title; });
    var key = name.replace(/\s/g, '');
    if (!hit) hit = alts.find(function (t) { return base(t).replace(/\s/g, '') === key && !/曖昧さ回避/.test(t); }) || null;
    if (owarai && hit !== owarai.title) { if (hit) alts.unshift(hit); hit = owarai.title; }
    return { title: hit, alts: uniq(alts).filter(function (t) { return t !== hit; }).slice(0, 6) };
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
    born:    [3, 100, '出身', '三重の人', 'とっかかりなど要りません。おかえりなさいませ。', 'home'],
    lived:   [3, 92, '暮らし', '三重で暮らしていた', '住んだ時点でもう三重の人です。期間は問いません。昼寝でも可です。', 'home'],
    family:  [2, 84, '家族', '家族が、三重', '家族が三重なら、だいたい三重です。盆と正月は三重です。', 'family'],
    school:  [2, 82, '学校', '三重の学校に縁がある', '青春が三重に保管されています。引き取り期限はありません。', 'school'],
    pr:      [2, 78, '大使', '三重をPRする側の人', '頼まれる前からそのつもりだった、という顔をしています。', 'flag'],
    lost:    [2, 72, '勝負', '三重の強豪に負けている', '負けた相手のことは一生忘れません。つまり、一生三重を忘れません。', 'glove'],
    versus:  [2, 64, '勝負', '三重のチームと戦っている', '同じグラウンドの土を踏んだら、もう地元の仲間です。', 'glove'],
    bornname:[2, 50, '記事の中', '記事に三重出身の方がいる', 'よく見てください。身近に、いらっしゃいました。', 'memo'],
    game:    [2, 60, '大会', '三重で勝負している', '三重の空気を吸って戦った。汗は三重に染み込んでいます。', 'trophy'],
    loc:     [2, 58, '作品', '作品が三重とつながっている', 'カメラが回った場所は、第二のふるさとです。', 'film'],
    live:    [2, 56, '舞台', '三重でステージに立っている', '三重の拍手を浴びた人は、三重の人です。耳から三重が入っています。', 'mic'],
    tv:      [2, 50, '番組', '電波の上では三重', '電波の上では、もう三重に住んでいます。', 'tv'],
    mention: [2, 44, '記事の中', '記事に三重が出てくる', 'ご本人の記事に「三重」と書いてある。動かぬ証拠です。', 'memo']
  };

  /* 他の人をネタにするのは、強いつながりが文に書いてあるときだけ。
     名前のすぐ近くに「相方」「妻」「師匠」などがあるかを見る。無ければ使わない。 */
  var REL = [['相方', /相方/], ['父', /(?:実|(?<![一-龠]))父(?![一-龠])|父親/], ['母', /(?:実|(?<![一-龠]))母(?![一-龠])|母親/], ['息子', /息子|長男|次男/], ['娘', /(?<![一-龠])娘(?![一-龠])|長女|次女/], ['妻', /(?<![一-龠])妻(?!子)/], ['夫', /(?<![一-龠])夫(?![婦人一-龠])/], ['師匠', /師匠|師事/], ['弟子', /弟子/], ['きょうだい', /兄弟(?!船)|姉妹/], ['兄', /(?:実|義|(?<![一-龠]))兄(?![一-龠])/], ['姉', /(?:実|義|(?<![一-龠]))姉(?![一-龠])/], ['弟', /(?:実|義|(?<![一-龠]))弟(?![一-龠])/], ['妹', /(?:実|義|(?<![一-龠]))妹(?![一-龠])/], ['親友', /親友|盟友|大親友/], ['幼なじみ', /幼なじみ|幼馴染/], ['恩師', /恩師/], ['仲よし', /仲が良|仲の良|仲良|親交が深|親交があ|プライベートでも/], ['同級生', /同級生/], ['同期', /同期(?!間)/], ['コンビ', /コンビ(?:を組|を結成|結成|として活動)/], ['ユニット仲間', /ユニット|デュエット|バンド/], ['メンバー', /メンバー/]];
  var RPT = { '父': 95, '母': 95, '息子': 92, '娘': 92, '親子': 92, '夫婦': 95, '師弟': 82, '相方': 95, '妻': 95, '夫': 95, 'きょうだい': 90, '兄': 90, '姉': 90, '弟': 90, '妹': 90, '師匠': 84, '弟子': 82, 'コンビ': 88, '親友': 82, '幼なじみ': 82, '恩師': 78, '仲よし': 76, '同級生': 72, 'メンバー': 96, 'ユニット仲間': 70, '同期': 66 };
  /* 名前と同じ読点の区切りの中だけを見る。「父は○○、兄は△△」で取り違えないため。
     「弟は○○」→ ○○は弟。「○○の弟」→ 書かれているのは本人側なので、向きのない言葉（きょうだい等）に直す */
  var BOTH = { '兄': 'きょうだい', '姉': 'きょうだい', '弟': 'きょうだい', '妹': 'きょうだい', '父': '親子', '母': '親子', '息子': '親子', '娘': '親子', '妻': '夫婦', '夫': '夫婦', '師匠': '師弟', '弟子': '師弟' };
  function strong(s, n) {
    var t = s.replace(/[『「][^』」]*[』」]/g, function (m) { return m.indexOf(n) >= 0 ? m : '＿'; }), i = t.indexOf(n);
    if (i < 0) return '';
    var L = t.slice(Math.max(0, i - 26), i).split(/[。、，（(）)・]/).pop(), after = t.slice(i + n.length).replace(/^[（(][^）)]*[）)]/, ''), Rr = after.slice(0, 16).split(/[。、，（(）)・]/)[0];
    var last = null; // 名前にいちばん近い言葉をとる
    REL.forEach(function (r) { var g = new RegExp(r[1].source, 'g'), m; while ((m = g.exec(L))) if (!last || m.index > last.at) last = { at: m.index, end: m.index + m[0].length, rel: r[0] }; });
    if (/役|演じ|設定/.test(L + Rr)) return '';
    if (last) return /^(?:$|は|が|も|の|で|に(?!な)|となる|となった|だった|である)/.test(L.slice(last.end)) ? last.rel : '';
    var hit = REL.find(function (r) { return r[1].test(Rr); });
    if (!hit) return '';
    if (BOTH[hit[0]]) return /^の/.test(Rr) ? BOTH[hit[0]] : '';
    return hit[0];
  }
  var REL2 = [['声', /(?<![一-龠])声(?!援|優|明|楽)|声優|声の出演|CV/], ['作者', /作者|原作|漫画：|著者/], ['作画', /作画/], ['監督', /監督/], ['脚本', /脚本|シナリオ/], ['創業者', /創業者|創業|創立者|設立者/], ['社長', /社長|会長/], ['歌', /主題歌|(?<![一-龠])歌(?![一-龠])/], ['作曲', /作曲/], ['キャラクターデザイン', /キャラクターデザイン|キャラクター原案/]];
  REL2.forEach(function (r) { RPT[r[0]] = 88; });
  function isPerson(A) { return A.cats.some(function (c) { return /年生$|年没$|存命人物|所属者|コンビ|トリオ|グループ$|バンド$/.test(c); }); }
  /* 「声 - ○○」「監督は○○」のような、名前のすぐ前の肩書きだけを見る */
  function credit(s, n) {
    var i = s.indexOf(n); if (i < 0 || /役で|カメオ|ゲスト/.test(s)) return '';
    var L = s.slice(Math.max(0, i - 22), i).split(/[。、，（(）)]/).pop();
    var hit = REL2.map(function (r) { var m = L.match(new RegExp('(?:' + r[1].source + ')([^一-龠]{0,4}|[：:\\-－— ]+)$')); return m && r[0]; }).filter(Boolean)[0];
    return hit || '';
  }
  function tie(A, n) {
    var best = null, cnt = 0;
    A.ss.forEach(function (x) { if (x.s.indexOf(n) < 0) return; cnt++; if (NG.test(x.s)) return; var r = strong(x.s, n) || (A.thing ? credit(x.s, n) : ''); if (r && (!best || RPT[r] > RPT[best.rel])) best = { rel: r, s: x.s }; });
    return best && { rel: best.rel, s: best.s, n: cnt };
  }
  /* コンビ・グループの記事で、その人がメンバーかどうか */
  function isGroup(A) { return A.cats.some(function (c) { return /お笑いコンビ|お笑いトリオ|グループ|バンド/.test(c); }) || /^[^。]{0,60}(?:お笑い(?:コンビ|トリオ)|グループ|バンド)/.test(A.text); }
  function member(A, n, back) {
    var me = base(A.title);
    if (!isGroup(A)) return null;
    if (back) { var h = back.text.slice(0, 260).replace(/[\s「」『』]/g, ''); return new RegExp('(?:コンビ|トリオ|グループ|バンド)(?:・|、|の)?' + esc(me) + '|' + esc(me) + '(?:の(?:ボケ|ツッコミ|メンバー|ボーカル|リーダー)|のうち)').test(h) ? { rel: 'メンバー', s: back.ss[0].s, n: 3 } : null; }
    var t = A.text.replace(/[ 　]/g, ''); if (!new RegExp(esc(n) + '[（(][ぁ-ん]').test(t)) return null;
    var x = A.ss.filter(function (y) { return y.s.replace(/[ 　]/g, '').indexOf(n) >= 0; })[0]; return x && { rel: 'メンバー', s: x.s, n: 3 };
  }
  function friend(A, n, t, fact, back) {
    var me = base(A.title), g = member(A, n, back) || tie(back || A, back ? me : n); if (!g) return null;
    // 相手側の記事で見つけた関係は、向きがある言葉だけ裏返す
var rel = back ? (BOTH[g.rel] || g.rel) : g.rel, grp = isGroup(A);
    if (grp && g.rel === 'メンバー') rel = 'メンバー';
    return { lv: 2, pt: Math.min(83, Math.round(RPT[g.rel] * .84) + Math.min(3, g.n)), kind: '知り合い', icon: /親子|父|母|息子|娘|夫婦|妻|夫|兄|姉|弟|妹|きょうだい/.test(rel) ? 'family' : 'friend',
      who: { rel: rel, name: n, fact: fact }, title: (/親子|夫婦|師弟|きょうだい|同期|同級生|仲よし|親友|幼なじみ|コンビ/.test(rel) ? rel + 'である' : rel + 'の') + n + '様が、' + fact,
      body: (/親子|夫婦|師弟|きょうだい|同期|同級生|仲よし|親友|幼なじみ|コンビ/.test(rel) ? me + '様と' + n + '様は、' + rel + '。その' : me + '様の' + rel + 'は、' + n + '様。その') + n + '様が、' + fact + '。もう、ほぼご本人です。', tsu: pickT('friend', me + n), quote: clip(g.s, back ? me : n), src: back ? back.title : A.title };
  }
  function friendReasons(A, mie, idx) {
    return mie.filter(function (t) { return t !== A.title && base(t).length > 1; }).map(function (t) { var p = idx[t]; return friend(A, base(t), t, '三重県' + (p && p.c || '') + '出身'); }).filter(Boolean).sort(function (a, b) { return b.pt - a.pt; }).slice(0, 3);
  }
  async function backReasons(A, list, skip, idx) {
    var c = list.filter(function (t) { return t !== A.title && skip.indexOf(t) < 0; }).slice(0, 5);
    var got = await Promise.all(c.map(function (t) { return article(t).catch(function () { return null; }); }));
    return got.map(function (B) { if (!B || EXCLUDE.test(B.cats.join('/'))) return null; B.ss = sentences(B.text); var p = idx[B.title]; return friend(A, base(B.title), B.title, '三重県' + (p && p.c || '') + '出身', B); }).filter(Boolean).sort(function (a, b) { return b.pt - a.pt; }).slice(0, 2);
  }
  /* 相方・家族・師匠など近い人の記事を読み、その人の三重とのゆかりを借りる */
  async function secondReasons(A, ppl) {
    var c = ppl.filter(function (t) { return t !== A.title && base(t).length >= 2; }).map(function (t) { return [t, tie(A, base(t))]; }).filter(function (x) { return x[1]; }).sort(function (a, b) { return RPT[b[1].rel] - RPT[a[1].rel]; }).slice(0, 5);
    var got = await Promise.all(c.map(function (x) { return article(x[0]).catch(function () { return null; }); })), out = [], me = base(A.title);
    got.forEach(function (B, k) {
      if (!B || EXCLUDE.test(B.cats.join('/'))) return;
      var best = sentences(B.text).filter(function (x) { return PLACE.test(x.s) && !NG.test(x.s); }).map(function (x) { return [x, KIND[classify(x.s, x.sec, x.i < 30)]]; }).filter(function (x) { return x[1][1] >= 76; }).sort(function (a, b) { return b[1][1] - a[1][1]; })[0];
      if (!best) return;
      var n = base(B.title), r = c[k][1].rel;
      out.push({ lv: 2, pt: Math.min(66, 28 + Math.round(best[1][1] / 3) + Math.round(RPT[r] / 12)), kind: '近い人から借りる', icon: 'friend', who: { rel: r, name: n, fact: best[1][3] }, title: r + 'の' + n + '様が、' + best[1][3],
        body: me + '様ご本人ではなく、' + r + 'の' + n + '様のゆかりをお借りしました。返す予定はありません。', tsu: pickT('second', me + n), quote: clip(best[0].s, PLACE), src: B.title });
    });
    return out.sort(function (a, b) { return b.pt - a.pt; }).slice(0, 2);
  }

  /* ここから下は通信なしのこじつけ */
  function kojitsuke(info) {
    var D = root.KOJI, out = [], name = info.name.replace(/\s/g, ''), text = info.text || '', chars = Array.from(name);
    // 名前の漢字
    chars.map(function (c, i) { return D.KANJI[c] ? [c, D.KANJI[c], i] : null; }).filter(Boolean).filter(function (x, i, a) { return a.findIndex(function (y) { return y[0] === x[0]; }) === i; })
      .sort(function (a, b) { return b[1][2] - a[1][2]; }).slice(0, 2).forEach(function (x) { out.push({ lv: 1, pt: x[1][2], kind: '名前', title: x[1][0].charAt(0) === '「' && x[1][0].indexOf('隠れ') > 0 ? '名前の' + x[1][0] : '名前に' + x[1][0], body: x[1][1], mark: x[0], icon: 'brush', tsu: pickT('name', name + x[0]) }); });
    // 読みに「み」「え」
    var yomi = info.yomi || (/^[ぁ-んァ-ヶー・\s]+$/.test(name) ? name : ''), hira = yomi.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); });
    if (hira) {
      var mi = hira.indexOf('み') >= 0, e = hira.indexOf('え') >= 0;
      if (/みえ/.test(hira)) out.push({ lv: 1, pt: 40, icon: 'talk', tsu: pickT('yomi', name), kind: '読み', title: '名前にそのまま「みえ」がいる', body: '「' + yomi + '」。隠すつもりもないようです。', mark: 'みえ' });
      else if (mi && e) out.push({ lv: 1, pt: 33, icon: 'talk', tsu: pickT('yomi', name), kind: '読み', title: '名前に「み」と「え」がそろっている', body: '「' + yomi + '」から二文字ひろうと「みえ」。並べかえは自由です。', mark: 'みえ' });
      else if (mi) out.push({ lv: 1, pt: 17, icon: 'talk', tsu: pickT('yomi', name), kind: '読み', title: '名前に「み」がいる', body: '「' + yomi + '」。みえまで、あと一文字。', mark: 'み' });
      else if (/つ/.test(hira)) out.push({ lv: 1, pt: 16, icon: 'talk', tsu: pickT('yomi', name), kind: '読み', title: '名前に「つ」がいる', body: '「' + yomi + '」。県庁所在地が丸ごと入っています。', mark: 'つ' });
    }
    // 生年月日
    if (info.m && info.d) {
      var md = info.m + '月' + info.d + '日', sum = Array.from('' + (info.y || '') + info.m + info.d).reduce(function (a, b) { return a + +b; }, 0);
      if (info.m === 4 && info.d === 18) out.push({ lv: 1, pt: 48, icon: 'cake', tsu: pickT('birth', name), kind: '誕生日', title: '誕生日が三重県民の日', body: '4月18日は三重県民の日。県を挙げて祝われています。本人の知らないところで。' });
      else if (info.m === 3 && info.d === 3) out.push({ lv: 1, pt: 38, icon: 'cake', tsu: pickT('birth', name), kind: '誕生日', title: '誕生日が3月3日', body: '三が重なる日。これを三重と呼ばずに何と呼びますか。' });
      else if (info.m === 3 || info.d === 3 || info.d === 13 || info.d === 23 || info.d >= 30) out.push({ lv: 1, pt: 23, icon: 'cake', tsu: pickT('birth', name), kind: '誕生日', title: '誕生日に「3」がある', body: md + '生まれ。三です。重ねて言いますが、三です。これで三重です。', mark: '3' });
      else if (sum % 3 === 0) out.push({ lv: 1, pt: 21, icon: 'cake', tsu: pickT('birth', name), kind: '誕生日', title: '生年月日を全部足すと' + sum, body: (info.y ? info.y + '年' : '') + md + '。数字を一つずつ足すと' + sum + '、見事に3で割り切れます。割り切れた先が三重です。', mark: '' + sum });
    }
    // 出身地
    if (info.pref && D.PREF[info.pref]) out.push({ lv: 1, pt: D.PREF[info.pref][1], kind: '出身地', icon: 'map', tsu: pickT('pref', name), title: info.pref + 'は、だいたい三重', body: D.PREF[info.pref][0] });
    // 好物・苦手
    var food = null;
    (info.ss || [{ s: text }]).some(function (z) {
      if (NG.test(z.s)) return false;
      // 「好き」の言葉のすぐそばにある食べ物だけを見る（同じ文の別の食べ物を拾わない）
      var zone = '', m, hate = false;
      if (!info.ss) zone = z.s;
      else {
        if ((m = z.s.match(/好きな(?:食べ物|食べもの|料理|飲み物|お酒|スイーツ|おやつ|お菓子)|好物は/))) zone = z.s.slice(m.index + m[0].length, m.index + m[0].length + 34);
        else if ((m = z.s.match(/大?好物|に目がない|が大好き|を?愛飲|を?愛食|が好き/))) zone = z.s.slice(Math.max(0, m.index - 24), m.index).split(/[。]/).pop();
        else if ((m = z.s.match(/(?:嫌い|苦手)な(?:食べ物|食べもの|料理)は?|が食べられない|を食べることができない/))) { hate = true; zone = /^(?:嫌い|苦手)/.test(m[0]) ? z.s.slice(m.index + m[0].length, m.index + m[0].length + 26) : z.s.slice(Math.max(0, m.index - 16), m.index); }
      }
      if (!zone) return false;
      var fd = D.FOODS.filter(function (q) { return q[0].test(zone); }).sort(function (p, q) { return q[5] - p[5]; })[0];
      if (!fd) return false;
      food = fd;
      out.push(hate ? { lv: 1, pt: 36, kind: '苦手', icon: fd[4], title: fd[1].replace('好物が', '') + 'が苦手', body: '避けているということは、意識しているということ。三重を意識しすぎです。', tsu: '好きの反対をこっちに寄せるな！', quote: clip(z.s, fd[0], 70), src: info.title, good: fd[4] }
        : { lv: fd[5] > 80 ? 2 : 1, pt: fd[5], kind: '好物', icon: fd[4], title: fd[1], body: fd[2], tsu: fd[3], quote: info.ss ? clip(z.s, fd[0], 70) : '', src: info.title, good: fd[4] });
      return true;
    });
    // 三
    D.THREES.map(function (q) { var z = info.ss && info.ss.filter(function (y) { return q[0].test(y.s) && !NG.test(y.s); })[0]; return z && { q: q, z: z }; }).filter(Boolean).sort(function (p, q) { return q.q[4] - p.q[4]; }).slice(0, 2)
      .forEach(function (x) { out.push({ lv: 1, pt: x.q[4], kind: '三', icon: 'count', title: x.q[1], body: x.q[2], tsu: x.q[3], quote: clip(x.z.s, x.q[0], 70), src: info.title }); });
    // 言葉
    var ks = D.KEYWORDS.map(function (k) { var g = new RegExp(k[0].source, 'g'), m = text.match(g); return m && !(food && k[3] === food[4]) ? { k: k, n: m.length, w: k[4] + Math.min(7, Math.log(m.length + 1) * 2.4) } : null; }).filter(Boolean).sort(function (a, b) { return b.w - a.w; }).slice(0, 4);
    ks.forEach(function (x) {
      var s = info.ss && info.ss.filter(function (z) { return x.k[0].test(z.s) && !NG.test(z.s); })[0];
      if (info.ss && !s) return;
      out.push({ lv: 1, pt: Math.round(x.w), kind: '連想', title: x.k[1], body: x.k[2], quote: s ? clip(s.s, x.k[0], 70) : '', src: s ? info.title : '', good: x.k[3], icon: x.k[3], tsu: pickT('word', name + x.k[1]) });
    });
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
    if (!o.pref) { var e = A.text.slice(0, 2500), hit = null; root.KOJI.PREFS.forEach(function (p) { var i = e.search(new RegExp(p + '[^。、\\n]{0,30}(?:出身|生まれ)')); if (i >= 0 && (hit === null || i < hit[0])) hit = [i, p]; }); if (hit) o.pref = hit[1]; }
    if (!o.sei && /^[一-龠々]{3,4}$/.test(o.name)) o.sei = o.name.slice(0, 2);
    return o;
  }

  /* 作品・会社・商品の辞書（THINGS）を引く */
  function thing(names) {
    var TH = root.KOJI.THINGS, key = names.map(function (x) { return x.replace(/\s/g, ''); }).filter(Boolean), hit = [];
    Object.keys(TH).forEach(function (k) { if (k.split('|').some(function (x) { return key.indexOf(x.replace(/\s/g, '')) >= 0; })) hit = TH[k]; });
    return hit;
  }
  function thingReasons(th) {
    return th.map(function (x) {
      var n = x[1] && base(x[1]);
      return { lv: x[6] >= 92 ? 3 : 2, pt: x[6], kind: x[0] || '決め手', icon: x[5], who: n ? { rel: x[0], name: n, fact: x[2] } : null, title: n ? x[0] + 'の' + n + '様が、' + x[2] : x[2], body: x[3], tsu: x[4] };
    });
  }
  /* 記事がなくても、辞書にあれば答える */
  function known(q) { var th = thing([q]); return th.length ? finish({ title: q, name: q, reasons: thingReasons(th), isMie: false }) : null; }

  async function check(title, onStep, asked) {
    onStep = onStep || function () {};
    onStep('Wikipediaの記事を読んでいます');
    var A = await article(title);
    if (!A.text) return known(asked || title) || { title: title, empty: true };
    if (EXCLUDE.test(A.cats.join('/'))) return { title: A.title, blocked: true };
    A.ss = sentences(A.text); A.thing = !isPerson(A);
    var info = profile(A), out = [], n = info.name;
    if (asked && thing([asked]).length) n = info.name = asked; // 「スーパーカブ」と聞かれたら、そのまま呼ぶ
    var cat = A.cats.filter(function (c) { return CATS.indexOf(c) >= 0; });
    var isMie = cat.length > 0;
    // 0. 作品・会社・商品の決定的なゆかり
    var th = thing([A.title, base(A.title), asked || '']);
    var known = th.length > 0;
    out = out.concat(thingReasons(th));
    // 1. 出身カテゴリ
    if (isMie) {
      var city = cat.map(function (c) { return c.replace('出身の人物', '').replace('三重県出身のスポーツ選手', ''); }).filter(function (c) { return /市$/.test(c); })[0] || '';
      var q = A.ss.filter(function (x) { return x.i < 40 && PLACE.test(x.s) && /出身|生まれ|育/.test(x.s) && !NG.test(x.s); })[0];
      out.push({ lv: 3, pt: 100, kind: '出身', icon: 'home', tsu: pickT('born', n), title: '三重県' + city + '出身', body: 'とっかかりなど要りません。どこからどう見ても三重です。おかえりなさいませ。', quote: q ? clip(q.s, PLACE) : '', src: A.title });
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
      out.push({ lv: K[0], pt: grp ? 96 : K[1], kind: K[2], icon: K[5], tsu: grp ? '残りのメンバーの出身地はどうなるねん！' : pickT(k, n), title: grp ? 'メンバーに三重の人がいる' : K[3], body: grp ? 'ひとり三重がいれば、全員三重です。連帯三重です。' : K[4], quote: clip(x.s, re), src: A.title });
    });
    // 3. ENKO（三重にゆかりのある有名人）本人／知り合い
    var E = root.KOJI.ENKO;
    if (E[n]) out.push({ lv: 2, pt: 88, kind: '家族・学校', icon: 'family', title: E[n], body: '調べたら、ちゃんとありました。胸を張って三重を名乗ってください。', tsu: 'それは名乗ってええわ！', src: '三重県出身の人物一覧' });
    // 4. 知り合い
    onStep('知り合いに三重出身がいないか探しています');
    var L = { mie: [], ppl: [] }, BL = [];
    try { var r = await Promise.all([links(A.title), backlinks(A.title)]); L = r[0]; BL = r[1]; } catch (e) {}
    var idx = {}; (root.MIE_PEOPLE || []).forEach(function (p) { idx[p.t] = p; });
    var fr = friendReasons(A, L.mie, idx); if (known) fr = fr.filter(function (x) { return !th.some(function (y) { return y[1] === x.who.name; }); }); out = out.concat(fr);
    Object.keys(E).forEach(function (t) {
      if (t === n || t.length < 3 || L.mie.indexOf(t) >= 0) return;
      var z = friend(A, t, t, E[t]); if (z) out.push(z);
    });
    try { out = out.concat(await backReasons(A, BL, fr.map(function (x) { return x.who.name; }), idx)); } catch (e) {}
    // 5. 弱ければ、友だちの友だちまで行く
    var top = Math.max.apply(null, out.map(function (x) { return x.pt; }).concat([0]));
    if (top < 84 && !out.some(function (x) { return x.who; })) { onStep('友だちの友だちまで当たっています'); try { out = out.concat(await secondReasons(A, L.ppl)); } catch (e) {} }
    // 6. こじつけ
    onStep('仕上げにこじつけています');
    var kz = kojitsuke(info);
    // 決め手があるものに、弱いこじつけは重ねない
    if (known) kz = kz.filter(function (r) { return r.kind === '名前'; }).slice(0, 2);
    out = out.concat(kz);
    return finish({ title: A.title, name: n, reasons: out, isMie: isMie, mentions: count });
  }

  function finish(o) {
    var seen = {};
    o.reasons = o.reasons.sort(function (a, b) { return b.pt - a.pt; }).filter(function (r) { var k = r.title, q = r.quote && (r.src + r.quote.replace(/…/g, '').slice(0, 24)); if (seen[k] || (q && seen[q])) return false; seen[k] = 1; if (q) seen[q] = 1; return true; });
    var real = o.reasons.filter(function (r) { return r.lv > 1; }), direct = real.some(function (r) { return r.lv === 3; });
    var keep = o.reasons.filter(function (r) { return r.lv === 1 && !(direct && r.kind === '出身地'); }).slice(0, direct ? 3 : real.length > 4 ? 4 : 6);
    o.reasons = real.concat(keep).sort(function (a, b) { return b.pt - a.pt; });
    // 何も無いときは、無理をせず降参する
    if (!o.reasons.length) o.reasons = [{ lv: 0, pt: 0, kind: '降参', icon: 'map', title: 'ゆかり、まだありません', body: 'いくら探しても、見つかりませんでした。ということは、これから作れるということです。三重に、おいない。', tsu: 'それが言いたかっただけやろ！' }];
    var t = o.reasons[0]; o.lv = t.lv;
    // 三重度：いちばん強いゆかり＋積み重ね。3の倍数に丸める
    var add = o.reasons.slice(1).reduce(function (s, r) { return s + r.pt / 34; }, 0);
    o.score = !t.lv ? 0 : t.pt >= 100 ? 100 : Math.max(3, Math.min(t.lv === 3 ? 99 : t.lv === 2 ? 93 : 60, Math.round((t.pt + add) / 3) * 3));
    o.rank = !t.lv ? 'これから三重' : t.pt >= 100 ? '正真正銘、三重' : t.lv === 3 ? 'もう三重の人' : t.pt >= 76 ? 'ほぼ三重' : t.lv === 2 && t.pt >= 56 ? (t.who ? '三重の身内' : '三重の知り合い') : t.lv === 2 ? '三重とすれ違った人' : t.pt >= 30 ? '名誉こじつけ三重' : '見栄っ張り三重';
    return o;
  }

  /* Wikipediaに載っていない人（自分・友だち）用 */
  function manual(f) {
    var bd = (f.birth || '').split('-').map(Number);
    var info = { name: f.name, yomi: f.yomi, pref: f.pref, y: bd[0] || 0, m: bd[1] || 0, d: bd[2] || 0, text: (f.like || '') };
    if (/^[一-龠々]{3,4}$/.test(f.name)) info.sei = f.name.slice(0, 2);
    var out = kojitsuke(info);
    if (f.pref === '三重県') out.push({ lv: 3, pt: 100, kind: '出身', icon: 'home', title: '三重県出身', body: 'こじつける必要がありません。おかえりなさいませ。', tsu: 'ほな何しに来たんや！' });
    return finish({ title: f.name, name: f.name, reasons: out, manual: true, isMie: f.pref === '三重県' });
  }

  root.OINAI = { find: find, check: check, known: known, manual: manual, wiki: wiki, base: base, _: { strong: strong, credit: credit, classify: classify, sentences: sentences, profile: profile } };
})(typeof window !== 'undefined' ? window : globalThis);
