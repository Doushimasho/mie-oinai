// data/people.json と data/curated.mjs から、サイトの全ページを作る。  node build.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { ROLES, CITIES } from './scripts/roles.mjs';
import { PIN, LABEL, ADD, VTUBER, YUKARI, YOSE } from './data/curated.mjs';
const require = createRequire(import.meta.url);
const { GOODS, TRIPS, shopLinks, pickGoods } = require('./links.js');
require('./art.js'); const ART = globalThis.ART;
const { PREFS, THINGS } = require('./kojitsuke.js');
// モノ図鑑：事実の種類から棚を分ける
const MONO = Object.entries(THINGS).map(([k, v]) => ({ n: k.split('|')[0].replace(/\s*\([^)]*\)$/, ''), q: k.split('|')[0], ...Object.fromEntries(['rel','who','fact','boke','tsu','icon'].map((x, i) => [x, v[0][i]])) }));
const monoShelf = m => m.n === 'ポケットモンスター' ? 0 : /創業|社長|会社|学長/.test(m.rel) && !/制作会社/.test(m.rel) || /本社|創業|ルーツ|工場は|亀山モデル/.test(m.fact) ? 1 : /声|作|監督|演出|シナリオ|歌|モデル|元ネタ|名前の主|メンバー|ボーカル|イラスト|制作会社/.test(m.rel) || /舞台|モデルは/.test(m.fact) ? 0 : 2;
const SITE = 'https://doushimasho.github.io/mie-oinai/';
const GC = 'https://shuminator.goatcounter.com/count';   // アクセス計測（空にすると止まる）
// 中身が変わったときだけ番号が変わる（毎回変えると自動更新が無駄な記録を作る）
const V = createHash('md5').update(['style.css','app.js','art.js','engine.js','kojitsuke.js','links.js','data/people.json','data/curated.mjs'].map(f => fs.readFileSync(f)).join('')).digest('hex').slice(0, 8);

const src = JSON.parse(fs.readFileSync('data/people.json', 'utf8'));
const have = new Set(src.map(p => p.t));
const people = [...src, ...ADD.filter(a => !have.has(a.t)).map(a => ({ v: 0, a: 0, ...a }))];
people.forEach(p => { if (LABEL[p.t]) p.d = LABEL[p.t]; const a = ADD.find(x => x.t === p.t); if (a) { p.r = [...new Set([...p.r, ...a.r])]; p.d = a.d; if (!p.c.length) p.c = a.c; } });
const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const base = t => t.replace(/\s*[（(][^（）()]*[）)]\s*$/, '');
const wiki = t => 'https://ja.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));
const slugC = { '伊賀市':'iga','伊勢市':'ise','いなべ市':'inabe','尾鷲市':'owase','亀山市':'kameyama','熊野市':'kumano','桑名市':'kuwana','志摩市':'shima','鈴鹿市':'suzuka','津市':'tsu','鳥羽市':'toba','名張市':'nabari','松阪市':'matsusaka','四日市市':'yokkaichi' };
const INTRO = {
  geinin:'三重出身のお笑い芸人をまとめました。バッテリィズ寺家様の津、ニューヨーク屋敷様の熊野、カベポスター永見様の名張と、県内にきれいに散らばっています。',
  rakugo:'三重出身の落語家・講談師・浪曲師です。', idol:'三重出身のアイドルと、アイドルとして活動していた人たちです。', music:'西野カナ様の松阪、平井堅様の名張、鳥羽一郎様と山川豊様兄弟の鳥羽。三重出身の歌手・ミュージシャンです。',
  seiyu:'ドラえもんの声の水田わさび様（伊賀市出身）をはじめ、三重出身の声優です。', actor:'椎名桔平様（伊賀市）、田中哲司様（鈴鹿市）、水野美紀様（四日市市）など、三重出身の俳優です。', talent:'三重出身のタレント・モデルです。',
  net:'三重出身のYouTuber・配信者・VTuberです。', ana:'三重出身のアナウンサー・キャスターです。全国の放送局に散らばっています。', manga:'高畑勲様（伊勢市）、『ギャグマンガ日和』の増田こうすけ様、『クズの本懐』の横槍メンゴ様など、三重出身の漫画家・イラストレーター・アニメの作り手です。',
  film:'市川崑監督（伊勢市）をはじめ、三重出身の映画監督・脚本家・写真家です。', writer:'江戸川乱歩（名張市）、丹羽文雄（四日市市）、はやみねかおる様（伊勢市）など、三重出身の作家・詩人です。', baseball:'沢村賞に名を残す沢村栄治（伊勢市）から現役選手まで、三重出身の野球選手です。',
  soccer:'浅野拓磨選手（菰野町）、旗手怜央選手（鈴鹿市）、山口蛍選手（名張市）など、三重出身のサッカー選手です。', fight:'吉田沙保里様（津市）、横綱・三重ノ海、横綱・双羽黒の北尾光司様（津市）、世界王者の中谷潤人選手（東員町）。三重は、だいぶ強いです。', sports:'野口みずき様（伊勢市）、西岡良仁選手（津市）、西田有志選手（いなべ市）など、三重出身のアスリートです。',
  history:'松尾芭蕉、本居宣長、松浦武四郎。教科書の三重出身者です。', biz:'イオンの岡田卓也様、真珠王・御木本幸吉、株式会社ポケモンの石原恒和様など、三重出身の経営者です。',
};
const ORDER = ['geinin','idol','net','music','seiyu','actor','talent','manga','writer','ana','film','rakugo','baseball','soccer','fight','sports','history','biz'];
const sorted = (list, key) => { const pin = PIN[key] || []; return [...list].sort((a, b) => ((pin.indexOf(a.t) + 1) || 99) - ((pin.indexOf(b.t) + 1) || 99) || b.v - a.v); };
const byRole = Object.fromEntries(ORDER.map(k => [k, sorted(people.filter(p => p.r.includes(k)), k)]));
const byCity = Object.fromEntries(CITIES.map(c => [c, people.filter(p => p.c.includes(c)).sort((a, b) => b.v - a.v)]));

const FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Yuji+Boku&family=Zen+Kaku+Gothic+New:wght@500;700&display=swap">';
const PAGES = [];
function page({ path, title, desc, body, ld, up = '', prio = 0.7 }) {
  PAGES.push([path, prio]);
  const url = SITE + (path === 'index.html' ? '' : path);
  const html = `<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}ogp.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${up}icon-180.png">${FONT}<link rel="stylesheet" href="${up}style.css?${V}">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
${GC ? `<script>window.goatcounter={path:function(){return location.pathname}}</script><script data-goatcounter="${GC}" async src="https://gc.zgo.at/count.js"></script>` : ''}
</head><body>
<div class="maku"></div><header class="top"><div class="wrap"><a class="logo" href="${up || './'}">三重おいないチェッカー</a><nav><a href="${up}zukan.html">三重の人図鑑</a><a href="${up}yose.html">元ネタ</a></nav></div></header>
${body}
<footer><div class="wrap"><p>「三重おいないチェッカー」は、バッテリィズ寺家様の三重愛あふれる寄席に勝手に感動して作った、<b>非公式のファンサイト</b>です。ご本人、吉本興業、三重県とは関係ありません。「おいない」は三重の言葉で「おいで」という意味です。</p>
<p>人物の情報は<a href="https://ja.wikipedia.org/wiki/Category:%E4%B8%89%E9%87%8D%E7%9C%8C%E5%87%BA%E8%BA%AB%E3%81%AE%E4%BA%BA%E7%89%A9">Wikipedia日本語版</a>（<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ja">CC BY-SA 4.0</a>）をもとにしています。掲載をやめてほしい、情報が違うという場合は<a href="https://x.com/doushima_sho">X（@doushima_sho）</a>までお知らせください。</p>
<p>当サイトはアフィリエイト広告を利用しています。Amazonのアソシエイトとして、当サイトは適格販売により収入を得ています。</p>
<p>つくった人：<a href="https://www.youtube.com/@doushimasho">導師真ショウ</a>　ほかの作品：<a href="https://doushimasho.github.io/shuminator/">シュミネーター</a>・<a href="https://doushimasho.github.io/shokugyo-gacha/">職業ガチャ</a></p></div></footer>
</body></html>`;
  fs.mkdirSync(path.includes('/') ? path.split('/')[0] : '.', { recursive: true });
  fs.writeFileSync(path, html);
}
const goodsHtml = keys => `<section class="ads"><div class="wrap"><h2><span class="pr">広告</span>三重といえば、の名物</h2><p class="small" style="margin:0">知っていた三重も、知らずに食べていた三重も。</p><div id="goods">${pickGoods(keys).map((row, i) => `<h3 class="gh${i ? ' so' : ''}">${i ? 'え、それも三重？' : '三重の定番'}</h3><ul class="goods">${row.map(k => { const g = GOODS[k]; return `<li>${ART.icon(k)}<h3>${e(g.n)}</h3><p class="by">${e(g.by)}</p><p>${e(g.s)}</p><div class="shops">${shopLinks(g.kw).map(s => `<a href="${e(s[1])}" target="_blank" rel="noopener sponsored nofollow">${s[0]}</a>`).join('')}</div></li>`; }).join('')}</ul>`).join('')}</div><div class="trip">${TRIPS.map(t => `<a href="${e(t.href)}" target="_blank" rel="noopener sponsored nofollow" data-t="ad/asoview">${e(t.n)}<small>${e(t.s)}（アソビュー!）</small></a>`).join('')}</div></div></section>`;
// 名前が主役。上位は寄席の木札、続きは大きな名前、残りも名前だけを並べる
const nm = t => { const n = [...base(t)].length; return n > 9 ? 'xs' : n > 6 ? 's' : n > 4 ? 'm' : 'l'; };
const meta = p => [p.d, p.c[0], p.y ? p.y + '年' : ''].filter(Boolean).slice(0, 2).join('・');
const fuda = (p, up) => `<li><a href="${up}?q=${encodeURIComponent(p.t)}"><b class="${nm(p.t)}">${e(base(p.t))}</b><span>${e(p.d || '')}<em>${e(p.c[0] || '三重県')}</em></span></a></li>`;
const row = (p, up) => `<li><a href="${up}?q=${encodeURIComponent(p.t)}"><b>${e(base(p.t))}</b><span>${e(meta(p))}</span></a></li>`;
function peopleBlock(list, up) {
  const a = list.slice(0, 12), b = list.slice(12, 72), c = list.slice(72);
  return `<ul class="fuda">${a.map(p => fuda(p, up)).join('')}</ul>${b.length ? `<ul class="names">${b.map(p => row(p, up)).join('')}</ul>` : ''}${c.length ? `<h2>まだいらっしゃいます（${c.length}名様）</h2><ul class="rest">${c.map(p => `<li><a href="${up}?q=${encodeURIComponent(p.t)}">${e(base(p.t))}</a></li>`).join('')}</ul>` : ''}<p class="small">名前を押すと、おいない判定に進みます。くわしい経歴は判定結果の引用元（Wikipedia）からどうぞ。</p>`;
}
const SHELF_ICON = { geinin:'mic', idol:'star', net:'tv', music:'note', seiyu:'talk', actor:'film', talent:'star', manga:'brush', writer:'basho', ana:'mic', film:'film', rakugo:'fan', baseball:'ball', soccer:'soccer', fight:'glove', sports:'run', history:'kabuto', biz:'coin' };
const shelfCard = (href, icon, name, count, names, sama = ' sama') => `<li><a href="${href}">${icon ? ART.icon(icon) : ''}<span class="cat">${name}<small>${count}</small></span><span class="top3${sama}">${names.map(x => `<b>${e(base(x))}</b>`).join('')}</span></a></li>`;
const ld = (name, path, list) => ({ '@context': 'https://schema.org', '@type': 'ItemList', name, url: SITE + path, numberOfItems: list.length, itemListElement: list.slice(0, 30).map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: base(p.t), url: wiki(p.t) })) });
const shelfRoles = up => `<ul class="shelf">${ORDER.map(k => shelfCard(`${up}zukan/${k}.html`, SHELF_ICON[k], ROLES[k].name, byRole[k].length + '名様', byRole[k].slice(0, 3).map(p => p.t))).join('')}${shelfCard(up + 'zukan/yukari.html', 'family', '出身じゃないけど、ゆかりあり', YUKARI.live.length + YUKARI.family.length + '名様', ['イチロー', '舘ひろし', '水谷豊'])}${shelfCard(up + 'zukan/maker.html', 'azuki', '三重のモノ図鑑（作品・会社・商品）', MONO.length + '選', ['ドラえもん', 'イオン', 'スーパーカブ'], '')}</ul>`;
const shelfCity = up => `<ul class="shelf">${[...CITIES].sort((a, b) => byCity[b].length - byCity[a].length).map(c => shelfCard(`${up}zukan/${slugC[c]}.html`, '', c, byCity[c].length + '名様', byCity[c].slice(0, 3).map(p => p.t))).join('')}</ul>`;
const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);

// ---- トップ
const TRY = ['大谷翔平', '明石家さんま', 'ドラえもん', '推しの子', 'イオン', 'スーパーカブ', '名探偵コナン', 'あずきバー'];

page({ path: 'index.html', prio: 1, title: '三重おいないチェッカー｜その人、三重にゆかりありますけど？', desc: '名前を入れると、Wikipediaを読んで三重県とのゆかりを探します。出身・家族・知り合い・敗れた相手まで。無ければこじつけます。三重出身の芸人・アイドル・VTuber図鑑つき。',
  ld: { '@context': 'https://schema.org', '@type': 'WebApplication', name: '三重おいないチェッカー', url: SITE, applicationCategory: 'EntertainmentApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: 0, priceCurrency: 'JPY' }, inLanguage: 'ja' },
  body: `<div class="stage"><div class="wrap"><div class="copy"><div class="copy1"><h1><span>その人、</span><span>三重に</span><span>ゆかり、</span><span>ありますけど？</span></h1></div><div class="copy2"><p class="lead">名前を入れると、伊勢えびが三重とのゆかりを言い張り、松阪牛がつっこみます。出身も、相方も、好物も。無ければ正直に降参します。</p>
<form class="ask" id="ask" role="search"><input id="q" name="q" aria-label="調べたい人・作品・会社・商品の名前" placeholder="人・作品・会社・商品" maxlength="60" autocomplete="off" enterkeyhint="search"><button class="btn">おいない</button></form>
<p class="try">${TRY.map(t => `<button data-q="${t}">${t}</button>`).join('')}</p><p class="self" style="margin-bottom:0"><a href="#self">自分や友だちをこじつける</a></p></div></div>
<div class="koza"><div class="mekuri" aria-hidden="true"><div class="sheet" id="sheet">おいない</div></div>${ART.boke()}${ART.tsu()}</div></div></div>
<main><div id="result" aria-live="polite"></div>
${goodsHtml(['beef','ebi','udon','pearl'])}
<section id="self"><div class="wrap"><h2>自分や友だちをこじつける</h2><p style="margin:0">Wikipediaに載っていなくても大丈夫です。わかるところだけ入れてください。入力した内容はどこにも送りません。</p>
<form class="form" id="self-form"><label>名前（ニックネームでも）<input name="name" maxlength="24" autocomplete="off" required></label><label>ふりがな<input name="yomi" maxlength="30" autocomplete="off"></label><label>出身地<select name="pref"><option value="">えらぶ</option>${PREFS.map(p => `<option>${p}</option>`).join('')}</select></label><label>誕生日<input name="birth" type="date" min="1900-01-01"></label><label class="full">好きな食べもの・趣味・作品など<input name="like" maxlength="120" autocomplete="off" placeholder="例：ラーメン、サウナと温泉、ポケモン"></label><div class="full"><button class="btn">こじつける</button></div></form></div></section>
<section style="padding-top:0"><div class="wrap"><h2>三重の人図鑑</h2><p style="margin:0">こじつけの必要がない方々、${people.length.toLocaleString()}名様。</p>${shelfRoles('')}<h2 style="margin-top:40px">市で探す</h2>${shelfCity('')}</div></section>
<section style="padding-top:0"><div class="wrap"><h2>三重丸の見方</h2><p style="margin:0">真珠、しめ縄、伊勢えび。三重のものが、重なるほど本物です。</p><ul class="see"><li>${ART.maru(3)}<h3>三重丸</h3><p>出身や居住など、直接のゆかり。とっかかりは要りません。</p></li><li>${ART.maru(2)}<h3>二重丸</h3><p>家族、相方、師匠、学校、仕事などを通じたゆかり。</p></li><li>${ART.maru(1)}<h3>一重丸</h3><p>好物、名前の漢字、誕生日などからのこじつけ。事実は曲げず、解釈だけ曲げています。</p></li></ul></div></section></main>
<script src="art.js?${V}"></script><script src="links.js?${V}"></script><script src="people.js?${V}"></script><script src="kojitsuke.js?${V}"></script><script>window.KOJI={KEYWORDS:KEYWORDS,FOODS:FOODS,THREES:THREES,THINGS:THINGS,KANJI:KANJI,PREF:PREF,PREFS:PREFS,ENKO:ENKO}</script><script src="engine.js?${V}"></script><script src="app.js?${V}"></script>` });

// ---- 図鑑
page({ path: 'zukan.html', prio: .9, title: '三重県出身の有名人図鑑｜芸人・アイドル・VTuber・歌手・スポーツ選手', desc: `三重県出身の有名人${people.length.toLocaleString()}件を、芸人・アイドル・VTuber・声優・歌手・野球・サッカーなどの分野と、津市・四日市市・伊勢市など14市から探せる図鑑。`,
  body: `<main class="page"><div class="wrap"><p class="crumb"><a href="./">トップ</a></p><h1>三重の人図鑑</h1><p class="intro">Wikipediaに記事がある三重県出身の方、${people.length.toLocaleString()}名様。代表的な方のあとは、最近よく読まれている記事の順に並んでいます。</p><section><h2>分野で探す</h2>${shelfRoles('')}</section><section style="padding-top:0"><h2>市で探す</h2>${shelfCity('')}</section></div>${goodsHtml(['beef','ebi','udon','pearl'])}</main>` });
const AD = ['beef','ebi','udon','pearl'];
for (const k of ORDER) {
  const L = byRole[k], nm = ({ baseball: '野球選手', soccer: 'サッカー選手', fight: '格闘家・力士', sports: 'アスリート' })[k] || ROLES[k].name, path = `zukan/${k}.html`;
  const vt = k === 'net' ? `<h2 style="margin-top:36px">三重のVTuber</h2><p style="margin:0">出身やご当地活動を自分で公表している人と、ご当地キャラクターです。</p><ul class="names wide">${VTUBER.map(v => `<li><a href="${e(v[3])}" target="_blank" rel="noopener"><b>${e(v[0])}</b><span><em>${e(v[1])}</em>${e(v[2])}</span></a></li>`).join('')}</ul><h2>三重出身のYouTuber・配信者</h2>` : '';
  const n = k === 'net' ? L.length + VTUBER.length - 1 : L.length;
  page({ path, up: '../', title: `三重県出身の${nm}一覧（${n}名）｜三重おいないチェッカー`, desc: `${INTRO[k]}出身の市とプロフィールつきの一覧。`.slice(0, 118), ld: ld(`三重県出身の${nm}`, path, L),
    body: `<main class="page"><div class="wrap"><p class="crumb"><a href="../">トップ</a> ／ <a href="../zukan.html">三重の人図鑑</a></p><h1>三重県出身の${nm}</h1><p class="intro">${INTRO[k]}</p>${vt}${peopleBlock(k === 'net' ? L.filter(p => p.t !== 'しぐれうい') : L, '../')}</div>${goodsHtml(AD)}<div class="wrap"><section><h2>ほかの分野</h2>${shelfRoles('../')}</section></div></main>` });
}
const cityAd = { '四日市市':['banko','beef','ebi','udon'],'桑名市':['shigure','beef','ebi','udon'],'鳥羽市':['pearl','ebi','beef','udon'],'志摩市':['pearl','ebi','beef','udon'],'伊勢市':['udon','ebi','beef','pearl'] };
for (const c of CITIES) {
  const L = byCity[c], path = `zukan/${slugC[c]}.html`;
  page({ path, up: '../', title: `${c}出身の有名人一覧（${L.length}人）｜三重おいないチェッカー`, desc: `三重県${c}出身の有名人${L.length}人。${L.slice(0, 6).map(p => base(p.t)).join('、')}など。`, ld: ld(`${c}出身の有名人`, path, L),
    body: `<main class="page"><div class="wrap"><p class="crumb"><a href="../">トップ</a> ／ <a href="../zukan.html">三重の人図鑑</a></p><h1>${c}出身の有名人</h1><p class="intro">${L.slice(0, 4).map(p => e(base(p.t))).join('様、')}様など、三重県${c}出身の${L.length}人です。</p>${peopleBlock(L, '../')}</div>${goodsHtml(cityAd[c] || AD)}<div class="wrap"><section><h2>ほかの市</h2>${shelfCity('../')}</section></div></main>` });
}
const yk = l => `<ul class="names wide">${l.map(x => `<li><a href="../?q=${encodeURIComponent(x[0])}"><b>${e(base(x[0]))}</b><span>${e(x[1])}</span></a></li>`).join('')}</ul>`;
page({ path: 'zukan/yukari.html', up: '../', title: '実は三重にゆかりのある有名人｜イチロー・舘ひろし・水谷豊ほか', desc: '三重出身ではないけれど、家族が三重、三重の学校を卒業など、実は三重にゆかりのある有名人のまとめ。',
  body: `<main class="page"><div class="wrap"><p class="crumb"><a href="../">トップ</a> ／ <a href="../zukan.html">三重の人図鑑</a></p><h1>出身じゃないけど、三重にゆかりあり</h1><p class="intro">イチロー様はお母様の実家が川越町、舘ひろし様はお母様が四日市市出身、水谷豊様はおじい様が三重県出身。ここまで来ると、こじつけではありません。</p><h2 style="margin-top:34px">家族が三重</h2>${yk(YUKARI.family)}<h2>三重に住んだ・通った</h2>${yk(YUKARI.live)}<p class="small">出典：Wikipedia「<a href="${wiki('三重県出身の人物一覧')}">三重県出身の人物一覧</a>」（居住歴のある人物・親族が三重県出身の人物）</p></div>${goodsHtml(['beef','ebi','udon','pearl'])}</main>` });
page({ path: 'zukan/maker.html', up: '../', title: `三重のモノ図鑑｜実は三重にゆかりのある作品・会社・商品${MONO.length}選`, desc: 'ドラえもんの声、イオンのルーツ、スーパーカブの工場、名探偵コナンの名字の元ネタ。実は三重にゆかりのある作品・会社・商品をまとめました。',
  body: `<main class="page"><div class="wrap"><p class="crumb"><a href="../">トップ</a> ／ <a href="../zukan.html">三重の人図鑑</a></p><h1>三重のモノ図鑑</h1><p class="intro">作品も、会社も、商品も。「声優が」「作者が」「創業者が」とたどっていくと、三重に着くもの${MONO.length}選です。</p>${['作品・キャラクター', '会社・学校', '商品・名物・場所'].map((t, i) => `<h2 style="margin-top:34px">${t}</h2><ul class="mono">${MONO.filter(m => monoShelf(m) === i).map(m => `<li><a href="../?q=${encodeURIComponent(m.q)}">${ART.icon(m.icon)}<div><b>${e(m.n)}</b><p>${m.who ? `<em>${e(m.rel)}</em>${e(base(m.who))}様が、` : ''}${e(m.fact)}</p></div></a></li>`).join('')}</ul>`).join('')}</div>${goodsHtml(['beef','ebi','udon','pearl'])}</main>` });
page({ path: 'yose.html', title: '元ネタ解説：バッテリィズ寺家の「三重っぱり寄席」とは｜三重おいないチェッカー', desc: '三重にゆかりのある芸人を集めたはずが、妻が三重、元カノが三重、本人が見栄っ張り。バッテリィズ寺家様の三重っぱり寄席と、このサイトの元ネタを紹介します。',
  body: `<main class="page"><div class="wrap"><p class="crumb"><a href="./">トップ</a></p><h1>元ネタは「三重っぱり寄席」</h1><p class="intro">津市出身のバッテリィズ寺家様は、2025年7月に「三重おいないナビゲーター」に就任。翌月、地元の津で「三重にゆかりのある芸人」を集めた寄席を開きました。ただ、紹介が進むにつれて、ゆかりがだんだん怪しくなっていきます。</p><div style="margin:26px 0 12px"><table><tr><th>出演者</th><th>三重とのゆかり</th><th>強さ</th></tr>${YOSE.map(y => `<tr><td><b>${e(y[0])}</b></td><td>${e(y[1])}</td><td>${e(y[2])}</td></tr>`).join('')}</table></div><p class="small">2025年8月11日の公演より。出典：<a href="https://magazine.fany.lol/242506/" target="_blank" rel="noopener">FANYマガジン</a></p><p>この「誰でも何かしら三重にゆかりがある」を、誰の名前でもできるようにしたのが、このサイトです。</p><p style="margin:26px 0 44px"><a class="btn" href="./">だれかを判定する</a></p></div>${goodsHtml(['beef','ebi','udon','pearl'])}</main>` });

// ---- 判定エンジン用の軽いデータ（よく読まれている人だけ）
fs.writeFileSync('people.js', 'window.MIE_PEOPLE=' + JSON.stringify(people.filter(p => p.v >= 150 || LABEL[p.t] || p.t === '大谷みつほ').map(p => ({ t: p.t, y: p.y || undefined, c: p.c[0] }))) + ';\n');
const day = today;
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(([p, r]) => `<url><loc>${SITE}${p === 'index.html' ? '' : p}</loc><lastmod>${day}</lastmod><priority>${r}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync('.nojekyll', '');
fs.writeFileSync('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#fff"/><g fill="none" stroke="#d42c1c" stroke-width="5"><circle cx="32" cy="32" r="26"/><circle cx="32" cy="32" r="16.5"/><circle cx="32" cy="32" r="7"/></g></svg>');
console.log('pages:', PAGES.length, 'people:', people.length);
