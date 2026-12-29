// Serrana (SP). Traçado e nomes das ruas, praças e lugares: OpenStreetMap.
// Dados do mapa © colaboradores do OpenStreetMap, licença ODbL (openstreetmap.org/copyright)
// Cada ponto: latitude e longitude em centésimos de milésimo de grau, contados de -21,19 e -47,61.
const RUAS = `Rua Santa Cruz|1009 1351,1193 1265,1278 1227,1396 1254,1541 1290,1723 1333,1933 1381,2149 1431,2302 1466,2386 1486,2403 1479
Rua Vicente de Paula Lima|982 1220,1101 1166,1214 1115,1272 1097,1352 1119,1423 1134,1512 1156,1643 1186,1818 1228,1974 1265,2173 1310,2326 1344,2417 1365,2457 1373,2484 1379,2547 1385,2625 1388,2696 1374
Rua Paraná|1022 1411,1215 1320,1280 1290,1383 1315,1469 1335,1582 1362,1701 1389,1833 1421
Rua Paraná|1822 1453,1904 1472,2048 1505,2132 1523,2197 1538,2285 1558,2441 1526
Rua Amélio Baricalla|1039 1471,1090 1447,1144 1421,1196 1395,1236 1375,1283 1354,1336 1368,1395 1381,1503 1407,1630 1434,1729 1458
Rua Alberto Ferreira do Nascimento|1133 1526,1232 1480,1257 1467,1314 1479,1427 1506,1543 1531,1662 1559,1717 1570,1764 1573,1818 1579,1866 1585,1929 1585,1972 1591,2007 1608,2017 1617,2038 1628,2108 1644,2172 1658,2199 1659,2236 1640,2270 1637
Rua Alberto Ferreira do Nascimento|1717 1570,1737 1471,1729 1458
Rua Altamira C Oliveira|1090 1447,1123 1520,1133 1526
Rua Moacyr Nogueira do Valle|1144 1421,1179 1504
Rua Mário José do Bem|1196 1395,1232 1480
Rua João Geraldo da Silva|1336 1368,1314 1479
Rua Geralda M de Jesus|1395 1381,1373 1493
Rua Março Antônio Paci|1451 1394,1427 1506
Rua Antônio Honório Ribeiro|1486 1519,1503 1407,1541 1290,1582 1172,1651 971,1668 920,1684 876,1696 862,1732 693,1751 618
Rua J de Martins|1543 1531,1564 1421,1602 1303,1643 1186,1719 962,1727 937,1748 892,1763 818,1785 706,1801 629
Rua J de Martins|1823 633,1831 508
Rua Francisco Cremente de Assis|1607 1547,1630 1434
Rua José Cirilo de Paula|1662 1559,1684 1447
Rua Dez de Abril|1684 1447,1723 1333,1766 1216,1819 1074,1838 1018,1861 921,1872 841,1909 650,1931 519
Rua Sebastião José Fernandes|1630 1434,1645 1376,1665 1319,1707 1201,1768 1018,1790 977,1806 906,1818 830,1854 640,1875 521
Rua Sete de Setembro|1742 1641,1748 1606,1764 1573,1794 1510,1822 1453,1854 1363,1895 1247
Rua Nossa Senhora da Aparecida|1944 1258,1888 1176,1819 1074,1773 1004
Rua Antônio José do Bem|1888 1176,1901 1147,1919 1039,1924 938,1927 860,1929 845,1964 662,1986 531,2001 443,2014 378,2027 313
Rua Duque de Caxias|1866 1585,1904 1472,1933 1381,1974 1265,2006 1172,2040 1069,2059 974
Rua Serafim José do Bem|2017 1617,2037 1565,2048 1505,2065 1412,2086 1289,2122 1092,2140 995,2153 922,2176 798,2186 736,2198 674,2219 556
Rua Serafim do Bem|2219 556,2233 488,2258 353,2266 314,2279 260
Rua Nossa Senhora das Dores|2108 1644,2132 1523,2149 1431,2173 1310,2191 1215,2212 1116,2230 1019,2247 936,2259 874,2271 813,2295 689
Rua Barão do Rio Branco|2172 1658,2184 1599,2197 1538,2216 1446,2238 1324,2258 1230,2277 1133,2296 1036,2313 947,2326 884,2339 823,2353 759,2365 697,2371 630,2373 566
Rua São Pedro|2270 1637,2285 1558,2302 1466,2326 1344,2344 1250,2364 1155,2372 1115
Rua São Pedro|2270 1637,2280 1662,2298 1702,2331 1769,2370 1852,2407 1912,2446 1975,2485 2044,2523 2106
Rua Treze de Maio|2403 1479,2400 1455,2417 1365,2432 1270,2447 1176,2458 1112,2467 1097
Rua dos Estudantes|2550 1165,2467 1097,2414 1047,2312 955
Rua São Sebastião|1781 995,1800 1009,1838 1018,1919 1039,1980 1054,2040 1069,2122 1092,2212 1116,2277 1133,2364 1155,2447 1176,2544 1201,2655 1230
Rua Quinze de Novembro|1901 1147,1953 1159,2006 1172,2103 1194,2191 1215,2258 1230,2344 1250,2432 1270,2529 1294,2584 1308
Rua João Antônio Terçariol|1611 855,1682 873,1748 892,1861 921,1924 938,2059 974,2140 995,2230 1019,2296 1036
Rua Guilherme Galante|2184 1599,2120 1584,2037 1565
Rua José Francisco Marques|2153 922,2247 936,2313 947
Rua Sebastião Terçariol|2164 859,2259 874,2326 884
Rua Francelino Reis|2176 798,2271 813,2339 823
Rua Severino José do Valle|2186 736,2283 749,2353 759,2492 777,2548 783,2611 793,2650 790,2704 776
Rua Adão Adolfo|2029 665,2081 660,2119 661,2198 674,2295 689,2365 697,2543 717,2605 723,2686 715
Rua Sérgio José Dias|1980 1054,1953 1159
Rua José Cavalheiro|2524 1333,2544 1201,2561 1093,2567 1083
Rua José Venâncio|2665 1214,2614 1119,2595 1098,2567 1083,2541 1062,2481 1007,2475 998
Rua Luiz Siodoni|2475 998,2473 985,2495 896,2492 777
Rua Adolfo Bertagnolli|2495 896,2554 907
Rua Moacir Bertagnolli|2541 1062,2545 1043,2554 942,2554 907,2548 783,2543 717,2542 652,2540 584
Rua Antônio José Borin|2438 1370,2459 1359,2524 1333,2585 1314,2610 1299,2629 1275,2655 1230,2665 1214,2700 1156,2737 1086,2776 1015
Rua Nagib Melike Issa|2776 1015,2744 958,2733 940,2669 875,2617 878
Rua Salvador Jaquinta|2696 1374,2629 1275
Rua Augusto Biagi|2593 1387,2585 1314,2597 1215,2614 1119
Rua Dário José Rodrigues|2737 1086,2725 1060,2688 993,2664 972
Rua Benedito Coutinho de Mattos|2700 1156,2684 1128,2628 1027
Rua Antônio Moura|2567 1083,2628 1027,2664 972,2704 910
Rua Antônio Selegato|2628 1027,2624 995,2617 878,2611 793
Rua Sebastião F. do Nascimento|2686 715,2696 721,2704 776,2703 790,2669 875
Rua Venerando Garcia da Costa|2371 630,2542 652
Rua Vitor Girolimoni|2403 1479,2449 1446,2478 1430
Travessa Vítor Girolimoni|2478 1430,2484 1379
Avenida Arsênio Ramos Martins|2403 1479,2441 1526,2471 1560,2535 1647,2576 1694,2606 1707,2655 1705,2706 1700
Avenida Baldílio Biagi|2471 1560,2280 1662,2250 1676,2204 1699,2150 1724,2125 1728,2071 1730,2042 1724,1986 1697,1942 1679,1877 1670,1803 1660,1758 1653,1742 1641
Rua Benedito Francisco dos Reis|2370 1852,2401 1690,2405 1682
Rua José Mateus|2407 1912,2452 1677
Rua Maria Palmeira|2446 1975,2490 1739,2504 1714
Rua Aníbal Chavans dos Santos|2485 2044,2529 1796,2537 1776,2575 1719,2587 1703
Rua Antônio Duarte Nogueira|2405 1682,2419 1675,2452 1677,2486 1687,2504 1714,2537 1776,2573 1836,2605 1893,2624 1921,2634 1933,2671 1970
Rua Luiz Liceras|2573 1836,2565 1873,2528 2082,2523 2106
Rua Marechal Castelo Branco|2504 1714,2535 1647
Rua Lindolfo Marques|2606 1707,2648 1834,2655 1842
Rua Tiradentes|2671 1846,2605 1893
Rua Doutor Placidio Martins de Assis|2655 1842,2671 1846,2707 1854,2734 1862,2766 1869
Rua Hipólito Custódio|2655 1705,2702 1837,2707 1854
Rua Maurílio Biagi|2734 1862,2634 1933
Rua Marechal Deodoro da Fonseca|2706 1700,2766 1869
Rua Piauí|1272 1097,1278 1227,1280 1290,1283 1354
Rua Santa Catarina|998 1290,1169 1208,1275 1166,1332 1178,1409 1195,1506 1219
Rua Rio Grande do Sul|1145 1146,1169 1208,1193 1265,1215 1320,1236 1375
Rua Rio Grande do Norte|1370 1375,1383 1315,1396 1254,1409 1195,1423 1134
Rua Sergipe|1451 1394,1469 1335,1487 1276,1506 1219,1527 1160
Rua Nossa Senhora de Fátima|1512 1156,1532 1093,1554 1026,1580 950,1598 893,1618 835,1630 800
Rua Pedro Batista do Bem|1433 1136,1450 1079,1476 997
Rua Quirino José do Bem|1332 1178,1352 1119,1381 1030,1401 969,1422 905,1440 850,1459 791,1479 732
Rua Juscelino Kubitschek|1275 921,1323 939,1401 969,1476 997,1554 1026
Rua Santiago Urenha|1651 971,1580 950,1422 905,1278 861,1223 836,1168 812,1114 789,1085 775,1074 764
Rua Lázaro Coutinho de Mattos|1598 893,1440 850,1296 806
Rua João Aprígio Barbosa|1618 835,1459 791,1315 749,1302 738,1287 707
Rua Luiz Antônio Mattos|1608 770,1479 732,1451 724,1362 698,1348 691
Rua Ângelo Cavalheiro|1315 749,1296 806,1278 861,1275 921,1272 986,1271 1066,1272 1097
Rua Maria das Dores|1323 939,1300 1008,1282 1063,1272 1083
Travessa São João|1459 1050,1381 1030,1300 1008
Travessa Olavo Bilac|1364 1081,1282 1063
Rua Mário Uzuelli|1272 986,1163 980,1108 979,1052 977,1023 976
Rua Lúcio Uzuelli|1160 1076,1105 1075
Rua Lúcio Uzuelli|1049 1074,997 1074
Rua Geraldo César Paiva Reis|1223 836,1218 983,1214 1115
Rua Doutor Tito de Melo Carvalho|1128 557,1170 738,1168 812,1166 884,1163 980,1160 1076,1158 1140
Rua Capitão Ugolino Borin|1114 789,1111 881,1108 979,1105 1075,1101 1166
Rua Luiz Borin|1058 768,1055 878,1052 977,1049 1074,1046 1191
Rua Godofredo T. Machado|1166 884,1111 881,1055 878,1002 874
Rua Acre|917 507,939 604,980 788,1002 874,1021 959,1023 976,1017 1001
Rua Santo Titoto|1017 1001,984 1017
Rua São Paulo|871 526,891 614,934 801,975 982,984 1017,997 1074,1027 1200
Rua Guanabara|821 527,843 623,886 813,932 1011,982 1220,998 1290,1009 1351,1022 1411,1039 1471
Rua Paraíba|979 999,932 1011
Rua Espírito Santo|968 505,986 593,1015 727,1027 776
Rua Roraima|1012 490,1035 582,1063 714,1074 764
Rua Rondônia|1061 484,1081 569,1124 750,1134 798
Rua Amazonas|886 813,934 801,980 788,1027 776,1074 764,1124 750,1170 738,1226 724,1287 707,1348 691,1420 672,1518 645
Rua Amapá|1268 526,1209 537,1128 557,1081 569,1035 582,986 593,939 604,891 614,843 623
Avenida Estrela do Oriente|1105 473,1061 484,1012 490,968 505,919 510,871 526,821 532
Rua Estrela Guia|1223 836,1226 724,1216 695,1201 653,1182 611,1152 551,1105 473,1056 393,1058 387
Rua Manoel dos Santos|1279 709,1270 673,1259 639,1240 599,1209 537,1107 358
Rua Estrela Matutina|1058 387,1107 358,1158 329,1209 299,1259 267
Rua José Benedito de Mattos|1158 329,1229 456,1268 526,1306 593,1311 594
Rua Doutor Tancredo de Almeida Neves|1209 299,1278 421,1358 562,1420 672,1451 724
Rua Benedito A. Mattos|1325 387,1278 421,1229 456
Rua Valdemar C. Rodarte|1384 545,1358 562,1311 594
Rua José Corrêa Filho|1385 490,1325 387,1259 267
Rua José Custódio Alves|1318 251,1385 372,1432 453
Rua João Scodonho|1385 372,1436 340,1486 309,1536 277,1585 245
Rua Antônio dos Santos|1259 267,1288 250,1318 251,1367 221,1418 188,1467 155,1525 119
Rua Lourenço Vitorino|1367 221,1436 340,1508 468,1558 558
Rua José Pedro Barbosa|1418 188,1486 309,1557 437,1609 527
Rua João Amâncio|1467 155,1536 277,1609 404,1658 494
Avenida Deolinda Rosa|1525 119,1590 243,1663 370,1693 425,1699 438
Rua Orlando Jacob|1663 370,1609 404,1557 437,1508 468,1490 480
Rua Onofre Serafim|1585 245,1640 211,1680 183,1722 157,1764 129,1808 105
Rua Joaquim dos Santos|1640 211,1739 390
Rua Orlando Paulino de Souza|1680 183,1766 331
Rua Domingos Dias Correa|1722 157,1788 272
Rua José de Oliveira Viana|1764 129,1806 204
Rua Argegipolis Marques da Silva|1678 397,1719 397,1739 390,1754 355,1766 331,1788 272,1806 204,1819 136,1808 105
Rua Manoel Parreira|1773 436,1787 412,1820 271,1845 152
Rua Benedito Carlos dos Santos|1779 422,1833 423,1890 430,2001 443,2058 451,2110 461,2233 488
Rua Francisco Zavanella|1833 423,1869 281,1894 169
Rua Domingos Teoro|1876 514,1890 430,1914 291,1932 184
Avenida Leolino Gonçalves de Oliveira|1845 152,1894 169,1932 184,1970 199,2034 222,2098 234,2186 236,2233 240,2279 260,2315 284,2352 331,2375 372,2382 413,2377 490,2373 566
Rua José Damasio Cotrim|1820 271,1869 281,1914 291,2027 313,2081 324
Rua João Pereira de Oliveira|2081 324,2128 327,2171 337,2213 345,2258 353
Rua João S. Pereira|2128 327,2142 235
Rua Benedito A. Pitangui|2171 337,2185 255,2187 236
Rua Salvina do Valle Liceras|2213 345,2232 240
Rua Emílio Carlos Zamarioli|2045 531,2058 451,2071 381,2081 324,2098 234
Rua Francisco M. dos Santos|2071 381,2246 418
Rua Antônio Pinheiro do Prado|2110 461,2099 537
Avenida Deolinda Rosa|1768 500,1831 508,1876 514,1985 525,2045 531,2219 550,2364 565,2373 566,2540 584
Rua Inês Flausino de Almeida Terçariol|1692 605,1751 618,1801 629,1854 640,1909 650,1964 662,1989 667,2029 665
Rua Flávio José do Valle|2081 660,2091 577
Rua Brasilino José do Valle|2132 582,2119 661,2105 755
Rua Minervino Monteiro de Souza|2045 531,2029 665,2027 697,2025 742
Rua Miguel Coimbra|2176 798,2128 790
Rua Antônio Ricardo|1939 793,1982 801
Rua Silvério Luiz da Costa|1763 818,1818 830,1872 841,1928 853,1995 865
Rua Um|1664 675,1685 682,1732 693,1785 706
Rua Pedro Biagi|1776 1000,1719 962,1668 920
Avenida Habibi Jábali|1776 1000,1732 935,1691 875,1632 794,1524 639,1490 592,1472 572
Avenida Gabriel José do Vale|1632 794,1657 698,1692 605,1706 555,1715 518
Rua João Cândido Pereira|1498 598,1558 558,1609 527,1658 494,1682 503,1700 503
Rua Armando Padilha|1609 527,1638 579,1666 628,1675 648
Rua Antônio Leghi|1518 645,1543 638,1587 610,1638 579
Rua Antônio Giotto|1558 558,1587 610,1634 687,1657 698
Avenida Habibi Jábali|1418 457,1449 453,1479 467,1498 498,1497 539,1478 567,1453 582,1420 580,1393 560,1379 518,1385 490,1403 466,1418 457
Rotatória do Chafariz|1699 438,1712 419,1734 412,1757 419,1773 436,1777 458,1774 488,1760 514,1742 524,1719 520,1700 503,1696 470,1699 438`.split('\n').map(l => { const [n, p] = l.split('|'); return [n, p.split(',').map(q => q.split(' ').map(Number))] });
const CORREGO = [[1627,1706],[1717,1652],[1762,1618],[1830,1614],[1877,1625],[1945,1640],[1987,1655],[2042,1682],[2087,1692],[2150,1692],[2204,1679],[2250,1658],[2272,1640]];
const E = .62, A = 11.3 * Math.PI / 180, C = Math.cos(A), S = Math.sin(A);
export const P = (la, lo) => { const x = (lo - 1250) / 1.0729, y = (la - 2050) / 1.0003; return [(x * C - y * S) * E, (x * S + y * C) * E] };
export const NORTE = Math.atan2(-S * -1, C); // para a bússola do mapa pequeno
export const RUA = 9, CAL = 2.4;
export const nos = [], arestas = []; // nó [x,z,[arestas]] · aresta {a,b,n,d,dx,dz}
{
  const segs = []; const reta = p => { if (p.length < 3) return p; let m = 0, k = 0; const a = p[0], b = p[p.length - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let i = 1; i < p.length - 1; i++) { const h = d < 1 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (p[i][1] - a[1]) - (b[1] - a[1]) * (p[i][0] - a[0])) / d; if (h > m) { m = h; k = i } } return m < 1.3 ? [a, b] : [...reta(p.slice(0, k + 1)).slice(0, -1), ...reta(p.slice(k))] };
  RUAS.forEach(([n, p]) => { const q = reta(p.map(v => P(...v))); for (let i = 1; i < q.length; i++) segs.push({ n, a: q[i - 1], b: q[i], c: [] }) });
  const no = p => { let k = nos.findIndex(v => Math.hypot(v[0] - p[0], v[1] - p[1]) < 5.5); if (k < 0) { k = nos.length; nos.push([p[0], p[1], []]) } return k };
  const corta = (s, p) => { const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], t = ((p[0] - s.a[0]) * dx + (p[1] - s.a[1]) * dz) / (dx * dx + dz * dz); return t };
  segs.forEach(s => { s.i = no(s.a); s.j = no(s.b) });
  segs.forEach((s, i) => segs.forEach((o, j) => { if (j <= i) return; const r = [s.b[0] - s.a[0], s.b[1] - s.a[1]], q = [o.b[0] - o.a[0], o.b[1] - o.a[1]], D = r[0] * q[1] - r[1] * q[0]; if (Math.abs(D) < 1e-6) return; const w = [o.a[0] - s.a[0], o.a[1] - s.a[1]], t = (w[0] * q[1] - w[1] * q[0]) / D, u = (w[0] * r[1] - w[1] * r[0]) / D; if (t > -.03 && t < 1.03 && u > -.03 && u < 1.03) no([s.a[0] + r[0] * t, s.a[1] + r[1] * t]) }));
  for (const s of segs) { const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); const c = [[0, s.i], [1, s.j]]; nos.forEach((v, k) => { if (k === s.i || k === s.j) return; const t = corta(s, v); const x = s.a[0] + (s.b[0] - s.a[0]) * t, z = s.a[1] + (s.b[1] - s.a[1]) * t; if (t > 0 && t < 1 && Math.hypot(x - v[0], z - v[1]) < 5) c.push([t, k]) }); c.sort((a, b) => a[0] - b[0]); void L;
    for (let i = 1; i < c.length; i++) { const a = c[i - 1][1], b = c[i][1]; if (a === b || arestas.some(e => e.a === a && e.b === b || e.a === b && e.b === a)) continue; const d = Math.hypot(nos[b][0] - nos[a][0], nos[b][1] - nos[a][1]); if (d < 1) continue; const e = { a, b, n: s.n, d, dx: (nos[b][0] - nos[a][0]) / d, dz: (nos[b][1] - nos[a][1]) / d, i: arestas.length }; arestas.push(e); nos[a][2].push(e); nos[b][2].push(e) } }
}
const pts = t => t.split(',').map(q => P(...q.split(' ').map(Number)));
// Parque Bela Fonte: contorno, lago e pista de caminhada no formato do mapa
export const PARQUE = pts('2020 769,2016 781,2011 793,1999 803,1989 810,1986 835,1975 834,1974 857,2017 862,2026 880,2035 906,2031 933,2052 943,2050 967,2089 975,2112 793,2120 785,2172 791,2175 772,2178 757,2112 770,2094 767,2031 757,2024 755');
export const LAGO = pts('2044 846,2038 840,2032 845,2033 854,2036 867,2042 879,2047 890,2051 901,2057 910,2066 913,2078 910,2083 904,2084 894,2086 882,2086 865,2087 858,2085 852,2081 850,2078 846,2072 844,2069 849,2070 857,2065 861,2059 858,2051 862,2045 860');
export const PISTA = pts('2016 828,2018 852,2024 867,2036 890,2044 910,2055 921,2064 925,2080 923,2091 913,2096 879,2100 838,2104 808,2105 790,2103 780,2090 775,2074 771,2053 766,2039 763,2029 764,2025 771,2022 783,2019 798,2016 828');
export const TRILHAS = [pts('2057 923,2063 936,2066 942,2059 974'), pts('2066 942,2076 932,2079 923'), pts('2103 780,2170 773')];
export const dentroDe = (p, x, z) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d };
const BAIRROS = [['Centro', '2195 1376,2247 954,1902 1385,1844 1059,2481 1152,2379 1062'], ['Jardim Dom Pedro I', '2470 1633,2617 1791,2320 1668,2663 1971'], ['Jardim Cristina', '1281 1151,1071 1312,1082 1055'], ['Vila Cristina', '1594 858,1632 913'], ['Jardim Bela Vista', '996 724,1200 683,1593 1183,1542 1151'], ['Jardim das Rosas', '1974 275,1990 66'], ['Jardim Boa Vista', '1408 618,1289 720,1526 294,1467 621'], ['Jardim Rômulo Montanari', '1608 560,1735 585,1815 523'], ['Parque São José', '1751 68'], ['Dom Camilo', '2651 933']].map(([n, p]) => [n, pts(p)]);
export const bairros = BAIRROS.map(([n, p]) => [n, p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]);
export const bairro = (x, z) => { let m = 1e9, r = ''; for (const [n, p] of BAIRROS) for (const q of p) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < m) { m = d; r = n } } return r };
export const corrego = CORREGO.map(p => P(...p));
const cel = {}, LC = 32, ALC = 50; // índice das ruas por quadrado, para achar a mais perto sem olhar todas
for (const e of arestas) { const a = nos[e.a], b = nos[e.b], f = v => Math.floor(v / LC); for (let i = f(Math.min(a[0], b[0]) - ALC); i <= f(Math.max(a[0], b[0]) + ALC); i++) for (let j = f(Math.min(a[1], b[1]) - ALC); j <= f(Math.max(a[1], b[1]) + ALC); j++) { (cel[i + ',' + j] ??= []).push(e) } }
export const vizinhas = (x, z) => cel[Math.floor(x / LC) + ',' + Math.floor(z / LC)] || arestas;
export const perto = (x, z, filtro) => { let m = [1e9]; for (const e of vizinhas(x, z)) { if (filtro && !filtro(e)) continue; const a = nos[e.a], t = Math.max(0, Math.min(e.d, (x - a[0]) * e.dx + (z - a[1]) * e.dz)), px = a[0] + e.dx * t, pz = a[1] + e.dz * t, d = Math.hypot(px - x, pz - z); if (d < m[0]) m = [d, e, t, px, pz] } return m[1] ? m : [1e9, arestas[0], 0, nos[0][0], nos[0][1]] };
export const caminho = (x, z, X, Z) => { const o = perto(x, z), f = perto(X, Z); if (o[1] === f[1]) return [[o[3], o[4]], [f[3], f[4]]];
  const D = nos.map(() => 1e9), pv = [], v = new Set(); D[o[1].a] = o[2]; D[o[1].b] = o[1].d - o[2];
  for (;;) { let u = -1; for (let i = 0; i < nos.length; i++) if (!v.has(i) && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i; if (u < 0) break; v.add(u); if (v.has(f[1].a) && v.has(f[1].b)) break; for (const e of nos[u][2]) { const w = e.a === u ? e.b : e.a; if (D[u] + e.d < D[w]) { D[w] = D[u] + e.d; pv[w] = u } } }
  let k = D[f[1].a] + f[2] < D[f[1].b] + f[1].d - f[2] ? f[1].a : f[1].b; const r = [[f[3], f[4]]]; while (k !== undefined) { r.unshift([nos[k][0], nos[k][1]]); k = pv[k] } r.unshift([o[3], o[4]]); return r };
export const compr = r => r.reduce((s, p, i) => i ? s + Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]) : 0, 0);
