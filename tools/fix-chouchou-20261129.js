// 2026-11-29 A8「ウェディングムービーシュシュ」（s00000025236001、a8mat 4AX40F+8CNY1M）が 11/27 に終了
// - bridal-fair.html：シュシュのカードを外す
// - bridal-fair-decision.html・bridal-fair-no-booking.html：「ハナユメ」のカードのリンクと画像がシュシュのコードだったので、ハナユメ（s00000015770001）の
//   プレ花用コード（A8 の広告リンク作成 websiteId=002 で 11/29 に取得）に差し替える。バナー＝4AX40F+8IMA3E+3DOK+5ZEMP、ボタン＝ページで使っている 4AX40F+8IMA3E+3DOK+6I1XE
//   node tools/fix-chouchou-20261129.js
const fs = require('fs');
const path = require('path');
const R = path.join(__dirname, '..');

const SHU = 'https://px.a8.net/svt/ejp?a8mat=4AX40F+8CNY1M+5EQ0+5YZ75';
const SHU_IMG = 'https://www22.a8.net/svt/bgt?aid=260205711505&wid=002&eno=01&mid=s00000025236001003000&mc=1';
const HY_BANNER = 'https://px.a8.net/svt/ejp?a8mat=4AX40F+8IMA3E+3DOK+5ZEMP';
const HY_BANNER_IMG = 'https://www22.a8.net/svt/bgt?aid=260205711515&wid=002&eno=01&mid=s00000015770001005000&mc=1';
const HY_BANNER_PX = '<img src="https://www12.a8.net/0.gif?a8mat=4AX40F+8IMA3E+3DOK+5ZEMP" width="1" height="1" alt="" style="position:absolute;width:1px;height:1px;overflow:hidden;border:0">';
const HY_TEXT = 'https://px.a8.net/svt/ejp?a8mat=4AX40F+8IMA3E+3DOK+6I1XE';
const HY_TEXT_PX = '<img src="https://www18.a8.net/0.gif?a8mat=4AX40F+8IMA3E+3DOK+6I1XE" width="1" height="1" alt="" style="position:absolute;width:1px;height:1px;overflow:hidden;border:0">';

function fixHanayume(file) {
  const f = path.join(R, file);
  let h = fs.readFileSync(f, 'utf8');
  const before = h;
  // ハナユメと書いてあるカード（中のリンクがシュシュのコード）だけを直す
  h = h.replace(/<div class="card">(?:(?!<div class="card">)[\s\S])*?<h3>ハナユメ<\/h3>[\s\S]*?<\/div>\s*<\/div>/g, (card) => {
    if (!card.includes(SHU)) return card;
    let c = card.split(SHU_IMG).join(HY_BANNER_IMG);
    c = c.replace(/(<a class="thumb" href=")[^"]+("[^>]*>[\s\S]*?<\/a>)/, (_, a, b) => a + HY_BANNER + b + HY_BANNER_PX);
    c = c.replace(/(<a class="apply" href=")[^"]+("[^>]*>[\s\S]*?<\/a>)/, (_, a, b) => a + HY_TEXT + b + HY_TEXT_PX);
    return c;
  });
  // 上の方の「迷ったら、まずここから」（ハナユメの名前でシュシュのコード）
  h = h.replace(/(<p class="ecta-name">ハナユメ<\/p>[\s\S]*?<a class="ecta-go" href=")[^"]+("[^>]*>[\s\S]*?<\/a>)/, (all, a, b) => (all.includes(SHU) ? a + HY_TEXT + b + HY_TEXT_PX : all));
  if (h.includes('8CNY1M')) throw new Error(file + '：シュシュのコードが残っている');
  if (h === before) throw new Error(file + '：変更なし');
  fs.writeFileSync(f, h);
  console.log(file, 'ハナユメのカードを直した');
}

function removeChouchou(file) {
  const f = path.join(R, file);
  let h = fs.readFileSync(f, 'utf8');
  const re = /\s*<div class="card">(?:(?!<div class="card">)[\s\S])*?<h3>ウェディングムービーシュシュ<\/h3>[\s\S]*?<\/div>\s*<\/div>/;
  if (!re.test(h)) throw new Error(file + '：シュシュのカードが見つからない');
  h = h.replace(re, '');
  if (h.includes('8CNY1M') || h.includes('25236001')) throw new Error(file + '：シュシュのコードが残っている');
  fs.writeFileSync(f, h);
  console.log(file, 'シュシュのカードを外した');
}

fixHanayume('bridal-fair-decision.html');
fixHanayume('bridal-fair-no-booking.html');
removeChouchou('bridal-fair.html');
