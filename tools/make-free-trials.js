// 「無料でここまでできる」ページ（free-trials.html）を作る。
// カードは trial-collection.html の「無料」の印（tag free）がついたものをそのまま使う（広告コードは書き換えない）。
// trial-collection.html を直したら、もう一度 node tools/make-free-trials.js を実行する。
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(R, 'trial-collection.html'), 'utf8');

// div.card を入れ子の数を数えて切り出す
function cards(html) {
  const out = []; let i = 0;
  while ((i = html.indexOf('<div class="card', i)) >= 0) {
    let d = 0, j = i;
    const re = /<div\b|<\/div>/g; re.lastIndex = i;
    let m; while ((m = re.exec(html))) { d += m[0] === '</div>' ? -1 : 1; if (d === 0) { j = re.lastIndex; break; } }
    out.push(html.slice(i, j)); i = j;
  }
  return out;
}
const all = cards(src).map((c) => ({ html: c, name: (c.match(/<h3>([^<]*)/) || [])[1] || '', tags: [...c.matchAll(/class="tag ([a-z]+)">([^<]*)/g)].map((m) => ({ k: m[1], t: m[2] })) }));
const free = all.filter((c) => c.tags.some((t) => t.k === 'free' && /無料|(^|[^0-9])0円/.test(t.t)));
const cheap = all.filter((c) => c.tags.some((t) => t.k === 'free' && /100円/.test(t.t)));
const tagged = (c, w) => c.tags.some((t) => t.t.includes(w));
const groups = [
  ['home', '家にいながら無料', '移動なし。スマホやパソコンで受けられる体験・診断です。', free.filter((c) => tagged(c, 'オンライン'))],
  ['gym', 'ジム・ヨガ・ピラティスの無料体験', '1回受けて、通える距離か・続けられそうかを確かめられます。', free.filter((c) => !tagged(c, 'オンライン') && !/カウンセリング|相談/.test(c.tags.map((t) => t.t).join()))],
  ['counsel', '無料カウンセリング・無料相談', '料金・回数・期間を、申し込む前に聞いておけます。', all.filter((c) => c.tags.some((t) => /無料カウンセリング|無料相談/.test(t.t)))],
];
const used = new Set(groups.flatMap((g) => g[3].map((c) => c.name)));
const total = used.size;

const shell = fs.readFileSync(path.join(R, 'meal-delivery.html'), 'utf8');
const a = shell.indexOf('<div class="wrap">', shell.indexOf('<main>')) + '<div class="wrap">'.length;
const b = shell.indexOf('</div>\n</main>');
const T = `無料でここまでできる美容の体験｜0円の体験・無料カウンセリング${total}件`;
const DSC = `お金をかけずに試せる美容の体験を${total}件まとめました。オンラインの無料体験、ジム・ヨガの0円体験、脱毛の無料カウンセリングなど、申し込む前に確かめることと、合わなかったときのやめ方も並べています。`;
const U = 'https://essential-beauty-needs.com/free-trials.html';
const L = 'style="color:#8c4a5c;text-decoration:underline;text-decoration-color:rgba(140,74,92,.4);text-underline-offset:3px"';
let head = shell.slice(0, a).replace(/<title>[^<]*<\/title>/, `<title>${T}</title>`)
  .replace(/(<meta name="description" content=")[^"]*/, '$1' + DSC)
  .replace(/(<meta property="og:title" content=")[^"]*/, '$1' + T)
  .replace(/(<meta property="og:description" content=")[^"]*/, '$1' + DSC)
  .replace(/https:\/\/essential-beauty-needs\.com\/meal-delivery\.html/g, U)
  .replace(/images\/frozen-meals\.jpg/g, 'images/kitchen-evening.jpg')
  .replace(/"name": "食事",\s*"item": "[^"]*"/, '"name": "体験リスト", "item": "https://essential-beauty-needs.com/trial-collection.html"')
  .replace(/"name": "宅配食"/, '"name": "無料でできること"')
  .replace(/"headline": "[^"]*"/, '"headline": "無料でここまでできる美容の体験"')
  .replace(/("@type": "Article",[\s\S]*?"description": ")[^"]*/, '$1' + DSC)
  .replace(/"datePublished": "[^"]*", "dateModified": "[^"]*"/, `"datePublished": "2026-12-13", "dateModified": "${new Date().toISOString().slice(0, 10)}"`);

const main = `
<nav class="crumb" aria-label="現在位置" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px;color:#6f6a67;padding:14px 0 0;font-family:'Zen Kaku Gothic New',sans-serif">
  <a href="index.html" ${L}>トップ</a><span aria-hidden="true">›</span><a href="trial-collection.html" ${L}>体験リスト</a><span aria-hidden="true">›</span><span>無料でできること</span>
</nav>
<div class="hero-img" style="margin-top:14px"><img src="images/top/free-hero.webp" alt="タブレットで体験の予約を見る女性" width="1200" height="675" fetchpriority="high" style="object-position:center 30%"></div>
<nav class="toc" aria-label="目次" style="margin:0 0 4px;padding:16px 18px;background:#fbfbf9;border:1px solid #e8e6e1">
  <p style="margin:0 0 9px;font-size:10.5px;letter-spacing:.14em;color:#5f7a63;font-weight:700;font-family:'Zen Kaku Gothic New',sans-serif">このページの内容</p>
  <ol style="margin:0;padding-left:20px;display:grid;gap:5px;font-size:13.5px;line-height:1.65;font-family:'Zen Kaku Gothic New',sans-serif">
    <li><a href="#list" ${L}>無料でできることの早見表</a></li>
${groups.map((g) => `    <li><a href="#${g[0]}" ${L}>${g[1]}</a></li>`).join('\n')}
    <li><a href="#cheap" ${L}>100円で試せるもの</a></li>
    <li><a href="#safe" ${L}>0円のまま終えるための確認</a></li>
  </ol>
</nav>

<section class="phero">
  <p class="eyebrow">FREE TRIAL</p>
  <h1><span class="h1-kw" style="display:block;font-family:'Zen Kaku Gothic New',sans-serif;font-size:14px;font-weight:700;letter-spacing:.02em;color:#8c4a5c;line-height:1.6;margin:0 0 6px">無料でここまでできる美容の体験</span>お金を使う前に、<br>0円で確かめる。</h1>
  <p class="small" style="margin:6px 0 0"><span style="font-size:10.5px;color:#6f6a67;border:1px solid #e8e6e1;padding:0 4px;margin-right:4px">PR</span>このページはアフィリエイト広告を利用しています。</p>
  <p class="lead">ジム、ヨガ、脱毛、肌の診断。多くは、お金を払う前に無料で体験や相談ができます。合うかどうかを0円で確かめてから決めれば、続かなかったときの出費を抑えられます。</p>
</section>

<section>
  <div class="note-box"><p>先に結論です。このページの<strong>${total}件は、体験・診断・カウンセリングを無料で受けられる</strong>と各社が案内しているものです。<strong>その場で契約しない</strong>と決めて行けば、0円のまま終えられます。断り方は<a href="gym-trial-refusal.html">体験後の勧誘の断り方</a>にまとめました。</p></div>
</section>

<section>
  <h2 id="list">無料でできることの早見表</h2>
  <div class="tbl-scroll"><table class="tbl"><thead><tr><th>無料でできること</th><th>件数</th><th>向いている人</th></tr></thead><tbody>
${groups.map((g) => `    <tr><td><a href="#${g[0]}">${g[1]}</a></td><td>${g[3].length}件</td><td>${g[2]}</td></tr>`).join('\n')}
  </tbody></table></div>
  <p class="small">各社の公式サイト・広告主の案内にもとづく内容です。体験の条件（初めての人だけ・年齢・店舗など）や持ち物は変わることがあるため、予約の前に公式サイトで確かめてください。</p>
</section>

${groups.map((g) => `<section>
  <h2 id="${g[0]}">${g[1]}</h2>
  <p>${g[2]}</p>
  <div class="trial">
${g[3].map((c) => '    ' + c.html).join('\n')}
  </div>
</section>`).join('\n\n')}

<section>
  <h2 id="cheap">100円で試せるもの</h2>
  <p>無料ではありませんが、100円で一定の期間を試せるものもあります。</p>
  <div class="trial">
${cheap.map((c) => '    ' + c.html).join('\n')}
  </div>
</section>

<section>
  <h2 id="safe">0円のまま終えるための確認</h2>
  <div class="tbl-scroll"><table class="tbl"><thead><tr><th>確かめること</th><th>理由</th></tr></thead><tbody>
    <tr><td><strong>無料の対象</strong></td><td>「初めての人だけ」「女性だけ」「年齢」など条件があることが多い</td></tr>
    <tr><td><strong>当日かかるもの</strong></td><td>ウェアやタオルの貸し出し、駐車場などが別料金のことがある</td></tr>
    <tr><td><strong>その場で契約しない</strong></td><td>入会の特典が「当日だけ」でも、持ち帰って考えてかまいません</td></tr>
    <tr><td><strong>やめるときの決まり</strong></td><td>入会したあとも、退会の締め切りや違約金の有無を先に聞いておく</td></tr>
  </tbody></table></div>
  <p>入会したあとのやめ方は<a href="gym-cancel.html">ジムの退会のしかた</a>に、体験の流れは<a href="trial-collection.html">体験リスト</a>にまとめています。食事の手間を減らしたいときは、<a href="/meal/comparison-trial.html">定期便にならない宅配食のお試し</a>もあります。</p>
</section>
`;
const html = head + main + shell.slice(b);
fs.writeFileSync(path.join(R, 'free-trials.html'), html);
console.log('free-trials.html', total, 'cards', groups.map((g) => g[0] + ':' + g[3].length).join(' '), 'cheap:' + cheap.length, Math.round(html.length / 1024) + 'KB');
