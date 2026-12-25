// 三重県出身者をWikipedia日本語版から集めて data/people.json を作る。
// GitHub Actions が毎週動かす。手元で試すなら: node scripts/fetch_people.mjs
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { CITIES, EXCLUDE, FIX, rolesOf } from './roles.mjs';
const UA = 'mie-oinai-checker/1.0 (https://github.com/Doushimasho/mie-oinai)';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(p, n = 0) {
  const u = new URL('https://ja.wikipedia.org/w/api.php');
  Object.entries({ format: 'json', formatversion: 2, maxlag: 5, ...p }).forEach(([k, v]) => u.searchParams.set(k, v));
  try {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    if (j.error) throw new Error(j.error.code);
    await sleep(120);
    return j;
  } catch (e) { if (n > 5) throw e; await sleep(2500 * (n + 1)); return api(p, n + 1); }
}

/** 集めた生データ（t:記事名 c:市 v:30日閲覧数 d:説明 g:カテゴリ） → 図鑑用データ */
export function shape(raw) {
  return raw.filter(o => !/一覧/.test(o.t) && o.g && !EXCLUDE.test(o.g + "/" + (o.d || ""))).map(o => {
    const fx = FIX[o.t] || {};
    let r = rolesOf(o.g).filter(k => !(fx.del || []).includes(k));
    r = [...new Set([...r, ...(fx.add || [])])];
    const y = +(o.g.match(/(?:^|\/)(\d{4})年生/) || [])[1] || 0;
    const d = fx.note || (o.d || '').replace(/日本の/g, '').replace(/\s*[（(][^（）()]*\d{2,4}[^（）()]*[）)]\s*/g, '').replace(/､/g, '、').trim();
    return { t: o.t, c: o.c.filter(x => CITIES.includes(x)), r, y, a: /存命人物/.test(o.g) ? 1 : 0, v: o.v || 0, d: /[ぁ-んァ-ヶ一-龠]/.test(d) ? d : '' };
  }).sort((a, b) => b.v - a.v || a.t.localeCompare(b.t, 'ja'));
}

async function collect() {
  const P = {};
  for (const c of ['三重県出身の人物', '三重県出身のスポーツ選手', ...CITIES.map(x => x + '出身の人物')]) {
    let k = {};
    do {
      const r = await api({ action: 'query', list: 'categorymembers', cmtitle: 'Category:' + c, cmtype: 'page', cmnamespace: 0, cmlimit: 500, ...k });
      for (const m of r.query.categorymembers) { const o = P[m.title] ??= { t: m.title, c: [], g: '', v: 0, d: '' }; const city = c.replace('出身の人物', ''); if (CITIES.includes(city)) o.c.push(city); }
      k = r.continue;
    } while (k);
  }
  const T = Object.keys(P);
  if (T.length < 1500) throw new Error('件数が少なすぎるので中止: ' + T.length);
  for (let i = 0; i < T.length; i += 50) {
    const titles = T.slice(i, i + 50).join('|'); let k = {};
    do {
      const r = await api({ action: 'query', prop: 'categories|description', titles, cllimit: 500, clshow: '!hidden', ...k });
      for (const p of r.query.pages) { const o = P[p.title]; if (!o) continue; if (p.description) o.d = p.description; for (const c of p.categories || []) o.g += (o.g ? '/' : '') + c.title.slice(9); }
      k = r.continue;
    } while (k);
    k = {}; let n = 0;
    do {
      const r = await api({ action: 'query', prop: 'pageviews', pvipdays: 30, titles, ...k });
      for (const p of r.query.pages) if (p.pageviews && P[p.title]) P[p.title].v = Object.values(p.pageviews).reduce((a, b) => a + (b || 0), 0);
      k = r.continue;
    } while (k && ++n < 15);
  }
  return Object.values(P);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const raw = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : await collect();
  const out = shape(raw);
  fs.writeFileSync('data/people.json', '[\n' + out.map(o => JSON.stringify(o)).join(',\n') + '\n]\n');
  console.log('people:', out.length);
}
