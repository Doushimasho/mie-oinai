/* =====================================================
   広告リンクの設定（シュミネーターと同じ提携リンクを使用）
   行き先だけを三重の商品・体験に差しかえて使います。
   空欄（''）にした店のボタンは表示されません。
===================================================== */
var SHOP = {
  amazonTag: 'doushimasho44-22',
  rakuten: 'https://rpx.a8.net/svt/ejp?a8mat=4BIINX+9U8XPU+2HOM+BWGDT&rakuten=y&a8ejpredirect=https%3A%2F%2Fhb.afl.rakuten.co.jp%2Fhgc%2Fg00pl2o4.2bo1157c.g00pl2o4.2bo12b41%2Fa26120492965_4BIINX_9U8XPU_2HOM_BWGDT%3Fpc%3Dhttps%253A%252F%252Fitem.rakuten.co.jp%252Faxe%252Fmm-10%252F%26m%3Dhttp%253A%252F%252Fm.rakuten.co.jp%252Faxe%252Fi%252F10000449%252F',
  yahoo: 'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid=3791434&pid=892772561&vc_url=https%3A%2F%2Fshopping.yahoo.co.jp%2F',
  asoview: 'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid=3791434&pid=892771907&vc_url=https%3A%2F%2Fwww.asoview.com%2F'
};
function deeplink(tpl, target) {
  if (!tpl) return '';
  try {
    var u = new URL(tpl), key = ['vc_url', 'a8ejpredirect', 'url'].find(function (k) { return u.searchParams.has(k); });
    if (!key) return '';
    var inner = u.searchParams.get(key);
    if (inner.indexOf('hb.afl.rakuten.co.jp') >= 0) {
      var iu = new URL(inner); iu.searchParams.set('pc', target); iu.searchParams.set('m', target);
      u.searchParams.set(key, iu.toString()); return u.toString();
    }
    u.searchParams.set(key, target); return u.toString();
  } catch (e) { return ''; }
}
function shopLinks(kw) {
  var q = encodeURIComponent(kw);
  return [
    ['Amazon', SHOP.amazonTag ? 'https://www.amazon.co.jp/s?k=' + q + '&tag=' + SHOP.amazonTag : ''],
    ['楽天', deeplink(SHOP.rakuten, 'https://search.rakuten.co.jp/search/mall/' + q + '/')],
    ['Yahoo!', deeplink(SHOP.yahoo, 'https://shopping.yahoo.co.jp/search?p=' + q)]
  ].filter(function (x) { return x[1]; });
}

/* 三重の品。key は判定エンジンの各ゆかりと対応し、判定に関係する品が先に出る */
var GOODS = {
  azuki:   { n: 'あずきバー', by: '井村屋（津市）', kw: '井村屋 あずきバー', s: '本気で硬い。三重の誇り。' },
  baby:    { n: 'ベビースターラーメン', by: 'おやつカンパニー（津市）', kw: 'ベビースターラーメン まとめ買い', s: '全国区すぎて三重と気づかれていない。' },
  onigiri: { n: 'おにぎりせんべい', by: 'マスヤ（伊勢市）', kw: 'マスヤ おにぎりせんべい', s: '一袋が一瞬で消える三角。' },
  udon:    { n: '伊勢うどん', by: '伊勢', kw: '伊勢うどん', s: 'やわらかい。それでいい。' },
  beef:    { n: '松阪牛', by: '松阪', kw: '松阪牛 ギフト', s: '読みは「まつさか」。' },
  shigure: { n: 'はまぐりしぐれ', by: '桑名', kw: '桑名 はまぐり しぐれ煮', s: 'その手は食わないけど、これは食う。' },
  ebi:     { n: '伊勢えび', by: '伊勢志摩', kw: '伊勢海老 三重県産', s: '名前にもう伊勢が入っている。' },
  pearl:   { n: '真珠アクセサリー', by: '伊勢志摩', kw: 'あこや真珠 伊勢志摩', s: '養殖に成功したのは鳥羽の御木本幸吉。' },
  tea:     { n: '伊勢茶', by: '三重県', kw: '伊勢茶 かぶせ茶', s: 'こじつけの合間に一服。' },
  sake:    { n: 'キンミヤ焼酎', by: '宮﨑本店（四日市市）', kw: 'キンミヤ焼酎', s: '下町の味、実家は四日市。' },
  banko:   { n: '萬古焼の土鍋', by: '四日市', kw: '萬古焼 土鍋', s: '家の土鍋、裏を見たら四日市かも。' },
  ninja:   { n: '忍者グッズ', by: '伊賀', kw: '伊賀 忍者 グッズ', s: '忍んでいないタイプの伊賀みやげ。' },
  basho:   { n: '『おくのほそ道』', by: '松尾芭蕉（伊賀）', kw: 'おくのほそ道 松尾芭蕉 文庫', s: '書いた人が三重出身。' },
  ranpo:   { n: '江戸川乱歩の本', by: '名張出身', kw: '江戸川乱歩 傑作選', s: 'ペンネームは江戸川、生まれは名張。' },
  shiosai: { n: '『潮騒』三島由紀夫', by: '舞台は鳥羽・神島', kw: '潮騒 三島由紀夫', s: '「歌島」のモデルが神島。' },
  guide:   { n: '三重・伊勢志摩ガイドブック', by: '行けば直接ゆかり', kw: '伊勢志摩 ガイドブック 最新版', s: 'ゆかりが無いなら、作りに行く。' },
  furusato:{ n: 'ふるさと納税（三重県）', by: '寄付でゆかり', kw: 'ふるさと納税 三重県', s: '合法的に三重と縁ができる。' },
  suzuka:  { n: '鈴鹿サーキットのミニカー', by: '鈴鹿', kw: '鈴鹿サーキット ミニカー', s: '8の字コースを机の上で。' }
};
var TRIPS = [
  { n: '伊勢志摩で真珠を取り出す', s: 'アコヤ貝から自分で取り出してアクセサリーに', u: 'https://www.asoview.com/location/are0241000/' },
  { n: '三重の体験をぜんぶ見る', s: 'カヤック、海女小屋、陶芸、忍者。行けばもう当事者', u: 'https://www.asoview.com/location/prf240000/' }
].map(function (t) { t.href = deeplink(SHOP.asoview, t.u); return t; }).filter(function (t) { return t.href; });
if (typeof module !== 'undefined') module.exports = { SHOP: SHOP, deeplink: deeplink, shopLinks: shopLinks, GOODS: GOODS, TRIPS: TRIPS };
