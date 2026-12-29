// Rodovias da região de Ribeirão Preto. Traçado, nomes e números: © colaboradores do OpenStreetMap (ODbL), rotas via OSRM.
// Distâncias encurtadas 6 vezes: 1 km de verdade vira 167 m no jogo.
export const ENC = 6;
const LON = -47.55, LAT = -21.19, KX = 111320 * Math.cos(LAT * Math.PI / 180) / ENC, KZ = 110700 / ENC;
export const P = (lo, la) => [(-lo / 1e4 - LON) * KX, (la / 1e4 + LAT) * KZ]; // lon e lat escritos sem sinal e sem vírgula
// cidade: raio no jogo, prédios (0 a 1)
export const NOS = {
  rp: { n: 'Ribeirão Preto', p: [477866, 211836], r: 400, pr: .5 }, ser: { n: 'Serrana', p: [476050, 212030], r: 170, pr: .06 }, caj: { n: 'Cajuru', p: [473085, 212705], r: 165, pr: .04 }, alt: { n: 'Altinópolis', p: [473702, 210264], r: 150, pr: .04 }, bat: { n: 'Batatais', p: [475905, 208935], r: 215, pr: .12 },
  bro: { n: 'Brodowski', p: [476556, 209928], r: 155, pr: .04 }, jar: { n: 'Jardinópolis', p: [477640, 210180], r: 170, pr: .05 }, cra: { n: 'Cravinhos', p: [477265, 213357], r: 165, pr: .05 }, sim: { n: 'São Simão', p: [475510, 214768], r: 135, pr: .02 }, srv: { n: 'Santa Rosa de Viterbo', p: [473625, 214750], r: 155, pr: .04 },
  saz: { n: 'Serra Azul', p: [475660, 213110], r: 125, pr: .02 }, ale: { n: 'Santo Antônio da Alegria', p: [471510, 210870], r: 115, pr: 0 },
  t1: { p: [473073, 210260] }, t2: { p: [471814, 210281] }, t3: { p: [472964, 211654] }, t4: { p: [475149, 212731] }, t5: { p: [475794, 214597] }, t6: { p: [476418, 214684] }, t8: { p: [478242, 210514] }, rs: { p: [477583, 212068] }, rn: { p: [477762, 211192] } };
const R333 = ['SP-333', 'Rodovia Abrão Assed'], R330 = ['SP-330', 'Rodovia Anhanguera'], R334 = ['SP-334', 'Rodovia Cândido Portinari'], R351 = ['SP-351', 'Rodovia Altino Arantes'], R338 = ['SP-338', 'Rodovia Joaquim Ferreira'], R253 = ['SP-253', 'Rodovia Conde Francisco Matarazzo Júnior'];
// de, para, rodovia, tipo (2 dupla, 1 simples, 0 terra), limite, pontos do meio
export const VIAS = [
  ['rp', 'rs', ['', 'Avenida de acesso a Ribeirão'], 2, 70, '477840 211881,477603 212049'],
  ['rs', 'ser', R333, 2, 100, '477560 212062,476739 212082,476295 212046,476127 212002'],
  ['ser', 't4', R333, 2, 100, '475934 212074,475841 212109,475693 212137,475652 212233,475356 212471'],
  ['t4', 'caj', R333, 1, 100, '475000 212902,474947 212933,474315 212874,474022 212950,473699 212953,473125 212674'],
  ['caj', 't3', R338, 1, 80, '472927 212584,472836 212079'],
  ['t3', 't1', R338, 1, 80, '473062 211445,473145 210985,473151 210577,473076 210381'],
  ['t1', 'alt', R351, 1, 80, '473140 210179,473187 210159,473584 210169'],
  ['alt', 'bat', R351, 1, 100, '473764 210228,473846 210155,474862 209801,475269 209547,475832 209160,475816 209033,475840 208981'],
  ['bat', 'bro', R334, 2, 110, '475944 208953,475992 209013,476065 208999,476188 209075,476210 209140'],
  ['bro', 'rn', R334, 2, 110, '476718 210308,476763 210465,476798 210516,476842 210546,476961 210594,477243 210810,477649 211011,477701 211073'],
  ['rn', 't8', R330, 2, 110, '478034 210804,478190 210611'],
  ['t8', 'jar', ['', 'Acesso a Jardinópolis'], 1, 80, '478205 210480,477775 210280,477693 210257'],
  ['rs', 'rn', R330, 2, 90, '477561 211628,477583 211482,477652 211335'],
  ['rs', 'cra', R330, 2, 110, '477586 212106,477595 212343,477544 212577,477560 212711,477289 213293'],
  ['cra', 't6', R330, 2, 110, '477243 213458,477242 213542,477223 213591,476971 213904,476751 214014,476569 214241,476527 214325'],
  ['t6', 't5', R253, 1, 80, '476401 214668,475863 214570'],
  ['t5', 'sim', R253, 1, 80, ''],
  ['sim', 'srv', R253, 1, 80, '475391 214901,475352 214928,474909 215004,474336 214891,473730 214919,473702 214912,473625 214830'],
  ['srv', 'caj', ['Vicinal', 'Vicinal Claudinete Luiz Zurlo'], 1, 60, '473598 214666,473450 214610,473351 214549,473282 214446,473257 214319,473265 214255,473188 214036,473182 213974,473358 213742,473359 213709,473328 213664,473381 213561,473331 213526,473332 213461,473280 213427,473254 213379,473270 213334,473309 213299,473319 213253,473228 213172,473140 213018,473066 212930,473030 212790'],
  ['t4', 'saz', ['SPA 024/333', 'Rodovia Virgílio Gomes'], 1, 80, '475620 213086'],
  ['saz', 't5', ['Vicinal', 'Vicinal Cap. José Luís de Oliveira e Silva'], 1, 60, '475647 213140,475697 213220,475713 213276,475712 213346,475786 213396,475909 213562,475938 213639,476068 213813,476036 213861,476018 213954,475962 214011,475870 214169,475859 214313,475817 214473,475736 214540'],
  ['cra', 'saz', ['SAL-347', 'Vicinal Cravinhos a Serra Azul'], 1, 60, '477160 213295,477101 213283,477047 213237,477002 213237,476875 213190,476847 213168,476826 213131,476747 213072,476719 213005,476665 213006,476670 213050,476624 213053,476563 213042,476527 213071,476483 213120,476260 213281,476029 213256,475931 213221,475876 213166,475797 213140,475716 213099'],
  ['t1', 't2', R351, 1, 100, '472982 210294,472628 210280,472515 210227,471928 210289'],
  ['t2', 'ale', ['SPA 003/351', 'Rodovia Prefeito Fioravante Belutti'], 1, 80, '471723 210716,471682 210754,471520 210810'],
  ['ale', 't3', ['CAJ-317', 'Estrada Municipal Amaury Custódio da Silva'], 0, 50, '471534 210897,471554 210972,471678 210991,471740 210982,471800 211000,471842 211036,471890 211050,471987 211131,472078 211172,472254 211221,472288 211243,472333 211310,472608 211352,472654 211394,472722 211417,472815 211473,472872 211553,472940 211560']];
for (const k in NOS) { const n = NOS[k]; n.k = k;[n.x, n.z] = P(...n.p); n.v = [] }
// largura de meia pista até o acostamento
export const MEIA = [4.2, 5.9, 13.2], FAIXAS = [[1.9], [1.85], [4.9, 8.6]];
export const PASSO = 6;
export const vias = VIAS.map(([a, b, r, tipo, lim, m], i) => {
  const A = NOS[a], B = NOS[b], p = [[A.x, A.z], ...m.split(',').filter(Boolean).map(t => P(...t.split(' ').map(Number))), [B.x, B.z]], c = [];
  // arredonda as quinas
  const add = (x, z) => { const u = c[c.length - 1]; if (!u || Math.hypot(u[0] - x, u[1] - z) > .5) c.push([x, z]) }; add(...p[0]);
  for (let k = 1; k < p.length - 1; k++) { const [q, o, t] = [p[k - 1], p[k], p[k + 1]], d1 = Math.hypot(o[0] - q[0], o[1] - q[1]), d2 = Math.hypot(t[0] - o[0], t[1] - o[1]), e1 = Math.min(d1 * .49, 260), e2 = Math.min(d2 * .49, 260), s = [o[0] + (q[0] - o[0]) * e1 / d1, o[1] + (q[1] - o[1]) * e1 / d1], f = [o[0] + (t[0] - o[0]) * e2 / d2, o[1] + (t[1] - o[1]) * e2 / d2], n = Math.max(4, Math.ceil((e1 + e2) / 9)); for (let j = 0; j <= n; j++) { const u = j / n, v = 1 - u; add(s[0] * v * v + o[0] * 2 * u * v + f[0] * u * u, s[1] * v * v + o[1] * 2 * u * v + f[1] * u * u) } } add(...p[p.length - 1]);
  // reparte em passos iguais
  let T = 0; const ac = c.map((q, i) => T += i ? Math.hypot(q[0] - c[i - 1][0], q[1] - c[i - 1][1]) : 0), n = Math.max(2, Math.round(T / PASSO)), h = T / n, pt = []; let j = 1; for (let k = 0; k <= n; k++) { const s = k * h; while (j < c.length - 1 && ac[j] < s) j++; const u = (s - ac[j - 1]) / (ac[j] - ac[j - 1] || 1); pt.push([c[j - 1][0] + (c[j][0] - c[j - 1][0]) * u, c[j - 1][1] + (c[j][1] - c[j - 1][1]) * u]) }
  pt.forEach((q, k) => { const a = pt[Math.max(0, k - 1)], b = pt[Math.min(n, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); q[2] = (b[0] - a[0]) / d; q[3] = (b[1] - a[1]) / d });
  const v = { i, a: A, b: B, ref: r[0], nome: r[1], tipo, lim, pt, L: T, h }; A.v.push(v); B.v.push(v); return v });
export const cidades = Object.values(NOS).filter(n => n.n);
// ---------- buscas
const CEL = 48, cel = new Map(), ch = (x, z) => Math.floor(x / CEL) * 100003 + Math.floor(z / CEL); for (const v of vias) v.pt.forEach((q, k) => { const c = ch(q[0], q[1]); if (!cel.has(c)) cel.set(c, []); cel.get(c).push([v, k]) });
// estrada mais perto: { v, s (distância desde a), lado (+ à direita de quem vai de a para b), d, tx, tz, x, z }
export const perto = (x, z, raio = 1, filtro) => { let m = null, D = 1e9; for (let i = -raio; i <= raio; i++) for (let j = -raio; j <= raio; j++) { const L = cel.get(ch(x + i * CEL, z + j * CEL)); if (L) for (const c of L) { if (filtro && !filtro(c[0])) continue; const q = c[0].pt[c[1]], d = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (d < D) { D = d; m = c } } } if (!m) return null; const [v, k] = m, q = v.pt[k], u = (x - q[0]) * q[2] + (z - q[1]) * q[3], lado = -(x - q[0]) * q[3] + (z - q[1]) * q[2]; return { v, s: Math.max(0, Math.min(v.L, k * v.h + u)), lado, d: Math.abs(u) > v.h ? Math.sqrt(D) : Math.abs(lado), tx: q[2], tz: q[3], x: q[0], z: q[1] } };
export const emVia = (v, s) => { const f = Math.max(0, Math.min(v.pt.length - 1.001, s / v.h)), k = Math.floor(f), u = f - k, a = v.pt[k], b = v.pt[k + 1]; let tx = a[2] + (b[2] - a[2]) * u, tz = a[3] + (b[3] - a[3]) * u; const l = Math.hypot(tx, tz) || 1; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, tx / l, tz / l] };
// caminho entre cidades: lista de { v, ida }
export const rota = (de, para) => { const D = new Map([[de, 0]]), pv = new Map(), F = new Set(); for (;;) { let u = null; for (const [n, d] of D) if (!F.has(n) && (!u || d < D.get(u))) u = n; if (!u || u === para) break; F.add(u); for (const v of u.v) { const w = v.a === u ? v.b : v.a, d = D.get(u) + v.L * [1.8, 1.25, 1][v.tipo]; if (d < (D.get(w) ?? 1e9)) { D.set(w, d); pv.set(w, v) } } } const r = []; let k = para; while (k !== de) { const v = pv.get(k); if (!v) return []; r.unshift({ v, ida: v.b === k }); k = v.b === k ? v.a : v.b } return r };
export const altura = (x, z) => 8 * Math.sin(x / 330 + 1) * Math.cos(z / 290) + 4 * Math.sin((x + z * .6) / 175) + 3 * Math.cos((z - x * .4) / 140);
