// Klocki do rysunków SVG. Klasy pól: p0 zwykłe, p1 limonkowe, p2 fioletowe, p3 przerywane, p4 czerwone.
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const T = (x, y, t, k = '') => `<text x="${x}" y="${y}"${k ? ` class="${k}"` : ''}>${e(t)}</text>`;
// pole z napisem na środku; drugi wiersz jest mniejszy
const R = (x, y, w, h, k, t, d) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" class="${k}"/>`
  + (t ? T(x + w / 2, y + h / 2 + (d ? -3 : 4.5), t, 's b n' + k) : '') + (d ? T(x + w / 2, y + h / 2 + 13, d, 's m n' + k) : '');
const O = (x, y, r, k, t) => `<circle cx="${x}" cy="${y}" r="${r}" class="${k}"/>` + (t != null ? T(x, y + 4.5, t, 's b n' + k) : '');
const L = (d, k = '') => `<path d="${d}" class="kr ${k}"/>`;
const G = (x, y, a, k = '') => `<path d="M-8-5 0 0-8 5" transform="translate(${x} ${y}) rotate(${a})" class="kr ${k}"/>`;
const A = (x1, y1, x2, y2, k = '') => L(`M${x1} ${y1}L${x2} ${y2}`, k) + G(x2, y2, Math.round(Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI), k.replace('prz', ''));
// jeden rysunek: [tytuł, szerokość, wysokość, zawartość]
const F = (opis, cap, ...P) => `<figure class="fig rys"><div class="rys-p" role="img" aria-label="${e(opis)}">${P.map(([t, w, h, c]) => `<div${w < 150 ? ' class="maly"' : ''} style="max-width:${Math.round(w * 1.3)}px">${t ? `<b>${t}</b>` : ''}<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${c}</svg></div>`).join('')}</div>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
const romb = (x, y, t) => `<path d="M${x} ${y - 26}L${x + 58} ${y}L${x} ${y + 26}L${x - 58} ${y}Z" class="p1"/>` + T(x, y + 4.5, t, 's b np1');
module.exports = { e, T, R, O, L, G, A, F, romb };
