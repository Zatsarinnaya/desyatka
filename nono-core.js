// Nonogram logic: clues, line solver, random patterns. Works in the browser and in Node.
const Nono = (() => {
  const runs = line => { const r = []; let n = 0; for (const x of line) { if (x === 1) n++; else if (n) { r.push(n); n = 0; } } if (n) r.push(n); return r; };
  const row = (g, n, y) => g.slice(y * n, y * n + n);
  const col = (g, n, x) => Array.from({ length: n }, (_, y) => g[y * n + x]);
  const clues = (g, n) => ({ rows: Array.from({ length: n }, (_, y) => runs(row(g, n, y))), cols: Array.from({ length: n }, (_, x) => runs(col(g, n, x))) });

  // line: 1 filled, 0 empty, -1 unknown. Returns the line with every forced cell set, or null if impossible.
  function solveLine(line, cl) {
    const n = line.length, k = cl.length, memo = new Map(), can1 = Array(n).fill(false), can0 = Array(n).fill(false);
    function go(i, j) {
      if (i >= n) return j === k;
      const key = i * 32 + j; if (memo.has(key)) return memo.get(key);
      let ok = false;
      if (line[i] !== 1 && go(i + 1, j)) { can0[i] = true; ok = true; }
      if (j < k) {
        const e = i + cl[j]; let fit = e <= n && (e === n || line[e] !== 1);
        for (let p = i; fit && p < e; p++) if (line[p] === 0) fit = false;
        if (fit && go(e + 1, j + 1)) { for (let p = i; p < e; p++) can1[p] = true; if (e < n) can0[e] = true; ok = true; }
      }
      memo.set(key, ok); return ok;
    }
    if (!go(0, 0)) return null;
    return line.map((_, i) => can1[i] && can0[i] ? -1 : can1[i] ? 1 : 0);
  }
  // How many cells stay unknown after pure line logic (0 = solvable without guessing, so unique).
  function unknowns(sol, n) {
    const c = clues(sol, n), g = Array(n * n).fill(-1);
    for (let changed = true; changed;) {
      changed = false;
      for (let a = 0; a < 2; a++) for (let u = 0; u < n; u++) {
        const old = a ? col(g, n, u) : row(g, n, u), now = solveLine(old, a ? c.cols[u] : c.rows[u]);
        now.forEach((v, i) => { if (v !== old[i]) { g[a ? i * n + u : u * n + i] = v; changed = true; } });
      }
    }
    return g.filter(v => v < 0).length;
  }
  function random(n) {
    for (;;) {
      const h = Math.ceil(n / 2), at = (g, x, y) => x < 0 || y < 0 || x >= n || y >= n ? 0 : g[y * n + x];
      let g = Array(n * n).fill(0);
      for (let y = 0; y < n; y++) for (let x = 0; x < h; x++) g[y * n + x] = g[y * n + n - 1 - x] = Math.random() < .56 ? 1 : 0;
      g = g.map((v, i) => {
        const x = i % n, y = (i / n) | 0, s = at(g, x - 1, y) + at(g, x + 1, y) + at(g, x, y - 1) + at(g, x, y + 1);
        return s >= 3 ? 1 : s <= 1 ? 0 : v;
      });
      const c = clues(g, n), fill = g.reduce((a, b) => a + b, 0) / (n * n);
      if (fill > .42 && fill < .75 && [...c.rows, ...c.cols].every(l => l.length) && !unknowns(g, n)) return g;
    }
  }
  return { runs, row, col, clues, unknowns, random };
})();
// Original pictures: name, size, rows as base-36 bitmasks.
Nono.ART = [["Гриб",10,"3c e6 sf or sf sf 3c 3c 3c 70"],
  ["Сердце",10,"cu sf l9 l9 sf sf e6 70 3c 1c"],
  ["Ёлка",10,"1c 3c 70 3c 70 e6 70 e6 sf 1c"],
  ["Дом",10,"1c 3f 73 e7 sf e6 8i 8i di di"],
  ["Рыбка",10,"1c 3d 71 e7 lb sf e7 71 3d 1c"],
  ["Чашка",10,"40 80 40 sc sf sd sd sf e0 sc"],
  ["Кот",10,"e9 lf p3 sf sf hl hl r3 sf e6"],
  ["Зонт",10,"1c 70 e6 sf sf j9 1c 1c 8g 68"],
  ["Яблоко",10,"o 1c cu sf ov lb sf e6 e6 5o"],
  ["Лодка",10,"w 1c 1k 8s n2 w sf e6 70 8i"],
  ["Утка",10,"68 ds og s0 69 e7 sf sf e6 70"],
  ["Бабочка",15,"180 mdj om7 kab kj7 pa7 cn2 6bg 1kg 6bg bu6 a06 bz2 4uk 35w"],
  ["Сова",15,"iyr ntb pa7 jb7 cqp f4p f4p cqp jb7 oxr iv1 iyl gut cn2 2e0"],
  ["Ракета",15,"3k cg rk rk 1kg 180 180 1kg 1kg 9h6 6bg cn2 b1y 736 8w"],
  ["Снеговик",15,"rk rk 35k sw 11s sw rk e89 bla 35w 39g 35w 4uk 1l4 1kg"],
  ["Краб",15,"9hi jrn lcr orj bbi 5ik 35k 6bg pa7 iyl cn2 iyl hdh 3ys 74i"],
  ["Кактус",15,"cg rk o6 a9b ohb odr p9r cn2 6bg kg rk 6bg 35k 35k 1kg"],
  ["Кит",15,"1z4 45c sl sv 687 cle p9i m4e pa6 pa6 ovw 1ko cmo 69s 16o"],
  ["Воздушный шар",15,"rk 35k 5ik bu6 a92 mw7 mw7 a92 bu6 5ik 2qg 1kg f4 rk rk"],
  ["Чайник",15,"ao ao 35c iyk pa6 cmz buh 4qh 4qh 6bf 6bi 6bg 35c 6bc 6bc"],
  ["Робот",15,"3k cg 3k 6bg 35w 4dw 4dw 35w 3xg 6bg rk pa7 iyl he5 6bg"],
  ["Звезда",15,"3k 3k cg cg rk pa7 cn2 6bg 35k 35k 6bg 6bg 5z0 b2m 6bm"],
  ["Подарок",15,"5jw 6qq 6ki 6bg pa7 pa7 czl pa7 6o2 6o2 6o2 6o2 6o2 6o2 cn2"],
  ["Лиса",20,"gutf jnyf l2j3 g5jx ds1l e1o9 jny3 mh33 mh33 lf4f ju6f hzqr cbox b9q9 8gli 2ubo 2yo vio 2yo clc"],
  ["Замок",20,"pao 18c0 19io qhc eyj9 mc1r mdtr aywu 9nli 9tyu b0e6 b8ji b8ji 9tyu 9r06 b2bi b2bi b2bi mav3 mav3"],
  ["Панда",20,"9tzi m4f3 m4hr lrtr 9tzi 8feu gutf i35f dypl dm1l dypl dwmx cdgx gz9f 5ttu 8lmu 47po b8ji lrsf lrtr"],
  ["Паровоз",20,"4wzk axhb 4ykf 4xl2 4xl2 52bq b18m mh33 mh33 jny7 mh33 mh33 b8jj mh33 dpqm 5hi7 4s0r 5hi7 2h72 mh33"],
  ["Божья коровка",20,"0 6dc 680 clc 69r6 bxsx 8fei 5l30 b7cu 93hi kc13 b7cu mfwf aobi aobi gtml gtml 8e7u bwm9 51c"]];
if (typeof module !== 'undefined') module.exports = Nono;
