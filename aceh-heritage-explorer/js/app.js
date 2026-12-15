const KAT={'Masjid':['#1f5d45','🕌'],'Makam':['#6b4a2b','⚰️'],'Museum & Memorial':['#2a5d8f','🏛️'],'Benteng':['#8a2d2d','🏰'],'Peninggalan Kerajaan':['#b8860b','👑'],'Rumah Adat':['#7a4a8f','🏠']};
const $=s=>document.querySelector(s);let map,lay,data=[],mk={},charts={},userM,cur=[];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ICON=k=>L.divIcon({className:'',iconSize:[34,34],iconAnchor:[17,34],popupAnchor:[0,-30],html:`<div class="mk" style="background:${KAT[k][0]}"><span>${KAT[k][1]}</span></div>`});
const AC=[[1.9,95.0],[6.2,98.4]];
fetch('data/situs.geojson').then(r=>r.json()).then(g=>{data=g.features;init()}).catch(()=>$('#err').hidden=false);

function show(v){document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id==v));
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==v));
 if(v=='peta')setTimeout(()=>{map.invalidateSize();render(true)},50);if(v=='statistik')charts_();}
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>show(b.dataset.v));
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));

function init(){
 map=L.map('map',{zoomControl:true}).fitBounds(AC);
 const ES='Tiles © Esri',BM={'OpenStreetMap':['https://tile.openstreetmap.org/{z}/{x}/{y}.png','© OpenStreetMap contributors',19],
  'ArcGIS Street Map':['https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',ES,19],'ArcGIS Citra Satelit':['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',ES+' — Maxar, Earthstar Geographics',19],
  'ArcGIS Topografi':['https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',ES,19],'ArcGIS Kanvas Terang':['https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',ES,16]};
 let base;const setBase=n=>{if(base)map.removeLayer(base);const[u,at,z]=BM[n];base=L.tileLayer(u,{maxZoom:19,maxNativeZoom:z,attribution:at}).addTo(map);base.bringToBack()};
 $('#bm').innerHTML=Object.keys(BM).map(k=>`<option>${k}</option>`).join('');$('#bm').onchange=e=>setBase(e.target.value);setBase('OpenStreetMap');
 lay=L.layerGroup().addTo(map);
 const kabs=[...new Set(data.map(f=>f.properties.kabkota))].sort();
 $('#fk').innerHTML='<option value="">Semua Kategori</option>'+Object.keys(KAT).map(k=>`<option>${k}</option>`).join('');
 $('#fc').innerHTML='<option value="">Semua Kabupaten/Kota</option>'+kabs.map(k=>`<option>${k}</option>`).join('');
 $('#legend').innerHTML=Object.entries(KAT).map(([k,v])=>`<div>${v[1]} <span style="color:${v[0]}">●</span> ${k}</div>`).join('');
 ['q','fk','fc'].forEach(i=>$('#'+i).addEventListener('input',()=>render(true)));
 $('#reset').onclick=()=>{$('#q').value='';$('#fk').value='';$('#fc').value='';render(true)};
 $('#all').onclick=()=>map.fitBounds(AC);
 $('#loc').onclick=()=>{if(!navigator.geolocation)return alert('Geolocation tidak didukung browser ini.');
  navigator.geolocation.getCurrentPosition(p=>{const ll=[p.coords.latitude,p.coords.longitude];
   if(userM)map.removeLayer(userM);userM=L.circleMarker(ll,{radius:9,color:'#fff',weight:3,fillColor:'#1976d2',fillOpacity:1}).addTo(map).bindPopup('Posisi Anda').openPopup();map.setView(ll,13)},
  e=>alert('Gagal mendapatkan lokasi: '+e.message+' (izin lokasi & HTTPS/localhost diperlukan)'),{enableHighAccuracy:true,timeout:10000})};
 cards();render(true);
}
function filt(){const q=$('#q').value.toLowerCase(),k=$('#fk').value,c=$('#fc').value;
 return data.filter(f=>{const p=f.properties;return(!q||p.nama.toLowerCase().includes(q))&&(!k||p.kategori==k)&&(!c||p.kabkota==c)})}
function render(fit){cur=filt();lay.clearLayers();mk={};
 cur.forEach(f=>{const p=f.properties,[lo,la]=f.geometry.coordinates;
  const m=L.marker([la,lo],{icon:ICON(p.kategori),title:p.nama}).addTo(lay);
  m.bindPopup(`<b>${esc(p.nama)}</b><br>${esc(p.kategori)} · ${esc(p.kabkota)}<br><a href="#" onclick="detail('${p.id}');return false">Lihat detail →</a>`);
  m.on('click',()=>detail(p.id));mk[p.id]=m});
 if(T.on)tourStop();plist();$('#cnt').textContent=`Menampilkan ${cur.length} dari ${data.length} situs`;
 if(fit&&cur.length)map.fitBounds(L.latLngBounds(cur.map(f=>[f.geometry.coordinates[1],f.geometry.coordinates[0]])).pad(.3),{maxZoom:15});
 $('#list').innerHTML=cur.map(f=>{const p=f.properties;return `<div class="item" onclick="goto('${p.id}')"><div class="ph">${ph(p)}</div><div class="t"><span class="tag" style="background:${KAT[p.kategori][0]}">${esc(p.kategori)}</span><br><b>${esc(p.nama)}</b><br><small>${esc(p.kabkota)}</small></div></div>`}).join('')||'<p class="muted">Tidak ada data sesuai filter.</p>';
 if($('#statistik').classList.contains('on'))charts_();}
function ph(p){return `<img src="img/${esc(p.foto)}" alt="${esc(p.nama)}" onerror="this.replaceWith(document.createTextNode('${KAT[p.kategori][1]}'))">`}
function goto(id){show('peta');setTimeout(()=>{const f=data.find(x=>x.properties.id==id);if(!mk[id]){$('#q').value='';$('#fk').value='';$('#fc').value='';render(false)}
 const [lo,la]=f.geometry.coordinates;map.setView([la,lo],16);mk[id].openPopup();detail(id)},120)}
function detail(id){const f=data.find(x=>x.properties.id==id),p=f.properties,[lo,la]=f.geometry.coordinates,d=$('#detail');
 d.hidden=false;d.innerHTML=`<button class="x" onclick="$('#detail').hidden=true">✕</button><div class="ph">${ph(p)}</div><div class="b">
 <span class="tag" style="background:${KAT[p.kategori][0]}">${esc(p.kategori)}</span><h3>${esc(p.nama)}</h3>
 <div>📍 ${esc(p.alamat)}, ${esc(p.kabkota)}</div><div>🗓️ ${esc(p.tahun)}</div>
 <div class="muted">Koordinat: ${la.toFixed(4)}, ${lo.toFixed(4)}</div>
 <span class="badge">${esc(p.status)}</span><p>${esc(p.deskripsi)}</p><small class="muted">Sumber: ${esc(p.sumber)}</small></div>`}
function cards(){const n={};data.forEach(f=>n[f.properties.kategori]=(n[f.properties.kategori]||0)+1);
 const kb=new Set(data.map(f=>f.properties.kabkota)).size;
 $('#cards').innerHTML=`<div class="stat"><b>${data.length}</b>Total Situs</div><div class="stat"><b>${kb}</b>Kabupaten/Kota</div>`+
 Object.entries(n).map(([k,v])=>`<div class="stat"><b>${v}</b>${KAT[k][1]} ${k}</div>`).join('')}
function count(key){const o={};data.forEach(f=>o[f.properties[key]]=(o[f.properties[key]]||0)+1);return o}
function charts_(){const a=count('kategori'),b=count('kabkota');
 const mk_=(id,type,o,cols)=>{if(charts[id])charts[id].destroy();
  charts[id]=new Chart($('#'+id),{type,data:{labels:Object.keys(o),datasets:[{data:Object.values(o),backgroundColor:cols}]},
  options:{maintainAspectRatio:false,plugins:{legend:{display:type=='doughnut',position:'bottom'}},scales:type=='bar'?{y:{beginAtZero:true,ticks:{precision:0}}}:{}}})};
 mk_('c1','doughnut',a,Object.keys(a).map(k=>KAT[k][0]));mk_('c2','bar',b,'#1f5d45')}

let T={i:0,on:false,paused:false,timer:null,route:null,list:[]};
function plist(){$('#plist').innerHTML=cur.map(f=>{const p=f.properties;
 return `<div class="pi" onclick="focusSite('${p.id}')"><b>${esc(p.nama)}</b><br><span class="tag" style="background:${KAT[p.kategori][0]}">${esc(p.kategori)}</span>${esc(p.kabkota)}<small>${esc(p.tahun)} · ${esc(p.alamat)}</small></div>`}).join('')||'<small class="muted">Tidak ada situs.</small>'}
function focusSite(id){const f=data.find(x=>x.properties.id==id),[lo,la]=f.geometry.coordinates;
 map.setView([la,lo],16);mk[id]&&mk[id].openPopup();detail(id)}
function order(a){if(a.length<3)return a;const r=[a[0]],rest=a.slice(1);
 while(rest.length){const l=r[r.length-1].geometry.coordinates;let bi=0,bd=1e9;
  rest.forEach((f,i)=>{const c=f.geometry.coordinates,d=(c[0]-l[0])**2+(c[1]-l[1])**2;if(d<bd){bd=d;bi=i}});r.push(rest.splice(bi,1)[0])}return r}
function speak(t){if(!('speechSynthesis' in window))return;speechSynthesis.cancel();
 if(!$('#tspeak').checked)return;const u=new SpeechSynthesisUtterance(t);u.lang='id-ID';speechSynthesis.speak(u)}
function tourStart(){if(!cur.length)return alert('Tidak ada situs untuk ditampilkan dalam tur.');
 T.list=order(cur.slice());T.on=true;T.paused=false;$('#tplay').textContent='⏸';$('#tourbar').hidden=false;
 if(T.route)map.removeLayer(T.route);
 T.route=L.polyline(T.list.map(f=>[f.geometry.coordinates[1],f.geometry.coordinates[0]]),{color:'#c9a227',weight:3,dashArray:'8 8'}).addTo(map);
 tourGo(0)}
function tourGo(i){const n=T.list.length;T.i=(i+n)%n;const p=T.list[T.i].properties,[lo,la]=T.list[T.i].geometry.coordinates;
 map.once('moveend',()=>{if(T.on&&mk[p.id])mk[p.id].openPopup()});map.flyTo([la,lo],16,{duration:2.5});
 detail(p.id);$('#tstep').textContent=`${T.i+1}/${n} · ${p.nama}`;speak(p.nama+'. '+p.deskripsi);
 clearTimeout(T.timer);if(!T.paused)T.timer=setTimeout(()=>tourGo(T.i+1),11000)}
function tourStop(){T.on=false;clearTimeout(T.timer);if('speechSynthesis' in window)speechSynthesis.cancel();
 $('#tourbar').hidden=true;if(T.route){map.removeLayer(T.route);T.route=null}}
$('#tour').onclick=tourStart;$('#tstop').onclick=tourStop;
$('#tprev').onclick=()=>tourGo(T.i-1);$('#tnext').onclick=()=>tourGo(T.i+1);
$('#tplay').onclick=()=>{T.paused=!T.paused;$('#tplay').textContent=T.paused?'▶':'⏸';clearTimeout(T.timer);if(!T.paused)T.timer=setTimeout(()=>tourGo(T.i+1),3000)};
