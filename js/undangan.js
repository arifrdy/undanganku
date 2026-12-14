/* undangan.js — halaman undangan tamu: link personal, sampul, musik, animasi gulir, hitung mundur,
 * galeri, peta, RSVP + dinding ucapan, kalender, bagikan. Mode: normal · ?preview=1 · #pratinjau · ?demo=kode */
(function () {
  'use strict';
  var CFG = window.APP_CONFIG || {};
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var IK = {
    surat: '<path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z"/><path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10"/>',
    kalender: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    jam: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    peta: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
    musik: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    bisu: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>',
    kirim: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    centang: '<path d="M20 6 9 17l-5-5"/>',
    salin: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    wa: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    tutup: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', kiri: '<path d="m15 18-6-6 6-6"/>', kanan: '<path d="m9 18 6-6-6-6"/>',
    unduh: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    hati: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    toga: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    kue: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/>',
    bintang: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'
  };
  function ik(n, k) { return '<svg class="ik' + (k ? ' ' + k : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IK[n] || '') + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function urai(iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null; }
  function tglPanjang(iso) { var d = urai(iso); return d ? HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear() : ''; }
  function jam(iso) { var m = String(iso || '').match(/T(\d{2}:\d{2})/); return m ? m[1] : ''; }
  function relatif(iso) { var d = urai(iso); if (!d) return ''; var s = (Date.now() - d) / 1000; if (s < 60) return 'baru saja'; if (s < 3600) return Math.floor(s / 60) + ' menit lalu'; if (s < 86400) return Math.floor(s / 3600) + ' jam lalu'; if (s < 2592000) return Math.floor(s / 86400) + ' hari lalu'; return d.getDate() + ' ' + BULAN[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(); }
  function inisial(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase(); }
  function toast(p) { var t = document.createElement('div'); t.className = 'toast-u'; t.textContent = p; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  function salin(teks, label) { var ok = function () { toast((label || 'Tautan') + ' tersalin'); }; try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(teks).then(ok, cad); } catch (e) { } cad(); function cad() { var ta = document.createElement('textarea'); ta.value = teks; ta.style.position = 'fixed'; ta.style.opacity = 0; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Salin manual: ' + teks); } ta.remove(); } }

  /* ---------- ornamen SVG per gaya ---------- */
  var ORN = {
    bunga: '<svg viewBox="0 0 160 40" fill="none" stroke="currentColor" stroke-width="1.3" class="ornamen atas"><path d="M10 20h45M105 20h45"/><path d="M80 8c-6 0-10 5-10 12s4 12 10 12 10-5 10-12-4-12-10-12Z"/><path d="M80 14c-3 0-5 3-5 6s2 6 5 6 5-3 5-6-2-6-5-6Z" fill="currentColor" opacity=".35"/><path d="M58 20c4-6 9-8 12-6M102 20c-4-6-9-8-12-6M58 20c4 6 9 8 12 6M102 20c-4 6-9 8-12 6"/><circle cx="55" cy="20" r="2" fill="currentColor"/><circle cx="105" cy="20" r="2" fill="currentColor"/></svg>',
    daun: '<svg viewBox="0 0 160 40" fill="none" stroke="currentColor" stroke-width="1.3" class="ornamen atas"><path d="M20 22c30-10 90-10 120 0"/><path d="M50 17c-4-8-12-9-16-6 4 5 10 7 16 6ZM70 14c-2-9-9-12-14-10 3 6 8 9 14 10ZM110 17c4-8 12-9 16-6-4 5-10 7-16 6ZM90 14c2-9 9-12 14-10-3 6-8 9-14 10Z" fill="currentColor" opacity=".4"/><circle cx="80" cy="15" r="3" fill="currentColor"/></svg>',
    garis: '<svg viewBox="0 0 160 40" fill="none" stroke="currentColor" stroke-width="1.2" class="ornamen atas"><path d="M10 20h50M100 20h50M15 26h40M105 26h40"/><path d="m80 6 12 14-12 14-12-14Z"/><path d="m80 12 7 8-7 8-7-8Z" fill="currentColor" opacity=".5"/></svg>',
    toga: '<svg viewBox="0 0 160 40" fill="none" stroke="currentColor" stroke-width="1.4" class="ornamen atas"><path d="M20 22h38M102 22h38"/><path d="M80 8 62 16l18 8 18-8Z" fill="currentColor" opacity=".3"/><path d="M80 8 62 16l18 8 18-8Z"/><path d="M69 19v7c6 4 16 4 22 0v-7M98 16v9"/></svg>',
    konfeti: '<svg viewBox="0 0 160 40" class="ornamen atas"><circle cx="30" cy="16" r="5" fill="#F9A8D4"/><circle cx="52" cy="24" r="4" fill="#7DD3FC"/><rect x="72" y="10" width="7" height="12" rx="2" fill="#FDE68A" transform="rotate(20 75 16)"/><circle cx="96" cy="20" r="5" fill="#C4B5FD"/><rect x="114" y="12" width="7" height="12" rx="2" fill="#86EFAC" transform="rotate(-25 117 18)"/><circle cx="136" cy="24" r="4" fill="#FDA4AF"/></svg>',
    geometri: '<svg viewBox="0 0 160 40" fill="none" stroke="currentColor" stroke-width="1.2" class="ornamen atas"><path d="M10 20h48M102 20h48"/><path d="M80 6l4 6h7l-2 7 5 5-7 2-1 7-6-4-6 4-1-7-7-2 5-5-2-7h7Z"/><circle cx="80" cy="20" r="4" fill="currentColor" opacity=".45"/></svg>'
  };
  var SUDUT = '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M6 60C6 30 30 6 60 6"/><path d="M14 62c0-26 22-48 48-48"/><path d="M24 30c8 2 14 8 16 16-8-2-14-8-16-16ZM44 16c7 4 11 11 11 19-7-4-11-11-11-19ZM14 48c8 0 15 4 19 11-8 0-15-4-19-11Z" fill="currentColor" opacity=".3"/><circle cx="60" cy="6" r="3" fill="currentColor"/><circle cx="6" cy="60" r="3" fill="currentColor"/></svg>';

  /* ---------- mode & sumber data ---------- */
  var q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (x) { if (!x) return; var kv = x.split('='); q[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); });
  var bag = location.pathname.split('/u/');
  var SLUG = q.u || (bag.length > 1 ? decodeURIComponent((bag[1].split('/')[0] || '')) : '');
  var SLUG_TAMU = q.t || (bag.length > 1 ? decodeURIComponent((bag[1].split('/')[1] || '')) : '');
  SLUG = SLUG.toLowerCase().replace(/[^a-z0-9-]/g, ''); SLUG_TAMU = SLUG_TAMU.toLowerCase().replace(/[^a-z0-9-]/g, '');
  var MODE = location.hash === '#pratinjau' ? 'pratinjau' : q.demo ? 'demo' : q.preview ? 'preview' : 'normal';
  var D = null, audio = null, mainMusik = false, kunciCache = 'uk_u_' + SLUG + '_' + SLUG_TAMU;

  function api(action, payload) {
    var token = ''; try { token = sessionStorage.getItem('uk_token') || localStorage.getItem('uk_token') || ''; } catch (e) { }
    return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: action, token: MODE === 'preview' ? token : '', payload: payload }), redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (r) { if (!r.ok) { var e = new Error((r.error && r.error.message) || 'Gagal'); e.code = r.error && r.error.code; e.fields = r.error && r.error.fields; throw e; } return r.data; });
  }

  function dataDemo(kode) {
    var t = TEMA[kode] || TEMA['romantis-emas'], j = t.jenis === 'Universal' ? 'Nikah' : t.jenis;
    var isi = { Nikah: ['Pernikahan Arif & Dina', 'Arif & Dina', [['Akad Nikah', '08:00', '10:00'], ['Resepsi', '11:00', 'Selesai']]], Wisuda: ['Wisuda Siska Putri, S.Pd.', 'Siska Putri', [['Prosesi Wisuda', '08:00', '11:00'], ['Syukuran', '13:00', 'Selesai']]], Ultah: ['Ulang Tahun ke-5 Rayyan', 'Rayyan 5th', [['Pesta Ulang Tahun', '15:00', '18:00']]], Khitan: ['Walimatul Khitan Ahmad Putra', 'Ahmad Putra', [['Khitanan', '08:00', '10:00'], ['Walimah', '11:00', 'Selesai']]] }[j];
    var tgl = new Date(Date.now() + 26 * 86400e3), pad = function (n) { return String(n).padStart(2, '0'); };
    return {
      acara: { Judul_Acara: isi[0], Jenis: j, Nama_Penyelenggara: isi[1], Tanggal_Acara: tgl.getFullYear() + '-' + pad(tgl.getMonth() + 1) + '-' + pad(tgl.getDate()) + 'T' + isi[2][0][1], Lokasi_Nama: 'Gedung Serbaguna Kota', Lokasi_Alamat: 'Jl. Merdeka No. 10, Jakarta', Lokasi_Maps_URL: '', Pesan_Khusus: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.', Foto_Cover_URL: '', Galeri_Foto: [], Sesi: isi[2].map(function (s) { return { nama: s[0], mulai: s[1], selesai: s[2] }; }), Slug: 'contoh' },
      tema: { kode: kode, warna: q.warna || '' }, musik: null, tamu: { nama: 'Bpk. Budi Santoso', rsvp: 'Belum', jumlah: 0, ucapan: '' },
      ucapan: { jumlah: 2, daftar: [{ nama: 'Siti Rahmawati', ucapan: 'Selamat & bahagia selalu! Semoga acaranya lancar.', status: 'Hadir', waktu: '' }, { nama: 'Andi Wijaya', ucapan: 'Mohon maaf belum bisa hadir, doa terbaik dari jauh.', status: 'Tidak Hadir', waktu: '' }] }, pratinjau: true, demo: true
    };
  }

  /* ---------- tema ---------- */
  function pasangTema(t) {
    var kode = TEMA[t.kode] ? t.kode : 'romantis-emas';
    document.body.className = 'tema-' + kode;
    document.body.setAttribute('style', temaVar(kode, t.warna));
    var meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = TEMA[kode].bg;
    return TEMA[kode];
  }

  /* ---------- render ---------- */
  function render(d) {
    D = d;
    var a = d.acara, tm = pasangTema(d.tema), tamu = d.tamu, orn = ORN[tm.ornamen] || ORN.bunga;
    var labelJenis = { Nikah: 'The Wedding of', Wisuda: 'Graduation Celebration', Ultah: "Let's Celebrate", Khitan: 'Walimatul Khitan', Lainnya: 'You are invited' }[a.Jenis] || 'You are invited';
    var namaAman = esc(a.Nama_Penyelenggara && a.Nama_Penyelenggara.length <= 34 ? a.Nama_Penyelenggara : a.Judul_Acara);
    if (a.Jenis === 'Nikah') namaAman = namaAman.replace(/\s+(&amp;|dan)\s+/i, ' &amp; ');
    document.title = a.Judul_Acara + (tamu ? ' · Untuk ' + tamu.nama : '');
    var foto = a.Foto_Cover_URL, islami = d.tema.kode === 'islami-hijau';
    var ikonJenis = { Nikah: 'hati', Wisuda: 'toga', Ultah: 'kue', Khitan: 'bintang' }[a.Jenis] || 'bintang';
    var tglIso = a.Tanggal_Acara;

    /* sampul */
    var sampul = document.getElementById('sampul');
    sampul.className = 'sampul' + (foto ? '' : ' tanpa-foto');
    sampul.innerHTML = '<div class="latar"' + (foto ? ' style="background-image:url(\'' + esc(foto) + '\')"' : '') + '></div>' +
      '<div class="kartu-sampul">' + orn.replace('ornamen atas', 'ornamen') + '<span class="label-kecil">' + esc(labelJenis) + '</span>' +
      '<div class="judul-besar">' + namaAman + '</div><div class="tgl-sampul">' + tglPanjang(tglIso) + '</div>' +
      (tamu ? '<div class="kepada">Kepada Yth.</div><div class="nama-tamu">' + esc(tamu.nama) + '</div>' : '<div class="kepada">Kepada Yth.</div><div class="nama-tamu">Bapak/Ibu/Saudara/i</div>') +
      '<small style="opacity:.8;font-size:12px">Mohon maaf bila ada kesalahan penulisan nama/gelar</small>' +
      '<button class="tbl-buka" id="tbl-buka">' + ik('surat', 'k') + ' Buka Undangan</button></div>';

    /* isi */
    var h = '';
    h += '<section class="hero"><span class="sudut ki">' + SUDUT + '</span><span class="sudut ka">' + SUDUT + '</span><span class="sudut bki">' + SUDUT + '</span><span class="sudut bka">' + SUDUT + '</span><div>' +
      (islami ? '<p class="ayat anim">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</p><p class="salam anim" style="margin:8px 0 0">Assalamu\'alaikum Warahmatullahi Wabarakatuh</p>' : '<span class="pil anim">' + esc(labelJenis) + '</span>') +
      (foto ? '<img class="foto-bulat anim skala" src="' + esc(foto) + '" alt="">' : '<div class="anim skala" style="margin:26px auto 6px;width:84px;height:84px;border-radius:50%;display:grid;place-items:center;background:var(--t-bg2);color:var(--t-aksen);border:1.5px solid var(--t-aksen)">' + ik(ikonJenis) + '</div>') +
      '<div class="judul-besar anim">' + namaAman + '</div>' + orn.replace('ornamen atas', 'ornamen anim') +
      '<p class="anim" style="font-weight:700;letter-spacing:.06em;margin:10px 0 0">' + tglPanjang(tglIso).toUpperCase() + '</p>' +
      '<div class="gulir anim"><span></span>Gulir</div></div></section>';
    h += '<section class="bagian alt">' + orn + '<p class="anim" style="color:var(--t-redup);margin:0 0 6px">' + (islami ? 'Dengan memohon rahmat dan ridho Allah SWT,' : 'Dengan penuh sukacita,') + ' kami mengundang Anda untuk hadir di acara</p><h2 class="anim">' + esc(a.Judul_Acara) + '</h2>' +
      (a.Pesan_Khusus ? '<p class="pesan-khusus anim">' + esc(a.Pesan_Khusus) + '</p>' : '') + '<p class="anim" style="margin-top:18px;font-weight:700">' + esc(a.Nama_Penyelenggara) + '</p></section>';
    /* detail acara + hitung mundur */
    var sesi = (a.Sesi && a.Sesi.length ? a.Sesi : [{ nama: a.Judul_Acara, mulai: jam(tglIso), selesai: '' }]);
    h += '<section class="bagian" id="detail"><span class="pil anim">Menuju Hari Bahagia</span><h2 class="anim">Detail Acara</h2><p class="lead anim">Simpan tanggalnya dan nantikan kehadiran Anda.</p>' +
      '<div class="mundur anim" id="mundur"></div>' +
      '<div class="kartu-u anim" style="margin-top:14px"><div class="daftar-sesi">' +
      '<div class="sesi"><span class="bulat">' + ik('kalender') + '</span><div><b>' + tglPanjang(tglIso) + '</b><span>' + sesi.map(function (s) { return esc(s.nama) + (s.mulai ? ': ' + esc(s.mulai) + (s.selesai ? ' – ' + esc(s.selesai) : '') : ''); }).join('<br>') + '</span></div></div>' +
      '<div class="sesi"><span class="bulat">' + ik('pin') + '</span><div><b>' + esc(a.Lokasi_Nama) + '</b><span>' + esc(a.Lokasi_Alamat || '') + '</span></div></div></div>' +
      '<div class="baris-tbl"><a class="tbl-u" href="' + esc(linkPeta(a)) + '" target="_blank" rel="noopener">' + ik('peta', 'k') + ' Buka Maps</a><button class="tbl-u garis" id="tbl-kalender">' + ik('kalender', 'k') + ' Simpan Tanggal</button></div></div></section>';
    if (a.Galeri_Foto && a.Galeri_Foto.length) {
      h += '<section class="bagian alt"><span class="pil anim">Galeri</span><h2 class="anim">Momen Kami</h2><div class="galeri">' + a.Galeri_Foto.map(function (u, i) { return '<button class="anim' + (i % 2 ? ' kanan' : ' kiri') + '" data-foto="' + i + '" aria-label="Lihat foto ' + (i + 1) + '"><img src="' + esc(u) + '" alt="" loading="lazy"></button>'; }).join('') + '</div></section>';
    }
    h += '<section class="bagian' + (a.Galeri_Foto && a.Galeri_Foto.length ? '' : ' alt') + '"><span class="pil anim">Lokasi</span><h2 class="anim">' + esc(a.Lokasi_Nama) + '</h2><p class="lead anim">' + esc(a.Lokasi_Alamat || '') + '</p><div class="peta anim" id="peta" data-src="' + esc('https://maps.google.com/maps?q=' + encodeURIComponent((a.Lokasi_Nama || '') + ' ' + (a.Lokasi_Alamat || '')) + '&z=15&output=embed') + '"></div>' +
      '<a class="tbl-u aksen anim" style="margin-top:14px" href="' + esc(linkPeta(a)) + '" target="_blank" rel="noopener">' + ik('pin', 'k') + ' Petunjuk Arah</a></section>';
    h += '<section class="bagian alt" id="rsvp"><span class="pil anim">Konfirmasi Kehadiran</span><h2 class="anim">RSVP & Ucapan</h2><p class="lead anim">Mohon konfirmasi kehadiran Anda' + (urai(tglIso) ? ' sebelum ' + tglPanjang(tglIso).split(', ')[1] : '') + '.</p><div class="kartu-u anim" id="kotak-rsvp" style="margin-top:18px"></div></section>';
    h += '<section class="bagian" id="ucapan"><h2 class="anim">Dinding Ucapan</h2><p class="lead anim">Doa & ucapan dari keluarga dan sahabat</p><div style="margin-top:10px" class="anim"><span class="hitung-ucapan" id="hitung-ucapan"></span></div><div class="dinding" id="dinding"></div></section>';
    h += '<section class="bagian alt"><span class="pil anim">Bagikan</span><h2 class="anim">Ajak Keluarga & Sahabat</h2><p class="lead anim">Pindai kode untuk membuka undangan ini di perangkat lain.</p>' +
      '<img class="qr anim skala" alt="Kode QR undangan" loading="lazy" src="https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=0&data=' + encodeURIComponent(linkUmum()) + '">' +
      '<div class="baris-tbl"><a class="tbl-u wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('Undangan ' + a.Judul_Acara + ' · ' + tglPanjang(tglIso) + '\n' + linkUmum()) + '">' + ik('wa', 'k') + ' WhatsApp</a><button class="tbl-u garis" id="tbl-salin">' + ik('salin', 'k') + ' Salin Link</button></div></section>';
    h += '<section class="penutup"><span class="sudut ki">' + SUDUT + '</span><span class="sudut bka">' + SUDUT + '</span><p class="anim">Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.</p>' +
      (islami ? '<p class="anim" style="font-style:italic">Wassalamu\'alaikum Warahmatullahi Wabarakatuh</p>' : '') + '<p class="anim" style="margin-top:22px">Kami yang berbahagia,</p><div class="judul-besar anim">' + namaAman + '</div><div class="merek">Dibuat dengan ♥ UndanganKu</div></section>';
    document.getElementById('isi').innerHTML = h;

    gambarRsvp(); gambarUcapan(); mulaiMundur(tglIso); amati(); pasangGaleri();
    document.getElementById('tbl-kalender').onclick = function () { kalender(a); };
    document.getElementById('tbl-salin').onclick = function () { salin(linkUmum(), 'Link undangan'); };
    document.getElementById('tbl-buka').onclick = buka;
    if (d.pratinjau) { var pita = document.getElementById('pita') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'pita', className: 'pita-pratinjau' })); pita.textContent = d.demo ? 'CONTOH TEMPLATE · ' + tm.nama.toUpperCase() : 'MODE PRATINJAU · RSVP tidak disimpan'; }
    if (MODE === 'pratinjau' && sudahBuka) { sampul.classList.add('terbuka'); sampul.hidden = true; document.body.classList.remove('terkunci'); document.getElementById('isi').hidden = false; amati(); }
  }

  function linkUmum() { var base = location.href.split('/u/')[0].split('?')[0].replace(/[^/]*$/, '').replace(/\/$/, ''); return base + '/u/' + (D && D.acara.Slug || SLUG); }
  function linkPeta(a) { return a.Lokasi_Maps_URL || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((a.Lokasi_Nama || '') + ' ' + (a.Lokasi_Alamat || '')); }

  /* ---------- buka undangan + musik ---------- */
  var sudahBuka = false;
  function buka() {
    sudahBuka = true;
    document.getElementById('isi').hidden = false;
    var sp = document.getElementById('sampul'); sp.classList.add('terbuka');
    setTimeout(function () { sp.hidden = true; }, 1100);
    document.body.classList.remove('terkunci');
    window.scrollTo(0, 0);
    if (D.musik && D.musik.url) mulaiMusik(D.musik.url);
    partikel(TEMA[D.tema.kode] ? TEMA[D.tema.kode].partikel : 'kelopak');
    setTimeout(amati, 50);
  }
  function mulaiMusik(url) {
    var b = document.getElementById('tbl-musik');
    audio = new Audio(url); audio.loop = true; audio.preload = 'auto';
    b.hidden = false;
    var main = function () { audio.play().then(function () { mainMusik = true; b.classList.add('main'); b.innerHTML = ik('musik'); b.setAttribute('aria-label', 'Jeda musik'); }, function () { mainMusik = false; b.classList.remove('main'); b.innerHTML = ik('bisu'); }); };
    b.onclick = function () { if (audio.paused) main(); else { audio.pause(); mainMusik = false; b.classList.remove('main'); b.innerHTML = ik('bisu'); b.setAttribute('aria-label', 'Putar musik'); } };
    audio.addEventListener('error', function () { b.hidden = true; });
    main();
  }
  document.addEventListener('visibilitychange', function () { if (!audio) return; if (document.hidden) audio.pause(); else if (mainMusik) audio.play().catch(function () { }); });

  /* ---------- animasi muncul saat digulir ---------- */
  var pengamat = null;
  function amati() {
    var el = document.querySelectorAll('.anim:not(.tampil)');
    if (!('IntersectionObserver' in window)) { el.forEach(function (x) { x.classList.add('tampil'); }); return; }
    pengamat = pengamat || new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('tampil'); pengamat.unobserve(e.target);
        if (e.target.id === 'peta' && !e.target.firstChild) e.target.innerHTML = '<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Peta lokasi" src="' + e.target.getAttribute('data-src') + '"></iframe>';
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    el.forEach(function (x) { pengamat.observe(x); });
  }

  /* ---------- partikel ---------- */
  function partikel(jenis) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var w = document.getElementById('partikel'); if (w.childNodes.length) return;
    var warnaKonfeti = ['#F43F5E', '#F59E0B', '#10B981', '#3B82F6', '#A855F7', '#EC4899'], warnaBalon = ['#F9A8D4', '#7DD3FC', '#FDE68A', '#C4B5FD', '#86EFAC'];
    var n = jenis === 'bintang' ? 28 : jenis === 'balon' ? 9 : 16, html = '';
    for (var i = 0; i < n; i++) {
      var gaya = 'left:' + (Math.random() * 100).toFixed(1) + '%;animation-duration:' + (jenis === 'bintang' ? 2 + Math.random() * 3 : jenis === 'balon' ? 14 + Math.random() * 10 : 9 + Math.random() * 9).toFixed(1) + 's;animation-delay:-' + (Math.random() * 14).toFixed(1) + 's;--geser:' + Math.round(Math.random() * 120 - 60) + 'px;';
      if (jenis === 'bintang') gaya += 'top:' + (Math.random() * 100).toFixed(1) + '%;';
      if (jenis === 'konfeti') gaya += 'background:' + warnaKonfeti[i % warnaKonfeti.length] + ';';
      if (jenis === 'balon') gaya += 'background:' + warnaBalon[i % warnaBalon.length] + ';';
      gaya += 'transform:scale(' + (0.6 + Math.random() * 0.7).toFixed(2) + ')';
      html += '<i class="' + jenis + '" style="' + gaya + '"></i>';
    }
    w.innerHTML = html;
  }

  /* ---------- hitung mundur ---------- */
  var tikMundur = null;
  function mulaiMundur(iso) {
    var el = document.getElementById('mundur'), target = urai(iso); clearInterval(tikMundur);
    if (!target) { el.hidden = true; return; }
    function tik() {
      var s = Math.floor((target - Date.now()) / 1000);
      if (s <= 0) { el.outerHTML = '<p class="selesai-acara" id="mundur">' + (s > -86400 ? '🎉 Acara sedang berlangsung hari ini!' : 'Terima kasih atas doa & kehadiran Anda 🙏') + '</p>'; clearInterval(tikMundur); return; }
      var p = function (n) { return String(n).padStart(2, '0'); };
      el.innerHTML = [[Math.floor(s / 86400), 'Hari'], [Math.floor(s % 86400 / 3600), 'Jam'], [Math.floor(s % 3600 / 60), 'Menit'], [s % 60, 'Detik']].map(function (x) { return '<div><b>' + p(x[0]) + '</b><small>' + x[1] + '</small></div>'; }).join('');
    }
    tik(); tikMundur = setInterval(tik, 1000);
  }

  /* ---------- kalender ---------- */
  function kalender(a) {
    var mulai = urai(a.Tanggal_Acara); if (!mulai) return;
    var selesai = new Date(mulai.getTime() + 3 * 3600e3), f = function (d) { var p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + 'T' + p(d.getHours()) + p(d.getMinutes()) + '00'; };
    var g = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(a.Judul_Acara) + '&dates=' + f(mulai) + '/' + f(selesai) + '&location=' + encodeURIComponent(a.Lokasi_Nama + ', ' + (a.Lokasi_Alamat || '')) + '&details=' + encodeURIComponent('Undangan: ' + linkUmum());
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//UndanganKu//ID', 'BEGIN:VEVENT', 'UID:' + (a.Slug || 'acara') + '@undanganku', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(mulai), 'DTEND:' + f(selesai), 'SUMMARY:' + a.Judul_Acara.replace(/[,;]/g, ' '), 'LOCATION:' + (a.Lokasi_Nama + ' ' + (a.Lokasi_Alamat || '')).replace(/[,;]/g, ' '), 'DESCRIPTION:' + linkUmum(), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var lt = document.createElement('div'); lt.className = 'lihat'; lt.style.background = 'rgba(0,0,0,.55)';
    lt.innerHTML = '<div class="kartu-u" style="width:min(340px,90vw);display:grid;gap:10px;text-align:center"><b style="font-size:17px">Simpan ke Kalender</b><a class="tbl-u aksen" target="_blank" rel="noopener" href="' + esc(g) + '">' + ik('kalender', 'k') + ' Google Calendar</a><a class="tbl-u garis" download="' + esc((a.Slug || 'acara') + '.ics') + '" href="' + URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })) + '">' + ik('unduh', 'k') + ' Kalender HP / Outlook (.ics)</a><button class="tbl-u garis" data-tutup>Tutup</button></div>';
    lt.addEventListener('click', function (e) { if (e.target === lt || e.target.closest('[data-tutup]') || e.target.closest('a')) setTimeout(function () { lt.remove(); }, 50); });
    document.body.appendChild(lt);
  }

  /* ---------- galeri + lightbox ---------- */
  function pasangGaleri() {
    var g = document.querySelector('.galeri'); if (!g) return;
    g.addEventListener('click', function (e) { var b = e.target.closest('[data-foto]'); if (b) lihat(+b.getAttribute('data-foto')); });
  }
  function lihat(i) {
    var foto = D.acara.Galeri_Foto, lt = document.createElement('div'); lt.className = 'lihat'; lt.setAttribute('role', 'dialog');
    function gambar() { lt.innerHTML = '<img src="' + esc(foto[i]) + '" alt=""><button class="tutup" aria-label="Tutup">' + ik('tutup') + '</button>' + (foto.length > 1 ? '<button class="ke-kiri" aria-label="Sebelumnya">' + ik('kiri') + '</button><button class="ke-kanan" aria-label="Berikutnya">' + ik('kanan') + '</button>' : '') + '<span class="hit">' + (i + 1) + ' / ' + foto.length + '</span>'; }
    var geser = function (n) { i = (i + n + foto.length) % foto.length; gambar(); };
    lt.addEventListener('click', function (e) { if (e.target.closest('.ke-kiri')) geser(-1); else if (e.target.closest('.ke-kanan')) geser(1); else if (e.target === lt || e.target.closest('.tutup')) tutup(); });
    var x0 = null; lt.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true }); lt.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) geser(dx < 0 ? 1 : -1); x0 = null; });
    var kunci = function (e) { if (e.key === 'Escape') tutup(); if (e.key === 'ArrowRight') geser(1); if (e.key === 'ArrowLeft') geser(-1); };
    function tutup() { lt.remove(); document.removeEventListener('keydown', kunci); }
    document.addEventListener('keydown', kunci); gambar(); document.body.appendChild(lt);
  }

  /* ---------- RSVP ---------- */
  function gambarRsvp(ubah) {
    var k = document.getElementById('kotak-rsvp'), t = D.tamu;
    if (t && t.rsvp && t.rsvp !== 'Belum' && !ubah) {
      k.innerHTML = '<div class="sukses-rsvp"><span class="centang">' + ik('centang') + '</span><b style="font-size:18px">Terima kasih, ' + esc(t.nama) + '!</b><p style="margin:0;color:var(--t-redup)">' + (t.rsvp === 'Hadir' ? 'Anda akan <b>hadir</b> bersama ' + t.jumlah + ' orang. Sampai jumpa di hari bahagia!' : 'Anda <b>berhalangan hadir</b>. Terima kasih atas doanya.') + '</p><button class="tbl-u garis" id="ubah-rsvp" style="width:auto">Ubah jawaban</button></div>';
      document.getElementById('ubah-rsvp').onclick = function () { gambarRsvp(true); };
      return;
    }
    k.innerHTML = '<form class="form-u" id="form-rsvp" novalidate><label>Nama' + (t ? '<input class="inp-u" value="' + esc(t.nama) + '" readonly>' : '<input class="inp-u" name="nama" maxlength="60" placeholder="Tulis nama Anda" autocomplete="name" required>') + '</label>' +
      '<div class="lbl">Konfirmasi Kehadiran<div class="pilihan-hadir"><label><input type="radio" name="status" value="Hadir"' + (t && t.rsvp === 'Hadir' ? ' checked' : '') + '> Hadir</label><label><input type="radio" name="status" value="Tidak Hadir"' + (t && t.rsvp === 'Tidak Hadir' ? ' checked' : '') + '> Tidak Hadir</label></div></div>' +
      '<label id="baris-jumlah">Jumlah yang hadir<select class="inp-u" name="jumlah">' + [1, 2, 3, 4, 5].map(function (n) { return '<option value="' + n + '"' + (t && t.jumlah === n ? ' selected' : n === 2 && !(t && t.jumlah) ? ' selected' : '') + '>' + n + ' orang</option>'; }).join('') + '</select></label>' +
      '<label>Ucapan & Doa<textarea class="inp-u" name="ucapan" maxlength="500" placeholder="Tuliskan ucapan dan doa terbaik…">' + esc(t ? t.ucapan : '') + '</textarea></label>' +
      '<input class="madu" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<span class="galat-u" id="galat-rsvp" hidden></span><button class="tbl-u aksen" type="submit">' + ik('kirim', 'k') + ' Kirim Konfirmasi</button></form>';
    var f = document.getElementById('form-rsvp'), bj = document.getElementById('baris-jumlah');
    var sinkron = function () { var s = f.querySelector('[name=status]:checked'); bj.hidden = !(s && s.value === 'Hadir'); };
    f.addEventListener('change', sinkron); sinkron();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var s = f.querySelector('[name=status]:checked'), g = document.getElementById('galat-rsvp'), tbl = f.querySelector('[type=submit]');
      var data = { u: SLUG, t: t ? t.slug : '', status: s ? s.value : '', jumlah: f.jumlah.value, ucapan: f.ucapan.value.trim(), nama: f.nama ? f.nama.value.trim() : '', hp: f.hp.value };
      g.hidden = true;
      if (!data.status) { g.textContent = 'Pilih Hadir atau Tidak Hadir.'; g.hidden = false; return; }
      if (!t && !data.nama) { g.textContent = 'Tulis nama Anda.'; g.hidden = false; f.nama.focus(); return; }
      if (D.pratinjau) { toast('Mode pratinjau: RSVP tidak disimpan'); return; }
      tbl.disabled = true; tbl.innerHTML = 'Mengirim…';
      api('publik.rsvp', data).then(function (r) {
        D.tamu = r.tamu; D.ucapan = r.ucapan; simpanCache();
        gambarRsvp(); gambarUcapan(true); toast('Konfirmasi terkirim. Terima kasih!');
        if (!t) { try { localStorage.setItem('uk_rsvp_' + SLUG, '1'); } catch (e2) { } }
      }, function (er) { tbl.disabled = false; tbl.innerHTML = ik('kirim', 'k') + ' Kirim Konfirmasi'; g.textContent = er.message || 'Gagal mengirim. Periksa koneksi lalu coba lagi.'; g.hidden = false; });
    });
  }

  function gambarUcapan(baru) {
    var u = D.ucapan || { jumlah: 0, daftar: [] };
    document.getElementById('hitung-ucapan').innerHTML = ik('hati', 'k') + ' ' + u.jumlah + ' Ucapan';
    document.getElementById('dinding').innerHTML = u.daftar.length ? u.daftar.map(function (x, i) {
      return '<div class="ucapan-u' + (baru && i === 0 ? ' baru' : '') + '"><span class="av">' + esc(inisial(x.nama)) + '</span><div style="min-width:0"><div class="b1"><b>' + esc(x.nama) + '</b>' + (x.status === 'Hadir' ? '<span class="st">Hadir</span>' : x.status === 'Tidak Hadir' ? '<span class="st tidak">Tidak Hadir</span>' : '') + '</div><p>' + esc(x.ucapan) + '</p><small>' + esc(relatif(x.waktu)) + '</small></div></div>';
    }).join('') : '<p style="color:var(--t-redup)">Jadilah yang pertama memberikan ucapan 💌</p>';
  }

  /* ---------- muat data ---------- */
  function simpanCache() { if (MODE !== 'normal') return; try { localStorage.setItem(kunciCache, JSON.stringify({ t: Date.now(), d: D })); } catch (e) { } }
  function halamanGalat(judul, pesan) {
    pasangTema({ kode: 'romantis-emas' });
    document.getElementById('sampul').hidden = true; document.body.classList.remove('terkunci');
    var isi = document.getElementById('isi'); isi.hidden = false;
    isi.innerHTML = '<div class="galat-u-hal"><div>' + ORN.bunga + '<h1>' + esc(judul) + '</h1><p>' + pesan + '</p></div></div>';
  }
  function sampulMemuat() { pasangTema({ kode: 'romantis-emas' }); document.getElementById('sampul').innerHTML = '<div class="latar"></div><div class="memuat"><i></i><span>Membuka undangan…</span></div>'; document.getElementById('sampul').className = 'sampul tanpa-foto'; }

  function mulai() {
    document.body.classList.add('terkunci');
    if (MODE === 'demo') return render(dataDemo(q.demo));
    if (MODE === 'pratinjau') {
      sampulMemuat();
      window.addEventListener('message', function (e) {
        if (e.origin !== location.origin || !e.data || e.data.tipe !== 'uk-pratinjau') return;
        var gulir = window.scrollY; render(e.data.data); if (sudahBuka) window.scrollTo(0, gulir);
      });
      var induk = window.parent !== window ? window.parent : window.opener;
      if (induk) induk.postMessage({ tipe: 'uk-minta-pratinjau' }, location.origin);
      return;
    }
    if (!SLUG) return halamanGalat('Undangan tidak ditemukan', 'Periksa kembali tautan undangan yang Anda terima.');
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(CFG.GAS_URL || '') && !/^http:\/\/(localhost|127\.0\.0\.1)/.test(CFG.GAS_URL || '')) return halamanGalat('Belum terhubung', 'Alamat server undangan belum diatur oleh penyelenggara.');
    var cache = null; try { cache = MODE === 'normal' ? JSON.parse(localStorage.getItem(kunciCache) || 'null') : null; } catch (e) { }
    if (cache && cache.d && Date.now() - cache.t < 7 * 86400e3) render(cache.d); else sampulMemuat();
    api('publik.undangan', { u: SLUG, t: SLUG_TAMU, preview: MODE === 'preview' ? 1 : 0 }).then(function (d) {
      var lama = cache && cache.d ? JSON.stringify(cache.d) : '';
      if (JSON.stringify(d) !== lama) {
        if (sudahBuka) { D = d; D.pratinjau = d.pratinjau; gambarUcapan(); if (!document.querySelector('#form-rsvp')) gambarRsvp(); }
        else render(d);
      }
      D = d; simpanCache();
    }, function (er) {
      if (cache && cache.d) return;
      if (er.code === 'NOT_FOUND') halamanGalat('Undangan tidak tersedia', MODE === 'preview' ? 'Masuk ke panel admin di browser ini dulu untuk melihat pratinjau undangan Draft.' : 'Undangan ini belum dipublikasikan, sudah ditutup, atau tautannya salah.');
      else halamanGalat('Gagal memuat undangan', 'Periksa koneksi internet Anda, lalu <a href="" style="color:var(--t-aksen)">muat ulang</a>.');
    });
  }
  mulai();
})();
