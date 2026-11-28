const NOM = "https://nominatim.openstreetmap.org/search";
const sel = {from: null, to: null};
const $ = id => document.getElementById(id);

function setup(key) {
  const input = $(key), list = $(key + "-list");
  let timer, seq = 0;
  input.addEventListener("input", () => {
    sel[key] = null; input.classList.remove("ok"); update();
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) { list.innerHTML = ""; return; }
    timer = setTimeout(() => search(q, ++seq), 700);
  });
  async function search(q, id) {
    try {
      const r = await fetch(`${NOM}?format=jsonv2&limit=6&accept-language=ko&q=${encodeURIComponent(q)}`);
      const data = await r.json();
      if (id !== seq) return;
      list.innerHTML = "";
      if (!data.length) { list.innerHTML = '<li class="err">검색 결과 없음</li>'; return; }
      data.forEach(p => {
        const li = document.createElement("li");
        li.textContent = p.display_name;
        li.onclick = () => {
          sel[key] = {lat: p.lat, lon: p.lon, name: p.display_name};
          input.value = p.display_name; input.classList.add("ok");
          list.innerHTML = ""; update();
        };
        list.appendChild(li);
      });
    } catch { list.innerHTML = '<li class="err">검색 실패</li>'; }
  }
  document.addEventListener("click", e => { if (!e.target.closest(".field")) list.innerHTML = ""; });
}
setup("from"); setup("to");
function update() { $("go").disabled = !(sel.from && sel.to); }

function haversine(a, b) {
  const R = 6371, rad = x => x * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat/2)**2 + Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

$("go").onclick = async () => {
  const a = sel.from, b = sel.to, out = $("result");
  out.innerHTML = '<div class="loading">계산 중...</div>';
  let km, note, line;
  try {
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=full&geometries=geojson`);
    const d = await r.json();
    if (d.code !== "Ok") throw 0;
    km = d.routes[0].distance / 1000; note = "자동차 도로 기준";
    line = d.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
  } catch {
    km = haversine({lat:+a.lat, lon:+a.lon}, {lat:+b.lat, lon:+b.lon}); note = "직선거리 (경로 조회 실패)";
  }
  const url = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${a.lat}%2C${a.lon}%3B${b.lat}%2C${b.lon}`;
  out.innerHTML = `<div class="stat"><div class="label">총거리 (${note})</div><div id="dist">${km.toFixed(1)} <small>km</small></div>
    <a class="maplink" href="${url}" target="_blank" rel="noopener">지도에서 보기</a></div>`;
  drawMap(a, b, line);
};

let map, layer;
function drawMap(a, b, line) {
  const el = $("map");
  el.style.display = "block";
  if (!map) {
    map = L.map("map");
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);
  }
  if (layer) layer.remove();
  const pa = [+a.lat, +a.lon], pb = [+b.lat, +b.lon];
  const pin = cls => L.divIcon({className: "", html: `<div class="pin ${cls}"></div>`, iconSize: [18, 18], iconAnchor: [9, 9]});
  layer = L.featureGroup([
    L.marker(pa, {icon: pin("start")}).bindTooltip("출발"), L.marker(pb, {icon: pin("end")}).bindTooltip("도착"),
    L.polyline(line || [pa, pb], {color: "#4f46e5", weight: 5, dashArray: line ? null : "8"})
  ]).addTo(map);
  map.invalidateSize();
  map.fitBounds(layer.getBounds(), {padding: [24, 24]});
  setTimeout(() => { map.invalidateSize(); map.fitBounds(layer.getBounds(), {padding: [24, 24]}); }, 150);
}
