/**
 * Simple drawings of the robots in the top 10 article, in centimetres with the feet at 0,0.
 * They return SVG text, so the article (static/js/posts/robots.js) and its cover
 * (scripts/build-blog-covers.mjs) share them. ink: body, dark, light, skin (NEO's suit), glow, yellow, you.
 */
const box = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const ring = (x, y, r, stroke, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${w}"/>`;
const shape = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const limb = (d, stroke, w) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const both = (f) => f(-1) + f(1);

export const SHAPES = {
  person: (i) => both((s) => limb(`M${s * 9} -80V-6`, i.you, 14) + limb(`M${s * 21} -128L${s * 25} -84`, i.you, 9)) + box(-19, -138, 38, 64, 14, i.you) + dot(0, -153, 12, i.you),
  atlas: (i) => both((s) => limb(`M${s * 13} -92L${s * 15} -48L${s * 13} -8`, i.body, 18) + dot(s * 15, -50, 9, i.dark) + limb(`M${s * 29} -144L${s * 33} -112L${s * 27} -80`, i.body, 14) + dot(s * 33, -112, 7, i.dark) + box(s * 14 - 11, -8, 22, 8, 3, i.dark))
    + box(-28, -156, 56, 46, 15, i.body) + box(-17, -114, 34, 28, 8, i.dark) + dot(0, -174, 16, i.dark) + ring(0, -174, 11, i.glow, 4),
  ameca: (i) => box(-30, -8, 60, 8, 4, i.dark) + both((s) => limb(`M${s * 9} -92L${s * 9} -12`, i.body, 12) + dot(s * 9, -52, 7, i.dark)) + limb('M-22 -140L-42 -116L-34 -146', i.dark, 8) + limb('M22 -140L40 -112L46 -138', i.dark, 8) + dot(-34, -148, 6, i.light) + dot(46, -141, 6, i.light)
    + box(-21, -150, 42, 60, 12, i.body) + box(-5, -160, 10, 14, 3, i.dark) + `<ellipse cx="0" cy="-172" rx="12" ry="15" fill="${i.light}"/>` + dot(-5, -175, 2, i.dark) + dot(5, -175, 2, i.dark) + limb('M-4 -164Q0 -161 4 -164', i.dark, 1.8),
  digit: (i) => both((s) => limb(`M${s * 11} -88L${s * 19} -50L${s * 10} -7`, i.body, 13) + dot(s * 19, -50, 8, i.dark) + limb(`M${s * 24} -140L${s * 31} -106L${s * 24} -78`, i.dark, 9) + box(s * 24 - 5, -80, 10, 16, 4, i.body) + box(s * 11 - 11, -7, 22, 7, 3, i.dark))
    + shape('M-25 -152H25L17 -92H-17Z', i.body) + box(-13, -96, 26, 14, 5, i.dark) + box(-6, -160, 12, 10, 2, i.dark) + box(-18, -181, 36, 22, 8, i.body) + box(-13, -175, 26, 9, 4, i.glow),
  optimus: (i) => both((s) => limb(`M${s * 10} -86V-8`, i.light, 14) + dot(s * 10, -48, 7, i.dark) + limb(`M${s * 24} -136L${s * 28} -106L${s * 25} -80`, i.light, 10) + dot(s * 25, -77, 6, i.dark) + box(s * 10 - 9, -7, 18, 7, 3, i.dark))
    + box(-23, -147, 46, 38, 12, i.light) + box(-14, -112, 28, 30, 7, i.dark) + shape('M-11 -168Q0 -180 11 -168L9 -152Q0 -146 -9 -152Z', i.dark) + limb('M-7 -164H7', i.light, 2),
  figure: (i) => both((s) => limb(`M${s * 10} -86V-8`, i.dark, 14) + limb(`M${s * 22} -138L${s * 27} -108L${s * 24} -80`, i.dark, 10) + box(s * 10 - 9, -7, 18, 7, 3, i.body)) + box(-21, -148, 42, 68, 15, i.body) + `<ellipse cx="0" cy="-160" rx="11" ry="13" fill="${i.dark}"/>` + box(-7, -165, 14, 5, 2.5, i.glow),
  neo: (i) => both((s) => limb(`M${s * 9} -84V-7`, i.skin, 15) + limb(`M${s * 20} -134L${s * 25} -106L${s * 23} -80`, i.skin, 10) + box(s * 9 - 8, -6, 16, 6, 3, i.dark)) + box(-20, -143, 40, 66, 17, i.skin) + dot(0, -155, 13, i.light) + dot(-5, -156, 2.4, i.dark) + dot(5, -156, 2.4, i.dark),
  g1: (i) => both((s) => limb(`M${s * 8} -64L${s * 9} -34L${s * 8} -7`, i.body, 11) + dot(s * 9, -35, 6, i.dark) + limb(`M${s * 18} -100L${s * 22} -78L${s * 18} -58`, i.body, 8) + box(s * 8 - 8, -6, 16, 6, 3, i.dark)) + box(-17, -109, 34, 48, 10, i.body) + dot(0, -120, 12, i.dark) + ring(0, -120, 8, i.glow, 3),
  spot: (i) => [-40, 34].map((x) => limb(`M${x + 8} -44L${x - 6} -24L${x + 5} -4`, i.dark, 6) + limb(`M${x - 2} -44L${x - 16} -24L${x - 5} -4`, i.dark, 7)).join('') + box(-54, -61, 108, 20, 9, i.yellow) + box(40, -58, 15, 13, 4, i.dark) + box(-34, -61, 60, 5, 2, i.dark),
  perseverance: (i) => limb('M-104 -26L-52 -58L0 -26M-52 -58L60 -62L112 -26', i.light, 7) + [-104, 0, 112].map((x) => dot(x, -26, 26, i.dark) + dot(x, -26, 13, i.light)).join('') + box(-86, -112, 186, 44, 6, i.light) + box(-120, -118, 34, 30, 5, i.dark) + limb('M62 -112V-192', i.light, 8) + box(42, -220, 44, 26, 5, i.light) + dot(74, -207, 7, i.dark) + dot(54, -207, 4, i.dark) + limb('M100 -96L138 -112L146 -70', i.light, 7) + box(134, -72, 26, 20, 4, i.dark),
};
