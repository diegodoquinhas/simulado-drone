{
/* Lista de cursos d'água em destaque. Para mudar a lista, edite aqui:
   nome = como aparece na página; busca = trecho do nome no OpenStreetMap
   (expressão regular, sem diferença de maiúsculas); agua = true para lago ou represa. */
const SANGAS = [
  { nome: "Sanga das Três Vendas", busca: "Sanga.*Tr[eê]s Vendas" },
  { nome: "Sanga do Passo Fundo (Arco-Íris)", busca: "Passo Fundo|Arco-? ?[ÍI]ris" },
  { nome: "Sanga Funda", busca: "Sanga Funda" },
  { nome: "Canais da Vila Princesa (Germani)", busca: "Princesa|Germani" },
  { nome: "Canal da Acelorbital", busca: "Acelorbital" },
  { nome: "Canal Santa Bárbara", busca: "Canal Santa B[aá]rbara" },
  { nome: "Canal e dique da Castilhos", busca: "Castilhos?" },
  { nome: "Arroio Pelotas", busca: "^Arroio Pelotas$" },
  { nome: "Canal São Gonçalo", busca: "^Canal S[aã]o Gon[cç]alo$" },
  { nome: "Barragem Santa Bárbara", busca: "Santa B[aá]rbara", agua: true }
];
const BB = "-31.86,-52.52,-31.60,-52.14";
const CORES = { 0: "#b71c1c", 10: "#8e24aa", 30: "#f4511e", 60: "#fb8c00", 90: "#fdd835", 120: "#1e88e5" };
const ROTULO = { 0: "Sem aprovação automática", 10: "Até 10 m", 30: "Até 30 m", 60: "Até 60 m", 90: "Até 90 m", 120: "Até 120 m" };
const NIVEIS = [120, 90, 60, 30, 10, 0];
const PONTOS = [
  { nome: "Praça Coronel Pedro Osório", lat: -31.7715, lon: -52.3424, teste: "Pedido a 50 m: aprovação automática." },
  { nome: "Sede da Defesa Civil (Três Vendas)", lat: -31.738536, lon: -52.326394, teste: "Até 30 m: aprovação automática. A 40 m já cai na zona do aeroporto." },
  { nome: "Getúlio Vargas", lat: -31.696631, lon: -52.306733, teste: "\"Não aceito\" em qualquer altura, de 120 m até 5 m." }
];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const km = m => (m / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " km";
const descr = r => r.zona === "quartel" ? "Quartel do 9º BI Mtz: qualquer altura vai para análise manual"
  : r.zona === "bimtz" ? "Área do 9º BI Mtz no SARPAS: voo não liberado (0 m)"
  : r.zona === "presidio" ? "Presídio Regional: voo só até 10 m"
  : r.h === 0 ? "Proibido sem Termo de Coordenação" : "Até " + r.h + " m sem Termo de Coordenação";

const map = L.map("mapa", { scrollWheelZoom: false }).setView([-31.735, -52.33], 12);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

// Faixas de altura pintadas ponto a ponto a partir da regra da ICA 100-40
const Faixas = L.GridLayer.extend({
  createTile(c) {
    const t = document.createElement("canvas"), s = this.getTileSize(), g = t.getContext("2d"), p = 4;
    t.width = s.x; t.height = s.y;
    for (let y = 0; y < s.y; y += p) for (let x = 0; x < s.x; x += p) {
      const q = map.unproject([c.x * s.x + x + p / 2, c.y * s.y + y + p / 2], c.z), h = FRZ.altura(q.lat, q.lng).h;
      if (h === 120) continue;
      g.fillStyle = CORES[h]; g.fillRect(x, y, p, p);
    }
    return t;
  }
});
new Faixas({ opacity: 0.42, maxNativeZoom: 16, minZoom: 9 }).addTo(map);
L.polyline([FRZ.THR07, FRZ.THR25], { color: "#212121", weight: 6 }).addTo(map).bindPopup("Pista 07/25 do aeroporto de Pelotas");

// Presídio e 9º BI Mtz, como aparecem no SARPAS
L.circle(FRZ.PRESIDIO.centro, { radius: FRZ.PRESIDIO.raio, color: "#6a1b9a", weight: 2, fillColor: "#8e24aa", fillOpacity: .35 }).addTo(map)
  .bindPopup("<b>Presídio Regional de Pelotas</b><br>Círculo de 150 m no SARPAS. Voo só até 10 m. Fica também dentro da zona do aeroporto.");
L.polygon(FRZ.QUARTEL, { color: "#4e342e", weight: 2, dashArray: "6 4", fillColor: "#6d4c41", fillOpacity: .35 }).addTo(map)
  .bindPopup("<b>9º BI Mtz (quartel)</b><br>No SARPAS, de 0 a 120 m com análise manual: não sai aprovação automática.");
FRZ.BIMTZ.forEach(p => L.polygon(p, { color: "#4e342e", weight: 2, fillColor: "#b71c1c", fillOpacity: .4 }).addTo(map)
  .bindPopup("<b>Área do 9º BI Mtz</b><br>No SARPAS, de 0 a 0 m: voo não liberado. Validade até 05/2028."));

PONTOS.forEach(p => {
  const r = FRZ.alturaTotal(p.lat, p.lon);
  L.circleMarker([p.lat, p.lon], { radius: 9, color: "#fff", weight: 3, fillColor: "#0f2433", fillOpacity: 1 }).addTo(map)
    .bindPopup(`<b>${esc(p.nome)}</b><br>Teste no SARPAS em 27/12/2026: ${esc(p.teste)}<br>Estimativa do mapa: ${esc(descr(r))}.`);
});

map.on("click", e => {
  const r = FRZ.alturaTotal(e.latlng.lat, e.latlng.lng);
  const onde = r.d === 0 ? "Área marcada no SARPAS (FRZ manual)." : r.h === 120 ? "Fora da zona do aeroporto." : (r.zona === "ZAD" ? "Faixa de aproximação, a " + km(r.d) + " da " + r.ref + "." : "Em volta da pista, a " + km(r.d) + " dela.");
  L.popup().setLatLng(e.latlng).setContent(`<b>${esc(descr(r))}</b><br>${esc(onde)}<br><small>Estimativa. No pedido, vale o SARPAS.</small>`).openOn(map);
});

// Cursos d'água do OpenStreetMap, carregados quando a página abre
const aviso = document.getElementById("sangas-aviso"), lista = document.getElementById("sangas");
const area = el => el.tags && (el.tags.natural === "water" || el.tags.landuse === "reservoir" || el.tags.water);
const linhas = el => el.type === "way" ? [el.geometry || []] : (el.members || []).filter(m => m.geometry).map(m => m.geometry);
function analisa(pts, soma, trechos) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = map.distance([a.lat, a.lon], [b.lat, b.lon]), n = Math.max(1, Math.ceil(d / 20));
    let ini = [a.lat, a.lon];
    for (let k = 0; k < n; k++) {
      const f0 = k / n, f1 = (k + 1) / n, mlat = a.lat + (b.lat - a.lat) * (f0 + f1) / 2, mlon = a.lon + (b.lon - a.lon) * (f0 + f1) / 2;
      const h = FRZ.alturaTotal(mlat, mlon).h, fim = [a.lat + (b.lat - a.lat) * f1, a.lon + (b.lon - a.lon) * f1];
      soma[h] = (soma[h] || 0) + d / n;
      const ult = trechos[trechos.length - 1];
      if (ult && ult.h === h && ult.pts[ult.pts.length - 1] === ini) ult.pts.push(fim);
      else trechos.push({ h, pts: [ini, fim] });
      ini = fim;
    }
  }
}
function desenha(els) {
  const res = SANGAS.map(s => ({ ...s, rx: new RegExp(s.busca, "i"), soma: {}, trechos: [], achou: false }));
  els.forEach(el => {
    const nome = el.tags && el.tags.name; if (!nome) return;
    const ehArea = area(el), item = res.find(s => !!s.agua === !!ehArea && s.rx.test(nome)); if (!item) return;
    item.achou = true; linhas(el).forEach(g => analisa(g, item.soma, item.trechos));
  });
  res.forEach(s => s.trechos.forEach(t => {
    L.polyline(t.pts, { color: "#fff", weight: 9, opacity: .9 }).addTo(map);
    L.polyline(t.pts, { color: CORES[t.h], weight: 5 }).addTo(map).bindPopup(`<b>${esc(s.nome)}</b><br>${esc(ROTULO[t.h])}${t.h ? " sem Termo de Coordenação" : ": precisa de Termo de Coordenação ou análise"}`);
  }));
  lista.innerHTML = res.map(s => {
    if (!s.achou) return `<li><b>${esc(s.nome)}</b><span class="nao">Não achei no OpenStreetMap com esse nome. Precisa conferir.</span></li>`;
    const tot = NIVEIS.reduce((a, h) => a + (s.soma[h] || 0), 0);
    const partes = NIVEIS.filter(h => s.soma[h] > 1).map(h => `<span class="tag" style="--c:${CORES[h]}">${esc(ROTULO[h])}: ${km(s.soma[h])}</span>`).join("");
    const conta = s.agua ? "Contorno da represa" : "Trecho no mapa: " + km(tot);
    return `<li><b>${esc(s.nome)}</b><span class="nao">${conta}</span><span class="tags">${partes}</span></li>`;
  }).join("");
  aviso.textContent = "Cursos d'água: dados do OpenStreetMap. Toque numa linha para ver a altura do trecho.";
}
async function carrega() {
  const CH = "sarpas-sangas-v1";
  try { const c = JSON.parse(localStorage.getItem(CH) || "null"); if (c && Date.now() - c.t < 7 * 864e5) return desenha(c.els); } catch (e) {}
  const rx = SANGAS.filter(s => !s.agua).map(s => s.busca).join("|");
  const q = `[out:json][timeout:60];(way["waterway"]["name"~"${rx}",i](${BB});way["natural"="water"]["name"~"Santa B",i](${BB});relation["natural"="water"]["name"~"Santa B",i](${BB});way["landuse"="reservoir"]["name"~"Santa B",i](${BB}););out geom(${BB});`;
  for (const url of ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]) {
    try {
      const r = await fetch(url, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" } });
      if (!r.ok) continue;
      const els = (await r.json()).elements || [];
      try { localStorage.setItem(CH, JSON.stringify({ t: Date.now(), els })); } catch (e) {}
      return desenha(els);
    } catch (e) {}
  }
  aviso.textContent = "Não consegui carregar os cursos d'água agora. As faixas de altura do aeroporto continuam valendo. Tente abrir de novo mais tarde.";
}
carrega();
}
