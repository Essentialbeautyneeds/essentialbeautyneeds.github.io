// /meal/ のページを services.json と pages.js から作る。
// 使い方：node tools/meal/build.js  → meal/<slug>.html を書き、sitemap.xml を更新する
// 見た目は meal-delivery.html（ヘッダー・フッター・CSS）をそのまま使う。
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..', '..');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'services.json'), 'utf8'));
const S = Object.fromEntries(D.services.map((s) => [s.key, s]));
const SITE = 'https://essential-beauty-needs.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const yen = (n) => n.toLocaleString('ja-JP');
const url = (s) => `https://px.a8.net/svt/ejp?a8mat=${s.a8}`;
const A = (s, text) => `<a href="${url(s)}" rel="nofollow sponsored" referrerpolicy="no-referrer-when-downgrade" target="_blank">${text}</a>`;
const L = 'style="color:#8c4a5c;text-decoration:underline;text-decoration-color:rgba(140,74,92,.4);text-underline-offset:3px"';
const plans = D.services.flatMap((s) => s.calc.map((c) => ({ ...c, key: s.key, per: Math.round((c.items + c.ship) / c.n) })));
const COL = { price: '値段（税込）', ship: '送料（税込）', commit: '回数の縛り', skip: '止める・休む締め切り', trial: 'お試し・初回', type: '種類' };

const h = {
  checkedJa: () => D.checked.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1年$2月$3日'),
  minMax: () => ({ min: yen(Math.min(...plans.map((p) => p.per))), max: yen(Math.max(...plans.map((p) => p.per))) }),
  mealsGap: () => { const m = plans.filter((p) => p.key === 'meals'); return yen(Math.max(...m.map((p) => p.per)) - Math.min(...m.map((p) => p.per))); },
  link: (slug, text) => `<a href="/meal/${slug === 'index' ? '' : slug + '.html'}">${text}</a>`,
  note: () => `<p class="small">${h.checkedJa()}に各社の公式サイトで確かめた表示です。値段やキャンペーンは変わることがあるため、申し込む前に公式サイトで確かめてください。</p>`,
  table: (keys, cols) => `<div class="tbl-scroll"><table class="tbl"><thead><tr><th>サービス</th>${cols.map((c) => `<th>${COL[c]}</th>`).join('')}</tr></thead><tbody>${keys.map((k) => `<tr><td><strong>${esc(S[k].name)}</strong></td>${cols.map((c) => `<td>${esc(S[k][c] || '公式サイトで確かめてください')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  cost: () => `<div class="tbl-scroll"><table class="tbl"><thead><tr><th>頼み方</th><th>商品代＋送料</th><th>1食あたり</th></tr></thead><tbody>${plans.map((p) => `<tr><td>${esc(p.label)}</td><td>${yen(p.items)}円＋${yen(p.ship)}円</td><td><strong>約${yen(p.per)}円</strong></td></tr>`).join('')}</tbody></table></div><p class="small">本州あての場合。GREEN SPOON の商品代は初回の1食の値段×食数で計算しています（実際の請求は公式サイトの表示が優先されます）。1円未満は四捨五入。</p>`,
  calc: () => `<form class="meal-calc" style="margin:14px 0;padding:16px;background:#fbfbf9;border:1px solid #e8e6e1;display:grid;gap:10px;font-family:'Zen Kaku Gothic New',sans-serif" onsubmit="return false">
  <label style="display:grid;gap:4px;font-size:13px">いつもの1食の金額（円）<input name="a" type="number" inputmode="numeric" min="0" placeholder="例：600" style="padding:9px;font-size:16px;border:1px solid #d9d4cf"></label>
  <label style="display:grid;gap:4px;font-size:13px">1か月に何回置きかえるか<input name="n" type="number" inputmode="numeric" min="1" value="20" style="padding:9px;font-size:16px;border:1px solid #d9d4cf"></label>
  <label style="display:grid;gap:4px;font-size:13px">宅配食の頼み方（送料込みの1食）<select name="p" style="padding:9px;font-size:15px;border:1px solid #d9d4cf">${plans.map((p) => `<option value="${p.per}">${esc(p.label)}：約${yen(p.per)}円</option>`).join('')}</select></label>
  <p class="meal-calc-out" style="margin:4px 0 0;font-size:14.5px;line-height:1.8">いつもの1食の金額を入れると、1か月の金額を並べて出します。</p>
</form>
<script>(function(){var f=document.currentScript.previousElementSibling,o=f.querySelector('.meal-calc-out');function r(){var a=+f.a.value,n=+f.n.value||0,p=+f.p.value;if(!a){return}var x=a*n,y=p*n,d=x-y,F=function(v){return Math.round(v).toLocaleString('ja-JP')};o.innerHTML='いつもの食事：1か月 約<strong>'+F(x)+'円</strong><br>宅配食：1か月 約<strong>'+F(y)+'円</strong><br>'+(d>=0?'宅配食のほうが 約'+F(d)+'円 少ない計算です。':'宅配食のほうが 約'+F(-d)+'円 多い計算です。')+'<br><span style="font-size:12px;color:#6f6a67">送料は本州あて。ご飯や汁物を足す分は入っていません。</span>'}f.addEventListener('input',r)})();</script>`,
  links: (list) => `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:2px;margin-top:12px">${list.map(([s, t, d]) => `<a href="/meal/${s === 'index' ? '' : s + '.html'}" style="display:block;padding:14px 16px;background:#fbfbf9;border:1px solid #e8e6e1;text-decoration:none;font-family:'Zen Kaku Gothic New',sans-serif"><span style="display:block;font-family:'Shippori Mincho',serif;font-size:15.5px;font-weight:600;color:#3d3836;line-height:1.5;margin-bottom:3px">${t}</span><span style="display:block;font-size:12.5px;color:#6f6a67;line-height:1.6">${d}</span></a>`).join('')}</div>`,
  cards: (keys) => `<div class="trial">${keys.map((k) => { const s = S[k]; return `
    <div class="card">
      <a class="thumb" href="${url(s)}" rel="nofollow sponsored" referrerpolicy="no-referrer-when-downgrade" target="_blank"><img loading="lazy" decoding="async" src="${s.banner}" alt="${esc(s.name)}" onerror="this.parentNode.style.display='none'"></a>
      <div class="tags"><span class="tag n">PR</span><span class="tag n">${esc(s.type)}</span></div>
      <div class="row"><h3>${esc(s.name)}</h3></div>
      <p>${esc(s.about)}。${esc(s.commit)}。</p>
      <a class="apply" href="${url(s)}" rel="nofollow sponsored" referrerpolicy="no-referrer-when-downgrade" target="_blank">${esc(s.cta)} ＞</a>
    </div>`; }).join('')}
  </div>`,
  early: (keys) => `<p class="small" style="margin-top:10px"><span style="font-size:10.5px;color:#6f6a67;border:1px solid #e8e6e1;padding:0 4px;margin-right:4px">PR</span>${keys.map((k) => `${A(S[k], esc(S[k].name) + ' の' + esc(S[k].cta.replace(/を見る$/, '')))}`).join('、')} から確かめられます。</p>`,
};

// 見た目の土台：meal-delivery.html
let shell = fs.readFileSync(path.join(R, 'meal-delivery.html'), 'utf8');
const a = shell.indexOf('<div class="wrap">', shell.indexOf('<main>')) + '<div class="wrap">'.length;
const b = shell.indexOf('</div>\n</main>');
const abs = (x) => x.replace(/(href|src)="(?!https?:|\/|#|mailto:|data:)([^"]+)"/g, '$1="/$2"');
const HEAD = abs(shell.slice(0, a)), TAIL = abs(shell.slice(b));
const PAGES = require('./pages.js')(h);
const TITLES = Object.fromEntries(PAGES.map((p) => [p.slug, p.h1kw]));

for (const p of PAGES) {
  const u = `${SITE}/meal/${p.slug === 'index' ? '' : p.slug + '.html'}`;
  let head = HEAD.replace(/<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, '$1' + esc(p.desc))
    .replace(/(<meta property="og:title" content=")[^"]*/, '$1' + esc(p.title))
    .replace(/(<meta property="og:description" content=")[^"]*/, '$1' + esc(p.desc))
    .replace(/https:\/\/essential-beauty-needs\.com\/meal-delivery\.html/g, u)
    .replace(/images\/frozen-meals\.jpg/g, 'images/' + p.img)
    .replace(/"datePublished": "[^"]*", "dateModified": "[^"]*", "headline": "[^"]*"/, `"datePublished": "${D.checked}", "dateModified": "${D.checked}", "headline": "${esc(p.h1kw)}"`)
    .replace(/("@type": "Article",[\s\S]*?"description": ")[^"]*/, '$1' + esc(p.desc));
  // パンくず：トップ › 宅配食 › ページ
  head = head.replace(/"name": "食事",\s*"item": "[^"]*"/, `"name": "宅配食", "item": "${SITE}/meal/"`).replace(/"name": "宅配食",\s*"item": "[^"]*\/meal\/[^"]+"/, `"name": "${esc(p.h1kw)}", "item": "${u}"`);
  if (p.slug === 'index') head = head.replace(/,\s*\{\s*"@type": "ListItem",\s*"position": 3,[^}]*\}/, '');
  const crumb = `<nav class="crumb" aria-label="現在位置" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px;color:#6f6a67;padding:14px 0 0;font-family:'Zen Kaku Gothic New',sans-serif">
  <a href="/" ${L}>トップ</a><span aria-hidden="true">›</span>${p.slug === 'index' ? '<span>宅配食</span>' : `<a href="/meal/" ${L}>宅配食</a><span aria-hidden="true">›</span><span>${esc(p.h1kw)}</span>`}
</nav>`;
  const toc = `<nav class="toc" aria-label="目次" style="margin:0 0 4px;padding:16px 18px;background:#fbfbf9;border:1px solid #e8e6e1">
  <p style="margin:0 0 9px;font-size:10.5px;letter-spacing:.14em;color:#5f7a63;font-weight:700;font-family:'Zen Kaku Gothic New',sans-serif">このページの内容</p>
  <ol style="margin:0;padding-left:20px;display:grid;gap:5px;font-size:13.5px;line-height:1.65;font-family:'Zen Kaku Gothic New',sans-serif">${p.sections.map((s) => `<li><a href="#${s.id}" ${L}>${s.h2}</a></li>`).join('')}</ol>
</nav>`;
  const hero = `<section class="phero">
  <p class="eyebrow">${p.eyebrow}</p>
  <h1><span class="h1-kw" style="display:block;font-family:'Zen Kaku Gothic New',sans-serif;font-size:14px;font-weight:700;letter-spacing:.02em;color:#8c4a5c;line-height:1.6;margin:0 0 6px">${esc(p.h1kw)}</span>${p.h1}</h1>
  <p class="small" style="margin:6px 0 0"><span style="font-size:10.5px;color:#6f6a67;border:1px solid #e8e6e1;padding:0 4px;margin-right:4px">PR</span>このページはアフィリエイト広告を利用しています。</p>
  <img src="/images/${p.img}" alt="冷凍の宅配食" fetchpriority="high" style="width:100%;aspect-ratio:3/2;object-fit:cover;display:block;margin:14px 0 18px;background:#f3f1ec">
  <p class="lead">${p.lead}</p>
</section>`;
  const concl = `<section>
  <div class="note-box"><p>先に結論です。${p.conclusion}</p></div>
  ${h.early(p.early)}
</section>`;
  const secs = p.sections.map((s) => `<section>\n  <h2 id="${s.id}">${s.h2}</h2>\n  ${s.html()}\n</section>`).join('\n\n');
  const back = p.slug === 'index' ? '' : `<section class="next"><p class="eyebrow">宅配食のほかのページ</p><p class="small">値段・頼み方・やめ方の全体は<a href="/meal/">宅配食の選び方</a>に。4社の値段を1ページで見るなら<a href="/meal-delivery.html">冷凍の宅配食の値段と送料</a>。</p></section>`;
  const rel = `<section class="related" style="margin:56px 0 0;padding:28px 0 0;border-top:1px solid #e8e6e1">
  <p style="margin:0 0 4px;font-size:11px;letter-spacing:.14em;color:#5f7a63;font-weight:700;font-family:'Zen Kaku Gothic New',sans-serif">関連記事</p>
  ${h.links(p.related.map((s) => [s, TITLES[s], PAGES.find((x) => x.slug === s).desc.slice(0, 26) + '…']))}
</section>`;
  const html = head + '\n' + [crumb, toc, hero, concl, secs, back, rel].join('\n\n') + '\n' + TAIL;
  fs.writeFileSync(path.join(R, 'meal', p.slug + '.html'), html);
  console.log('meal/' + p.slug + '.html', Math.round(html.length / 1024) + 'KB');
}

// sitemap
let sm = fs.readFileSync(path.join(R, 'sitemap.xml'), 'utf8');
const nl = sm.includes('\r\n') ? '\r\n' : '\n';
for (const p of PAGES) {
  const u = `${SITE}/meal/${p.slug === 'index' ? '' : p.slug + '.html'}`;
  const re = new RegExp(`(<loc>${u.replace(/[.?]/g, '\\$&')}</loc>\\s*<lastmod>)[^<]*`);
  if (re.test(sm)) sm = sm.replace(re, `$1${D.checked}`);
  else sm = sm.replace('</urlset>', ['  <url>', `    <loc>${u}</loc>`, `    <lastmod>${D.checked}</lastmod>`, '    <changefreq>monthly</changefreq>', '    <priority>0.7</priority>', '  </url>', '</urlset>'].join(nl));
}
fs.writeFileSync(path.join(R, 'sitemap.xml'), sm);
