// Rysunki do działów A–H. W treści: [[nazwa]] w osobnej linii.
// Klasy pól: p0 zwykłe, p1 limonkowe, p2 fioletowe, p3 przerywane, p4 czerwone.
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
const X = exports;

/* A. Podstawy programowania */
X.kompilacja = F('Kompilator tłumaczy cały kod na plik exe, który uruchamia procesor. Interpreter czyta kod i wykonuje go linia po linii.', '',
  ['Kompilator', 250, 178, R(55, 4, 140, 36, 'p0', 'kod źródłowy') + A(125, 42, 125, 66) + R(55, 70, 140, 40, 'p1', 'kompilator', 'cały kod naraz') + A(125, 112, 125, 134) + R(55, 138, 140, 36, 'p2', 'program.exe')],
  ['Interpreter', 250, 178, R(55, 4, 140, 36, 'p0', 'kod źródłowy') + A(125, 42, 125, 66) + R(55, 70, 140, 40, 'p1', 'interpreter', 'linia po linii') + A(125, 112, 125, 134) + R(55, 138, 140, 36, 'p2', 'od razu wynik') + L('M55 90H22V22H48') + G(52, 22, 0)]);
const os = (od, doo) => L('M10 40H230') + G(236, 40, 0) + od + doo + [[80, 10], [170, 100]].map(([x, n]) => `<circle cx="${x}" cy="40" r="6" class="pusta"/>` + T(x, 66, n, 's b')).join('');
X.przedzial = F('Na osi liczb warunek z i zaznacza odcinek między 10 a 100, a warunek z lub dwie części poza nim.', 'Puste kółko: sama liczba 10 i 100 nie pasuje, bo w warunku jest `<`, a nie `<=`.'.replace(/`(.+?)`/g, (_, c) => `<code>${e(c)}</code>`),
  ['x &gt; 10 &amp;&amp; x &lt; 100', 245, 74, `<rect x="80" y="28" width="90" height="24" class="p1"/>` + os('', '')],
  ['x &lt; 10 || x &gt; 100', 245, 74, `<rect x="10" y="28" width="70" height="24" class="p1"/><rect x="170" y="28" width="58" height="24" class="p1"/>` + os('', '')]);
const romb = (x, y, t) => `<path d="M${x} ${y - 26}L${x + 58} ${y}L${x} ${y + 26}L${x - 58} ${y}Z" class="p1"/>` + T(x, y + 4.5, t, 's b np1');
X.petle = F('W pętli while warunek jest przed kodem, a w do while po nim.', 'W <code>do while</code> strzałka najpierw trafia w kod, dlatego wykona się on co najmniej raz.',
  ['while', 230, 200, A(100, 2, 100, 20) + romb(100, 48, 'warunek?') + A(100, 76, 100, 108) + T(108, 96, 'tak') + R(45, 112, 110, 36, 'p0', 'kod pętli') + L('M45 130H18V48H36') + G(40, 48, 0) + L('M158 48H195V176') + G(195, 180, 90) + T(164, 41, 'nie') + T(195, 196, 'dalej', 's m')],
  ['do while', 230, 200, A(100, 2, 100, 20) + R(45, 24, 110, 36, 'p0', 'kod pętli') + A(100, 62, 100, 82) + romb(100, 112, 'warunek?') + L('M42 112H18V42H37') + G(41, 42, 0) + T(20, 130, 'tak') + A(100, 140, 100, 176) + T(108, 162, 'nie') + T(100, 194, 'dalej', 's m')]);
X.tablica = F('Tablica pięciu liczb ma indeksy od 0 do 4. Indeks 5 jest poza tablicą.', '',
  ['int[] tab = {2, 4, 6, 8, 10}', 320, 92, T(4, 16, 'indeks', 'm') + [2, 4, 6, 8, 10].map((v, i) => T(28 + i * 52, 34, i, 's b') + `<rect x="${4 + i * 52}" y="42" width="48" height="42" rx="8" class="p1"/>` + T(28 + i * 52, 68, v, 's b np1')).join('') + T(290, 34, 5, 's b czer') + `<rect x="266" y="42" width="48" height="42" rx="8" class="p3"/>` + T(290, 68, 'błąd', 's b czer')]);
X.referencja = F('Przez wartość funkcja zmienia kopię, przez referencję zmienia oryginał.', '',
  ['Przez wartość', 240, 118, T(60, 16, 'liczba', 's m') + R(20, 24, 80, 40, 'p0', '1') + A(104, 44, 136, 44) + T(180, 16, 'x, kopia', 's m') + R(140, 24, 80, 40, 'p1', '100') + T(120, 90, 'liczba to dalej 1', 's b')],
  ['Przez referencję', 240, 118, T(60, 16, 'liczba', 's m') + R(20, 24, 80, 40, 'p1', '100') + A(136, 44, 104, 44) + T(180, 16, 'x', 's m') + R(140, 24, 80, 40, 'p3', 'to samo') + T(120, 90, 'liczba to teraz 100', 's b')]);
X.rekurencja = F('suma(3) czeka na suma(2), ta na suma(1), a ta na suma(0). Wyniki wracają: 0, 1, 3, 6.', 'W dół idą wywołania, w górę wracają wyniki. <code>suma(0)</code> zatrzymuje rekurencję.',
  ['', 300, 206, [['suma(3)', '3 + suma(2)', 6], ['suma(2)', '2 + suma(1)', 3], ['suma(1)', '1 + suma(0)', 1], ['suma(0)', 'koniec', 0]].map(([a, b, w], i) => R(70, 4 + i * 52, 160, 40, i === 3 ? 'p1' : 'p0', a, b) + (i < 3 ? A(110, 46 + i * 52, 110, 54 + i * 52) + A(190, 54 + i * 52, 190, 46 + i * 52, 'fio') : '') + T(242, 29 + i * 52, '= ' + w, 'b fio')).join('')]);

/* B. Obiekty i technologie */
X.klasa = F('Z jednej klasy Kot powstają dwa obiekty z różnymi danymi.', 'Klasa to przepis. Obiekty mają te same pola, ale własne wartości.',
  ['', 300, 176, R(80, 4, 140, 30, 'p1', 'klasa Kot') + `<rect x="80" y="38" width="140" height="44" rx="9" class="p0"/>` + T(92, 56, 'imie, wiek') + T(92, 73, 'miaucz()') + A(120, 86, 78, 112) + A(180, 86, 222, 112) + R(8, 116, 134, 52, 'p2', 'Mruczek', 'wiek: 3') + R(158, 116, 134, 52, 'p2', 'Filemon', 'wiek: 7')]);
X.dziedziczenie = F('Klasy Kot i Pies dziedziczą po klasie Zwierze metodę jedz, a każda ma własną metodę glos.', 'Strzałka idzie od klasy potomnej do bazowej, tak jak w diagramie klas UML.',
  ['', 300, 178, R(80, 4, 140, 30, 'p1', 'Zwierze') + `<rect x="80" y="38" width="140" height="42" rx="9" class="p0"/>` + T(92, 55, 'jedz()') + T(92, 72, 'virtual glos()') + L('M75 112V100H225V112M150 100V96') + `<path d="M150 82l8 13h-16z" class="pusta"/>` + [[8, 'Kot', '„Miau”'], [158, 'Pies', '„Hau”']].map(([x, n, g]) => R(x, 112, 134, 28, 'p2', n) + R(x, 144, 134, 30, 'p0') + T(x + 12, 164, 'glos(): ' + g)).join('')]);
X.interfejs = F('Budzik zna tylko interfejs Dzwiek. Interfejs spełniają klasy Radio i Atrapa.', '<code>Budzik</code> działa z każdą klasą, która spełnia interfejs. Do testów wystarczy atrapa.',
  ['', 300, 174, R(8, 20, 100, 44, 'p0', 'Budzik') + A(110, 42, 154, 42) + T(132, 33, 'zna', 's m') + R(158, 14, 134, 56, 'p1', 'Dzwiek', 'interfejs') + A(150, 126, 190, 74, 'prz') + A(250, 126, 240, 74, 'prz') + R(90, 130, 94, 38, 'p2', 'Radio') + R(198, 130, 94, 38, 'p2', 'Atrapa')]);
X.wyjatki = F('Gdy kod w try się uda, działa finally. Gdy zgłosi błąd, najpierw działa catch, potem finally.', '',
  ['', 300, 176, R(90, 4, 120, 36, 'p0', 'try') + A(120, 42, 78, 68) + A(180, 42, 222, 68) + T(76, 56, 'bez błędu', 'e m') + T(218, 56, 'błąd', 'm') + R(168, 72, 124, 40, 'p2', 'catch', 'reakcja na błąd') + L('M70 72V152H88') + G(92, 152, 0) + A(230, 114, 210, 130) + R(96, 134, 120, 38, 'p1', 'finally', 'zawsze')]);
X.asynchron = F('Program wysyła zapytanie, dalej działa, a po nadejściu odpowiedzi uruchamia funkcję z then.', '',
  ['', 320, 142, T(4, 26, 'program', 'b') + `<rect x="70" y="10" width="54" height="26" rx="6" class="p1"/><rect x="128" y="10" width="104" height="26" rx="6" class="p0"/><rect x="236" y="10" width="66" height="26" rx="6" class="p1"/>` + T(97, 27, 'fetch()', 's np1') + T(180, 27, 'działa dalej', 's') + T(269, 27, 'then()', 's np1') + T(4, 98, 'serwer', 'b') + R(128, 80, 104, 28, 'p2', 'szuka danych') + A(108, 40, 126, 82) + A(234, 84, 254, 42) + L('M70 126H304') + G(310, 126, 0) + T(70, 141, 'czas', 'm')]);
X.framework = F('Twój kod wywołuje bibliotekę, a framework wywołuje Twój kod.', '',
  ['Biblioteka', 220, 128, R(40, 4, 140, 40, 'p1', 'Twój kod') + A(110, 46, 110, 80) + T(120, 68, 'wywołuje', 'm') + R(40, 84, 140, 40, 'p0', 'biblioteka')],
  ['Framework', 220, 128, R(40, 4, 140, 40, 'p0', 'framework') + A(110, 46, 110, 80) + T(120, 68, 'wywołuje', 'm') + R(40, 84, 140, 40, 'p1', 'Twój kod')]);
const tab = (x, y, w, n, K, W) => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="6" class="p1"/>` + T(x + w / 2, y + 16.5, n, 's b np1') + [K, ...W].map((r, i) => `<rect x="${x}" y="${y + 27 + i * 23}" width="${w}" height="21" rx="4" class="p0"/>` + r.map((c, j) => T(x + 8 + j * (r.length === 3 ? [0, 24, 78][j] / j || 0 : 30), y + 42 + i * 23, c, i ? '' : 'b')).join('')).join('');
X.relacje = F('Kolumna id_kursu w tabeli uczniowie wskazuje na id w tabeli kursy.', 'Klucz obcy <code>id_kursu</code> wskazuje wiersz w tabeli <code>kursy</code>: Ola i Jan chodzą na C#.',
  ['', 320, 136, tab(4, 4, 160, 'uczniowie', ['id', 'imie', 'id_kursu'], [['1', 'Ola', '2'], ['2', 'Jan', '2'], ['3', 'Ewa', '1']]) + tab(212, 4, 104, 'kursy', ['id', 'nazwa'], [['1', 'Java'], ['2', 'C#']]) + L('M108 64H190V88H206', 'fio') + G(210, 88, 0, 'fio') + L('M108 87H190', 'fio')]);
X.orm = F('ORM zamienia wiersz tabeli na obiekt w kodzie i odwrotnie.', '',
  ['', 320, 76, R(4, 14, 92, 48, 'p0', 'tabela', 'kursy') + A(100, 32, 122, 32) + A(122, 46, 100, 46) + R(126, 14, 68, 48, 'p1', 'ORM') + A(198, 32, 220, 32) + A(220, 46, 198, 46) + R(224, 14, 92, 48, 'p2', 'obiekt', 'klasa Kurs')]);

/* C. Git */
X.gitdroga = F('Zmiana trafia z folderu do poczekalni przez git add, a z poczekalni do repozytorium przez git commit.', '',
  ['', 250, 212, R(35, 4, 180, 44, 'p0', 'folder projektu', 'zmieniasz pliki') + A(125, 51, 125, 80) + T(135, 70, 'git add', 'kod') + R(35, 84, 180, 44, 'p1', 'poczekalnia', 'zmiany do zapisania') + A(125, 131, 125, 160) + T(135, 150, 'git commit', 'kod') + R(35, 164, 180, 44, 'p2', 'repozytorium', 'historia wersji')]);
const drz = (P) => P.map(([w, n, k], i) => { const x = 8 + w * 20, y = 14 + i * 24; return `<rect x="${x}" y="${y - 8}" width="${n.endsWith('/') ? 16 : 12}" height="${n.endsWith('/') ? 12 : 15}" rx="2.5" class="${k ? 'p3' : n.endsWith('/') ? 'p1' : 'p0'}"/>` + T(x + 24, y + 4, n, 'kod' + (k ? ' m' : '')) + (k ? T(212, y + 4, 'pomijane', 'm') : ''); }).join('');
X.gitignore = F('W projekcie C# Git śledzi pliki kodu, a foldery bin, obj i .vs pomija.', '',
  ['', 290, 176, drz([[0, 'Kursy/'], [1, '.gitignore'], [1, 'Kursy.sln'], [1, 'Program.cs'], [1, 'bin/', 1], [1, 'obj/', 1], [1, '.vs/', 1]])]);
X.gitreset = F('Po git reset HEAD~1 bieżącym commitem staje się poprzedni.', 'Zmiany z ostatniego commita zależą od opcji: poczekalnia, sam folder albo nic.',
  ['', 310, 150, L('M42 44H142') + L('M163 44H222', 'prz') + O(42, 44, 18, 'p0', 'A') + O(142, 44, 18, 'p1', 'B') + O(242, 44, 18, 'p3', 'C') + T(142, 17, 'HEAD~1', 's kod') + T(242, 17, 'HEAD', 's kod') + L('M232 68C215 92 170 92 154 70') + G(151, 66, -125) + T(192, 106, 'git reset', 's kod') + T(155, 138, 'potem B jest ostatnią wersją', 's m')]);
X.galezie = F('Gałąź logowanie odchodzi od main, dostaje dwa commity i wraca przez merge.', '',
  ['', 320, 134, L('M30 34H290') + L('M90 34C115 34 112 92 140 92H200C230 92 226 34 252 34', 'fio') + [30, 90, 172].map((x, i) => O(x, 34, 11, 'p1')).join('') + O(252, 34, 11, 'p1') + O(140, 92, 11, 'p2') + O(200, 92, 11, 'p2') + T(30, 14, 'main', 's kod') + T(252, 14, 'merge', 's kod') + T(170, 122, 'logowanie', 's kod')]);
X.github = F('git push wysyła commity na GitHub, git pull i git clone pobierają je na komputer.', '',
  ['', 250, 156, R(35, 4, 180, 44, 'p2', 'GitHub', 'repozytorium w sieci') + A(80, 104, 80, 52) + A(170, 52, 170, 104) + T(70, 82, 'git push', 'e kod') + T(180, 74, 'git clone', 'kod') + T(180, 92, 'git pull', 'kod') + R(35, 108, 180, 44, 'p1', 'Twój komputer', 'repozytorium lokalne')]);
X.zrzut = `<figure class="fig rys-okno"><div class="rys-term"><div><i></i><i></i><i></i><span>Terminal</span></div><pre tabindex="0"><u>PS C:\\Kursy&gt;</u> git config user.name
Jan Kowalski
<u>PS C:\\Kursy&gt;</u> git config user.email
jan@example.com
<u>PS C:\\Kursy&gt;</u> git log --oneline
<em>a41c9e2</em> Dodano klasę Kurs
<em>7b03f18</em> Pierwsza wersja</pre></div><figcaption>Tak może wyglądać terminal na zrzucie: autor, e-mail i lista wersji.</figcaption></figure>`;

/* D. Projekt i zespół */
const petla = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" class="kr fio"/>` + G(x + 3, y - r, 0, 'fio');
const spir = Array.from({ length: 73 }, (_, i) => { const a = i / 72 * 6 * Math.PI, r = 6 + i * .68; return `${i ? 'L' : 'M'}${(80 + Math.cos(a) * r).toFixed(1)} ${(62 + Math.sin(a) * r).toFixed(1)}`; }).join('');
X.modele = F('Kaskadowy: etapy jak schody. Zwinny: kilka krótkich cykli. Spiralny: kolejne pętle.', '',
  ['Kaskadowy', 200, 140, ['analiza', 'projekt', 'kod', 'testy'].map((t, i) => R(4 + i * 38, 4 + i * 35, 78, 27, i === 3 ? 'p1' : 'p0', t) + (i < 3 ? L(`M${84 + i * 38} ${17 + i * 35}H${96 + i * 38}V${28 + i * 35}`) + G(96 + i * 38, 35 + i * 35, 90) : '')).join('')],
  ['Zwinny (agile)', 200, 140, [36, 100, 164].map((x, i) => petla(x, 58, 26) + T(x, 62, i + 1, 's b')).join('') + T(100, 110, 'po każdym sprincie', 's m') + T(100, 126, 'działająca część', 's m')],
  ['Spiralny', 160, 140, L(spir, 'fio') + O(80, 62, 5, 'p1') + T(80, 134, 'pętla = analiza ryzyka', 's m')]);
X.gantt = F('Diagram Gantta. Projekt: tydzień 1. Baza danych: tygodnie 2 i 3. Wygląd: tydzień 2. Testy: tydzień 4.', '',
  ['', 330, 156, [1, 2, 3, 4].map(i => T(65 + i * 56, 16, 'tydz. ' + i, 's m')).join('') + `<rect x="149" y="24" width="56" height="128" class="tlo"/>` + [0, 1, 2, 3, 4].map(i => L(`M${93 + i * 56} 24V152`, 'cie')).join('') + [['projekt', 0, 1, 'p0'], ['baza danych', 1, 2, 'p2'], ['wygląd', 1, 1, 'p1'], ['testy', 3, 1, 'p0']].map(([n, od, ile, k], i) => T(4, 46 + i * 32, n, 'b') + `<rect x="${96 + od * 56}" y="${31 + i * 32}" width="${ile * 56 - 6}" height="22" rx="6" class="${k}"/>`).join('')]);
const lud = (x, y) => `<circle cx="${x}" cy="${y}" r="7" class="kr"/>` + L(`M${x} ${y + 7}V${y + 28}M${x - 12} ${y + 15}H${x + 12}M${x - 10} ${y + 43}L${x} ${y + 28}L${x + 10} ${y + 43}`);
X.uml = F('Przypadki użycia: aktor i owale. Klasy: prostokąt z nazwą, polami i metodami. Sekwencja: pionowe linie i strzałki.', '',
  ['Przypadków użycia', 190, 140, lud(24, 36) + T(24, 98, 'Klient', 's') + ['przegląda', 'kupuje'].map((t, i) => L(`M42 54L84 ${36 + i * 62}`) + `<ellipse cx="135" cy="${36 + i * 62}" rx="50" ry="20" class="p1"/>` + T(135, 40.5 + i * 62, t, 's np1')).join('')],
  ['Klas', 170, 140, `<path d="M20 8H150V132H20Z" class="p0"/><path d="M20 8H150V38H20Z" class="p1"/>` + L('M20 38H150M20 86H150') + T(85, 28, 'Kurs', 's b np1') + T(30, 58, '- nazwa: string') + T(30, 76, '- cena: double') + T(30, 108, '+ Zapisz()')],
  ['Sekwencji', 190, 140, R(8, 6, 74, 26, 'p1', 'Klient') + R(108, 6, 74, 26, 'p1', 'Serwer') + L('M45 34V136M145 34V136', 'prz') + A(45, 62, 143, 62) + T(95, 55, 'zamów()', 's') + A(145, 106, 47, 106, 'prz') + T(95, 99, 'numer', 's')]);

/* E. Testowanie */
X.debugger = `<figure class="fig rys-okno"><div class="rys-ed"><ol><li><code>int suma = 0;</code></li><li><code>for (int i = 1; i &lt;= 3; i++)</code></li><li><code>{</code></li><li class="stop"><code>    suma = suma + i;</code></li><li><code>}</code></li></ol><dl><dt>i</dt><dd>2</dd><dt>suma</dt><dd>1</dd></dl></div><figcaption>Czerwona kropka to punkt przerwania. Program stoi w drugim obiegu przed zaznaczoną linią, a obok widać wartości zmiennych.</figcaption></figure>`;
const kl = (x, y, k) => `<rect x="${x}" y="${y}" width="22" height="22" rx="5" class="${k}"/>`;
X.kolejnosc = F('Test jednostkowy sprawdza jeden klocek, integracyjny połączenie klocków, systemowy całość, akceptacyjny całość z klientem.', '',
  ['Jednostkowy', 130, 80, kl(54, 28, 'p1') + kl(20, 28, 'p3') + kl(88, 28, 'p3')],
  ['Integracyjny', 130, 80, kl(20, 28, 'p1') + kl(88, 28, 'p1') + L('M44 39H86', 'fio')],
  ['Systemowy', 130, 80, [0, 1, 2].map(i => [0, 1].map(j => kl(28 + i * 26, 14 + j * 26, 'p1')).join('')).join('')],
  ['Akceptacyjny', 130, 80, [0, 1].map(i => [0, 1].map(j => kl(10 + i * 26, 14 + j * 26, 'p1')).join('')).join('') + lud(104, 18) + L('M68 38l6 7 12-14', 'fio')]);
X.obciazenie = F('Czas odpowiedzi rośnie powoli do pewnej liczby użytkowników, a potem gwałtownie.', 'Przykładowy wynik testu obciążeniowego. Od pewnej liczby użytkowników aplikacja przestaje nadążać.',
  ['', 310, 160, L('M36 8V130H296', '') + G(36, 6, -90) + G(300, 130, 0) + L('M38 118C120 114 170 108 198 92C226 74 238 44 246 16', 'fio') + L('M200 14V130', 'prz') + T(46, 16, 'czas odpowiedzi', 'm') + T(296, 150, 'liczba użytkowników', 'e m') + T(194, 60, 'granica', 'e b')]);
X.tdd = F('Cykl TDD: test nie przechodzi, piszesz kod, porządkujesz kod i zaczynasz od nowa.', '',
  ['', 300, 176, R(80, 4, 140, 44, 'p4', '1. Test', 'nie przechodzi') + A(200, 52, 226, 118) + R(160, 122, 132, 46, 'p1', '2. Kod', 'test przechodzi') + A(156, 145, 144, 145) + R(8, 122, 132, 46, 'p2', '3. Porządki', 'test dalej działa') + A(74, 118, 100, 52)]);

/* F. Systemy liczbowe */
X.wagi = F('Liczba 1101: wagi 8, 4, 2, 1. Świecą 8, 4 i 1, razem 13.', '',
  ['', 270, 112, [[8, 1], [4, 1], [2, 0], [1, 1]].map(([w, b], i) => T(38 + i * 64, 16, w, 's m') + `<rect x="${12 + i * 64}" y="24" width="52" height="46" rx="9" class="${b ? 'p1' : 'p3'}"/>` + T(38 + i * 64, 54, b, 's b duz' + (b ? ' np1' : ' m'))).join('') + T(135, 100, '8 + 4 + 1 = 13', 's b')]);
X.dzielenie = F('11 dzielone przez 2 daje reszty 1, 1, 0, 1. Czytane od dołu: 1011.', '',
  ['', 270, 152, T(70, 14, 'dzielenie', 's m') + T(170, 14, 'reszta', 's m') + [['11 : 2 = 5', 1], ['5 : 2 = 2', 1], ['2 : 2 = 1', 0], ['1 : 2 = 0', 1]].map(([d, r], i) => T(70, 41 + i * 32, d, 's kod') + `<rect x="152" y="${24 + i * 32}" width="36" height="26" rx="7" class="p1"/>` + T(170, 41.5 + i * 32, r, 's b np1')).join('') + A(212, 144, 212, 28, 'fio') + T(222, 82, 'czytaj', 'fio b') + T(222, 97, 'w górę', 'fio b')]);
X.hexbin = F('Liczba B5: B to 1011, 5 to 0101, razem 1011 0101.', '',
  ['', 280, 124, [['B', '11', '1011', 'p1'], ['5', '5', '0101', 'p2']].map(([h, d, b, k], i) => `<rect x="${46 + i * 134}" y="4" width="54" height="44" rx="9" class="${k}"/>` + T(73 + i * 134, 33, h, 's b duz n' + k) + A(73 + i * 134, 52, 73 + i * 134, 78) + T(82 + i * 134, 69, '= ' + d, 'm') + [...b].map((c, j) => `<rect x="${12 + i * 134 + j * 31}" y="82" width="28" height="34" rx="6" class="${k}"/>` + T(26 + i * 134 + j * 31, 104, c, 's b n' + k)).join('')).join('')]);
X.kolor = `<figure class="fig rys-kol">${[['FF', 255, '#ff0000', 'czerwony'], ['A5', 165, '#00a500', 'zielony'], ['00', 0, '#000000', 'niebieski'], ['#FFA500', '', '#ffa500', 'razem']].map(([h, d, k, n]) => `<div><i style="background:${k}"></i><b>${h}</b><span>${n}${d === '' ? '' : ': ' + d}</span></div>`).join('')}</figure>`;
X.bajt = F('Jeden bajt to osiem bitów.', '',
  ['1 bajt (B) = 8 bitów (b)', 300, 62, [0, 1, 0, 0, 0, 0, 0, 1].map((b, i) => `<rect x="${8 + i * 36}" y="6" width="32" height="34" rx="6" class="${b ? 'p1' : 'p0'}"/>` + T(24 + i * 36, 28, b, 's b' + (b ? ' np1' : ''))).join('') + T(150, 57, '01000001 to 65, czyli kod litery A', 's m')]);

/* G. Komputer i sieci */
X.rozkaz = F('Procesor w kółko: pobiera rozkaz, dekoduje, wykonuje, zapisuje wynik.', '',
  ['', 290, 150, R(8, 4, 120, 48, 'p1', '1. Fetch', 'pobierz') + A(132, 28, 158, 28) + R(162, 4, 120, 48, 'p0', '2. Decode', 'dekoduj') + A(222, 56, 222, 94) + R(162, 98, 120, 48, 'p2', '3. Execute', 'wykonaj') + A(158, 122, 132, 122) + R(8, 98, 120, 48, 'p0', '4. Write back', 'zapisz wynik') + A(68, 94, 68, 56)]);
X.pamiec = F('Od najszybszej i najmniejszej: cache, RAM, SSD, HDD.', '',
  ['', 320, 176, [['cache', 90, 'p1'], ['RAM', 140, 'p1'], ['SSD', 190, 'p0'], ['HDD', 240, 'p0']].map(([t, w, k], i) => R(130 - w / 2, 4 + i * 43, w, 37, k, t)).join('') + A(268, 166, 268, 10, 'fio') + T(276, 18, 'szybko', 'fio b mal') + T(276, 170, 'wolno', 'fio b mal')]);
const pkt = (P, h) => P.map(([x, y]) => `<rect x="${x - 11}" y="${y - 9}" width="22" height="18" rx="4" class="${h || 'p0'}"/>`).join('');
const pie = [[70, 18], [118, 50], [100, 100], [40, 100], [22, 50]], W4 = [[26, 24], [114, 24], [26, 96], [114, 96]];
X.topologie = F('Magistrala: jeden wspólny kabel. Gwiazda: każdy do przełącznika. Pierścień: każdy z dwoma sąsiadami. Siatka: każdy z wieloma innymi.', 'Fioletowe pole w gwieździe to przełącznik (switch).',
  ['Magistrala', 140, 118, L('M6 60H134', 'fio') + L('M26 60V28M70 60V28M114 60V28M48 60V92M92 60V92') + pkt([[26, 24], [70, 24], [114, 24], [48, 96], [92, 96]])],
  ['Gwiazda', 140, 118, L(W4.map(([x, y]) => `M70 60L${x} ${y}`).join('')) + pkt(W4) + `<rect x="54" y="48" width="32" height="24" rx="5" class="p2"/>`],
  ['Pierścień', 140, 118, L('M' + pie.map(p => p.join(' ')).join('L') + 'Z') + pkt(pie)],
  ['Siatka', 140, 118, L('M26 24H114V96H26ZL114 96M114 24L26 96') + pkt(W4)]);
X.warstwy = F('Warstwy OSI 7, 6 i 5 odpowiadają warstwie aplikacji TCP/IP, 4 transportowej, 3 internetu, 2 i 1 dostępu do sieci.', '',
  ['', 310, 236, T(72, 14, 'OSI', 's b') + T(234, 14, 'TCP/IP', 's b') + ['7. aplikacji', '6. prezentacji', '5. sesji', '4. transportowa', '3. sieciowa', '2. łącza danych', '1. fizyczna'].map((t, i) => `<rect x="4" y="${22 + i * 30}" width="136" height="27" rx="6" class="${['p1', 'p1', 'p1', 'p2', 'p0', 'p3', 'p3'][i]}"/>` + T(72, 40 + i * 30, t, 's' + (i < 3 ? ' np1' : i === 3 ? ' np2' : ''))).join('') + R(166, 22, 138, 87, 'p1', 'aplikacji', 'HTTP, FTP, DNS') + R(166, 112, 138, 27, 'p2', 'transportowa') + R(166, 142, 138, 27, 'p0', 'internetu') + R(166, 172, 138, 57, 'p3', 'dostępu do sieci', 'Ethernet, Wi-Fi')]);
const lin = P => T(30, 14, 'nadawca', 's m') + T(186, 14, 'odbiorca', 's m') + L('M30 22V150M186 22V150') + P;
X.tcpudp = F('TCP po każdym pakiecie dostaje potwierdzenie i ponawia zgubiony. UDP wysyła pakiety bez potwierdzeń.', '',
  ['TCP', 216, 154, lin(A(30, 34, 183, 44) + T(108, 32, 'pakiet 1', 's') + A(186, 58, 33, 68, 'fio') + T(108, 56, 'OK', 's fio b') + L('M30 84L108 89', 'prz') + T(120, 94, '✕', 's czer b') + T(70, 80, 'pakiet 2', 's') + A(30, 112, 183, 122) + T(108, 110, 'pakiet 2 jeszcze raz', 's') + A(186, 134, 33, 144, 'fio'))],
  ['UDP', 216, 154, lin(A(30, 40, 183, 50) + T(108, 38, 'pakiet 1', 's') + L('M30 76L108 81', 'prz') + T(120, 86, '✕', 's czer b') + T(70, 72, 'pakiet 2', 's') + A(30, 112, 183, 122) + T(108, 110, 'pakiet 3', 's'))]);
X.updown = F('Upload idzie z komputera na serwer, download z serwera na komputer.', '',
  ['', 310, 76, R(4, 14, 92, 50, 'p0', 'komputer') + A(102, 30, 206, 30) + T(154, 22, 'upload', 's b') + A(208, 50, 104, 50, 'fio') + T(154, 67, 'download', 's b fio') + R(212, 14, 92, 50, 'p1', 'serwer')]);
const bit = (x, y, w, k, t) => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="4" class="${k}"/>` + (t ? T(x + w / 2, y + 16.5, t, 's n' + k) : '');
X.transmisja = F('Synchroniczna: znaki w równych odstępach. Asynchroniczna: znaki w dowolnych chwilach, z bitem startu i stopu.', 'Fioletowe paski to bit startu i bit stopu.',
  ['Synchroniczna', 290, 62, [0, 1, 2, 3, 4].map(i => bit(6 + i * 56, 4, 50, 'p1', 'znak') + L(`M${6 + i * 56} 34V42`)).join('') + L('M6 42H284') + T(145, 58, 'wspólny zegar', 's m')],
  ['Asynchroniczna', 290, 62, [6, 86, 206].map(x => bit(x, 4, 10, 'p2') + bit(x + 12, 4, 48, 'p1', 'znak') + bit(x + 62, 4, 10, 'p2')).join('') + L('M6 42H284') + T(145, 58, 'różne przerwy', 's m')]);

/* H. Bezpieczeństwo i prawo */
const zn = (t, c) => [t, 130, 76, `<g transform="translate(20)"><circle cx="45" cy="38" r="31" class="kr gr"/>${c}</g>`];
X.symbole = F('Prawa autorskie: litera C w kółku. Domena publiczna: przekreślona litera C w kółku.', '',
  zn('Prawa autorskie', L('M56 28A15 15 0 1 0 56 48', 'gr')), zn('Domena publiczna', L('M56 28A15 15 0 1 0 56 48', 'gr') + L('M23 16L67 60', 'gr')));
X.phishing = `<figure class="fig rys-okno"><div class="rys-mail"><p><span>Od:</span> Twój Bank &lt;pomoc@bank-konto24.example&gt; <b>1</b></p><p><span>Temat:</span> PILNE! Konto zostanie zablokowane <b>2</b></p><div><p>Drogi kliencie, <b>3</b></p><p>masz 15 minut na potwierdzenie danych.</p><p><u>Zaloguj się i podaj hasło</u> <b>4</b></p></div></div><figcaption><ol><li>Dziwny adres nadawcy, inny niż adres banku.</li><li>Straszenie i pośpiech.</li><li>Brak imienia i nazwiska.</li><li>Link do logowania i prośba o hasło.</li></ol></figcaption></figure>`;
X.ddos = F('Atakujący steruje wieloma zainfekowanymi komputerami, które naraz wysyłają zapytania do serwera.', '',
  ['Atak DDoS', 310, 150, R(4, 55, 74, 40, 'p4', 'atakujący') + [16, 55, 95, 134].map(y => A(82, 75, 122, y, 'prz') + `<rect x="128" y="${y - 11}" width="28" height="22" rx="4" class="p0"/>` + A(160, y, 218, 75 + (y - 75) * .3)).join('') + R(224, 47, 82, 56, 'p2', 'serwer', 'nie nadąża')]);
X.hash = F('Z hasła powstaje skrót, ale ze skrótu nie da się odtworzyć hasła. Szyfrowanie działa w obie strony.', '',
  ['Funkcja skrótu', 270, 84, R(4, 18, 88, 44, 'p0', 'kot123') + A(96, 32, 160, 32) + T(128, 24, 'hash', 's m') + A(162, 50, 98, 50, 'prz') + T(130, 55, '✕', 's czer b') + R(166, 18, 100, 44, 'p1', 'skrót')],
  ['Szyfrowanie', 270, 84, R(4, 18, 88, 44, 'p0', 'kot123') + A(96, 32, 160, 32) + T(128, 24, 'klucz', 's m') + A(162, 50, 98, 50) + T(128, 68, 'klucz', 's m') + R(166, 18, 100, 44, 'p2', 'szyfr')]);
const nr = (x, y, n) => O(x, y, 10, 'p2', n);
X.ergonomia = F('Osoba siedzi prosto: oparcie podpiera lędźwie, podłokietnik jest na wysokości blatu, górna krawędź monitora na wysokości oczu.', '<ol><li>Oparcie podpiera odcinek lędźwiowy.</li><li>Podłokietnik jest mniej więcej na wysokości blatu.</li><li>Górna krawędź monitora jest na wysokości oczu.</li></ol>',
  ['', 310, 222, L('M12 214H300', 'cie') + `<path d="M90 62Q104 116 90 150H150V160H80Q94 116 82 64Z" class="p1"/>` + L('M116 160V198M92 212L116 198L140 212M100 128H190M150 128V150') + `<circle cx="118" cy="42" r="17" class="p2"/><path d="M116 64Q104 100 108 142H172V206H190" class="cialo"/><path d="M116 78L130 118H182" class="cialo cr"/>` + L('M166 126H296M284 126V212', 'gr') + `<rect x="232" y="42" width="9" height="62" rx="3" class="p1"/>` + L('M240 80H254V126M242 124H266') + L('M138 42H228', 'prz fio') + nr(56, 118, 1) + nr(206, 146, 2) + nr(236, 24, 3)]);
X.klasy = F('Klasa I: kółko z symbolem uziemienia. Klasa II: kwadrat w kwadracie. Klasa III: romb z cyfrą III.', '',
  zn('Klasa I', L('M45 18V38M29 38H61M34 46H56M39 54H51', 'gr')),
  ['Klasa II', 90, 76, L('M15 8H75V68H15ZM29 22H61V54H29Z', 'gr')],
  ['Klasa III', 90, 76, L('M45 4L79 38L45 72L11 38Z', 'gr') + T(45, 45, 'III', 's b duz')]);
X.alarm = F('Czerwony znak: dłoń wciska przycisk, obok płomienie.', 'Uproszczony rysunek znaku „alarm pożarowy”.',
  ['', 130, 130, `<rect x="5" y="5" width="120" height="120" rx="6" class="p4"/><g fill="#fff"><path d="M98 108C80 108 76 94 82 82C85 87 88 87 88 82C87 68 92 58 101 50C100 62 113 72 115 87C117 100 110 108 98 108Z"/><path d="M50 62h9a5 5 0 0 1 5 5v35a10 10 0 0 1-10 10H38a14 14 0 0 1-12-8L15 84a5 5 0 0 1 8-6l9 9V46a5.5 5.5 0 0 1 11 0v16z"/></g><circle cx="37.5" cy="27" r="9" fill="none" stroke="#fff" stroke-width="4"/>`]);
X.pomoc = F('Osoba nie reaguje: sprawdź oddech. Oddycha: pozycja boczna i telefon pod 112. Nie oddycha: 112 i resuscytacja 30 do 2.', '',
  ['', 310, 208, R(75, 4, 160, 34, 'p0', 'nie reaguje') + A(155, 41, 155, 60) + `<path d="M155 62L225 90L155 118L85 90Z" class="p1"/>` + T(155, 94.5, 'oddycha?', 's b np1') + L('M83 90H66V132') + G(66, 138, 90) + T(76, 82, 'tak', 'e b') + L('M227 90H244V132') + G(244, 138, 90) + T(234, 82, 'nie', 'b') + R(4, 142, 142, 60, 'p0', 'pozycja boczna', 'i telefon pod 112') + R(164, 142, 142, 60, 'p2', '112 i resuscytacja', '30 uciśnięć, 2 oddechy')]);
