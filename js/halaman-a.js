/* halaman-a.js — Dashboard, Daftar Undangan, Wizard Buat/Edit Undangan */
(function () {
  'use strict';
  var esc = UK.esc;
  var JENIS = {
    Nikah: { ikon: 'hati', bg: '#FFE4E6', fg: '#E11D48', sub: 'Resepsi & Akad', judul: 'Pernikahan Arif & Dina', org: 'Arif Rahmad & Dina Aulia', sesi: ['Akad Nikah', 'Resepsi'] },
    Wisuda: { ikon: 'toga', bg: '#E0F2FE', fg: '#0284C7', sub: 'Kelulusan & Syukuran', judul: 'Wisuda Siska Putri', org: 'Keluarga Besar Siska Putri', sesi: ['Prosesi Wisuda', 'Syukuran'] },
    Ultah: { ikon: 'kue', bg: '#FEF9C3', fg: '#CA8A04', sub: 'Pesta Ulang Tahun', judul: 'Ulang Tahun ke-5 Rayyan', org: 'Ayah & Bunda Rayyan', sesi: ['Pesta Ulang Tahun'] },
    Khitan: { ikon: 'pesta', bg: '#DCFCE7', fg: '#16A34A', sub: 'Walimatul Khitan', judul: 'Walimatul Khitan Ahmad Putra', org: 'Keluarga Bpk. Hasan', sesi: ['Khitanan', 'Walimah'] },
    Lainnya: { ikon: 'kalender', bg: '#EDE9FE', fg: '#7C3AED', sub: 'Acara Khusus', judul: 'Syukuran Rumah Baru', org: 'Keluarga Bpk. Andi', sesi: ['Acara'] }
  };
  window.JENIS = JENIS;
  function lcJenis(j) { return '<span class="lc ' + esc(j) + '">' + esc(j === 'Khitan' ? 'Khitanan' : j) + '</span>'; }
  function lcStatus(s) { return '<span class="lc ' + esc(s) + '">' + esc(s) + '</span>'; }
  window.lcJenis = lcJenis; window.lcStatus = lcStatus;

  /* =================================================================
   * DASHBOARD
   * ================================================================= */
  Router.daftar('dashboard', {
    judul: 'Dashboard', kerangka: 'dashboard',
    muat: function () { return [['dash.data', {}]]; },
    render: function (ctx) {
      return Q('dash.data', {}).then(function (d) {
        if (ctx.basi()) return;
        var nama = (Sesi.me && Sesi.me.nama) || 'Admin';
        if (!d.totalUndangan) {
          ctx.el.innerHTML = '<div class="kepala"><div><h1>Selamat datang, ' + esc(nama) + ' 👋</h1><p>Tiga langkah untuk mulai menyebar undangan digital.</p></div></div>' +
            '<div class="kartu">' + UI.kosong('suratBuka', 'Belum ada undangan', 'Buat undangan pertama Anda: pilih jenis acara, isi detail, pilih template & musik, lalu bagikan link personal ke tamu lewat WhatsApp.', '<a class="tbl utama-m" href="#/buat">' + ik('tambah', 'k') + ' Buat Undangan Pertama</a>') + '</div>' +
            '<div class="grid-3">' + [['pengaturan', 'Atur alamat situs', 'Isi alamat situs di Pengaturan agar link undangan benar.', '#/pengaturan'], ['musik', 'Tambah musik latar', 'Unggah MP3 favorit untuk diputar di undangan.', '#/musik'], ['palet', 'Lihat template', 'Enam gaya siap pakai: nikah, wisuda, ulang tahun, khitan.', '#/template']].map(function (x) {
              return '<a class="kartu-mini" href="' + x[3] + '"><span class="avatar" style="background:#FFF5CC;color:#1A1A2E">' + ik(x[0], 'k') + '</span><b>' + x[1] + '</b><small>' + x[2] + '</small></a>';
            }).join('') + '</div>';
          return;
        }
        var t = d.total, persen = function (n) { return t.tamu ? Math.round(n / t.tamu * 1000) / 10 : 0; };
        var h = '<div class="kpi">' +
          '<a class="stat kuning" href="#/undangan?status=Aktif"><span class="lbl">Total Undangan Aktif</span><span class="ik-bulat">' + ik('surat') + '</span><span class="nil angka">' + UK.angka(d.undanganAktif) + '</span><span class="ket pil">' + ik('naik', 'k') + ' +' + d.undanganBulanIni + ' bulan ini</span></a>' +
          '<div class="stat merah"><span class="lbl">Total Tamu</span><span class="ik-bulat">' + ik('orang') + '</span><span class="nil angka">' + UK.angka(t.tamu) + '</span><span class="ket pil">+' + UK.angka(d.tamuMingguIni) + ' minggu ini</span></div>' +
          '<div class="stat biru"><span class="lbl">RSVP Hadir</span><span class="ik-bulat">' + ik('centangLingkar') + '</span><span class="nil angka">' + UK.angka(t.hadir) + '</span><span class="ket">' + String(persen(t.hadir)).replace('.', ',') + '% dari total tamu · ' + UK.angka(t.orang) + ' orang</span></div>' +
          '<div class="stat gelap"><span class="lbl">Belum Respons</span><span class="ik-bulat">' + ik('jam') + '</span><span class="nil angka">' + UK.angka(t.belum) + '</span><span class="ket">Menunggu konfirmasi · ' + UK.angka(t.dibuka) + ' link dibuka</span></div></div>';
        h += '<div class="grid-58"><div class="kartu"><div class="kartu-kepala"><div><h3>Proporsi RSVP</h3><p>Status kehadiran seluruh tamu</p></div><span class="chip">Semua Acara</span></div>' +
          '<div class="donut-wrap">' + Grafik.donat([{ nilai: t.hadir, warna: '#10B981', nama: 'Hadir' }, { nilai: t.tidak, warna: '#E53935', nama: 'Tidak Hadir' }, { nilai: t.belum, warna: '#94A3B8', nama: 'Belum' }]) + '<div class="donut-tengah"><div><b class="angka">' + UK.angka(t.tamu) + '</b><small>Total Tamu</small></div></div></div>' +
          '<div class="legenda"><div><span><i class="dot" style="background:#10B981"></i>Hadir</span><b>' + Math.round(persen(t.hadir)) + '%</b></div><div><span><i class="dot" style="background:#E53935"></i>Tidak Hadir</span><b>' + Math.round(persen(t.tidak)) + '%</b></div><div><span><i class="dot" style="background:#94A3B8"></i>Belum</span><b>' + Math.round(persen(t.belum)) + '%</b></div></div></div>' +
          '<div class="kartu"><div class="kartu-kepala"><div><h3>Jumlah Tamu per Undangan</h3><p>' + d.perUndangan.length + ' undangan dengan tamu terbanyak</p></div><span class="chip">Semua Waktu</span></div>' +
          (d.perUndangan.length ? Grafik.batang(d.perUndangan.map(function (x) { return { nama: x.judul, nilai: x.tamu }; }), 'Tamu') : UI.kosong('orang', 'Belum ada tamu', 'Tambahkan tamu dari menu Daftar Undangan.')) +
          '<div class="kaki-kartu"><span>Total tamu terdata: ' + UK.angka(t.tamu) + ' orang</span><a href="#/undangan">Lihat detail →</a></div></div></div>';
        var lbl = d.tren.map(function (x) { var p = x.tgl.split('-'); return +p[2] + ' ' + UK.BULAN[+p[1] - 1].slice(0, 3); });
        h += '<div class="kartu"><div class="kartu-kepala"><div><h3>Tren RSVP 14 Hari Terakhir</h3><p>Konfirmasi masuk per hari</p></div><div class="saring"><span class="chip"><i class="dot" style="background:#10B981"></i> Hadir</span><span class="chip"><i class="dot" style="background:#E53935"></i> Tidak Hadir</span></div></div>' +
          '<div data-garis style="min-height:200px"></div></div>';
        var seriTren = [{ nama: 'Hadir', warna: '#10B981', nilai: d.tren.map(function (x) { return x.hadir; }) }, { nama: 'Tidak Hadir', warna: '#E53935', nilai: d.tren.map(function (x) { return x.tidak; }) }];
        ctx.nanti(function () { var g = ctx.el.querySelector('[data-garis]'); if (g) g.innerHTML = Grafik.garis(lbl, seriTren, g.clientWidth); });
        h += '<div class="grid-2"><div class="kartu"><div class="kartu-kepala"><h3>Undangan Terbaru</h3><a href="#/undangan" style="color:var(--merah);font-weight:600">Lihat Semua</a></div><div class="grid-terbaru">' +
          d.terbaru.map(function (u) { return '<a class="kartu-mini" href="#/tamu/' + esc(u.id) + '"><div class="baris1">' + lcJenis(u.jenis) + lcStatus(u.status) + '</div><b>' + esc(u.judul) + '</b><small>' + ik('kalender', 'k') + UK.tglPendek(u.tanggal) + '</small></a>'; }).join('') + '</div></div>' +
          '<div class="kartu"><div class="kartu-kepala"><h3>Ucapan Terbaru</h3><a href="#/ucapan" style="color:var(--merah);font-weight:600">Lihat Semua</a></div>' +
          (d.ucapanTerbaru.length ? '<div class="list-ucapan">' + d.ucapanTerbaru.map(function (u) { return '<div class="item">' + UK.avatar(u.nama, 44) + '<div style="min-width:0"><div class="baris1"><b>' + esc(u.nama) + '</b><small>' + UK.relatif(u.waktu) + '</small></div><p title="' + esc(u.ucapan) + '">' + esc(u.ucapan) + '</p></div></div>'; }).join('') + '</div>'
            : UI.kosong('pesan', 'Belum ada ucapan', 'Ucapan dari tamu akan muncul di sini.')) + '</div></div>';
        ctx.el.innerHTML = h;
      });
    }
  });

  /* =================================================================
   * DAFTAR UNDANGAN
   * ================================================================= */
  var PER_HAL = 10;
  Router.daftar('undangan', {
    judul: 'Daftar Undangan', menu: 'undangan',
    muat: function () { return [['undangan.list', {}]]; },
    render: function (ctx) {
      var st = ctx.st();
      if (ctx.q.q !== undefined) st.cari = ctx.q.q;
      if (ctx.q.status) st.status = ctx.q.status;
      st.hal = st.hal || 1;
      return Q('undangan.list', {}).then(function (daftar) {
        if (ctx.basi()) return;
        ctx.el.innerHTML = '<div class="kepala"><div><h1>Daftar Undangan</h1><p>Kelola seluruh undangan digital, pantau RSVP tamu, dan atur status publikasi.</p></div><div class="kanan"><a class="tbl utama-m" href="#/buat">' + ik('tambah', 'k') + ' Buat Undangan Baru</a></div></div>' +
          '<div class="kartu" style="padding:16px"><div class="saring"><select class="inp lebar-auto" data-f="jenis"><option value="">Semua Jenis Acara</option>' + Object.keys(JENIS).map(function (j) { return '<option' + (st.jenis === j ? ' selected' : '') + '>' + j + '</option>'; }).join('') + '</select>' +
          '<select class="inp lebar-auto" data-f="status"><option value="">Semua Status</option>' + ['Aktif', 'Draft', 'Nonaktif'].map(function (s) { return '<option' + (st.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
          '<div class="cari">' + ik('cari', 'k') + '<input class="inp" data-f="cari" placeholder="Cari judul acara atau alamat…" value="' + esc(st.cari || '') + '"></div></div></div>' +
          '<div class="kartu rapat" data-tabel></div>';
        var wadah = ctx.el.querySelector('[data-tabel]');
        function gambar() {
          var c = (st.cari || '').toLowerCase();
          var hasil = daftar.filter(function (u) { return (!st.jenis || u.Jenis === st.jenis) && (!st.status || u.Status === st.status) && (!c || (u.Judul_Acara + ' ' + u.Slug + ' ' + u.Lokasi_Nama).toLowerCase().indexOf(c) > -1); });
          var nHal = Math.max(1, Math.ceil(hasil.length / PER_HAL)); if (st.hal > nHal) st.hal = nHal;
          var awal = (st.hal - 1) * PER_HAL, hal = hasil.slice(awal, awal + PER_HAL);
          if (!daftar.length) { wadah.innerHTML = UI.kosong('suratBuka', 'Belum ada undangan', 'Mulai dengan membuat undangan pertama Anda.', '<a class="tbl utama-m" href="#/buat">' + ik('tambah', 'k') + ' Buat Undangan</a>'); return; }
          if (!hasil.length) { wadah.innerHTML = UI.kosong('cari', 'Tidak ada yang cocok', 'Ubah filter atau kata pencarian.'); return; }
          wadah.innerHTML = '<div class="tabel-wrap"><table class="tbl-data kartu-hp"><thead><tr><th>No</th><th>Judul Acara</th><th>Jenis</th><th>Tanggal</th><th>Jumlah Tamu</th><th>RSVP Progress</th><th>Status</th><th style="text-align:right">Aksi</th></tr></thead><tbody>' +
            hal.map(function (u, i) {
              var link = UK.linkUndangan(u.Slug);
              return '<tr><td class="no-hp angka">' + (awal + i + 1) + '</td><td class="judul-sel lebar"><b>' + esc(u.Judul_Acara) + '</b><small>' + esc(link.replace(/^https?:\/\//, '')) + '</small></td>' +
                '<td data-l="Jenis">' + lcJenis(u.Jenis) + '</td><td data-l="Tanggal">' + UK.tglPendek(u.Tanggal_Acara) + '</td><td data-l="Tamu" class="angka"><b>' + UK.angka(u.stat.tamu) + '</b> Tamu</td>' +
                '<td data-l="RSVP" class="lebar"><div class="progres"><div class="rel"><div class="isi" style="width:' + u.rsvpPersen + '%"></div></div><b class="angka">' + u.rsvpPersen + '%</b></div></td>' +
                '<td data-l="Status"><button class="lc ' + esc(u.Status) + '" style="border:0;cursor:pointer" data-aksi="status" data-id="' + esc(u.ID) + '" title="Ubah status">' + esc(u.Status) + ' ▾</button></td>' +
                '<td class="lebar"><div class="aksi">' +
                '<button class="aksi-ikon" data-aksi="lihat" data-id="' + esc(u.ID) + '" title="Lihat undangan">' + ik('mata') + '</button>' +
                '<a class="aksi-ikon" href="#/tamu/' + esc(u.ID) + '" title="Kelola tamu & kirim WA">' + ik('orang') + '</a>' +
                '<a class="aksi-ikon" href="#/rsvp/' + esc(u.ID) + '" title="Monitor RSVP">' + ik('grafik') + '</a>' +
                '<a class="aksi-ikon" href="#/edit/' + esc(u.ID) + '" title="Edit">' + ik('pensil') + '</a>' +
                '<button class="aksi-ikon" data-aksi="duplikat" data-id="' + esc(u.ID) + '" title="Duplikat">' + ik('salin') + '</button>' +
                '<button class="aksi-ikon bahaya" data-aksi="hapus" data-id="' + esc(u.ID) + '" title="Hapus">' + ik('hapus') + '</button></div></td></tr>';
            }).join('') + '</tbody></table></div>' +
            '<div class="paging"><span>Menampilkan <b>' + (awal + 1) + '–' + (awal + hal.length) + '</b> dari <b>' + hasil.length + '</b> undangan</span><div class="hal"><button data-hal="' + (st.hal - 1) + '"' + (st.hal <= 1 ? ' disabled' : '') + '>Sebelumnya</button>' +
            Array.from({ length: nHal }, function (_, i) { return i + 1; }).filter(function (n) { return n === 1 || n === nHal || Math.abs(n - st.hal) <= 1; }).map(function (n) { return '<button data-hal="' + n + '"' + (n === st.hal ? ' class="aktif"' : '') + '>' + n + '</button>'; }).join('') +
            '<button data-hal="' + (st.hal + 1) + '"' + (st.hal >= nHal ? ' disabled' : '') + '>Berikutnya</button></div></div>';
        }
        gambar();
        ctx.on('change', '[data-f]', function (e, t) { st[t.getAttribute('data-f')] = t.value; st.hal = 1; gambar(); });
        ctx.on('input', '[data-f=cari]', UK.debounce(function (e, t) { st.cari = t.value; st.hal = 1; gambar(); }, 150));
        ctx.on('click', '[data-hal]', function (e, t) { st.hal = +t.getAttribute('data-hal'); gambar(); });
        ctx.on('click', '[data-aksi]', function (e, t) {
          var id = t.getAttribute('data-id'), u = daftar.filter(function (x) { return x.ID === id; })[0], aksi = t.getAttribute('data-aksi');
          if (!u) return;
          if (aksi === 'lihat') window.open(u.Status === 'Aktif' ? UK.linkUndangan(u.Slug) : UK.linkPratinjau(u.Slug), '_blank', 'noopener');
          if (aksi === 'status') ubahStatus(u);
          if (aksi === 'duplikat') {
            UI.konfirmasi({ judul: 'Duplikat undangan?', pesan: 'Salinan <b>' + esc(u.Judul_Acara) + '</b> akan dibuat sebagai Draft (tanpa tamu). Cocok untuk acara serupa.', ya: 'Duplikat' }).then(function (ya) {
              if (!ya) return;
              T('undangan.duplikat', { id: id }, { sesudah: [['undangan.list', {}]] }).then(function (r) { UI.toast('Salinan dibuat: ' + r.Judul_Acara); Router.muatUlang(); }, UI.galat);
            });
          }
          if (aksi === 'hapus') {
            UI.konfirmasi({ judul: 'Hapus undangan?', bahaya: true, pesan: '<b>' + esc(u.Judul_Acara) + '</b> beserta <b>' + u.stat.tamu + ' tamu</b> dan seluruh RSVP-nya akan dihapus permanen. Link yang sudah dibagikan tidak bisa dibuka lagi.', ya: 'Hapus permanen' }).then(function (ya) {
              if (!ya) return;
              T('undangan.hapus', { id: id }, { sesudah: [['undangan.list', {}]] }).then(function () { UI.toast('Undangan dihapus'); Router.muatUlang(); }, UI.galat);
            });
          }
        });
      });
    }
  });

  function ubahStatus(u) {
    var m = UI.modal({
      judul: 'Status: ' + u.Judul_Acara, ikon: 'surat', ikonGaya: 'background:#FFF5CC;color:#1A1A2E',
      isi: [['Aktif', 'Undangan bisa dibuka tamu dan menerima RSVP.'], ['Draft', 'Masih disiapkan. Hanya bisa dipratinjau admin.'], ['Nonaktif', 'Ditutup. Link tidak bisa dibuka lagi.']].map(function (s) {
        return '<button class="kartu-pilih' + (u.Status === s[0] ? ' pilih' : '') + '" data-s="' + s[0] + '" style="text-align:left;justify-items:start;padding:16px">' + lcStatus(s[0]) + '<small>' + s[1] + '</small></button>';
      }).join('')
    });
    m.el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return;
      var s = b.getAttribute('data-s'); if (s === u.Status) { m.tutup(); return; }
      UI.sibuk(b, true);
      T('undangan.status', { id: u.ID, status: s }, { sesudah: [['undangan.list', {}]] }).then(function () { m.tutup(); UI.toast('Status diubah menjadi ' + s); Router.muatUlang(); }, function (er) { UI.sibuk(b, false); UI.galat(er); });
    });
  }
  window.ubahStatusUndangan = ubahStatus;

  /* =================================================================
   * WIZARD BUAT / EDIT UNDANGAN
   * ================================================================= */
  var LANGKAH = ['Jenis Acara', 'Detail Acara', 'Pilih Template', 'Pilih Musik', 'Upload Foto', 'Preview & Publish'];
  function dataKosong() { return { ID: '', Jenis: '', Judul_Acara: '', Nama_Penyelenggara: '', Tanggal_Acara: '', Lokasi_Nama: '', Lokasi_Alamat: '', Lokasi_Maps_URL: '', Pesan_Khusus: '', Template_ID: '', Musik_ID: '', Foto_Cover_URL: '', Galeri_Foto: [], Sesi: [], Slug: '', Status: 'Draft' }; }
  function simpanDraftLokal(w) { if (!w.data.ID) try { sessionStorage.setItem('uk_draft', JSON.stringify(w)); } catch (e) { } }

  function wizard(ctx, w) {
    var boot = Sesi.boot || {}, d = w.data;
    var mode = d.ID ? 'Edit Undangan' : 'Buat Undangan Baru';
    ctx.el.innerHTML = '<div class="kepala"><div>' + (d.ID ? '<a class="kembali" href="#/undangan">' + ik('kiri', 'k') + ' Kembali ke Daftar Undangan</a>' : '') + '<h1>' + mode + '</h1><p>Lengkapi informasi acara untuk membuat undangan digital yang siap dibagikan.</p></div><span class="chip" style="background:var(--kuning);border-color:var(--kuning)" data-chip>' + ik('kilau', 'k') + ' Langkah ' + w.langkah + ' dari 6</span></div>' +
      '<div class="kartu rapat"><div class="langkah-bar" data-bar></div></div><div class="kartu" data-panel></div>';
    var bar = ctx.el.querySelector('[data-bar]'), panel = ctx.el.querySelector('[data-panel]');

    function gambarBar() {
      bar.innerHTML = LANGKAH.map(function (n, i) {
        var no = i + 1, kls = no === w.langkah ? 'aktif' : no < w.langkah || no <= w.maks ? 'selesai' : '';
        var sub = no === w.langkah ? 'Aktif' : (no < w.langkah || no <= w.maks) ? 'Selesai' : no === 6 ? 'Akhir' : 'Langkah ' + no;
        return (i ? '<span class="lgk-garis"></span>' : '') + '<button class="lgk ' + kls + '" data-ke="' + no + '"' + (no > w.maks ? ' disabled' : '') + '><span class="no">' + (kls === 'selesai' && no !== w.langkah ? ik('centang', 'k') : no) + '</span><span><small>' + sub + '</small><b>' + no + '. ' + n + '</b></span></button>';
      }).join('');
      ctx.el.querySelector('[data-chip]').innerHTML = ik('kilau', 'k') + ' Langkah ' + w.langkah + ' dari 6';
      var akt = bar.querySelector('.aktif'); if (akt && akt.scrollIntoView) akt.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
    function kaki(lanjutTeks, tanpaKembali) {
      return '<div class="kaki-wizard"><div>' + (tanpaKembali ? '' : '<button class="tbl" data-nav="kembali">' + ik('kiri', 'k') + ' Kembali</button>') + '</div><div class="kanan">' +
        (w.langkah >= 2 ? '<button class="tbl hantu" data-nav="draft">' + ik('simpan', 'k') + ' Simpan Draft</button>' : '') +
        (lanjutTeks ? '<button class="tbl utama-m" data-nav="lanjut">' + lanjutTeks + ' ' + ik('kanan', 'k') + '</button>' : '') + '</div></div>';
    }
    function bacaForm() {
      panel.querySelectorAll('[name]').forEach(function (inp) { if (inp.name in d && !inp.closest('[data-sesi]')) d[inp.name] = inp.value.trim(); });
      var sesi = []; panel.querySelectorAll('[data-sesi]').forEach(function (r) { var n = r.querySelector('[name=nama]').value.trim(); if (n) sesi.push({ nama: n, mulai: r.querySelector('[name=mulai]').value, selesai: r.querySelector('[name=selesai]').value.trim() }); });
      if (panel.querySelector('[data-sesi-wadah]')) d.Sesi = sesi;
      simpanDraftLokal(w);
    }
    function validasi(no) {
      var f = {};
      if (no === 1 && !d.Jenis) { UI.toast('Pilih jenis acara dulu.', 'galat'); return false; }
      if (no === 2) {
        if (!d.Judul_Acara) f.Judul_Acara = 'Judul acara wajib diisi.';
        if (!d.Nama_Penyelenggara) f.Nama_Penyelenggara = 'Nama penyelenggara wajib diisi.';
        if (!d.Tanggal_Acara) f.Tanggal_Acara = 'Tanggal & waktu wajib diisi.';
        if (!d.Lokasi_Nama) f.Lokasi_Nama = 'Nama lokasi wajib diisi.';
        if (d.Lokasi_Maps_URL && !/^https:\/\//.test(d.Lokasi_Maps_URL)) f.Lokasi_Maps_URL = 'Tautan harus diawali https://';
        if (Object.keys(f).length) { UI.galatForm(panel, { message: 'Lengkapi isian yang ditandai.', fields: f }); return false; }
      }
      if (no === 3 && !d.Template_ID) { UI.toast('Pilih salah satu template.', 'galat'); return false; }
      return true;
    }
    function ke(no) {
      if (no > w.langkah) { for (var i = w.langkah; i < no; i++) if (!validasi(i)) return; }
      w.langkah = no; w.maks = Math.max(w.maks, no); simpanDraftLokal(w); gambarBar(); gambarPanel();
      ctx.el.scrollIntoView ? window.scrollTo({ top: 0, behavior: 'smooth' }) : 0;
    }

    function gambarPanel() {
      var L = w.langkah, h = '';
      if (L === 1) {
        h = '<div class="kartu-kepala"><div><h3>Pilih Jenis Acara</h3><p>Tentukan kategori acara untuk menyesuaikan tata letak dan fitur undangan.</p></div></div><div class="pilih-jenis">' +
          Object.keys(JENIS).map(function (j) { var x = JENIS[j]; return '<button class="kartu-pilih' + (d.Jenis === j ? ' pilih' : '') + '" data-jenis="' + j + '"><span class="bulat" style="background:' + x.bg + ';color:' + x.fg + '">' + ik(x.ikon, 'b') + '</span><b>' + (j === 'Khitan' ? 'Khitan' : j) + '</b><small>' + x.sub + '</small></button>'; }).join('') + '</div>' + kaki('Lanjut ke Detail Acara', true);
      }
      if (L === 2) {
        var x = JENIS[d.Jenis] || JENIS.Lainnya;
        if (!d.Sesi.length) d.Sesi = x.sesi.map(function (n, i) { return { nama: n, mulai: i ? '11:00' : '09:00', selesai: i ? 'Selesai' : (i + 11) + ':00' }; });
        var bidang = function (nama, label, wajib, attr, penuh, catatan) { return '<div class="bidang' + (penuh ? ' penuh' : '') + '"><label for="f-' + nama + '">' + label + (wajib ? ' <span class="wajib">*</span>' : '') + '</label>' + attr + (catatan ? '<small>' + catatan + '</small>' : '') + '</div>'; };
        h = '<div class="kartu-kepala"><div><h3>Detail Acara</h3><p>Isi informasi utama yang akan ditampilkan pada halaman depan undangan.</p></div>' + lcJenis(d.Jenis) + '</div><div class="form-grid">' +
          bidang('Judul_Acara', 'Judul Acara', 1, '<input class="inp" id="f-Judul_Acara" name="Judul_Acara" maxlength="120" placeholder="' + esc(x.judul) + '" value="' + esc(d.Judul_Acara) + '">') +
          bidang('Nama_Penyelenggara', d.Jenis === 'Nikah' ? 'Nama Kedua Mempelai' : 'Nama Penyelenggara', 1, '<input class="inp" id="f-Nama_Penyelenggara" name="Nama_Penyelenggara" maxlength="160" placeholder="' + esc(x.org) + '" value="' + esc(d.Nama_Penyelenggara) + '">', 0, d.Jenis === 'Nikah' ? 'Ditulis besar di sampul, mis. "Arif & Dina".' : 'Ditulis besar di sampul bila ≤ 34 huruf, mis. "' + esc(x.org.replace(/^(Keluarga( Besar)?|Ayah & Bunda|Keluarga Bpk\.) /, '')) + '".') +
          bidang('Tanggal_Acara', 'Tanggal & Waktu Acara', 1, '<input class="inp" type="datetime-local" id="f-Tanggal_Acara" name="Tanggal_Acara" value="' + esc(String(d.Tanggal_Acara).slice(0, 16)) + '">', 0, 'Dipakai untuk hitung mundur di undangan.') +
          bidang('Lokasi_Nama', 'Nama Lokasi / Gedung', 1, '<input class="inp" id="f-Lokasi_Nama" name="Lokasi_Nama" maxlength="160" placeholder="Gedung Serbaguna Kota" value="' + esc(d.Lokasi_Nama) + '">') +
          bidang('Lokasi_Alamat', 'Alamat Lengkap', 0, '<input class="inp" id="f-Lokasi_Alamat" name="Lokasi_Alamat" maxlength="300" placeholder="Jl. Merdeka No. 10, Kota" value="' + esc(d.Lokasi_Alamat) + '">') +
          bidang('Lokasi_Maps_URL', 'URL Google Maps', 0, '<div class="inp-ikon">' + ik('pin', 'k') + '<input class="inp" id="f-Lokasi_Maps_URL" name="Lokasi_Maps_URL" maxlength="500" placeholder="https://maps.app.goo.gl/…" value="' + esc(d.Lokasi_Maps_URL) + '"></div>', 0, 'Kosongkan bila ingin peta dicari otomatis dari alamat.') +
          '<div class="bidang penuh"><span class="lbl">Susunan Acara</span><div data-sesi-wadah style="display:grid;gap:10px">' + d.Sesi.map(barisSesi).join('') + '</div><button class="tbl hantu kecil" data-tambah-sesi style="justify-self:start">' + ik('tambah', 'k') + ' Tambah sesi</button></div>' +
          bidang('Pesan_Khusus', 'Pesan Khusus', 0, '<textarea class="inp" id="f-Pesan_Khusus" name="Pesan_Khusus" maxlength="1500" placeholder="Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir…">' + esc(d.Pesan_Khusus) + '</textarea>', 1) +
          bidang('Slug', 'Alamat Undangan (opsional)', 0, '<div class="inp-ikon">' + ik('tautan', 'k') + '<input class="inp" id="f-Slug" name="Slug" maxlength="60" placeholder="otomatis dari judul, mis. arif-dina" value="' + esc(d.Slug) + '"></div>', 1, 'Hasil: <b data-slug-pratinjau>' + esc(UK.linkUndangan(d.Slug || slugify(d.Judul_Acara || x.judul))) + '</b>') +
          '</div>' + kaki('Lanjut ke Pilih Template');
      }
      if (L === 3) {
        var tpl = (boot.template || []).filter(function (t) { return t.Status !== 'Nonaktif' || t.ID === d.Template_ID; });
        tpl.sort(function (a, b) { var sa = a.Jenis_Acara === d.Jenis ? 0 : a.Jenis_Acara === 'Universal' ? 1 : 2, sb = b.Jenis_Acara === d.Jenis ? 0 : b.Jenis_Acara === 'Universal' ? 1 : 2; return sa - sb || a.Urutan - b.Urutan; });
        h = '<div class="kartu-kepala"><div><h3>Pilih Template</h3><p>Template yang cocok untuk acara ' + esc(d.Jenis) + ' ditampilkan lebih dulu. Klik untuk memilih.</p></div><a class="tbl hantu kecil" href="#/template">' + ik('palet', 'k') + ' Kelola template</a></div><div class="grid-template">' +
          tpl.map(function (t) { return '<button class="kartu-tpl' + (d.Template_ID === t.ID ? ' pilih' : '') + '" data-tpl="' + esc(t.ID) + '" style="text-align:left;padding:0;cursor:pointer"><div class="atas-tpl">' + miniTema(t.Kode, t.Warna_Utama, d.Nama_Penyelenggara || d.Judul_Acara) + '</div><div class="bawah-tpl"><div><h4>' + esc(t.Nama) + '</h4><div class="meta">' + lcJenis(t.Jenis_Acara === 'Universal' ? 'Lainnya' : t.Jenis_Acara).replace('>Lainnya<', '>Universal<') + '<i class="dot" style="background:' + esc(t.Warna_Utama || TEMA[t.Kode].aksen) + '"></i></div></div>' + (d.Template_ID === t.ID ? '<span class="lc Aktif">' + ik('centang', 'k') + ' Dipilih</span>' : '') + '</div></button>'; }).join('') +
          '</div>' + kaki('Lanjut ke Pilih Musik');
      }
      if (L === 4) {
        var msk = boot.musik || [];
        h = '<div class="kartu-kepala"><div><h3>Pilih Musik Latar</h3><p>Musik diputar otomatis setelah tamu membuka undangan. Tekan ▶ untuk mendengar.</p></div><button class="tbl hantu kecil" data-musik-baru>' + ik('tambah', 'k') + ' Tambah musik</button></div>' +
          '<div class="kartu rapat daftar-musik"><div class="baris-musik' + (!d.Musik_ID ? ' pilih' : '') + '" data-msk="" style="cursor:pointer"><span class="tbl-putar" style="background:var(--surface);color:var(--redup);box-shadow:none">' + ik('bisu') + '</span><div><b>Tanpa musik</b><small>Undangan tampil tanpa suara</small></div><span></span><span></span>' + (!d.Musik_ID ? '<span class="lc Aktif">' + ik('centang', 'k') + ' Dipilih</span>' : '<span></span>') + '</div>' +
          msk.map(function (m) { return '<div class="baris-musik' + (d.Musik_ID === m.ID ? ' pilih' : '') + '" data-msk="' + esc(m.ID) + '" style="cursor:pointer"><button class="tbl-putar" data-putar="' + esc(m.File_URL) + '" aria-label="Putar">' + ik('putar') + '</button><div><b>' + esc(m.Judul) + '</b><small>' + esc(m.Artis || 'Musik latar') + '</small></div><span class="lc info sembunyi-hp">' + esc(m.Kategori || '-') + '</span><span class="angka sembunyi-hp">' + esc(m.Durasi || '') + '</span>' + (d.Musik_ID === m.ID ? '<span class="lc Aktif">' + ik('centang', 'k') + ' Dipilih</span>' : '<span class="tbl hantu kecil">Pilih</span>') + '</div>'; }).join('') + '</div>' +
          (msk.length ? '' : '<div class="catatan kuning">' + ik('info', 'k') + '<span>Perpustakaan musik masih kosong. Klik <b>Tambah musik</b> untuk mengunggah MP3.</span></div>') + kaki('Lanjut ke Upload Foto');
      }
      if (L === 5) {
        h = '<div class="kartu-kepala"><div><h3>Upload Foto</h3><p>Foto sampul tampil di halaman pembuka; galeri tampil sebagai slideshow. Foto dikompres otomatis agar ringan.</p></div></div>' +
          '<div class="grid-2"><div class="bidang"><span class="lbl">Foto Sampul</span>' + (d.Foto_Cover_URL ? '<img class="cover-pratinjau" src="' + esc(d.Foto_Cover_URL) + '" alt="Sampul"><div style="display:flex;gap:8px"><button class="tbl hantu kecil" data-pilih-cover>' + ik('unggah', 'k') + ' Ganti</button><button class="tbl hantu kecil" data-hapus-cover>' + ik('hapus', 'k') + ' Hapus</button></div>'
            : '<div class="zona-unggah" data-pilih-cover data-zona="cover"><span class="bulat">' + ik('gambar') + '</span><b>Klik atau seret foto ke sini</b><small>JPG/PNG, disarankan potret (4:5)</small></div>') +
          '<input type="file" accept="image/*" hidden data-file-cover></div>' +
          '<div class="bidang"><span class="lbl">Galeri Foto (' + d.Galeri_Foto.length + '/30)</span><div class="zona-unggah" data-pilih-galeri data-zona="galeri"><span class="bulat">' + ik('unggah') + '</span><b>Tambah foto galeri</b><small>Bisa pilih banyak sekaligus</small></div><input type="file" accept="image/*" multiple hidden data-file-galeri>' +
          '<div class="galeri-grid" data-galeri>' + d.Galeri_Foto.map(function (u, i) { return '<div class="foto"><img src="' + esc(u) + '" alt="" loading="lazy"><button data-hapus-foto="' + i + '" aria-label="Hapus foto">' + ik('tutup', 'k') + '</button></div>'; }).join('') + '</div>' +
          '<div style="display:flex;gap:8px"><input class="inp" data-url-foto placeholder="atau tempel tautan gambar https://…"><button class="tbl hantu" data-tambah-url>Tambah</button></div></div></div>' +
          '<div class="catatan" style="margin-top:16px">' + ik('info', 'k') + '<span>Foto opsional. Tanpa foto, undangan memakai latar dan ornamen dari template.</span></div>' + kaki('Lanjut ke Preview');
      }
      if (L === 6) {
        var tp = (boot.template || []).filter(function (t) { return t.ID === d.Template_ID; })[0] || {}, mk = (boot.musik || []).filter(function (m) { return m.ID === d.Musik_ID; })[0];
        h = '<div class="pratinjau-wrap"><div class="hp-bingkai"><iframe data-pratinjau title="Pratinjau undangan" src="undangan.html#pratinjau"></iframe></div><div><div class="kartu-kepala"><div><h3>Periksa & Publikasikan</h3><p>Pratinjau di kiri adalah tampilan yang dilihat tamu di HP.</p></div><button class="tbl hantu kecil" data-buka-penuh>' + ik('luar', 'k') + ' Buka layar penuh</button></div>' +
          '<dl class="ringkas-list">' + [['Jenis', lcJenis(d.Jenis)], ['Judul', esc(d.Judul_Acara)], ['Penyelenggara', esc(d.Nama_Penyelenggara)], ['Tanggal', UK.tglPanjang(d.Tanggal_Acara) + ' · ' + UK.jam(d.Tanggal_Acara)], ['Lokasi', esc(d.Lokasi_Nama) + (d.Lokasi_Alamat ? '<br><small style="color:var(--redup)">' + esc(d.Lokasi_Alamat) + '</small>' : '')],
          ['Susunan', d.Sesi.map(function (s) { return esc(s.nama) + ' (' + esc(s.mulai) + (s.selesai ? '–' + esc(s.selesai) : '') + ')'; }).join('<br>') || '-'], ['Template', esc(tp.Nama || '-')], ['Musik', esc(mk ? mk.Judul : 'Tanpa musik')], ['Foto', (d.Foto_Cover_URL ? 'Sampul + ' : 'Tanpa sampul, ') + d.Galeri_Foto.length + ' foto galeri'], ['Alamat', '<code>' + esc(UK.linkUndangan(d.Slug || slugify(d.Judul_Acara))) + '</code>']]
            .map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>' +
          '<div class="catatan kuning" style="margin-top:16px">' + ik('info', 'k') + '<span><b>Publikasikan</b> agar tamu bisa membuka link. Setelah itu Anda diarahkan ke halaman tamu untuk menambah daftar dan mengirim WhatsApp.</span></div>' +
          '<div class="kaki-wizard"><button class="tbl" data-nav="kembali">' + ik('kiri', 'k') + ' Kembali</button><div class="kanan"><button class="tbl hantu" data-nav="draft">' + ik('simpan', 'k') + ' Simpan sebagai Draft</button><button class="tbl utama-m" data-nav="publish">' + ik('kirim', 'k') + ' ' + (d.ID && d.Status === 'Aktif' ? 'Simpan Perubahan' : 'Publikasikan') + '</button></div></div></div></div>';
      }
      panel.innerHTML = h;
      if (L === 6) kirimPratinjau(panel.querySelector('[data-pratinjau]'), d);
    }
    function barisSesi(s) {
      return '<div class="sesi-baris" data-sesi><input class="inp sesi-nama" name="nama" placeholder="Nama sesi, mis. Akad Nikah" value="' + esc(s.nama) + '"><input class="inp" type="time" name="mulai" value="' + esc(s.mulai) + '" aria-label="Jam mulai"><input class="inp" name="selesai" placeholder="Selesai / 12:00" value="' + esc(s.selesai) + '" aria-label="Jam selesai"><button class="aksi-ikon bahaya" data-hapus-sesi aria-label="Hapus sesi">' + ik('hapus', 'k') + '</button></div>';
    }

    /* ---- simpan ---- */
    function simpan(status, tbl) {
      bacaForm();
      if (!validasi(1) || (w.langkah >= 2 && !d.Judul_Acara && !validasi(2))) return;
      if (!d.Judul_Acara || !d.Nama_Penyelenggara || !d.Tanggal_Acara) { ke(2); setTimeout(function () { validasi(2); }, 50); return; }
      var data = {}; Object.keys(d).forEach(function (k) { data[k] = d[k]; });
      data.Status = status;
      UI.sibuk(tbl, true);
      T('undangan.simpan', { data: data }, { sesudah: [['undangan.list', {}]] }).then(function (u) {
        try { sessionStorage.removeItem('uk_draft'); } catch (e) { }
        delete HST['buat|']; delete HST['edit|' + u.ID];
        UI.toast(status === 'Aktif' ? 'Undangan dipublikasikan! Sekarang tambahkan tamu.' : 'Draft tersimpan.');
        location.hash = status === 'Aktif' ? '#/tamu/' + u.ID : '#/undangan';
      }, function (er) {
        UI.sibuk(tbl, false);
        if (er.fields && (er.fields.Judul_Acara || er.fields.Tanggal_Acara || er.fields.Slug || er.fields.Lokasi_Nama || er.fields.Nama_Penyelenggara)) { ke(2); setTimeout(function () { UI.galatForm(panel, er); }, 30); }
        else if (er.fields && er.fields.Template_ID) { ke(3); UI.galat(er); }
        else UI.galat(er);
      });
    }

    /* ---- event ---- */
    ctx.on('click', '[data-ke]', function (e, t) { bacaForm(); ke(+t.getAttribute('data-ke')); });
    ctx.on('click', '[data-nav]', function (e, t) {
      var n = t.getAttribute('data-nav'); bacaForm();
      if (n === 'kembali') ke(Math.max(1, w.langkah - 1));
      if (n === 'lanjut') ke(w.langkah + 1);
      if (n === 'draft') simpan('Draft', t);
      if (n === 'publish') simpan('Aktif', t);
    });
    ctx.on('click', '[data-jenis]', function (e, t) {
      var j = t.getAttribute('data-jenis'), lama = d.Jenis; d.Jenis = j;
      if (lama !== j) { d.Sesi = []; var cocok = (boot.template || []).filter(function (x) { return x.Jenis_Acara === j && x.Status !== 'Nonaktif'; })[0]; if (cocok && (!d.Template_ID || lama)) d.Template_ID = cocok.ID; }
      simpanDraftLokal(w); gambarPanel(); setTimeout(function () { ke(2); }, 160);
    });
    ctx.on('input', '[name=Judul_Acara],[name=Slug]', function () {
      var el = panel.querySelector('[data-slug-pratinjau]'); if (!el) return;
      var s = panel.querySelector('[name=Slug]').value.trim(), j = panel.querySelector('[name=Judul_Acara]').value;
      el.textContent = UK.linkUndangan(slugify(s || j || 'acara'));
    });
    ctx.on('click', '[data-tambah-sesi]', function () { bacaForm(); if (d.Sesi.length >= 6) return UI.toast('Maksimal 6 sesi.', 'info'); d.Sesi.push({ nama: '', mulai: '', selesai: '' }); panel.querySelector('[data-sesi-wadah]').insertAdjacentHTML('beforeend', barisSesi({ nama: '', mulai: '', selesai: '' })); });
    ctx.on('click', '[data-hapus-sesi]', function (e, t) { t.closest('[data-sesi]').remove(); bacaForm(); });
    ctx.on('click', '[data-tpl]', function (e, t) { d.Template_ID = t.getAttribute('data-tpl'); simpanDraftLokal(w); gambarPanel(); });
    ctx.on('click', '[data-msk]', function (e, t) {
      if (e.target.closest('[data-putar]')) return;
      d.Musik_ID = t.getAttribute('data-msk'); simpanDraftLokal(w); Pemutar.henti(); gambarPanel();
    });
    ctx.on('click', '[data-putar]', function (e, t) { e.stopPropagation(); Pemutar.alih(t.getAttribute('data-putar'), t); });
    ctx.on('click', '[data-musik-baru]', function () { bukaModalMusik(null, function (m) { d.Musik_ID = m.ID; boot = Sesi.boot || boot; gambarPanel(); }); });
    /* foto */
    ctx.on('click', '[data-pilih-cover]', function () { panel.querySelector('[data-file-cover]').click(); });
    ctx.on('click', '[data-pilih-galeri]', function () { panel.querySelector('[data-file-galeri]').click(); });
    ctx.on('click', '[data-hapus-cover]', function () { d.Foto_Cover_URL = ''; simpanDraftLokal(w); gambarPanel(); });
    ctx.on('click', '[data-hapus-foto]', function (e, t) { d.Galeri_Foto.splice(+t.getAttribute('data-hapus-foto'), 1); simpanDraftLokal(w); gambarPanel(); });
    ctx.on('click', '[data-tambah-url]', function () { var i = panel.querySelector('[data-url-foto]'), v = i.value.trim(); if (!/^https:\/\//.test(v)) return UI.toast('Tautan gambar harus diawali https://', 'galat'); d.Galeri_Foto.push(v); simpanDraftLokal(w); gambarPanel(); });
    ctx.on('change', '[data-file-cover]', function (e, t) { var f = t.files[0]; if (f) unggah([f], true); });
    ctx.on('change', '[data-file-galeri]', function (e, t) { unggah(Array.prototype.slice.call(t.files, 0, 30 - d.Galeri_Foto.length), false); });
    ['dragover', 'dragleave', 'drop'].forEach(function (ev) {
      ctx.on(ev, '[data-zona]', function (e, t) {
        e.preventDefault(); t.classList.toggle('seret', ev === 'dragover');
        if (ev === 'drop') { var fs = Array.prototype.filter.call(e.dataTransfer.files, function (f) { return /^image\//.test(f.type); }); if (fs.length) unggah(t.getAttribute('data-zona') === 'cover' ? [fs[0]] : fs.slice(0, 30 - d.Galeri_Foto.length), t.getAttribute('data-zona') === 'cover'); }
      });
    });
    function unggah(files, cover) {
      if (!files.length) return;
      var grid = panel.querySelector('[data-galeri]');
      if (!cover && grid) files.forEach(function () { grid.insertAdjacentHTML('beforeend', '<div class="foto proses"></div>'); });
      UI.toast('Mengunggah ' + files.length + ' foto…', 'info'); Muat.mulai();
      var hasil = [], i = 0;
      function berikut() {                                   // berurutan agar tidak membebani kuota GAS
        if (i >= files.length) return Promise.resolve();
        var f = files[i++];
        return UK.unggahFoto(f).then(function (r) { hasil.push(r.url); }, function (er) { UI.galat(er); }).then(berikut);
      }
      berikut().then(function () {
        Muat.selesai();
        if (cover && hasil[0]) d.Foto_Cover_URL = hasil[0];
        if (!cover) d.Galeri_Foto = d.Galeri_Foto.concat(hasil).slice(0, 30);
        simpanDraftLokal(w);
        if (hasil.length) UI.toast(hasil.length + ' foto terunggah');
        if (w.langkah === 5 && !ctx.basi()) gambarPanel();
      });
    }
    ctx.on('click', '[data-buka-penuh]', function () { var win = window.open('undangan.html#pratinjau', '_blank'); kirimPratinjau(win, d, true); });

    gambarBar(); gambarPanel();
  }

  function slugify(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' dan ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'acara'; }
  window.slugify = slugify;

  /* Kirim data ke halaman undangan.html#pratinjau lewat postMessage (tanpa panggilan server) */
  function dataPratinjau(d) {
    var boot = Sesi.boot || {}, tp = (boot.template || []).filter(function (t) { return t.ID === d.Template_ID; })[0] || {}, mk = (boot.musik || []).filter(function (m) { return m.ID === d.Musik_ID; })[0];
    return {
      acara: { Judul_Acara: d.Judul_Acara, Jenis: d.Jenis, Nama_Penyelenggara: d.Nama_Penyelenggara, Tanggal_Acara: d.Tanggal_Acara, Lokasi_Nama: d.Lokasi_Nama, Lokasi_Alamat: d.Lokasi_Alamat, Lokasi_Maps_URL: d.Lokasi_Maps_URL, Pesan_Khusus: d.Pesan_Khusus, Foto_Cover_URL: d.Foto_Cover_URL, Galeri_Foto: d.Galeri_Foto, Sesi: d.Sesi, Slug: d.Slug || slugify(d.Judul_Acara), Status: 'Draft' },
      tema: { kode: tp.Kode || 'romantis-emas', warna: tp.Warna_Utama || '' }, musik: mk ? { judul: mk.Judul, artis: mk.Artis, url: mk.File_URL } : null,
      tamu: { nama: 'Nama Tamu', rsvp: 'Belum', jumlah: 0, ucapan: '' }, ucapan: { jumlah: 1, daftar: [{ nama: 'Contoh Tamu', ucapan: 'Selamat & semoga acaranya lancar!', status: 'Hadir', waktu: '' }] }, pratinjau: true
    };
  }
  function kirimPratinjau(target, d, jendela) {
    var data = dataPratinjau(d), kali = 0;
    function kirim() { try { var w = jendela ? target : target.contentWindow; if (w) w.postMessage({ tipe: 'uk-pratinjau', data: data }, location.origin === 'null' ? '*' : location.origin); } catch (e) { } }
    if (jendela) { var iv = setInterval(function () { kirim(); if (++kali > 20) clearInterval(iv); }, 250); return; }
    target.addEventListener('load', kirim); kirim();
  }
  window.dataPratinjau = dataPratinjau;

  /* Halaman undangan.html#pratinjau meminta data ulang saat siap */
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.tipe !== 'uk-minta-pratinjau') return;
    var w = HST['buat|'] && HST['buat|'].w;
    var r = Router.kini; if (r && r.id === 'edit') w = (HST['edit|' + r.param] || {}).w;
    if (w && e.source) e.source.postMessage({ tipe: 'uk-pratinjau', data: dataPratinjau(w.data) }, location.origin);
  });

  /* Pemutar pratinjau musik (satu audio untuk seluruh admin) */
  var Pemutar = {
    a: null, url: '', tbl: null,
    alih: function (url, tbl) {
      if (this.url === url && this.a && !this.a.paused) { this.henti(); return; }
      this.henti(); this.a = new Audio(url); this.url = url; this.tbl = tbl;
      var self = this;
      this.a.play().then(function () { if (tbl) tbl.innerHTML = ik('jeda'); var r = tbl && tbl.closest('.baris-musik'); if (r) r.classList.add('main'); }, function () { UI.toast('Musik tidak bisa diputar. Periksa tautan berkas.', 'galat'); self.henti(); });
      this.a.onended = function () { self.henti(); };
    },
    henti: function () { if (this.a) { this.a.pause(); this.a = null; } if (this.tbl) { this.tbl.innerHTML = ik('putar'); var r = this.tbl.closest('.baris-musik'); if (r) r.classList.remove('main'); } this.url = ''; this.tbl = null; }
  };
  window.Pemutar = Pemutar;
  window.addEventListener('hashchange', function () { Pemutar.henti(); });

  function mulaiWizard(ctx, id) {
    var st = ctx.st();
    if (st.w) return wizard(ctx, st.w);
    if (id) {
      return Q('undangan.get', { id: id }).then(function (u) {
        if (ctx.basi()) return;
        var d = dataKosong(); Object.keys(d).forEach(function (k) { if (u[k] !== undefined) d[k] = u[k]; });
        d.Galeri_Foto = (u.Galeri_Foto || []).slice(); d.Sesi = (u.Sesi || []).slice();
        st.w = { langkah: 2, maks: 6, data: d }; wizard(ctx, st.w);
      });
    }
    var draft = null; try { draft = JSON.parse(sessionStorage.getItem('uk_draft') || 'null'); } catch (e) { }
    st.w = draft && draft.data ? draft : { langkah: 1, maks: 1, data: dataKosong() };
    if (ctx.q.jenis && JENIS[ctx.q.jenis]) { st.w.data.Jenis = ctx.q.jenis; }
    wizard(ctx, st.w);
    if (draft && draft.data && draft.data.Judul_Acara) UI.toast('Melanjutkan draft "' + draft.data.Judul_Acara + '"', 'info');
  }
  Router.daftar('buat', { judul: 'Buat Undangan', menu: 'buat', render: function (ctx) { return mulaiWizard(ctx, ''); } });
  Router.daftar('edit', { judul: 'Edit Undangan', menu: 'undangan', muat: function (q, p) { return p ? [['undangan.get', { id: p }]] : []; }, render: function (ctx) { return mulaiWizard(ctx, ctx.param); } });

  /* =================================================================
   * MODAL MUSIK (dipakai wizard & halaman Musik)
   * ================================================================= */
  window.bukaModalMusik = function bukaModalMusik(m, selesai) {
    m = m || {};
    var md = UI.modal({
      judul: m.ID ? 'Edit Musik' : 'Tambah Musik Latar', ikon: 'musik', ikonGaya: 'background:#FFE4E3;color:#E53935',
      isi: '<form data-form class="form-grid"><div class="bidang penuh"><label>Judul Lagu <span class="wajib">*</span></label><input class="inp" name="Judul" maxlength="100" value="' + esc(m.Judul || '') + '" placeholder="Beautiful in White"></div>' +
        '<div class="bidang"><label>Artis / Keterangan</label><input class="inp" name="Artis" maxlength="100" value="' + esc(m.Artis || '') + '" placeholder="Instrumental Piano"></div>' +
        '<div class="bidang"><label>Kategori</label><select class="inp" name="Kategori">' + ['Romantis', 'Ceria', 'Formal', 'Islami', 'Instrumental'].map(function (k) { return '<option' + (m.Kategori === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></div>' +
        '<div class="bidang penuh"><span class="lbl">Berkas Musik <span class="wajib">*</span></span><div class="zona-unggah" data-pilih-mp3><span class="bulat">' + ik('musik') + '</span><b data-nama-mp3>' + (m.File_URL ? 'Berkas sudah ada — klik untuk ganti' : 'Pilih berkas MP3 (maks. 12 MB)') + '</b><small>Atau tempel tautan MP3 di bawah</small></div><input type="file" accept="audio/*" hidden data-file-mp3>' +
        '<input class="inp" name="File_URL" placeholder="https://… .mp3" value="' + esc(m.File_URL || '') + '"><small>Pastikan Anda berhak memakai lagu tersebut. Musik bebas royalti lebih aman untuk dibagikan.</small></div>' +
        '<input type="hidden" name="Durasi" value="' + esc(m.Durasi || '') + '"></form>',
      kaki: '<button class="tbl hantu" data-tutup>Batal</button><button class="tbl utama-m" data-simpan>' + ik('simpan', 'k') + ' Simpan</button>'
    });
    var form = md.q('[data-form]'), berkas = null;
    md.q('[data-pilih-mp3]').addEventListener('click', function () { md.q('[data-file-mp3]').click(); });
    md.q('[data-file-mp3]').addEventListener('change', function (e) {
      berkas = e.target.files[0]; if (!berkas) return;
      if (berkas.size > 12 * 1024 * 1024) { berkas = null; return UI.toast('Ukuran MP3 maksimal 12 MB.', 'galat'); }
      md.q('[data-nama-mp3]').textContent = berkas.name + ' (' + (berkas.size / 1048576).toFixed(1) + ' MB)';
      if (!form.Judul.value) form.Judul.value = berkas.name.replace(/\.\w+$/, '').replace(/[_-]+/g, ' ');
      var a = new Audio(URL.createObjectURL(berkas)); a.addEventListener('loadedmetadata', function () { var s = Math.round(a.duration || 0); form.Durasi.value = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); });
    });
    md.q('[data-simpan]').addEventListener('click', function () {
      var tbl = this, data = { ID: m.ID || '', Judul: form.Judul.value.trim(), Artis: form.Artis.value.trim(), Kategori: form.Kategori.value, File_URL: form.File_URL.value.trim(), Durasi: form.Durasi.value };
      if (!data.Judul) return UI.galatForm(form, { message: 'Judul wajib diisi.', fields: { Judul: 'Wajib diisi.' } });
      if (!berkas && !/^https:\/\//.test(data.File_URL)) return UI.galatForm(form, { message: 'Pilih berkas MP3 atau tempel tautan https://', fields: { File_URL: 'Wajib ada berkas.' } });
      UI.sibuk(tbl, true);
      var langkah = berkas ? UK.bacaBase64(berkas).then(function (b64) { return T('file.upload', { jenis: 'musik', mime: berkas.type || 'audio/mpeg', nama: berkas.name, data: b64 }, { batasMs: 120000 }); }).then(function (r) { data.File_URL = r.url; }) : Promise.resolve();
      langkah.then(function () { return T('musik.simpan', { data: data }, { sesudah: [['auth.boot', {}]] }); }).then(function (hasil) {
        md.tutup(); UI.toast('Musik disimpan'); if (selesai) selesai(hasil); else Router.muatUlang();
      }, function (er) { UI.sibuk(tbl, false); UI.galatForm(form, er); });
    });
  };
})();
