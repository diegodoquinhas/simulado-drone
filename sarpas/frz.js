/* Zona de Restrição de Voo (FRZ) do aeroporto de Pelotas (SBPK), estimada pela
   Figura 2 da ICA 100-40 (coluna "operação padrão"). Estimativa para estudo:
   no pedido, vale sempre o resultado do SARPAS. */
(function (root) {
  // Cabeceiras da pista 07/25, Portaria ANAC nº 3.710/SIA (AD 2.12)
  var THR07 = [-31.721169, -52.333650]; // 31°43'16,21"S 052°20'01,14"W
  var THR25 = [-31.711675, -52.319789]; // 31°42'42,03"S 052°19'11,24"W
  var LAT0 = (THR07[0] + THR25[0]) / 2, LON0 = (THR07[1] + THR25[1]) / 2;
  var KX = 111320 * Math.cos(LAT0 * Math.PI / 180), KY = 110574;
  function xy(lat, lon) { return [(lon - LON0) * KX, (lat - LAT0) * KY]; }
  function ll(x, y) { return [LAT0 + y / KY, LON0 + x / KX]; }
  var A = xy(THR07[0], THR07[1]), B = xy(THR25[0], THR25[1]);
  var L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  var U = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
  var COS20 = Math.cos(20 * Math.PI / 180);
  // [distância em metros, altura liberada em metros]
  var ZEA = [[1740, 0], [2350, 30], [2960, 60], [3570, 90]];
  var ZAD = [[3550, 0], [4480, 30], [5400, 60], [6320, 90]];
  function band(t, d) { for (var i = 0; i < t.length; i++) if (d < t[i][0]) return t[i][1]; return 120; }
  // Altura máxima (m) sem Termo de Coordenação e qual zona: {h, zona, d}
  function altura(lat, lon) {
    var p = xy(lat, lon);
    var ends = [[A, [-U[0], -U[1]], "cabeceira 07"], [B, U, "cabeceira 25"]];
    for (var i = 0; i < 2; i++) {
      var e = ends[i], vx = p[0] - e[0][0], vy = p[1] - e[0][1], r = Math.hypot(vx, vy);
      if (r > 0 && (vx * e[1][0] + vy * e[1][1]) / r >= COS20)
        return { h: band(ZAD, r), zona: "ZAD", d: r, ref: e[2] };
    }
    var t = Math.max(0, Math.min(L, (p[0] - A[0]) * U[0] + (p[1] - A[1]) * U[1]));
    var d = Math.hypot(p[0] - (A[0] + U[0] * t), p[1] - (A[1] + U[1] * t));
    return { h: band(ZEA, d), zona: "ZEA", d: d, ref: "pista" };
  }
  // Áreas marcadas à mão no SARPAS (FRZ manual), lidas no sistema em 27/12/2026
  var QUARTEL = [[-31.759158,-52.364733],[-31.759350,-52.364128],[-31.758214,-52.363361],[-31.757086,-52.362642],[-31.755481,-52.361528],[-31.755178,-52.361783],[-31.755003,-52.362028],[-31.754853,-52.362333],[-31.754481,-52.363331],[-31.755386,-52.363747],[-31.756931,-52.364433],[-31.758047,-52.364936],[-31.758947,-52.365336]];
  var BIMTZ = [
    [[-31.761286,-52.361358],[-31.765658,-52.363147],[-31.765747,-52.362664],[-31.761494,-52.360961]],
    [[-31.756450,-52.385225],[-31.756675,-52.384764],[-31.759494,-52.385447],[-31.759392,-52.386069]],
    [[-31.759417,-52.386067],[-31.759639,-52.384931],[-31.764864,-52.386153],[-31.764161,-52.388842],[-31.762853,-52.391119],[-31.759611,-52.391033],[-31.760533,-52.386547]],
    [[-31.763603,-52.391178],[-31.764725,-52.389347],[-31.765431,-52.386158],[-31.775286,-52.388781],[-31.774022,-52.389750],[-31.774458,-52.391183],[-31.773103,-52.391167],[-31.771325,-52.393072],[-31.771972,-52.393950],[-31.770133,-52.395072],[-31.767667,-52.395986],[-31.766444,-52.396744],[-31.764775,-52.391217]]];
  var PRESIDIO = { centro: [-31.731281, -52.329142], raio: 150 };
  function dentro(lat, lon, pol) {
    var c = false;
    for (var i = 0, j = pol.length - 1; i < pol.length; j = i++) {
      var yi = pol[i][0], xi = pol[i][1], yj = pol[j][0], xj = pol[j][1];
      if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // Altura considerando também presídio e 9º BI Mtz (vale o menor limite)
  function alturaTotal(lat, lon) {
    var r = altura(lat, lon), m = [];
    var p = xy(lat, lon), q = xy(PRESIDIO.centro[0], PRESIDIO.centro[1]);
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) <= PRESIDIO.raio) m.push({ h: 10, zona: "presidio" });
    if (dentro(lat, lon, QUARTEL)) m.push({ h: 0, zona: "quartel" });
    for (var i = 0; i < BIMTZ.length; i++) if (dentro(lat, lon, BIMTZ[i])) m.push({ h: 0, zona: "bimtz" });
    for (var k = 0; k < m.length; k++) if (m[k].h < r.h) r = { h: m[k].h, zona: m[k].zona, d: 0, ref: "" };
    return r;
  }
  root.FRZ = { altura: altura, alturaTotal: alturaTotal, QUARTEL: QUARTEL, BIMTZ: BIMTZ, PRESIDIO: PRESIDIO, THR07: THR07, THR25: THR25, xy: xy, ll: ll, ZEA: ZEA, ZAD: ZAD, comprimento: L };
})(typeof window !== "undefined" ? window : globalThis);
