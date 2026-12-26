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
  beef:    { n: '松阪牛', by: '松阪', kw: '松阪牛 ギフト', s: '三重の名物、文句なしの先頭打者。' },
  ebi:     { n: '伊勢えび', by: '伊勢志摩', kw: '伊勢海老 三重県産', s: '名前にもう伊勢が入っている。' },
  udon:    { n: '伊勢うどん', by: '伊勢', kw: '伊勢うどん', s: 'やわらかい。それでいい。' },
  pearl:   { n: '真珠', by: '伊勢志摩', kw: 'あこや真珠 伊勢志摩', s: '養殖のはじまりは鳥羽の海。' },
  shigure: { n: '桑名のはまぐり', by: '桑名', kw: '桑名 はまぐり しぐれ煮', s: 'その手は桑名の、あのはまぐり。' },
  banko:   { n: '萬古焼の土鍋', by: '四日市', kw: '萬古焼 土鍋', s: '土鍋といえば四日市。裏を見てみて。' }
};
var TRIPS = [
  { n: '伊勢志摩で真珠を取り出す', s: 'アコヤ貝から自分で取り出してアクセサリーに', u: 'https://www.asoview.com/location/are0241000/' },
  { n: '三重の体験をぜんぶ見る', s: 'カヤック、海女小屋、陶芸、忍者。行けばもう当事者', u: 'https://www.asoview.com/location/prf240000/' }
].map(function (t) { t.href = deeplink(SHOP.asoview, t.u); return t; }).filter(function (t) { return t.href; });
if (typeof module !== 'undefined') module.exports = { SHOP: SHOP, deeplink: deeplink, shopLinks: shopLinks, GOODS: GOODS, TRIPS: TRIPS };
