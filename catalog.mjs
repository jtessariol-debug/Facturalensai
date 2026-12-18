import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("public/catalogo", { recursive: true });
for (let j = 0; j < 42; j++) {
  const box = (x, y, w, h, r = 4, c = "url(#steel)") =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '" fill="' +
    c +
    '"/>';
  const ring = (x, y, r, c) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
  const ink = "#25374d",
    white = "#f1f5f9",
    glass = "url(#glass)",
    wood = "#b8845f",
    cloth = ["#70869a", "#90756a", "#546782"][j % 3];
  let art = "";
  if ([0, 5, 6, 7, 29, 31, 32].includes(j)) {
    art =
      box(91, 108, 18, 17, 1, ink) +
      box(66, 123, 68, 4, 2, ink) +
      box(19, 20, 162, 92, 5, ink) +
      box(23, 24, 154, 84, 2, glass) +
      '<path d="M23 92 Q70 20 105 68 T177 42V108H23Z" fill="#90e8ff" opacity=".6"/><path d="M23 105 Q87 83 117 88T177 55V108H23Z" fill="#224aba"/>';
    if (j === 29) art += box(12, 111, 176, 14, 4) + box(83, 112, 34, 7, 2, ink);
    if (j === 32)
      art =
        '<g transform="translate(25 24) scale(.75)">' +
        art.split("/>").slice(2).join("/>") +
        "</g>";
  } else if ([1, 2, 10, 11, 12, 14, 15, 30].includes(j)) {
    art =
      box(59, 10, 82, 118, 5) +
      box(64, 126, 72, 3, 1, ink) +
      box(60, 42, 80, 2, 1, ink);
    if ([2, 11].includes(j))
      art +=
        box(61, 14, 78, 21, 2, white) +
        ring(116, 24, 7, ink) +
        ring(100, 82, 33, ink) +
        ring(100, 82, 28, "#94a3b8") +
        ring(100, 82, 24, glass);
    else
      art +=
        box(66, 49, 5, 40, 2, ink) +
        box(76, 20, 30, 9, 2, ink) +
        box(78, 23, 10, 2, 1, "#2dd4bf");
    if (j === 12) art += box(68, 56, 64, 55, 2, ink);
  } else if ([3, 16, 8, 4, 13, 33].includes(j)) {
    art =
      box(18, 42, 164, 62, 9) +
      box(26, 84, 148, 14, 3, ink) +
      box(28, 86, 144, 3, 1, white) +
      box(149, 60, 18, 6, 1, ink);
    if ([4, 13].includes(j))
      art +=
        box(24, 47, 119, 52, 2, ink) +
        box(29, 51, 109, 44, 2, glass) +
        ring(160, 81, 9, white);
    if (j === 8)
      art =
        box(10, 70, 180, 24, 6, ink) +
        ring(27, 82, 8, "#455a73") +
        ring(173, 82, 8, "#455a73");
  } else if (j >= 19 && j <= 28) {
    art =
      box(37, 92, 8, 37, 1, wood) +
      box(155, 92, 8, 37, 1, wood) +
      box(24, 76, 152, 18, 3, wood);
    if ([19, 20, 23, 24, 25].includes(j))
      art +=
        box(31, 39, 138, 57, 12, cloth) +
        box(37, 73, 126, 29, 7, "#aebccc") +
        box(19, 59, 24, 50, 8, cloth) +
        box(157, 59, 24, 50, 8, cloth) +
        box(48, 51, 39, 27, 6, white) +
        box(114, 51, 39, 27, 6, white);
    if ([26, 27].includes(j))
      art +=
        box(47, 15, 106, 109, 1, wood) +
        box(99, 15, 2, 109, 0, ink) +
        ring(91, 67, 3, ink) +
        ring(109, 67, 3, ink);
  } else {
    art =
      box(66, 74, 68, 52, 9, ink) +
      box(73, 21, 54, 60, 8) +
      box(70, 18, 60, 8, 3, ink) +
      box(76, 85, 48, 14, 4, "#536882") +
      ring(100, 92, 5, "#72d5ee");
    if (j === 17)
      art =
        box(96, 64, 8, 57, 3) +
        box(72, 119, 56, 7) +
        ring(100, 54, 46, ink) +
        ring(100, 54, 42, "#cdd8e4") +
        ring(100, 54, 11, ink);
  }
  writeFileSync(
    "public/catalogo/" + j + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><defs><linearGradient id="steel"><stop stop-color="#8b9baa"/><stop offset=".35" stop-color="#e1e7ed"/><stop offset="1" stop-color="#8b9baa"/></linearGradient><linearGradient id="glass" x2="1" y2="1"><stop stop-color="#142e68"/><stop offset=".5" stop-color="#3571df"/><stop offset="1" stop-color="#23c7ba"/></linearGradient></defs><rect width="200" height="150" rx="12" fill="#f1f5fa"/><ellipse cx="100" cy="129" rx="74" ry="7" fill="#dce4ed"/>' +
      art +
      "</svg>",
  );
}
