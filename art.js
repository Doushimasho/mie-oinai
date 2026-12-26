/* =====================================================
   イラスト（すべてこのサイト用に描きおろしたSVG）
   ART.maru(1〜3) = 三重丸 / ART.boke・ART.tsu = 漫才コンビ / ART.icon(名前) = 小物
===================================================== */
(function (root) {
  var K = '#12262b', R = '#d42c1c', O = '#f2694a', W = '#fff', Y = '#f4c430', T = '#0a5a62', P = '#f7c9c4', S = '#d9ad5b';
  function f(n) { return Math.round(n * 10) / 10; }
  function pt(cx, cy, r, a) { a = a * Math.PI / 180; return [f(cx + r * Math.cos(a)), f(cy + r * Math.sin(a))]; }
  function svg(vb, body, label, cls) { return '<svg class="' + (cls || 'art') + '" viewBox="' + (vb.split(' ').length > 2 ? vb : '0 0 ' + vb) + '" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + '><g stroke-linejoin="round" stroke-linecap="round">' + body + '</g></svg>'; }

  /* 三重丸：まん中が真珠、二重めがしめ縄、三重めが伊勢えび */
  function pearl(on) {
    return on ? '<circle cx="150" cy="150" r="34" fill="#fdf3ee" stroke="' + K + '" stroke-width="4"/><path d="M128 158a25 25 0 0 0 40 12" fill="none" stroke="#e9b9b4" stroke-width="7"/><ellipse cx="139" cy="136" rx="9" ry="6" fill="#fff" transform="rotate(-35 139 136)"/><path d="M182 112l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="' + Y + '" stroke="' + K + '" stroke-width="2.5"/>' : '<circle cx="150" cy="150" r="34" fill="none" stroke="#a9bfbe" stroke-width="10" stroke-dasharray="3 9" opacity=".6"/>';
  }
  function rope(on) {
    var o = '', i, a, b, c = 150, r = 61;
    if (!on) return '<circle cx="150" cy="150" r="61" fill="none" stroke="#a9bfbe" stroke-width="17" stroke-dasharray="3 9" opacity=".55"/>';
    for (i = 0; i < 4; i++) { // 紙垂
      a = [52, 78, 104, 130][i]; b = pt(c, c, r + 5, a);
      o += '<path d="M' + b[0] + ' ' + b[1] + 'l-7 9 11 3-8 9 11 3-5 9" fill="none" stroke="' + K + '" stroke-width="9"/><path d="M' + b[0] + ' ' + b[1] + 'l-7 9 11 3-8 9 11 3-5 9" fill="none" stroke="#fff" stroke-width="4.5"/>';
    }
    o += '<circle cx="150" cy="150" r="61" fill="none" stroke="' + K + '" stroke-width="25"/><circle cx="150" cy="150" r="61" fill="none" stroke="' + S + '" stroke-width="18"/>';
    for (i = 0; i < 360; i += 15) { a = pt(c, c, 52, i); b = pt(c, c, 70, i + 13); o += '<path d="M' + a + 'L' + b + '" stroke="#8a5f1c" stroke-width="3"/>'; }
    return o;
  }
  function ebiRing(on) {
    var o = '', i, c = 150, r = 112, a, w, p, q;
    if (!on) return '<circle cx="150" cy="150" r="112" fill="none" stroke="#a9bfbe" stroke-width="26" stroke-dasharray="3 12" opacity=".5"/>';
    // しっぽ
    [[318, 0], [326, -15], [326, 15]].forEach(function (z) { p = pt(c, c, r + z[1], z[0]); o += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="19" ry="10" transform="rotate(' + (z[0] + 90 + z[1] * 1.4) + ' ' + p[0] + ' ' + p[1] + ')" fill="' + O + '" stroke="' + K + '" stroke-width="4"/>'; });
    // 足
    for (i = 0; i < 9; i++) { a = 88 + i * 21; [1, -1].forEach(function (s) { if (s < 0 && i > 3) return; p = pt(c, c, r + s * 13, a); q = pt(c, c, r + s * 29, a - 7); o += '<path d="M' + p + 'L' + q + '" stroke="' + K + '" stroke-width="6"/>'; }); }
    // 胴
    for (i = 0; i < 10; i++) { a = 306 - i * 21; w = 13 + i * .95; p = pt(c, c, r, a); o += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="25" ry="' + f(w) + '" transform="rotate(' + (a + 90) + ' ' + p[0] + ' ' + p[1] + ')" fill="' + (i % 2 ? O : R) + '" stroke="' + K + '" stroke-width="4"/>'; }
    // ひげ・頭
    o += '<path d="M178 268C230 292 292 250 288 168M188 254C232 262 268 224 264 176" fill="none" stroke="' + K + '" stroke-width="5"/><path d="M178 268C230 292 292 250 288 168M188 254C232 262 268 224 264 176" fill="none" stroke="' + R + '" stroke-width="2"/>';
    o += '<path d="M112 236c30-12 62-10 84 8 8 8 6 22-6 28-26 14-58 14-82 2z" fill="' + R + '" stroke="' + K + '" stroke-width="4.5"/><path d="M118 243c20-7 42-7 60 0" fill="none" stroke="' + O + '" stroke-width="5"/><circle cx="178" cy="247" r="10" fill="#fff" stroke="' + K + '" stroke-width="3.5"/><circle cx="181" cy="247" r="4.5" fill="' + K + '"/><path d="M166 268q9 5 17-2" fill="none" stroke="' + K + '" stroke-width="3.5"/>';
    return o;
  }
  function maru(lv) { return svg('-6 -6 312 312', ebiRing(lv > 2) + rope(lv > 1) + pearl(lv > 0), ['まだ丸なし', '一重丸（真珠）', '二重丸（真珠としめ縄）', '三重丸（真珠としめ縄と伊勢えび）'][lv], 'art maru'); }

  /* 漫才コンビ：言い張る「えび」と、つっこむ「うし」 */
  function boke() {
    return svg('160 200', '<path d="M62 46C52 18 30 8 12 12M98 46C108 18 130 8 148 12" fill="none" stroke="' + K + '" stroke-width="7"/><path d="M62 46C52 18 30 8 12 12M98 46C108 18 130 8 148 12" fill="none" stroke="' + R + '" stroke-width="3"/>'
      + '<path d="M44 116l-26-14M42 130H14M116 116l22-26M118 130l26-6" stroke="' + K + '" stroke-width="7" fill="none"/>'
      + '<path d="M42 92c0-34 16-52 38-52s38 18 38 52v28c0 26-10 40-38 40s-38-14-38-40z" fill="' + R + '" stroke="' + K + '" stroke-width="5"/>'
      + '<path d="M44 116h72M45 132h70M52 147h56" stroke="' + K + '" stroke-width="4"/><path d="M58 160l-14 28h24l12-16 12 16h24l-14-28z" fill="' + O + '" stroke="' + K + '" stroke-width="5"/>'
      + '<circle cx="66" cy="74" r="12" fill="#fff" stroke="' + K + '" stroke-width="4"/><circle cx="94" cy="74" r="12" fill="#fff" stroke="' + K + '" stroke-width="4"/><circle cx="67" cy="71" r="5" fill="' + K + '"/><circle cx="95" cy="71" r="5" fill="' + K + '"/><path d="M52 57l18 0M90 57l18 0" stroke="' + K + '" stroke-width="5"/>'
      + '<path d="M64 95q16 14 32 0z" fill="#fff" stroke="' + K + '" stroke-width="4"/><path d="M80 116l-18-9v18zM80 116l18-9v18z" fill="' + Y + '" stroke="' + K + '" stroke-width="4"/><circle cx="80" cy="116" r="5" fill="' + Y + '" stroke="' + K + '" stroke-width="3.5"/>', '言い張る伊勢えび', 'art chara');
  }
  function tsu() {
    return svg('-14 0 204 200', '<path d="M58 120c-22 2-38-10-50-26" fill="none" stroke="' + K + '" stroke-width="22"/><path d="M58 120c-22 2-38-10-50-26" fill="none" stroke="#5b4238" stroke-width="13"/><path d="M4 80l-2 22 20 0z" fill="' + K + '" stroke="' + K + '" stroke-width="5"/>'
      + '<path d="M58 178c-6-44 8-66 46-66s52 22 46 66z" fill="' + T + '" stroke="' + K + '" stroke-width="5"/><path d="M90 114l14 26 14-26z" fill="#fff" stroke="' + K + '" stroke-width="4"/><path d="M104 122l-7 8 7 30 7-30z" fill="' + R + '" stroke="' + K + '" stroke-width="3.5"/><path d="M70 178v14M138 178v14" stroke="' + K + '" stroke-width="13"/>'
      + '<path d="M66 40C50 38 44 24 50 12c4 12 14 14 26 16zM142 40c16-2 22-16 16-28-4 12-14 14-26 16z" fill="#f2e6cf" stroke="' + K + '" stroke-width="4.5"/><path d="M60 58c-14-8-28-4-32 6 8 10 22 12 34 6zM148 58c14-8 28-4 32 6-8 10-22 12-34 6z" fill="#5b4238" stroke="' + K + '" stroke-width="4.5"/>'
      + '<path d="M60 62c0-26 16-38 44-38s44 12 44 38c0 34-12 56-44 56S60 96 60 62z" fill="#5b4238" stroke="' + K + '" stroke-width="5"/><ellipse cx="104" cy="94" rx="33" ry="21" fill="#eec7b2" stroke="' + K + '" stroke-width="4.5"/><circle cx="92" cy="87" r="3.5" fill="' + K + '"/><circle cx="116" cy="87" r="3.5" fill="' + K + '"/><ellipse cx="104" cy="101" rx="11" ry="7" fill="' + R + '" stroke="' + K + '" stroke-width="3.5"/>'
      + '<path d="M74 58l20 7M134 58l-20 7" stroke="' + K + '" stroke-width="6"/><circle cx="85" cy="70" r="5" fill="#fff"/><circle cx="123" cy="70" r="5" fill="#fff"/><circle cx="86" cy="70" r="2.8" fill="' + K + '"/><circle cx="122" cy="70" r="2.8" fill="' + K + '"/><path d="M22 60l-12-10M14 72L0 70M34 54l-4-14" stroke="' + R + '" stroke-width="5"/>', 'つっこむ松阪牛', 'art chara');
  }

  /* 小物 100×100 */
  var s4 = ' stroke="' + K + '" stroke-width="4"', n4 = ' fill="none"' + s4;
  var I = {
    home: '<path d="M14 50L50 18l36 32v38H14z" fill="#fff"' + s4 + '/><path d="M8 54L50 16l42 38" fill="none" stroke="' + K + '" stroke-width="12"/><path d="M8 54L50 16l42 38" fill="none" stroke="' + T + '" stroke-width="5"/><path d="M30 54h40v18H60l-1-6-2 6H43l-2-6-1 6H30z" fill="' + R + '"' + s4 + '/><path d="M36 72v16M64 72v16"' + n4 + '/>',
    family: '<circle cx="32" cy="34" r="15" fill="#f6d3b8"' + s4 + '/><path d="M10 84c0-24 8-34 22-34s22 10 22 34z" fill="' + T + '"' + s4 + '/><circle cx="68" cy="38" r="14" fill="#f6d3b8"' + s4 + '/><path d="M48 86c0-22 7-32 20-32s22 10 22 32z" fill="' + Y + '"' + s4 + '/><circle cx="50" cy="60" r="10" fill="#f6d3b8"' + s4 + '/><path d="M34 90c0-14 5-19 16-19s16 5 16 19z" fill="' + R + '"' + s4 + '/>',
    friend: '<path d="M4 36l22-8 14 38-20 8z" fill="' + T + '"' + s4 + '/><path d="M96 36l-22-8-14 38 20 8z" fill="' + R + '"' + s4 + '/><path d="M27 38l18-5 25 7 2 20-20 17c-5 3-9 1-22-10z" fill="#f6d3b8"' + s4 + '/><path d="M45 33L36 48c5 6 12 3 16-4l20 17M52 76l-8-9M60 71l-9-10"' + n4 + '/>',
    school: '<path d="M10 40h80v46H10z" fill="#fff"' + s4 + '/><path d="M36 40V24h28v16z" fill="' + Y + '"' + s4 + '/><path d="M50 24V8h18l-5 5 5 5H50z" fill="' + R + '"' + s4 + '/><path d="M42 86V64h16v22zM20 50h12v12H20zM68 50h12v12H68z" fill="' + T + '"' + s4 + '/>',
    trophy: '<path d="M30 14h40v24c0 16-8 26-20 26S30 54 30 38z" fill="' + Y + '"' + s4 + '/><path d="M30 20H14c0 18 6 26 18 26M70 20h16c0 18-6 26-18 26"' + n4 + '/><path d="M50 64v12M32 88h36l-6-12H38z" fill="' + S + '"' + s4 + '/>',
    glove: '<path d="M22 60C10 40 20 16 46 14c26-2 40 14 38 34-2 14-10 18-12 24H30z" fill="' + R + '"' + s4 + '/><path d="M20 52c10-10 26-10 34 0" ' + n4 + '/><path d="M30 72h42v16H30z" fill="#fff"' + s4 + '/>',
    film: '<path d="M10 40h80v46H10z" fill="' + T + '"' + s4 + '/><path d="M9 38l78-20 4 14-78 20z" fill="#fff"' + s4 + '/><path d="M28 33l12 11M50 28l12 11M70 22l12 11" stroke="' + K + '" stroke-width="7"/><path d="M42 54l20 10-20 11z" fill="' + Y + '"' + s4 + '/>',
    mic: '<path d="M50 60v28M32 90h36" stroke="' + K + '" stroke-width="7"/><rect x="33" y="10" width="34" height="50" rx="8" fill="#c9d4d4"' + s4 + '/><path d="M33 26h34M33 36h34M45 10v26M56 10v26" stroke="' + K + '" stroke-width="2.5"/><path d="M33 44h34" stroke="' + R + '" stroke-width="6"/>',
    tv: '<path d="M34 8l16 18L66 8"' + n4 + '/><rect x="8" y="26" width="84" height="58" rx="8" fill="' + S + '"' + s4 + '/><rect x="16" y="34" width="54" height="42" rx="6" fill="#dff0ee"' + s4 + '/><circle cx="81" cy="44" r="5" fill="' + R + '"' + s4 + '/><circle cx="81" cy="62" r="5" fill="#fff"' + s4 + '/>',
    flag: '<path d="M22 94V8" stroke="' + K + '" stroke-width="7"/><path d="M24 12h58v34H24z" fill="' + R + '"' + s4 + '/><path d="M34 22h38M38 30h30M34 38h38" stroke="#fff" stroke-width="5"/>',
    memo: '<path d="M20 10h60v80H20z" fill="#fff"' + s4 + '/><path d="M32 28h36M32 42h36M32 56h22"' + n4 + '/><circle cx="66" cy="68" r="15" fill="' + R + '" fill-opacity=".15" stroke="' + R + '" stroke-width="5"/>',
    brush: '<path d="M78 6l12 10-40 44-12-10z" fill="' + S + '"' + s4 + '/><path d="M38 50l12 10c-4 18-18 26-38 28 10-8 6-30 26-38z" fill="' + K + '"' + s4 + '/><path d="M56 88c14-8 24 6 36-4" fill="none" stroke="' + R + '" stroke-width="6"/>',
    cake: '<path d="M14 56h72v32H14z" fill="#fff"' + s4 + '/><path d="M14 56c0-8 6-12 12-12h48c6 0 12 4 12 12-6 10-12 10-18 0-6 10-12 10-18 0-6 10-12 10-18 0-6 10-12 10-18 0z" fill="' + P + '"' + s4 + '/><path d="M32 44V26M50 44V26M68 44V26" stroke="' + T + '" stroke-width="6"/><path d="M32 22c-6-6 0-10 0-14 4 4 6 10 0 14zM50 22c-6-6 0-10 0-14 4 4 6 10 0 14zM68 22c-6-6 0-10 0-14 4 4 6 10 0 14z" fill="' + Y + '" stroke="' + K + '" stroke-width="3"/>',
    map: '<path d="M8 22l28-8 28 8 28-8v64l-28 8-28-8-28 8z" fill="#dff0ee"' + s4 + '/><path d="M36 14v64M64 22v64"' + n4 + '/><path d="M52 66C40 50 38 44 38 38a14 14 0 0 1 28 0c0 6-2 12-14 28z" fill="' + R + '"' + s4 + '/><circle cx="52" cy="38" r="5" fill="#fff"/>',
    talk: '<path d="M8 14h84v52H50L32 88V66H8z" fill="#fff"' + s4 + '/><path d="M28 30h44M34 40h32M28 50h44" stroke="' + R + '" stroke-width="6"/>',
    count: '<rect x="8" y="22" width="84" height="56" rx="5" fill="' + S + '"' + s4 + '/><path d="M18 38h64M18 50h64M18 64h64"' + n4 + '/><g fill="' + R + '" stroke="' + K + '" stroke-width="3"><circle cx="30" cy="38" r="6"/><circle cx="44" cy="38" r="6"/><circle cx="58" cy="38" r="6"/><circle cx="50" cy="64" r="6"/><circle cx="64" cy="64" r="6"/><circle cx="36" cy="64" r="6"/></g>',
    ninja: '<circle cx="50" cy="48" r="34" fill="' + K + '"' + s4 + '/><path d="M20 42h60v16H20z" fill="#f6d3b8"' + s4 + '/><path d="M32 46l10 4M68 46l-10 4"' + n4 + '/><path d="M80 70l14 14-6 2 0 8-12-14zM18 78l12 4 12-4-4 12 4 8-12-4-8 4 0-10z" fill="#c9d4d4"' + s4 + '/>',
    fan: '<path d="M50 86L8 40C30 14 70 14 92 40z" fill="' + R + '"' + s4 + '/><path d="M50 86L24 28M50 86L41 21M50 86L59 21M50 86L76 28"' + n4 + '/><circle cx="50" cy="86" r="5" fill="' + Y + '"' + s4 + '/>',
    ball: '<circle cx="50" cy="50" r="38" fill="#fff"' + s4 + '/><path d="M24 22c14 14 14 42 0 56M76 22c-14 14-14 42 0 56" fill="none" stroke="' + R + '" stroke-width="5"/><path d="M28 34l8-3M31 46l8-1M31 57l8 2M28 68l7 4M72 34l-8-3M69 46l-8-1M69 57l-8 2M72 68l-7 4" stroke="' + R + '" stroke-width="4"/>',
    soccer: '<circle cx="50" cy="50" r="38" fill="#fff"' + s4 + '/><path d="M50 33l16 12-6 19H40l-6-19z" fill="' + K + '"/><path d="M50 33V14M66 45l19-6M60 64l12 17M40 64L28 81M34 45l-19-6"' + n4 + '/>',
    star: '<path d="M50 8l13 27 29 4-21 21 5 30-26-14-26 14 5-30L8 39l29-4z" fill="' + Y + '"' + s4 + '/>',
    note: '<path d="M36 74V22l44-10v52" fill="none" stroke="' + K + '" stroke-width="8"/><path d="M36 36l44-10" stroke="' + K + '" stroke-width="10"/><ellipse cx="26" cy="76" rx="15" ry="11" fill="' + R + '"' + s4 + '/><ellipse cx="70" cy="66" rx="15" ry="11" fill="' + R + '"' + s4 + '/>',
    run: '<circle cx="50" cy="38" r="28" fill="' + Y + '"' + s4 + '/><circle cx="50" cy="38" r="17" fill="#fff"' + s4 + '/><path d="M34 60L24 94l16-8 8 10 6-28M66 60l10 34-16-8-8 10" fill="' + R + '"' + s4 + '/><path d="M46 32l5-4v20"' + n4 + '/>',
    kabuto: '<path d="M18 62c0-28 12-42 32-42s32 14 32 42z" fill="' + T + '"' + s4 + '/><path d="M50 36C40 30 30 18 30 4c10 4 18 12 20 20 2-8 10-16 20-20 0 14-10 26-20 32z" fill="' + Y + '"' + s4 + '/><path d="M10 62h80l6 22H76l-4-10H28l-4 10H4z" fill="' + R + '"' + s4 + '/>',
    coin: '<circle cx="50" cy="50" r="38" fill="' + Y + '"' + s4 + '/><circle cx="50" cy="50" r="28" fill="none" stroke="' + K + '" stroke-width="3"/><path d="M36 30l14 18 14-18M50 48v24M38 52h24M38 62h24" fill="none" stroke="' + K + '" stroke-width="6"/>',
    /* 品 */
    azuki: '<g transform="rotate(12 50 50)"><path d="M44 74h12v20H44z" fill="#f2dcae"' + s4 + '/><rect x="28" y="6" width="44" height="70" rx="7" fill="#7a3140"' + s4 + '/><path d="M37 14v52" stroke="#a85a68" stroke-width="5"/><path d="M50 20l6 3M58 36l5-3M48 48l6 4M60 62l5-2" stroke="#4d1a26" stroke-width="5"/></g>',
    baby: '<path d="M18 16l7 5 8-5 9 5 8-5 8 5 9-5 8 5 7-5v72H18z" fill="' + Y + '"' + s4 + '/><path d="M18 34h64v26H18z" fill="' + R + '"' + s4 + '/><path d="M28 42c8 8 14-6 22 2s14-4 22 2M28 52c8 6 14-6 22 0s14-4 22 2" fill="none" stroke="' + Y + '" stroke-width="4"/><path d="M30 76c10-6 12 6 22 0s12 4 18 0" fill="none" stroke="#a96a14" stroke-width="5"/>',
    onigiri: '<path d="M50 10c8 0 40 54 38 66-1 10-75 10-76 0C10 64 42 10 50 10z" fill="#c9812f"' + s4 + '/><path d="M36 56h28v28H36z" fill="#1f3b2c"' + s4 + '/><path d="M46 28l5-3M34 48l4 2M66 46l5 2" stroke="#7b4710" stroke-width="5"/>',
    udon: '<path d="M8 46h84c0 26-14 42-42 42S8 72 8 46z" fill="' + T + '"' + s4 + '/><ellipse cx="50" cy="46" rx="42" ry="14" fill="#5b2c15"' + s4 + '/><path d="M20 46c8-8 14 6 22-2s14 6 22-2 12 4 16 2M26 52c10-5 14 4 24-1s16 3 24-2" fill="none" stroke="#fff" stroke-width="7"/><path d="M58 34l30-28M66 36l28-24" stroke="' + S + '" stroke-width="5"/><path d="M42 42l8 4M52 40l6 4" stroke="#5aa657" stroke-width="5"/>',
    beef: '<path d="M14 58c-8-22 10-44 36-44 30 0 44 20 38 42-6 24-26 32-44 30-16-2-26-12-30-28z" fill="#fbe7e2"' + s4 + '/><path d="M24 56c-4-16 8-32 28-32 22 0 32 14 28 30-4 18-20 24-34 22-12-2-19-8-22-20z" fill="#c93a3a" stroke="' + K + '" stroke-width="3"/><path d="M32 46c10 4 12-10 22-4M36 62c10-2 12-12 24-6M56 68c6-2 8-8 14-10M62 36c2 6 8 6 12 6" fill="none" stroke="#fbe7e2" stroke-width="5"/>',
    shigure: '<path d="M50 88C20 84 6 58 14 34c22-22 50-22 72 0 8 24-6 50-36 54z" fill="#d8b98a"' + s4 + '/><path d="M50 86L26 26M50 86L42 19M50 86l8-67M50 86l24-60" stroke="#8a5f1c" stroke-width="4"/><path d="M20 44c18-12 42-12 60 0"' + n4 + '/>',
    ebi: '<path d="M26 28C16 14 8 12 2 14M40 22c0-12-6-18-14-20"' + n4 + '/><path d="M22 40c4-18 34-22 50-6 18 18 14 44-6 50l-8-12c10-6 8-18-2-22-12-4-32 4-34-10z" fill="' + R + '"' + s4 + '/><path d="M58 28l-8 18M74 38L60 52M82 58H62" stroke="' + K + '" stroke-width="3.5"/><path d="M66 84l-20 8-2-14 14-6z" fill="' + O + '"' + s4 + '/><circle cx="34" cy="36" r="4" fill="#fff" stroke="' + K + '" stroke-width="3"/><path d="M30 52l-6 12M40 54l-4 12"' + n4 + '/>',
    pearl: '<path d="M12 18c0 40 14 60 38 60s38-20 38-60"' + n4 + '/><g fill="#fdf3ee" stroke="' + K + '" stroke-width="3.5"><circle cx="13" cy="26" r="7"/><circle cx="17" cy="42" r="8"/><circle cx="25" cy="57" r="9"/><circle cx="87" cy="26" r="7"/><circle cx="83" cy="42" r="8"/><circle cx="75" cy="57" r="9"/><circle cx="37" cy="70" r="10"/><circle cx="63" cy="70" r="10"/><circle cx="50" cy="77" r="13"/></g><circle cx="46" cy="73" r="3" fill="' + P + '"/>',
    tea: '<path d="M22 34h56l-5 50c-1 6-45 6-46 0z" fill="' + T + '"' + s4 + '/><ellipse cx="50" cy="34" rx="28" ry="9" fill="#8bb35c"' + s4 + '/><path d="M40 20c-6-6 6-8 0-14M56 20c-6-6 6-8 0-14"' + n4 + '/>',
    sake: '<path d="M40 6h20v18c10 6 12 12 12 22v46H28V46c0-10 2-16 12-22z" fill="#cfe5ea"' + s4 + '/><path d="M28 50h44v28H28z" fill="#fff"' + s4 + '/><path d="M40 57h20M43 64h14M40 71h20" stroke="' + R + '" stroke-width="4.5"/><path d="M40 6h20v9H40z" fill="' + R + '"' + s4 + '/>',
    banko: '<path d="M10 46h80c0 26-12 38-40 38S10 72 10 46z" fill="#7a5a43"' + s4 + '/><path d="M14 44c4-18 18-24 36-24s32 6 36 24z" fill="#efe0c4"' + s4 + '/><path d="M42 20h16v-9H42zM10 50H2M90 50h8" fill="#efe0c4"' + s4 + '/><path d="M30 36c6-6 10 2 16-2s12 2 22-2" fill="none" stroke="' + T + '" stroke-width="4"/>',
    basho: '<path d="M14 14h60c8 0 12 4 12 12v62H26c-8 0-12-4-12-12z" fill="' + T + '"' + s4 + '/><path d="M26 76h60v12H26c-10 0-10-12 0-12z" fill="#fff"' + s4 + '/><path d="M50 22c-10 10-14 22-8 44 14-6 22-20 18-40-4 0-8-2-10-4z" fill="#8bb35c"' + s4 + '/><path d="M42 64c4-14 6-24 10-34"' + n4 + '/>',
    guide: '<path d="M8 18c16-6 30-4 42 4 12-8 26-10 42-4v64c-16-6-30-4-42 4-12-8-26-10-42-4z" fill="#fff"' + s4 + '/><path d="M50 22v64"' + n4 + '/><path d="M18 34h22M18 34v10M40 34v26M24 34v26M20 46h24" stroke="' + R + '" stroke-width="5"/><path d="M60 62c4-14 10-20 14-10 2-8 8-2 10 10z" fill="' + T + '"' + s4 + '/><path d="M60 34h22M60 42h14"' + n4 + '/>',
    furusato: '<path d="M12 38h76v48H12z" fill="' + S + '"' + s4 + '/><path d="M12 38l10-14h56l10 14z" fill="#ecd09a"' + s4 + '/><path d="M44 24h12v26H44z" fill="#fff"' + s4 + '/><path d="M50 80C30 68 34 56 42 56c4 0 7 3 8 6 1-3 4-6 8-6 8 0 12 12-8 24z" fill="' + R + '"' + s4 + '/>',
    suzuka: '<path d="M4 62h10l8-10 22-4 12-12h12l4 14 22 6v14H4z" fill="' + R + '"' + s4 + '/><path d="M78 52V34h16v18M4 62V46h8" fill="' + T + '"' + s4 + '/><circle cx="26" cy="72" r="12" fill="' + K + '"/><circle cx="26" cy="72" r="5" fill="#fff"/><circle cx="74" cy="72" r="13" fill="' + K + '"/><circle cx="74" cy="72" r="5" fill="#fff"/>'
  };
  I.ranpo = I.basho.replace(/<path d="M50 22[\s\S]*$/, '<circle cx="46" cy="40" r="14" fill="#dff0ee"' + s4 + '/><path d="M56 51l14 15" stroke="' + K + '" stroke-width="8"/>');
  I.shiosai = I.basho.replace(/<path d="M50 22[\s\S]*$/, '<path d="M22 52c8-14 16-14 20-4 6-12 16-12 20 0 4-8 12-8 16 4" fill="none" stroke="#fff" stroke-width="6"/><circle cx="62" cy="30" r="8" fill="' + Y + '"' + s4 + '/>');
  function icon(k) { return svg('100 100', I[k] || I.talk, '', 'art icon'); }
  root.ART = { maru: maru, boke: boke, tsu: tsu, icon: icon, names: Object.keys(I) };
})(typeof window !== 'undefined' ? window : globalThis);
