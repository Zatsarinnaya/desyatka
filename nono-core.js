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
  // Grid after pure line logic; -1 marks cells that logic alone cannot settle.
  function deduce(sol, n) {
    const c = clues(sol, n), g = Array(n * n).fill(-1);
    for (let changed = true; changed;) {
      changed = false;
      for (let a = 0; a < 2; a++) for (let u = 0; u < n; u++) {
        const old = a ? col(g, n, u) : row(g, n, u), now = solveLine(old, a ? c.cols[u] : c.rows[u]);
        now.forEach((v, i) => { if (v !== old[i]) { g[a ? i * n + u : u * n + i] = v; changed = true; } });
      }
    }
    return g;
  }
  // 0 = solvable without guessing, so the solution is unique.
  const unknowns = (sol, n) => deduce(sol, n).filter(v => v < 0).length;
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
  return { runs, row, col, clues, deduce, unknowns, random };
})();
// Original pictures: name, size, rows as base-36 bitmasks.
Nono.ART = [
  ["Гриб", 10, "3c e6 sf or sf sf 3c 3c 3c 70"],
  ["Сердце", 10, "cu sf l9 l9 sf sf e6 70 3c 1c"],
  ["Ёлка", 10, "1c 3c 70 3c 70 e6 70 e6 sf 1c"],
  ["Дом", 10, "1c 3f 73 e7 sf e6 8i 8i di di"],
  ["Рыбка", 10, "1c 3d 71 e7 lb sf e7 71 3d 1c"],
  ["Чашка", 10, "40 80 40 sc sf sd sd sf e0 sc"],
  ["Кот", 10, "e9 lf p3 sf sf hl hl r3 sf e6"],
  ["Зонт", 10, "1c 70 e6 sf sf j9 1c 1c 8g 68"],
  ["Яблоко", 10, "o 1c cu sf ov lb sf e6 e6 5o"],
  ["Лодка", 10, "w 1c 1k 8s n2 w sf e6 70 8i"],
  ["Утка", 10, "68 ds og s0 69 e7 sf sf e6 70"],
  ["Бабочка", 15, "180 mdj om7 kab kj7 pa7 cn2 6bg 1kg 6bg bu6 a06 bz2 4uk 35w"],
  ["Сова", 15, "iyr ntb pa7 jb7 cqp f4p f4p cqp jb7 oxr iv1 iyl gut cn2 2e0"],
  ["Ракета", 15, "3k cg rk rk 1kg 180 180 1kg 1kg 9h6 6bg cn2 b1y 736 8w"],
  ["Снеговик", 15, "rk rk 35k sw 11s sw rk e89 bla 35w 39g 35w 4uk 1l4 1kg"],
  ["Краб", 15, "9hi jrn lcr orj bbi 5ik 35k 6bg pa7 iyl cn2 iyl hdh 3ys 74i"],
  ["Кактус", 15, "cg rk o6 a9b ohb odr p9r cn2 6bg kg rk 6bg 35k 35k 1kg"],
  ["Кит", 15, "1z4 45c sl sv 687 cle p9i m4e pa6 pa6 ovw 1ko cmo 69s 16o"],
  ["Воздушный шар", 15, "rk 35k 5ik bu6 a92 mw7 mw7 a92 bu6 5ik 2qg 1kg f4 rk rk"],
  ["Чайник", 15, "ao ao 35c iyk pa6 cmz buh 4qh 4qh 6bf 6bi 6bg 35c 6bc 6bc"],
  ["Робот", 15, "3k cg 3k 6bg 35w 4dw 4dw 35w 3xg 6bg rk pa7 iyl he5 6bg"],
  ["Звезда", 15, "3k 3k cg cg rk pa7 cn2 6bg 35k 35k 6bg 6bg 5z0 b2m 6bm"],
  ["Подарок", 15, "5jw 6qq 6ki 6bg pa7 pa7 czl pa7 6o2 6o2 6o2 6o2 6o2 6o2 cn2"],
  ["Лиса", 20, "gutf jnyf l2j3 g5jx ds1l e1o9 jny3 mh33 mh33 lf4f ju6f hzqr cbox b9q9 8gli 2ubo 2yo vio 2yo clc"],
  ["Замок", 20, "pao 18c0 19io qhc eyj9 mc1r mdtr aywu 9nli 9tyu b0e6 b8ji b8ji 9tyu 9r06 b2bi b2bi b2bi mav3 mav3"],
  ["Панда", 20, "9tzi m4f3 m4hr lrtr 9tzi 8feu gutf i35f dypl dm1l dypl dwmx cdgx gz9f 5ttu 8lmu 47po b8ji lrsf lrtr"],
  ["Паровоз", 20, "4wzk axhb 4ykf 4xl2 4xl2 52bq b18m mh33 mh33 jny7 mh33 mh33 b8jj mh33 dpqm 5hi7 4s0r 5hi7 2h72 mh33"],
  ["Божья коровка", 20, "0 6dc 680 clc 69r6 bxsx 8fei 5l30 b7cu 93hi kc13 b7cu mfwf aobi aobi gtml gtml 8e7u bwm9 51c"],
  ["Черепаха", 20, "0 0 0 0 2rk p6o 18lc 2mlq 59j3 59j3 59j3 59j2 b8jc b8jc 2t40 2msg 2go0 0 0 0"],
  ["Арбуз", 20, "0 0 0 0 0 0 mh33 8feu 9tyu 9tyu 4wz0 4vsc 59lo 2mrc 18c0 p9c clc 0 0 0"],
  ["Кувшин", 20, "0 cjk 6ao 6bg 64k 64k cjo p9g 1ekc 1ek0 0 2t4g 2t4g k80 uc0 1ejk p9c clc clc 0"],
  ["Пингвин", 20, "0 680 clc atc nhc p9c 1ek0 1ek0 18c0 2gjc 59oc 59oc 9hdi 9hdi 11yo j1c 6dc 9mo 1ek0 o2o"],
  ["Слон", 25, "0 0 0 0 1651c 2gubk 4uvog 9r5yo 7yjug 9tz3s 9tz3w 9tz3w 9r5z2 ju9ry hmwoq hmwop hk3js 7ki60 7ki60 9fqew 9fqew 1y1dk 2gl4 0 0"],
  ["Маяк", 25, "35s b28 f02kj ju933 jwz5r ju5xb hk3d3 1e68 1e68 1e68 1e68 0 0 1e68 2sxs 2sxs 0 0 0 2sxs 2ps0 5j0g 2hwc8 4zsos 4zsos"],
  ["Мельница", 25, "0 1d5vs 25994 188xc m4jc aw3g 5gc0 2qqo 1eio p6o 2ps0 b85c mgow 18xz4 2hw5c 4zslc 2f000 10iqo pa7k 5m68 5b40 5b40 5b40 5b40 9zldq"],
  ["Автомобиль", 25, "0 0 0 0 0 0 2sxs 5m68 4ayo 8ips 8im8 gy1s 9zldq jz6ri eze2l it1jj iottj jyhh7 704gq 1zna0 16580 guw0 0 0 0"],
  ["Самолёт", 25, "35s 35s b28 7wg b28 b28 b28 b28 b28 ohs 2sxs 5m68 mh28 2hwc8 4zsos 9yi9q 9dfdq b28 b28 b28 ohs 1e68 5m68 5b40 0"],
  ["Гитара", 25, "1g u v u 1r 2p 1q8 cjk 1edc 1edc b8g0 18y2o 2go00 4x2io 9wv7k 9yccg 9zklc 9oc1s 9tybk 9wrgg 4zr40 2ht6o 18ruo aj9c 0"],
  ["Осьминог", 25, "b28 1e68 5m68 5m68 b8hs b8hs mh28 jz6o kcm8 jz6o b8hs b8hs 5dhc 7sudj 9zldq 4zsos 26km0 9iow hy00 9v2bi 9pg72 24g0 4xog lskg guw0"],
  ["Кролик", 25, "24g0 5b40 5b40 36o0 36o0 36o0 36o0 3hq8 5m68 5m68 b8hs a668 a5eo mh28 b5c0 b8hs 5m68 2sxs b8hs mh28 189o0 2gi60 9ubk lskg 18n3k"],
  ["Торт", 25, "35s b28 4b5s 4800 35s 4b5s 4b5s 4b5s 4b5s 18y5s mh28 8ips 10dv4 18y5s mh28 4zsos 9zldq 4r9z0 vphs 9celq 9zldq 9zldq 9zldq jz6rj 0"],
  ["Лебедь", 25, "0 1651c 2598g 4z3eo 9yw3k lrsw 4wzk 4wzk 4wzk 9tz7 jnz3 1654u 1416m 1650m 18vby mh30 maqm mata mh32 b8jg 5m9o 2t4g p8g 9ws8w pa6"],
  ["Велосипед", 30, "0 0 0 0 0 0 1hc 2f400 2f400 gw00 b85c jqps jqww 60gg0 27itbs 3y5hum 6phpja 4jur9e de9gar dlg283 dgrcjn 4g2rk3 6nyq6e 7s5jwu 4aiif0 12pfqo 0 hra0hr 0 0"],
  ["Парусник", 30, "0 1czk 1ds0 2ghs 59mo 5j40 b5ds mfi8 mgao 18xds 2hvy8 20v0g 3wadc 9zla8 9zlc0 jz0e8 13y774 13ydio 27wr20 11xc 11xc 4fti4c 4fti4c 2609a0 13ydio 13ydio jz6qo 3wxs1k duypjj 0"],
  ["Жираф", 30, "b8jk 2t4w0 42328 13rcow 25dg5c 4fl2ps 8vhdz4 4fqozk 2f37k 1zmyo 17jls 188w0 18lj4 hwqo b8g0 b7c0 5240 53aw 5m48 2rec 2rjq 2t4i 2dh3 2dgy 2dgw 2dgw 2dgw 2dgw 2dgw 0"],
  ["Лев", 30, "0 flug0 13ydiw 1sxcwo 1sxcwo 27wr20 13sueo 27ftvc 4f70n0 4ekjr0 4dbloc 7z0nri 8q3e0u 8qby66 8q3h6m 8qn7i6 6slkli 4ajkce 4d1gn0 4d0epo 21e188 1x81co 13hgc0 jnzs0 9txhc 4u4qo 2hw5c b6yo 0 0"],
  ["Динозавр", 30, "0 0 0 25eups 8l0xs0 811r0g 8v0j5s 9dgxs 26ty4g jlog0 9y4u8 4zqww 2hw5c 2hw5s 4zpgw 9zab4 9vai8 9vdo0 jz20g 4zny4 4zsou 2hwcf 18xz3 16gxr 13hfr 13hfk 13hfk 2cykg 4uuww 0"],
  ["Вертолёт", 30, "0 0 0 0 0 8vn01s 8vn01s gutc gutg jnye 4zg1z iq5fz kxk49 1ovz7h 3ctgcf 3cz5ry 4fti3m 4fthxf 27wq9s 27wq9s 13yby8 9zf28 4yqrk 2i8zk 6q8i68 4fthq8 27wqo0 0 0 0"],
  ["Роза", 30, "0 5j40 mgao 16ayo 29c00 25ls0 4mydc 3e000 3cy2o 421s0 44qyo 24000 20yyo 2derk 2hvk0 b6yo 2mtc 2iy9s 4ellvk 4f835c 1sn6rg 102zfk jgm8o 9v3w0 15v4 1528 11xc 11xc 11xc 11xc"],
  ["Дом с садом", 30, "1y8 1k0 2rk 0 h4ao 17t34 2hgjk 4zpj4 9fu9s jffqw 13eo70 4fthj2 27wrsu 13ycan 13yccf x34dv xplhb yw34u x1plq 13yc58 13yc1k 13ybzk kl9o0 kl9o0 13ybzk 13ybzk 13ybzk 27wqbc hra0hr 0"],
  ["Филин на ветке", 30, "0 4zsqo 7hp6o 9io5c 9zlc0 9twow 8rphc 7zoao 8icao 8o05c 7zoao 8qnk0 9hm80 9zlc0 9zlc0 9yjeo 9u280 9oedc 9oc04 4dcav 4dcau 26mti 26p6s 13eoc b6zc hra0hr hra0hr hra0hr jz6rk tys5c"]];
if (typeof module !== 'undefined') module.exports = Nono;
