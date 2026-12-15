# Aceh Heritage Explorer
Struktur: index.html, css/style.css, js/app.js, data/situs.geojson, img/ (foto: AHE-01.jpg dst.)
## Menjalankan lokal
`cd aceh-heritage-explorer && python -m http.server 8000` → buka http://localhost:8000 (fetch GeoJSON butuh server; internet dibutuhkan untuk tile OSM, Leaflet, Chart.js).
## Deployment
Unggah folder ke GitHub → Settings → Pages (branch main, root), atau drag-drop ke Netlify. Geolocation butuh HTTPS (otomatis di keduanya).
## Uji manual (centang saat uji)
Peta tampil · jumlah marker = jumlah fitur GeoJSON · popup & panel detail · pencarian · filter kategori · filter kab/kota · Reset · Lokasi Saya · statistik = jumlah data · tampilan mobile (lebar <760px).
## Catatan data
Semua koordinat adalah PERKIRAAN dan berstatus "perlu verifikasi". Cek tiap titik di openstreetmap.org dan sumber resmi lalu perbarui `data/situs.geojson` (ubah `status` & `sumber`).
