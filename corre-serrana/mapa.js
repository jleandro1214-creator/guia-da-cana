// Centro de Serrana (SP). Traçado e nomes das ruas copiados do OpenStreetMap.
// Dados do mapa © colaboradores do OpenStreetMap, licença ODbL (openstreetmap.org/copyright)
const RUAS = [
['Rua Dez de Abril', [478,268],[560,240],[652,213],[745,182],[830,157],[945,126]],
['Rua Sete de Setembro', [672,332],[763,297],[860,253],[952,212]],
['Rua Antônio José do Bem', [395,357],[500,347],[590,336],[620,331]],
['Rua Duque de Caxias', [448,476],[532,456],[612,430],[688,400],[780,362],[870,326],[955,298]],
['Rua Serafim José do Bem', [205,600],[290,583],[393,562],[465,547],[548,527],[632,509],[705,497],[815,476],[895,468],[935,460],[990,440]],
['Rua Nossa Senhora das Dores', [222,688],[305,670],[408,648],[482,636],[568,615],[650,597],[728,582],[825,562],[910,543],[1013,522]],
['Rua Barão do Rio Branco', [235,745],[318,728],[428,706],[500,693],[584,677],[661,661],[738,645],[840,622],[925,604],[1019,585]],
['Rua São Pedro', [600,757],[680,740],[755,722],[860,698],[945,682],[1010,668]],
['Rua Treze de Maio', [540,838],[610,826],[692,812],[770,800],[874,786]],
['Rua João Antônio Terçariol', [395,357],[420,385],[448,476],[465,547],[482,636],[500,693]],
['Rua São Sebastião', [478,240],[500,347],[515,400],[532,456],[548,527],[568,615],[584,677],[600,757],[610,826]],
['Rua Quinze de Novembro', [590,336],[612,430],[632,509],[650,597],[661,661],[680,740],[692,812]],
['Rua Vicente de Paula Lima', [652,213],[672,332],[688,400],[705,497],[728,582],[738,645],[755,722],[770,800]],
['Rua Santa Cruz', [745,182],[763,297],[780,362],[815,476],[825,562],[840,622],[860,698],[874,786]],
['Rua Paraná', [870,326],[895,468],[910,543],[925,604],[945,682]],
['Rua Guilherme Galante', [935,460],[958,533],[972,594]],
['Rua Alberto Ferreira do Nascimento', [945,126],[952,212],[955,298],[963,400],[990,440],[1013,522],[1019,585],[1010,668]],
['Rua José Francisco Marques', [393,562],[408,648],[428,706]],
['Rua Sebastião Terçariol', [345,572],[360,658],[372,717]],
['Rua Francelino Reis', [205,600],[222,688],[235,745]],
['Rua dos Estudantes', [428,706],[480,768],[540,838]],
['Rua Nossa Senhora da Aparecida', [478,240],[560,292],[620,331],[688,400]],
['Avenida Baldílio Biagi', [1010,668],[985,730],[936,828],[874,786]]];
const CORREGO = [[1085,40],[1040,130],[990,190],[1000,290],[1062,400],[1072,500],[1060,590],[1030,670],[985,770],[930,850],[915,900]];
const E = .62, A = 11.3 * Math.PI / 180, C = Math.cos(A), S = Math.sin(A);
export const P = (x, y) => { x -= 660; y -= 540; return [(x * C - y * S) * E, (x * S + y * C) * E] };
export const NORTE = Math.atan2(-S * -1, C); // para a bússola do mapa pequeno
export const RUA = 9, CAL = 2.4;
export const nos = [], arestas = []; // nó [x,z,[arestas]] · aresta {a,b,n,d,dx,dz}
{
  const segs = []; RUAS.forEach(([n, ...p]) => { const q = p.map(v => P(...v)); for (let i = 1; i < q.length; i++) segs.push({ n, a: q[i - 1], b: q[i], c: [] }) });
  const no = p => { let k = nos.findIndex(v => Math.hypot(v[0] - p[0], v[1] - p[1]) < 5.5); if (k < 0) { k = nos.length; nos.push([p[0], p[1], []]) } return k };
  const corta = (s, p) => { const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], t = ((p[0] - s.a[0]) * dx + (p[1] - s.a[1]) * dz) / (dx * dx + dz * dz); return t };
  segs.forEach(s => { no(s.a); no(s.b) });
  segs.forEach((s, i) => segs.forEach((o, j) => { if (j <= i) return; const r = [s.b[0] - s.a[0], s.b[1] - s.a[1]], q = [o.b[0] - o.a[0], o.b[1] - o.a[1]], D = r[0] * q[1] - r[1] * q[0]; if (Math.abs(D) < 1e-6) return; const w = [o.a[0] - s.a[0], o.a[1] - s.a[1]], t = (w[0] * q[1] - w[1] * q[0]) / D, u = (w[0] * r[1] - w[1] * r[0]) / D; if (t > -.03 && t < 1.03 && u > -.03 && u < 1.03) no([s.a[0] + r[0] * t, s.a[1] + r[1] * t]) }));
  for (const s of segs) { const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); const c = []; nos.forEach((v, k) => { const t = corta(s, v); const x = s.a[0] + (s.b[0] - s.a[0]) * t, z = s.a[1] + (s.b[1] - s.a[1]) * t; if (t > -.05 && t < 1.05 && Math.hypot(x - v[0], z - v[1]) < 5) c.push([t, k]) }); c.sort((a, b) => a[0] - b[0]); void L;
    for (let i = 1; i < c.length; i++) { const a = c[i - 1][1], b = c[i][1]; if (a === b || arestas.some(e => e.a === a && e.b === b || e.a === b && e.b === a)) continue; const d = Math.hypot(nos[b][0] - nos[a][0], nos[b][1] - nos[a][1]); if (d < 1) continue; const e = { a, b, n: s.n, d, dx: (nos[b][0] - nos[a][0]) / d, dz: (nos[b][1] - nos[a][1]) / d, i: arestas.length }; arestas.push(e); nos[a][2].push(e); nos[b][2].push(e) } }
}
export const corrego = CORREGO.map(p => P(...p));
export const perto = (x, z, filtro) => { let m = [1e9]; for (const e of arestas) { if (filtro && !filtro(e)) continue; const a = nos[e.a], t = Math.max(0, Math.min(e.d, (x - a[0]) * e.dx + (z - a[1]) * e.dz)), px = a[0] + e.dx * t, pz = a[1] + e.dz * t, d = Math.hypot(px - x, pz - z); if (d < m[0]) m = [d, e, t, px, pz] } return m };
export const caminho = (x, z, X, Z) => { const o = perto(x, z), f = perto(X, Z); if (o[1] === f[1]) return [[o[3], o[4]], [f[3], f[4]]];
  const D = nos.map(() => 1e9), pv = [], v = new Set(); D[o[1].a] = o[2]; D[o[1].b] = o[1].d - o[2];
  for (;;) { let u = -1; for (let i = 0; i < nos.length; i++) if (!v.has(i) && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i; if (u < 0) break; v.add(u); for (const e of nos[u][2]) { const w = e.a === u ? e.b : e.a; if (D[u] + e.d < D[w]) { D[w] = D[u] + e.d; pv[w] = u } } }
  let k = D[f[1].a] + f[2] < D[f[1].b] + f[1].d - f[2] ? f[1].a : f[1].b; const r = [[f[3], f[4]]]; while (k !== undefined) { r.unshift([nos[k][0], nos[k][1]]); k = pv[k] } r.unshift([o[3], o[4]]); return r };
export const compr = r => r.reduce((s, p, i) => i ? s + Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]) : 0, 0);
