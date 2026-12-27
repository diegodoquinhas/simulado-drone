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
  root.FRZ = { altura: altura, THR07: THR07, THR25: THR25, xy: xy, ll: ll, ZEA: ZEA, ZAD: ZAD, comprimento: L };
})(typeof window !== "undefined" ? window : globalThis);
