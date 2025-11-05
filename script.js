/* ===== CLOCK ===== */
const clock = document.getElementById('clock');
function tick(){ const d=new Date(); clock.textContent=`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} WIB`; }
tick(); setInterval(tick, 30000);

/* ===== TABS ===== */
const tabs = document.querySelectorAll('.tab');
const screens = document.querySelectorAll('.screen');
function go(toId){
  tabs.forEach(t=>t.classList.toggle('active', t.dataset.to===toId));
  screens.forEach(sc=>sc.classList.toggle('active', sc.id===toId));
  window.scrollTo({top:0,behavior:'smooth'});
}
tabs.forEach(btn=>btn.addEventListener('click', ()=>go(btn.dataset.to)));
document.querySelectorAll('[data-to]').forEach(e=>{
  if(e.tagName==='A' || e.classList.contains('btn')) e.addEventListener('click', ()=>go(e.dataset.to));
});

/* ===== DATA PETA (1000x800) ===== */
const STATIONS = [
  { id:'BOG', name:'St. Bogor', x:120, y:700, line:['RED'] },
  { id:'DEP', name:'St. Depok', x:220, y:610, line:['RED'] },
  { id:'UI ', name:'St. UI',    x:270, y:560, line:['RED'] },
  { id:'TAN', name:'St. Tanah Abang', x:420, y:540, line:['BLUE'] },
  { id:'PLM', name:'St. Palmerah',    x:420, y:620, line:['BLUE'] },
  { id:'MGR', name:'St. Manggarai', x:520, y:480, line:['RED','BLUE'] },
  { id:'SUD', name:'St. Sudirman', x:560, y:430, line:['RED'] },
  { id:'DUK', name:'St. Duku Atas', x:600, y:390, line:['RED'] },
  { id:'JUA', name:'St. Juanda', x:700, y:300, line:['RED'] },
  { id:'KOT', name:'St. Jakarta Kota', x:780, y:240, line:['RED'] },
  { id:'PSM', name:'St. Pasar Minggu', x:620, y:560, line:['BLUE'] },
  { id:'PSR', name:'St. Pasar Senen', x:640, y:340, line:['RED'] }
];
const LINES = {
  RED:  { name:'Red Line',  color:'#E54D4D', path:[
    '120,700 220,610 270,560 520,480 560,430 600,390 640,340 700,300 780,240'
  ]},
  BLUE: { name:'Blue Line', color:'#3b82f6', path:[
    '420,620 420,540 520,480 620,560'
  ]}
};

/* ===== WEATHER & HOME STATS ===== */
const WX = ['Cerah','Cerah Berawan','Berawan','Hujan Ringan','Hujan Sedang'];
const wxStatus = document.getElementById('wxStatus');
const wxTemp = document.getElementById('wxTemp');
const wxStation = document.getElementById('wxStation');
function updateWeather(){
  const s = STATIONS[Math.floor(Math.random()*STATIONS.length)];
  const cond = WX[Math.floor(Math.random()*WX.length)];
  const t = 26 + Math.floor(Math.random()*6);
  wxStatus.textContent = cond; wxTemp.textContent = `${t}°C`; wxStation.textContent = s.name;
}
updateWeather(); setInterval(updateWeather, 120000);

let lastReport = null;
const densityEl = document.getElementById('density');
const densityAgo = document.getElementById('densityAgo');
function renderDensity(){
  if(!lastReport){
    if(densityEl) densityEl.textContent='Level 3/5';
    if(densityAgo) densityAgo.textContent='—';
    const c = document.getElementById('densityCar'); if(c) c.textContent='Level 3/5';
    const ca = document.getElementById('densityAgoCar'); if(ca) ca.textContent='—';
    const s = document.getElementById('densitySta'); if(s) s.textContent='Level 3/5';
    const sa = document.getElementById('densityAgoSta'); if(sa) sa.textContent='—';
    return;
  }
  const mins = Math.max(1, Math.round((Date.now()-lastReport.time)/60000));
  const txt = `Level ${lastReport.level}/5 @ ${lastReport.station}`;
  if(densityEl) densityEl.textContent = txt;
  if(densityAgo) densityAgo.textContent = `${mins} mnt lalu`;
  const c = document.getElementById('densityCar'); if(c) c.textContent = txt;
  const ca = document.getElementById('densityAgoCar'); if(ca) ca.textContent = `${mins} mnt lalu`;
  const s = document.getElementById('densitySta'); if(s) s.textContent = txt;
  const sa = document.getElementById('densityAgoSta'); if(sa) sa.textContent = `${mins} mnt lalu`;
}

/* Stats */
function updateStats(){
  const trips = Number(sessionStorage.getItem('trainfo:trips')||'0');
  const reports = Number(localStorage.getItem('trainfo:reports')||'0');
  const favs = JSON.parse(localStorage.getItem('trainfo:favs')||'[]').length;
  document.getElementById('statTrips').textContent = trips;
  document.getElementById('statReports').textContent = reports;
  document.getElementById('statFavs').textContent = favs;
}
renderDensity(); updateStats();

/* ===== FAVORIT (modal) ===== */
const favChips = document.getElementById('favChips');
const modalFav = document.getElementById('modalFav');
const favFrom = document.getElementById('favFrom');
const favTo = document.getElementById('favTo');
document.getElementById('btnAddFav').onclick=()=>{ fillSelect(favFrom); fillSelect(favTo); modalFav.showModal(); };
document.getElementById('btnFavSave').onclick=(e)=>{
  e.preventDefault();
  const a=favFrom.value, b=favTo.value;
  if(a===b) return modalFav.close();
  const favs = JSON.parse(localStorage.getItem('trainfo:favs')||'[]');
  favs.push({from:a,to:b}); localStorage.setItem('trainfo:favs', JSON.stringify(favs));
  renderFavs(); modalFav.close(); updateStats();
};
function renderFavs(){
  favChips.innerHTML='';
  const favs = JSON.parse(localStorage.getItem('trainfo:favs')||'[]');
  if(!favs.length){ favChips.innerHTML='<span class="muted">Belum ada rute favorit</span>'; return; }
  favs.forEach((f)=>{
    const from = STATIONS.find(s=>s.id===f.from)?.name || f.from;
    const to = STATIONS.find(s=>s.id===f.to)?.name || f.to;
    const el = document.createElement('span');
    el.className='chip'; el.textContent=`${from} → ${to}`;
    el.title='Klik untuk cari jadwal'; el.style.cursor='pointer';
    el.onclick=()=>{
      go('screen-schedule');
      document.getElementById('fromStation').value=f.from;
      document.getElementById('toStation').value=f.to;
      document.getElementById('formSchedule').requestSubmit();
    };
    favChips.appendChild(el);
  });
}
renderFavs();

/* ===== MAP RENDER ===== */
const svg = document.getElementById('mapSvg');
const LAYER_LINES = document.getElementById('layer-lines');
const LAYER_STATIONS = document.getElementById('layer-stations');
const LAYER_ROUTE = document.getElementById('layer-route');

function renderLines(){
  LAYER_LINES.innerHTML = '';
  Object.values(LINES).forEach(line=>{
    line.path.forEach(pts=>{
      const el = document.createElementNS('http://www.w3.org/2000/svg','polyline');
      el.setAttribute('points', pts);
      el.setAttribute('stroke', line.color);
      el.setAttribute('stroke-width', 12);
      el.setAttribute('fill','none');
      el.setAttribute('stroke-linecap','round');
      el.setAttribute('stroke-linejoin','round');
      LAYER_LINES.appendChild(el);
    });
  });
}
function renderStations(){
  LAYER_STATIONS.innerHTML='';
  STATIONS.forEach(s=>{
    const c = document.createElementNS('http://www.w3.org/2000/svg','circle');
    c.setAttribute('cx',s.x); c.setAttribute('cy',s.y); c.setAttribute('r',10);
    c.setAttribute('class','station-dot'); c.setAttribute('data-sta',s.id);
    c.setAttribute('fill','#fff'); c.setAttribute('stroke', s.line.includes('RED')? '#E54D4D':'#3b82f6');
    c.setAttribute('stroke-width','5'); c.style.cursor='pointer';
    c.addEventListener('click',()=>openTooltip(s));
    const t = document.createElementNS('http://www.w3.org/2000/svg','text');
    t.setAttribute('x', s.x+12); t.setAttribute('y', s.y-12);
    t.textContent = s.name;
    LAYER_STATIONS.appendChild(c); LAYER_STATIONS.appendChild(t);
  });
}
renderLines(); renderStations();

/* Zoom & Pan */
let view = {x:0, y:0, w:1000, h:800};
function applyView(){ svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`); }
function zoom(f, cx=500, cy=400){ view.x = cx-(cx-view.x)*f; view.y = cy-(cy-view.y)*f; view.w*=f; view.h*=f; applyView(); }
svg.addEventListener('wheel', e=>{ e.preventDefault(); zoom(e.deltaY<0?0.9:1.1, e.offsetX*(view.w/svg.clientWidth)+view.x, e.offsetY*(view.h/svg.clientHeight)+view.y); }, {passive:false});
let drag=null;
svg.addEventListener('mousedown',e=>drag={x:e.clientX,y:e.clientY,ox:view.x,oy:view.y});
window.addEventListener('mouseup',()=>drag=null);
window.addEventListener('mousemove',e=>{
  if(!drag) return;
  const dx = (e.clientX-drag.x)*(view.w/svg.clientWidth);
  const dy = (e.clientY-drag.y)*(view.h/svg.clientHeight);
  view.x = drag.ox - dx; view.y = drag.oy - dy; applyView();
});
document.getElementById('zoomIn').onclick=()=>zoom(0.9);
document.getElementById('zoomOut').onclick=()=>zoom(1.1);
document.getElementById('resetMap').onclick=()=>{ view={x:0,y:0,w:1000,h:800}; applyView(); };

function centerOnStation(id){
  const s = STATIONS.find(v=>v.id===id); if(!s) return;
  view.x = s.x - view.w/2; view.y = s.y - view.h/2; applyView();
}
function highlightRoute(fromId, toId){
  LAYER_ROUTE.innerHTML='';
  const from = STATIONS.find(s=>s.id===fromId);
  const to   = STATIONS.find(s=>s.id===toId);
  if(!from || !to) return;
  const path = document.createElementNS('http://www.w3.org/2000/svg','polyline');
  path.setAttribute('points', `${from.x},${from.y} ${to.x},${to.y}`);
  LAYER_ROUTE.appendChild(path);
}

/* Map search */
const searchStation = document.getElementById('searchStation');
const btnClearSearch = document.getElementById('btnClearSearch');
searchStation.addEventListener('input', ()=>{
  const q = searchStation.value.toLowerCase().trim();
  LAYER_STATIONS.querySelectorAll('.station-dot').forEach(c=>c.setAttribute('fill','#fff'));
  if(!q) return;
  STATIONS.forEach(s=>{
    if(s.name.toLowerCase().includes(q)){
      LAYER_STATIONS.querySelector(`.station-dot[data-sta="${s.id}"]`)?.setAttribute('fill','#fde047');
      centerOnStation(s.id);
    }
  });
});
btnClearSearch.onclick=()=>{ searchStation.value=''; searchStation.dispatchEvent(new Event('input')); };

/* Tooltip */
const tooltip = document.getElementById('tooltip');
function openTooltip(s){
  tooltip.innerHTML = `
    <b>${s.name}</b><br/>
    <small>Line: ${s.line.join(', ')}</small>
    <div style="margin-top:8px; display:flex; gap:8px;">
      <button class="btn red small" id="ttJadwal">Jadwal</button>
      <button class="btn ghost small" id="ttKe">Ke sini</button>
      <button class="btn ghost small" id="ttLapor">Lapor</button>
    </div>`;
  tooltip.classList.add('show');
  document.getElementById('ttJadwal').onclick=()=>{ go('screen-schedule'); fromSel.value=s.id; };
  document.getElementById('ttKe').onclick=()=>{ highlightRoute(fromSel.value, s.id); go('screen-map'); };
  document.getElementById('ttLapor').onclick=()=>{ reportStation.value=s.id; modalReport.showModal(); };
}
document.addEventListener('click', (e)=>{ if(!tooltip.contains(e.target) && !e.target.closest('.station-dot')) tooltip.classList.remove('show'); });

/* ===== JADWAL ===== */
function fillSelect(sel){ sel.innerHTML = STATIONS.map(s=>`<option value="${s.id}">${s.name}</option>`).join(''); }
const fromSel = document.getElementById('fromStation');
const toSel   = document.getElementById('toStation');
const datePick= document.getElementById('datePick');
const linePick= document.getElementById('linePick');
fillSelect(fromSel); fillSelect(toSel); fillSelect(favFrom); fillSelect(favTo);
datePick.value = new Date().toISOString().slice(0,10);

function mockSchedules(from, to, line='ALL'){
  const base = new Date(); base.setMinutes(base.getMinutes() + 5);
  const rows = [];
  for (let i=0;i<6;i++){
    const dep = new Date(base.getTime() + i*10*60000);
    const dur = 20 + Math.floor(Math.random()*25);
    const arr = new Date(dep.getTime() + dur*60000);
    const useLine = line==='ALL' ? (Math.random()>.5?'RED':'BLUE') : line;
    rows.push({ depart: time(dep), arrive: time(arr), dur: `${dur} mnt`, line: useLine });
  }
  return rows;
}
function time(d){ return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; }

const tblBody = document.querySelector('#tblSchedule tbody');
const scheduleMeta = document.getElementById('scheduleMeta');
document.getElementById('formSchedule').addEventListener('submit',(e)=>{
  e.preventDefault();
  const from = fromSel.value, to = toSel.value, line=linePick.value;
  const rows = mockSchedules(from, to, line).filter(r=> line==='ALL' || r.line===line);
  tblBody.innerHTML = rows.map(r=>`<tr><td>${r.depart}</td><td>${r.arrive}</td><td>${r.dur}</td><td>${r.line==='RED'?'Red Line':'Blue Line'}</td></tr>`).join('');
  scheduleMeta.textContent = `${STATIONS.find(s=>s.id===from).name} → ${STATIONS.find(s=>s.id===to).name} • ${rows.length} opsi`;
  sessionStorage.setItem('trainfo:trips', String((+sessionStorage.getItem('trainfo:trips')||0)+1));
  updateStats();
  highlightRoute(from, to);
  go('screen-map');
});

/* Save favorite from schedule */
document.getElementById('btnSaveFav').onclick=()=>{
  const from=fromSel.value, to=toSel.value;
  if(from===to) return alert('Asal dan tujuan tidak boleh sama.');
  const favs = JSON.parse(localStorage.getItem('trainfo:favs')||'[]');
  favs.push({from,to}); localStorage.setItem('trainfo:favs', JSON.stringify(favs));
  renderFavs(); updateStats(); alert('Disimpan ke Favorit!');
};

/* ===== REPORT (modal) ===== */
const modalReport = document.getElementById('modalReport');
const reportStation = document.getElementById('reportStation');
document.getElementById('quickReport').onclick=()=>{ fillSelect(reportStation); modalReport.showModal(); };
document.getElementById('btnReport').onclick=()=>{ fillSelect(reportStation); modalReport.showModal(); };
document.getElementById('formReport').addEventListener('submit', e=>e.preventDefault());
document.getElementById('btnReportSend').onclick=(e)=>{
  e.preventDefault();
  lastReport = {
    station: STATIONS.find(s=>s.id===reportStation.value).name,
    level: Number(document.getElementById('reportLevel').value),
    note: document.getElementById('reportNote').value.trim(),
    time: Date.now()
  };
  localStorage.setItem('trainfo:reports', String((+localStorage.getItem('trainfo:reports')||0)+1));
  modalReport.close(); renderDensity(); updateStats();
  alert('Terima kasih! Laporan kepadatan tercatat.');
};

/* Misc */
document.getElementById('btnLokasi').onclick=()=>alert('Demo: menandai lokasi Anda di peta.');
document.addEventListener('keydown', (e)=>{ if(e.key==='Escape'){ tooltip.classList.remove('show'); }});

/* ===== Desktop Mode Toggle ===== */
function setDesktopMode(){
  const desktop = window.innerWidth >= 900;
  document.body.classList.toggle('desktop', desktop);
}
window.addEventListener('resize', setDesktopMode);
window.addEventListener('DOMContentLoaded', setDesktopMode);
setDesktopMode();
