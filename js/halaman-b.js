/* halaman-b.js — Manajemen Tamu & WhatsApp, Monitor RSVP, Ucapan, Template, Musik, Pengaturan */
(function () {
  'use strict';
  var esc = UK.esc;
  var PER_HAL = 25;

  function lcRsvp(s) { s = s || 'Belum'; return '<span class="lc ' + (s === 'Tidak Hadir' ? 'Tidak' : s) + '">' + esc(s) + '</span>'; }
  window.lcRsvp = lcRsvp;

  /* =================================================================
   * MANAJEMEN TAMU + KIRIM WHATSAPP
   * ================================================================= */
  Router.daftar('tamu', {
    judul: 'Manajemen Tamu', menu: 'undangan',
    muat: function (q, p) { return p ? [['tamu.list', { undangan_id: p }]] : []; },
    render: function (ctx) {
      if (!ctx.param) { location.replace('#/undangan'); return; }
      var st = ctx.st(); st.hal = st.hal || 1; st.pilih = st.pilih || {};
      return Q('tamu.list', { undangan_id: ctx.param }).then(function (r) {
        if (ctx.basi()) return;
        var u = r.undangan, tamu = r.tamu, s = r.stat;
        var grup = {}; tamu.forEach(function (t) { if (t.Grup) grup[t.Grup] = 1; });
        ctx.el.innerHTML = '<div class="kepala"><div><a class="kembali" href="#/undangan">' + ik('kiri', 'k') + ' Kembali ke Daftar Undangan</a><h1>Manajemen Tamu — ' + esc(u.Judul_Acara) + '</h1><p style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' + lcJenis(u.Jenis) + lcStatus(u.Status) + '<span>' + UK.tglPanjang(u.Tanggal_Acara) + '</span></p></div>' +
          '<div class="kanan"><button class="tbl utama-m" data-a="tambah">' + ik('orangTambah', 'k') + ' Tambah Tamu</button><button class="tbl" data-a="impor">' + ik('unggah', 'k') + ' Impor CSV</button><button class="tbl wa" data-a="massal">' + ik('wa', 'k') + ' Kirim Massal ke WA</button></div></div>' +
          (u.Status !== 'Aktif' ? '<div class="catatan kuning">' + ik('peringatan', 'k') + '<span>Undangan masih <b>' + esc(u.Status) + '</b>. Tamu belum bisa membuka link. <a href="#" data-a="aktifkan"><b>Aktifkan sekarang</b></a></span></div>' : '') +
          '<div class="strip">' + [['orang', 'Total Tamu', s.tamu], ['kirim', 'Terkirim', s.dikirim], ['mata', 'Link Dibuka', s.dibuka], ['centangLingkar', 'Hadir', s.hadir + ' <small style="font-size:12px;color:var(--redup)">(' + s.orang + ' org)</small>'], ['silangLingkar', 'Tidak Hadir', s.tidak], ['jam', 'Belum Respons', s.belum]].map(function (x) { return '<div><small>' + ik(x[0], 'k') + x[1] + '</small><b class="angka">' + x[2] + '</b></div>'; }).join('') + '</div>' +
          '<div class="kartu" style="padding:16px;display:grid;gap:12px"><div class="link-salin">' + ik('tautan', 'k') + '<code title="Link umum (tanpa nama tamu)">' + esc(UK.linkUndangan(u.Slug)) + '</code><button class="tbl kecil hantu" data-a="salin-umum">' + ik('salin', 'k') + ' Salin link umum</button><a class="tbl kecil hantu" href="#/rsvp/' + esc(u.ID) + '">' + ik('grafik', 'k') + ' Monitor RSVP</a><button class="tbl kecil hantu" data-a="ekspor">' + ik('unduh', 'k') + ' Ekspor</button></div>' +
          '<div class="saring"><div class="cari">' + ik('cari', 'k') + '<input class="inp" data-f="cari" placeholder="Cari nama atau nomor WA…" value="' + esc(st.cari || '') + '"></div>' +
          '<select class="inp lebar-auto" data-f="rsvp"><option value="">Semua Status RSVP</option>' + ['Belum', 'Hadir', 'Tidak Hadir'].map(function (x) { return '<option' + (st.rsvp === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>' +
          '<select class="inp lebar-auto" data-f="kirim"><option value="">Semua Pengiriman</option><option value="belum"' + (st.kirim === 'belum' ? ' selected' : '') + '>Belum dikirim</option><option value="sudah"' + (st.kirim === 'sudah' ? ' selected' : '') + '>Sudah dikirim</option><option value="dibuka"' + (st.kirim === 'dibuka' ? ' selected' : '') + '>Sudah dibuka</option></select>' +
          (Object.keys(grup).length ? '<select class="inp lebar-auto" data-f="grup"><option value="">Semua Grup</option>' + Object.keys(grup).sort().map(function (g) { return '<option' + (st.grup === g ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select>' : '') + '</div></div>' +
          '<div class="kartu rapat" data-tabel></div><div data-bilah></div>';
        var wadah = ctx.el.querySelector('[data-tabel]'), bilah = ctx.el.querySelector('[data-bilah]'), hasil = [];
        var peta = {}; tamu.forEach(function (t) { peta[t.ID] = t; });
        Object.keys(st.pilih).forEach(function (id) { if (!peta[id]) delete st.pilih[id]; });

        function saring() {
          var c = (st.cari || '').toLowerCase();
          return tamu.filter(function (t) {
            return (!c || (t.Nama_Tamu + ' ' + t.No_WA).toLowerCase().indexOf(c) > -1) && (!st.rsvp || t.RSVP_Status === st.rsvp) && (!st.grup || t.Grup === st.grup) &&
              (!st.kirim || (st.kirim === 'belum' ? !t.Dikirim_At : st.kirim === 'sudah' ? !!t.Dikirim_At : t.Link_Dibuka));
          });
        }
        function gambar() {
          hasil = saring();
          if (!tamu.length) { wadah.innerHTML = UI.kosong('orangTambah', 'Belum ada tamu', 'Tambahkan tamu satu per satu, atau impor dari Excel/CSV sekaligus. Setiap tamu otomatis mendapat link personal.', '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="tbl utama-m" data-a="tambah">' + ik('orangTambah', 'k') + ' Tambah Tamu</button><button class="tbl" data-a="impor">' + ik('unggah', 'k') + ' Impor CSV</button></div>'); gambarBilah(); return; }
          var nHal = Math.max(1, Math.ceil(hasil.length / PER_HAL)); if (st.hal > nHal) st.hal = nHal;
          var awal = (st.hal - 1) * PER_HAL, hal = hasil.slice(awal, awal + PER_HAL), semuaPilih = hal.length && hal.every(function (t) { return st.pilih[t.ID]; });
          wadah.innerHTML = hasil.length ? '<div class="tabel-wrap"><table class="tbl-data kartu-hp"><thead><tr><th class="cb"><input type="checkbox" class="kotak" data-pilih-hal' + (semuaPilih ? ' checked' : '') + ' aria-label="Pilih semua di halaman"></th><th>No</th><th>Nama Tamu</th><th>No. WhatsApp</th><th>Pengiriman</th><th>Status RSVP</th><th style="text-align:right">Aksi</th></tr></thead><tbody>' +
            hal.map(function (t, i) {
              return '<tr><td class="cb"><input type="checkbox" class="kotak" data-pilih="' + esc(t.ID) + '"' + (st.pilih[t.ID] ? ' checked' : '') + ' aria-label="Pilih ' + esc(t.Nama_Tamu) + '"></td><td class="no-hp angka">' + (awal + i + 1) + '</td>' +
                '<td class="judul-sel"><b>' + esc(t.Nama_Tamu) + '</b><small>' + (t.Grup ? esc(t.Grup) + ' · ' : '') + '/' + esc(t.Slug_Tamu) + '</small></td>' +
                '<td data-l="WhatsApp" class="angka">' + (t.No_WA ? '+' + esc(t.No_WA) : '<span style="color:var(--redup-2)">—</span>') + '</td>' +
                '<td data-l="Pengiriman"><div class="status-kirim"><span class="' + (t.Dikirim_At ? 'ya' : '') + '">' + ik(t.Dikirim_At ? 'centang' : 'kirim', 'k') + (t.Dikirim_At ? 'Terkirim ' + UK.relatif(t.Dikirim_At) : 'Belum dikirim') + '</span><span class="' + (t.Link_Dibuka ? 'ya' : '') + '">' + ik('mata', 'k') + (t.Link_Dibuka ? 'Dibuka ' + UK.relatif(t.Dibuka_At) : 'Belum dibuka') + '</span></div></td>' +
                '<td data-l="RSVP">' + lcRsvp(t.RSVP_Status) + (t.RSVP_Status === 'Hadir' ? ' <small style="color:var(--redup)">' + t.Jumlah_Hadir + ' org</small>' : '') + '</td>' +
                '<td class="lebar"><div class="aksi"><button class="aksi-ikon wa" data-t="wa" data-id="' + esc(t.ID) + '" title="Kirim via WhatsApp">' + ik('wa') + '</button><button class="aksi-ikon" data-t="salin" data-id="' + esc(t.ID) + '" title="Salin link personal">' + ik('tautan') + '</button><button class="aksi-ikon" data-t="edit" data-id="' + esc(t.ID) + '" title="Edit">' + ik('pensil') + '</button><button class="aksi-ikon bahaya" data-t="hapus" data-id="' + esc(t.ID) + '" title="Hapus">' + ik('hapus') + '</button></div></td></tr>';
            }).join('') + '</tbody></table></div>' +
            '<div class="paging"><span>Menampilkan <b>' + (awal + 1) + '–' + (awal + hal.length) + '</b> dari <b>' + hasil.length + '</b> tamu' + (hasil.length > hal.length ? ' · <a href="#" data-pilih-semua>pilih semua ' + hasil.length + ' hasil</a>' : '') + '</span><div class="hal"><button data-hal="' + (st.hal - 1) + '"' + (st.hal <= 1 ? ' disabled' : '') + '>Sebelumnya</button><button class="aktif">' + st.hal + ' / ' + nHal + '</button><button data-hal="' + (st.hal + 1) + '"' + (st.hal >= nHal ? ' disabled' : '') + '>Berikutnya</button></div></div>'
            : UI.kosong('cari', 'Tidak ada yang cocok', 'Ubah filter atau kata pencarian.');
          gambarBilah();
        }
        function terpilih() { return Object.keys(st.pilih).map(function (id) { return peta[id]; }).filter(Boolean); }
        function gambarBilah() {
          var p = terpilih();
          bilah.innerHTML = p.length ? '<div class="bilah-pilih"><b>' + p.length + ' tamu terpilih</b><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="tbl kecil wa" data-a="massal-pilih">' + ik('wa', 'k') + ' Kirim ke WA</button><button class="tbl kecil hantu" data-a="salin-link">' + ik('salin', 'k') + ' Salin link</button><button class="tbl kecil bahaya" data-a="hapus-pilih">' + ik('hapus', 'k') + ' Hapus</button><button class="tbl kecil hantu" data-a="batal-pilih">Batal</button></div></div>' : '';
        }
        gambar();

        ctx.on('input', '[data-f=cari]', UK.debounce(function (e, t) { st.cari = t.value; st.hal = 1; gambar(); }, 120));
        ctx.on('change', 'select[data-f]', function (e, t) { st[t.getAttribute('data-f')] = t.value; st.hal = 1; gambar(); });
        ctx.on('click', '[data-hal]', function (e, t) { st.hal = +t.getAttribute('data-hal'); gambar(); window.scrollTo({ top: wadah.offsetTop - 80, behavior: 'smooth' }); });
        ctx.on('change', '[data-pilih]', function (e, t) { var id = t.getAttribute('data-pilih'); if (t.checked) st.pilih[id] = 1; else delete st.pilih[id]; gambarBilah(); });
        ctx.on('change', '[data-pilih-hal]', function (e, t) { var awal = (st.hal - 1) * PER_HAL; hasil.slice(awal, awal + PER_HAL).forEach(function (x) { if (t.checked) st.pilih[x.ID] = 1; else delete st.pilih[x.ID]; }); gambar(); });
        ctx.on('click', '[data-pilih-semua]', function (e) { e.preventDefault(); hasil.forEach(function (x) { st.pilih[x.ID] = 1; }); gambar(); });
        ctx.on('click', '[data-t]', function (e, b) {
          var t = peta[b.getAttribute('data-id')], a = b.getAttribute('data-t'); if (!t) return;
          if (a === 'wa') modalWa(u, t);
          if (a === 'salin') UI.salin(UK.linkUndangan(u.Slug, t.Slug_Tamu), 'Link ' + t.Nama_Tamu);
          if (a === 'edit') modalTamu(u, t, Object.keys(grup));
          if (a === 'hapus') UI.konfirmasi({ judul: 'Hapus tamu?', bahaya: true, pesan: '<b>' + esc(t.Nama_Tamu) + '</b> beserta RSVP & ucapannya akan dihapus. Link personalnya tidak bisa dibuka lagi.', ya: 'Hapus' }).then(function (ya) {
            if (ya) T('tamu.hapus', { ids: [t.ID] }, { sesudah: [['tamu.list', { undangan_id: u.ID }]] }).then(function () { delete st.pilih[t.ID]; UI.toast('Tamu dihapus'); Router.muatUlang(); }, UI.galat);
          });
        });
        ctx.on('click', '[data-a]', function (e, b) {
          var a = b.getAttribute('data-a');
          if (b.tagName === 'A') e.preventDefault();
          if (a === 'tambah') modalTamu(u, null, Object.keys(grup));
          if (a === 'impor') modalImpor(u);
          if (a === 'salin-umum') UI.salin(UK.linkUndangan(u.Slug), 'Link umum');
          if (a === 'aktifkan') T('undangan.status', { id: u.ID, status: 'Aktif' }, { sesudah: [['tamu.list', { undangan_id: u.ID }]] }).then(function () { UI.toast('Undangan aktif'); Router.muatUlang(); }, UI.galat);
          if (a === 'massal') { var antri = tamu.filter(function (t) { return !t.Dikirim_At; }); if (!antri.length) return UI.toast('Semua tamu sudah dikirimi. Pilih tamu tertentu untuk kirim ulang.', 'info'); modalMassal(u, antri); }
          if (a === 'massal-pilih') modalMassal(u, terpilih());
          if (a === 'salin-link') UI.salin(terpilih().map(function (t) { return t.Nama_Tamu + ': ' + UK.linkUndangan(u.Slug, t.Slug_Tamu); }).join('\n'), terpilih().length + ' link');
          if (a === 'batal-pilih') { st.pilih = {}; gambar(); }
          if (a === 'hapus-pilih') {
            var p = terpilih();
            UI.konfirmasi({ judul: 'Hapus ' + p.length + ' tamu?', bahaya: true, pesan: 'Tamu terpilih beserta RSVP & ucapannya akan dihapus permanen.', ya: 'Hapus ' + p.length + ' tamu' }).then(function (ya) {
              if (ya) T('tamu.hapus', { ids: p.map(function (t) { return t.ID; }) }, { sesudah: [['tamu.list', { undangan_id: u.ID }]] }).then(function (r) { st.pilih = {}; UI.toast(r.dihapus + ' tamu dihapus'); Router.muatUlang(); }, UI.galat);
            });
          }
          if (a === 'ekspor') UI.unduhCsv('tamu-' + u.Slug + '.csv', [['Nama', 'No WA', 'Grup', 'Link Personal', 'Terkirim', 'Dibuka', 'Status RSVP', 'Jumlah Hadir', 'Ucapan', 'Waktu RSVP']].concat(tamu.map(function (t) {
            return [t.Nama_Tamu, t.No_WA, t.Grup, UK.linkUndangan(u.Slug, t.Slug_Tamu), t.Dikirim_At ? 'Ya' : 'Belum', t.Link_Dibuka ? 'Ya' : 'Belum', t.RSVP_Status, t.Jumlah_Hadir || '', t.Ucapan, t.RSVP_At];
          })));
        });
      });
    }
  });

  function modalTamu(u, t, daftarGrup) {
    t = t || {};
    var md = UI.modal({
      judul: t.ID ? 'Edit Tamu' : 'Tambah Tamu', ikon: 'orangTambah', ikonGaya: 'background:#FFE4E3;color:#E53935',
      isi: '<form data-form class="form-grid"><div class="bidang penuh"><label>Nama Tamu <span class="wajib">*</span></label><input class="inp" name="Nama_Tamu" maxlength="80" value="' + esc(t.Nama_Tamu || '') + '" placeholder="Bpk. Budi Santoso & Keluarga"><small>Ditampilkan di sampul: "Kepada Yth. …"</small></div>' +
        '<div class="bidang"><label>No. WhatsApp</label><input class="inp" name="No_WA" inputmode="tel" value="' + esc(t.No_WA ? '+' + t.No_WA : '') + '" placeholder="0812-3456-7890"><small>Boleh kosong.</small></div>' +
        '<div class="bidang"><label>Grup</label><input class="inp" name="Grup" maxlength="40" list="dl-grup" value="' + esc(t.Grup || '') + '" placeholder="Keluarga / Teman Kantor"><datalist id="dl-grup">' + daftarGrup.map(function (g) { return '<option value="' + esc(g) + '">'; }).join('') + '</datalist></div>' +
        (t.ID ? '<div class="bidang"><label>Status RSVP (manual)</label><select class="inp" name="RSVP_Status">' + ['Belum', 'Hadir', 'Tidak Hadir'].map(function (s) { return '<option' + (t.RSVP_Status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div><div class="bidang"><label>Jumlah Hadir</label><input class="inp" type="number" min="1" max="20" name="Jumlah_Hadir" value="' + esc(t.Jumlah_Hadir || 1) + '"></div>' : '') +
        '</form>',
      kaki: '<button class="tbl hantu" data-tutup>Batal</button>' + (t.ID ? '' : '<button class="tbl" data-lagi>Simpan & tambah lagi</button>') + '<button class="tbl utama-m" data-simpan>' + ik('simpan', 'k') + ' Simpan</button>'
    });
    var form = md.q('[data-form]'), ada = 0;
    function simpan(lagi, tbl) {
      var data = { ID: t.ID || '', Nama_Tamu: form.Nama_Tamu.value.trim(), No_WA: form.No_WA.value, Grup: form.Grup.value.trim() };
      if (form.RSVP_Status) { data.RSVP_Status = form.RSVP_Status.value; data.Jumlah_Hadir = form.Jumlah_Hadir.value; }
      if (!data.Nama_Tamu) return UI.galatForm(form, { message: 'Nama tamu wajib diisi.', fields: { Nama_Tamu: 'Wajib diisi.' } });
      UI.sibuk(tbl, true);
      T('tamu.simpan', { undangan_id: u.ID, data: data }, { sesudah: [['tamu.list', { undangan_id: u.ID }]] }).then(function (r) {
        ada++; UI.sibuk(tbl, false);
        if (lagi) { UI.toast(r.Nama_Tamu + ' ditambahkan'); form.Nama_Tamu.value = ''; form.No_WA.value = ''; form.Nama_Tamu.focus(); Router.muatUlang(); }
        else { md.tutup(); UI.toast(t.ID ? 'Data tamu diperbarui' : r.Nama_Tamu + ' ditambahkan'); Router.muatUlang(); }
      }, function (er) { UI.sibuk(tbl, false); UI.galatForm(form, er); });
    }
    md.q('[data-simpan]').addEventListener('click', function () { simpan(false, this); });
    if (md.q('[data-lagi]')) md.q('[data-lagi]').addEventListener('click', function () { simpan(true, this); });
    form.addEventListener('submit', function (e) { e.preventDefault(); simpan(!t.ID, md.q(t.ID ? '[data-simpan]' : '[data-lagi]')); });
    form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); simpan(!t.ID, md.q(t.ID ? '[data-simpan]' : '[data-lagi]')); } });
  }

  function uraiCsv(teks) {
    var baris = String(teks || '').replace(/\r/g, '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    if (!baris.length) return [];
    var sep = baris[0].indexOf('\t') > -1 ? '\t' : baris[0].indexOf(';') > -1 ? ';' : ',';
    var pecah = function (l) {
      var out = [], cur = '', kutip = false;
      for (var i = 0; i < l.length; i++) { var c = l[i]; if (c === '"') { if (kutip && l[i + 1] === '"') { cur += '"'; i++; } else kutip = !kutip; } else if (c === sep && !kutip) { out.push(cur); cur = ''; } else cur += c; }
      out.push(cur); return out.map(function (x) { return x.trim(); });
    };
    var rows = baris.map(pecah);
    if (/nama/i.test(rows[0][0] || '')) rows.shift();
    return rows.map(function (r) { return { nama: r[0] || '', wa: r[1] || '', grup: r[2] || '' }; }).filter(function (r) { return r.nama; });
  }

  function modalImpor(u) {
    var md = UI.modal({
      judul: 'Impor Daftar Tamu', ikon: 'unggah', ikonGaya: 'background:#E3F2FD;color:#1E88E5', lebar: true,
      isi: '<div class="catatan">' + ik('info', 'k') + '<span>Satu tamu per baris dengan urutan kolom <b>Nama, No WA, Grup</b>. Bisa salin langsung dari Excel/Google Sheets (kolom bertab), atau pilih berkas .csv. Nama + nomor yang sama dilewati otomatis.</span></div>' +
        '<div class="zona-unggah" data-pilih>' + ik('berkas', 'b') + '<b>Pilih berkas CSV / TXT</b><small>atau tempel di kotak bawah</small></div><input type="file" accept=".csv,.txt,text/csv,text/plain" hidden data-file>' +
        '<textarea class="inp" data-teks style="min-height:180px;font-family:ui-monospace,monospace;font-size:13px" placeholder="Nama, No WA, Grup\nBudi Santoso, 081234567890, Keluarga\nSiti Rahmawati, 081298765432, Teman"></textarea><div data-ringkas style="color:var(--redup);font-weight:600"></div>',
      kaki: '<button class="tbl hantu" data-tutup>Batal</button><button class="tbl utama-m" data-impor disabled>' + ik('unggah', 'k') + ' Impor</button>'
    });
    var ta = md.q('[data-teks]'), tbl = md.q('[data-impor]'), rows = [];
    function hitung() { rows = uraiCsv(ta.value); md.q('[data-ringkas]').textContent = rows.length ? rows.length + ' tamu siap diimpor' + (rows.length > 2000 ? ' (maks. 2000 per impor)' : '') + ' · contoh: ' + rows.slice(0, 3).map(function (r) { return r.nama; }).join(', ') : ''; tbl.disabled = !rows.length; }
    ta.addEventListener('input', UK.debounce(hitung, 150));
    md.q('[data-pilih]').addEventListener('click', function () { md.q('[data-file]').click(); });
    md.q('[data-file]').addEventListener('change', function (e) { var f = e.target.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { ta.value = String(r.result); hitung(); }; r.readAsText(f); });
    tbl.addEventListener('click', function () {
      UI.sibuk(tbl, true);
      T('tamu.impor', { undangan_id: u.ID, rows: rows.slice(0, 2000) }, { sesudah: [['tamu.list', { undangan_id: u.ID }]] }).then(function (r) {
        md.tutup(); UI.toast(r.ditambah + ' tamu ditambahkan' + (r.dilewati ? ', ' + r.dilewati + ' dilewati (duplikat/kosong)' : '')); Router.muatUlang();
      }, function (er) { UI.sibuk(tbl, false); UI.galat(er); });
    });
  }

  function tandaiKirim(u, ids) {
    if (!ids.length) return;
    T('tamu.tandaiKirim', { ids: ids }, { diam: true, sesudah: [['tamu.list', { undangan_id: u.ID }]] }).then(function () { Router.segarkanDiam(); }, function () { });
  }

  function modalWa(u, t) {
    var pesan = UK.pesanWa(u, t);
    var md = UI.modal({
      judul: 'Preview Pesan WhatsApp', ikon: 'pesan',
      isi: '<span class="penerima">' + ik('pengguna', 'k') + '<span><b>Penerima:</b> ' + esc(t.Nama_Tamu) + (t.No_WA ? ' (+' + esc(t.No_WA) + ')' : ' — tanpa nomor, pilih kontak di WhatsApp') + '</span></span><textarea class="inp pesan-wa" data-pesan>' + esc(pesan) + '</textarea><small style="color:var(--redup)">Pesan bisa diedit sebelum dikirim. Template pesan diatur di menu Pengaturan.</small>',
      kaki: '<button class="tbl hantu" data-salin>' + ik('salin', 'k') + ' Salin Pesan</button><button class="tbl wa" data-buka>' + ik('kirim', 'k') + ' Buka WhatsApp</button>', tanpaFokus: true
    });
    md.q('[data-salin]').addEventListener('click', function () { UI.salin(md.q('[data-pesan]').value, 'Pesan'); tandaiKirim(u, [t.ID]); });
    md.q('[data-buka]').addEventListener('click', function () { window.open(UK.urlWa(t.No_WA, md.q('[data-pesan]').value), '_blank', 'noopener'); md.tutup(); tandaiKirim(u, [t.ID]); UI.toast('WhatsApp dibuka untuk ' + t.Nama_Tamu); });
  }

  function modalMassal(u, daftar) {
    var i = 0, terkirim = [], ditandai = 0, tanpaNo = daftar.filter(function (t) { return !t.No_WA; }).length;
    var md = UI.modal({
      judul: 'Kirim Massal ke WhatsApp', ikon: 'wa', lebar: true,
      isi: '<div class="catatan">' + ik('info', 'k') + '<span>WhatsApp tidak mengizinkan kirim otomatis. Klik tombol hijau untuk membuka chat tamu berikutnya, tekan <b>Kirim</b> di WhatsApp, lalu kembali ke sini. Status "terkirim" dicatat otomatis.' + (tanpaNo ? ' <b>' + tanpaNo + ' tamu tanpa nomor</b> akan meminta Anda memilih kontak.' : '') + '</span></div><div class="antrian-wa" data-antri></div>',
      kaki: '<span data-progres style="margin-right:auto;font-weight:700;align-self:center"></span><button class="tbl hantu" data-lewati>Lewati</button><button class="tbl wa" data-kirim></button>', tanpaFokus: true,
      saatTutup: function () { tandaiKirim(u, terkirim.slice(ditandai)); if (terkirim.length) UI.toast(terkirim.length + ' tamu ditandai terkirim'); }
    });
    function gambar() {
      md.q('[data-antri]').innerHTML = daftar.map(function (t, k) { return '<div class="' + (terkirim.indexOf(t.ID) > -1 ? 'sudah' : k === i ? 'kini' : '') + '"><span><b>' + (k + 1) + '. ' + esc(t.Nama_Tamu) + '</b> <small style="color:var(--redup)">' + (t.No_WA ? '+' + esc(t.No_WA) : 'tanpa nomor') + '</small></span>' + (terkirim.indexOf(t.ID) > -1 ? '<span>' + ik('centang', 'k') + ' dibuka</span>' : '') + '</div>'; }).join('');
      var kini = md.q('.kini'); if (kini) kini.scrollIntoView({ block: 'nearest' });
      md.q('[data-progres]').textContent = terkirim.length + ' / ' + daftar.length + ' dikirim';
      var b = md.q('[data-kirim]');
      if (i >= daftar.length) { b.innerHTML = ik('centang', 'k') + ' Selesai'; md.q('[data-lewati]').hidden = true; }
      else b.innerHTML = ik('kirim', 'k') + ' Kirim ke ' + esc(daftar[i].Nama_Tamu.split(' ').slice(0, 2).join(' ')) + ' (' + (i + 1) + '/' + daftar.length + ')';
    }
    md.q('[data-kirim]').addEventListener('click', function () {
      if (i >= daftar.length) { md.tutup(); return; }
      var t = daftar[i]; window.open(UK.urlWa(t.No_WA, UK.pesanWa(u, t)), '_blank', 'noopener');
      terkirim.push(t.ID); i++;
      if (terkirim.length - ditandai >= 10) { tandaiKirim(u, terkirim.slice(ditandai)); ditandai = terkirim.length; }
      gambar();
    });
    md.q('[data-lewati]').addEventListener('click', function () { i++; gambar(); });
    gambar();
  }

  /* =================================================================
   * MONITOR RSVP
   * ================================================================= */
  Router.daftar('rsvp', {
    judul: 'Monitor RSVP', menu: 'ucapan',
    muat: function (q, p) { return p ? [['tamu.list', { undangan_id: p }], ['undangan.list', {}]] : [['undangan.list', {}]]; },
    render: function (ctx) {
      var st = ctx.st();
      if (!ctx.param) {
        return Q('undangan.list', {}).then(function (l) {
          if (ctx.basi()) return;
          if (!l.length) { ctx.el.innerHTML = '<div class="kartu">' + UI.kosong('grafik', 'Belum ada undangan', 'Buat undangan dulu untuk memantau RSVP.', '<a class="tbl utama-m" href="#/buat">Buat Undangan</a>') + '</div>'; return; }
          location.replace('#/rsvp/' + (l.filter(function (x) { return x.Status === 'Aktif'; })[0] || l[0]).ID);
        });
      }
      return Promise.all([Q('tamu.list', { undangan_id: ctx.param }, { ttl: 15000 }), Q('undangan.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var r = h[0], l = h[1], u = r.undangan, s = r.stat;
        var respons = r.tamu.slice().sort(function (a, b) { return (b.RSVP_At || '') < (a.RSVP_At || '') ? -1 : 1; });
        var ucapan = respons.filter(function (t) { return t.Ucapan; });
        var p = function (n) { return s.tamu ? Math.round(n / s.tamu * 100) : 0; };
        ctx.el.innerHTML = '<div class="kepala"><div><a class="kembali" href="#/undangan">' + ik('kiri', 'k') + ' Kembali ke Daftar Undangan</a><h1>Monitor RSVP & Ucapan — ' + esc(u.Judul_Acara) + '</h1><p>' + lcJenis(u.Jenis) + ' &nbsp;' + UK.tglPanjang(u.Tanggal_Acara) + '</p></div><div class="kanan"><select class="inp lebar-auto" data-ganti>' + l.map(function (x) { return '<option value="' + esc(x.ID) + '"' + (x.ID === u.ID ? ' selected' : '') + '>' + esc(x.Judul_Acara) + '</option>'; }).join('') + '</select><button class="tbl" data-ekspor>' + ik('unduh', 'k') + ' Export CSV</button><a class="tbl hantu" href="#/tamu/' + esc(u.ID) + '">' + ik('orang', 'k') + ' Kelola Tamu</a></div></div>' +
          '<div class="grid-3">' + [['Hadir', s.hadir, p(s.hadir) + '% dari total tamu · ' + s.orang + ' orang', '#10B981', 'centangLingkar', '#D1FAE5'], ['Tidak Hadir', s.tidak, p(s.tidak) + '% dari total tamu', '#DC2626', 'silangLingkar', '#FEE2E2'], ['Belum Respons', s.belum, p(s.belum) + '% menunggu konfirmasi', '#1A1A2E', 'jam', '#EDE9FE']].map(function (x) {
            return '<div class="stat putih"><span class="lbl">' + x[0] + '</span><span class="ik-bulat" style="background:' + x[5] + ';color:' + x[3] + '">' + ik(x[4]) + '</span><span class="nil angka" style="color:' + x[3] + '">' + UK.angka(x[1]) + '</span><span class="ket" style="color:var(--redup)">' + x[2] + '</span></div>';
          }).join('') + '</div>' +
          '<div class="grid-58"><div class="kartu"><div class="kartu-kepala"><h3>Proporsi Kehadiran</h3><span class="chip">' + ik('segarkan', 'k') + ' Diperbarui otomatis</span></div><div class="donut-wrap">' + Grafik.donat([{ nilai: s.hadir, warna: '#10B981', nama: 'Hadir' }, { nilai: s.tidak, warna: '#C62828', nama: 'Tidak Hadir' }, { nilai: s.belum, warna: '#C4B5C0', nama: 'Belum' }], 210, 30) + '<div class="donut-tengah"><div><b class="angka">' + s.tamu + '</b><small>Total Tamu</small></div></div></div>' +
          '<div class="legenda"><div><span><i class="dot" style="background:#10B981"></i>Hadir</span><b>' + p(s.hadir) + '%</b></div><div><span><i class="dot" style="background:#C62828"></i>Tidak</span><b>' + p(s.tidak) + '%</b></div><div><span><i class="dot" style="background:#C4B5C0"></i>Belum</span><b>' + p(s.belum) + '%</b></div></div></div>' +
          '<div class="kartu"><div class="kartu-kepala"><h3>Keterbacaan Undangan</h3></div>' + Grafik.batang([{ nama: 'Link dikirim', nilai: s.dikirim }, { nama: 'Link dibuka', nilai: s.dibuka }, { nama: 'Sudah RSVP', nilai: s.hadir + s.tidak }, { nama: 'Memberi ucapan', nilai: s.ucapan }], 'tamu') + '</div></div>' +
          '<div class="kartu rapat"><div class="kartu-kepala pad"><h3>Daftar Respons RSVP</h3><div class="saring"><select class="inp lebar-auto" data-fs><option value="">Semua status</option>' + ['Hadir', 'Tidak Hadir', 'Belum'].map(function (x) { return '<option' + (st.fs === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select><div class="cari" style="min-width:200px">' + ik('cari', 'k') + '<input class="inp" data-fc placeholder="Cari nama tamu…" value="' + esc(st.fc || '') + '"></div></div></div><div data-tabel style="margin-top:14px"></div></div>' +
          '<div class="kepala"><h2 style="font-size:20px;display:flex;gap:10px;align-items:center">Ucapan & Doa Tamu <span class="chip" style="background:var(--kuning);border-color:var(--kuning)">' + ucapan.length + ' Ucapan</span></h2></div>' +
          (ucapan.length ? '<div class="grid-ucapan">' + ucapan.slice(0, 60).map(function (t) { return kartuUcapan(t.Nama_Tamu, u.Judul_Acara, t.Ucapan, t.RSVP_At, t.RSVP_Status); }).join('') + '</div>' : '<div class="kartu">' + UI.kosong('pesan', 'Belum ada ucapan', 'Ucapan tamu yang mengisi RSVP akan tampil di sini.') + '</div>');
        var wadah = ctx.el.querySelector('[data-tabel]');
        function gambar() {
          var c = (st.fc || '').toLowerCase(), daftar = respons.filter(function (t) { return (!st.fs || t.RSVP_Status === st.fs) && (!c || t.Nama_Tamu.toLowerCase().indexOf(c) > -1); });
          wadah.innerHTML = daftar.length ? '<div class="tabel-wrap"><table class="tbl-data kartu-hp"><thead><tr><th>Nama Tamu</th><th>Status RSVP</th><th>Jumlah Hadir</th><th>Ucapan</th><th>Waktu Respons</th></tr></thead><tbody>' + daftar.slice(0, 200).map(function (t) {
            return '<tr><td class="lebar"><b>' + esc(t.Nama_Tamu) + '</b></td><td data-l="Status">' + lcRsvp(t.RSVP_Status) + '</td><td data-l="Jumlah">' + (t.RSVP_Status === 'Hadir' ? t.Jumlah_Hadir + ' Orang' : '-') + '</td><td class="lebar"><div class="terpotong" title="' + esc(t.Ucapan) + '">' + (esc(t.Ucapan) || '-') + '</div></td><td data-l="Waktu" style="color:var(--redup);font-size:13px;white-space:nowrap">' + (t.RSVP_At ? UK.tglJam(t.RSVP_At) : 'Menunggu konfirmasi') + '</td></tr>';
          }).join('') + '</tbody></table></div>' + (daftar.length > 200 ? '<div class="paging">200 dari ' + daftar.length + ' ditampilkan. Gunakan pencarian atau Export CSV.</div>' : '') : UI.kosong('cari', 'Tidak ada data', 'Tidak ada respons yang cocok.');
        }
        gambar();
        ctx.on('change', '[data-ganti]', function (e, t) { location.hash = '#/rsvp/' + t.value; });
        ctx.on('change', '[data-fs]', function (e, t) { st.fs = t.value; gambar(); });
        ctx.on('input', '[data-fc]', UK.debounce(function (e, t) { st.fc = t.value; gambar(); }, 120));
        ctx.on('click', '[data-ekspor]', function () {
          UI.unduhCsv('rsvp-' + u.Slug + '.csv', [['Nama Tamu', 'Grup', 'Status RSVP', 'Jumlah Hadir', 'Ucapan', 'Waktu Respons', 'Link Dibuka']].concat(respons.map(function (t) { return [t.Nama_Tamu, t.Grup, t.RSVP_Status, t.RSVP_Status === 'Hadir' ? t.Jumlah_Hadir : '', t.Ucapan, t.RSVP_At, t.Link_Dibuka ? 'Ya' : 'Belum']; })));
        });
      });
    }
  });

  function kartuUcapan(nama, acara, teks, waktu, status) {
    return '<div class="kartu-ucapan"><div class="kepala-uc">' + UK.avatar(nama, 40) + '<div style="min-width:0"><b>' + esc(nama) + '</b><small>' + esc(acara) + '</small></div></div><p>' + esc(teks) + '</p><div class="kaki-uc">' + lcRsvp(status) + '<span>' + (waktu ? UK.tglJam(waktu) : '') + '</span></div></div>';
  }

  /* =================================================================
   * SEMUA UCAPAN
   * ================================================================= */
  Router.daftar('ucapan', {
    judul: 'RSVP & Ucapan', menu: 'ucapan',
    muat: function () { return [['ucapan.list', {}], ['undangan.list', {}]]; },
    render: function (ctx) {
      var st = ctx.st();
      return Promise.all([Q('ucapan.list', {}), Q('undangan.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var semua = h[0], und = h[1];
        ctx.el.innerHTML = '<div class="kepala"><div><h1>RSVP & Ucapan</h1><p>Semua ucapan dan doa dari tamu di seluruh undangan.</p></div><div class="kanan"><a class="tbl" href="#/rsvp">' + ik('grafik', 'k') + ' Monitor RSVP per Undangan</a></div></div>' +
          '<div class="kartu" style="padding:16px"><div class="saring"><select class="inp lebar-auto" data-f="und"><option value="">Semua Undangan</option>' + und.map(function (u) { return '<option value="' + esc(u.ID) + '"' + (st.und === u.ID ? ' selected' : '') + '>' + esc(u.Judul_Acara) + '</option>'; }).join('') + '</select>' +
          '<select class="inp lebar-auto" data-f="status"><option value="">Semua Status</option><option' + (st.status === 'Hadir' ? ' selected' : '') + '>Hadir</option><option' + (st.status === 'Tidak Hadir' ? ' selected' : '') + '>Tidak Hadir</option></select>' +
          '<div class="cari">' + ik('cari', 'k') + '<input class="inp" data-f="cari" placeholder="Cari nama atau isi ucapan…" value="' + esc(st.cari || '') + '"></div></div></div><div data-isi></div>';
        var wadah = ctx.el.querySelector('[data-isi]');
        function gambar() {
          var c = (st.cari || '').toLowerCase(), d = semua.filter(function (x) { return (!st.und || x.undangan_id === st.und) && (!st.status || x.status === st.status) && (!c || (x.nama + ' ' + x.ucapan).toLowerCase().indexOf(c) > -1); });
          wadah.innerHTML = d.length ? '<div class="grid-ucapan">' + d.slice(0, 120).map(function (x) { return kartuUcapan(x.nama, x.undangan, x.ucapan, x.waktu, x.status); }).join('') + '</div>' : '<div class="kartu">' + UI.kosong('pesan', semua.length ? 'Tidak ada yang cocok' : 'Belum ada ucapan', semua.length ? 'Ubah filter pencarian.' : 'Ucapan muncul setelah tamu mengisi formulir RSVP di halaman undangan.') + '</div>';
        }
        gambar();
        ctx.on('change', 'select[data-f]', function (e, t) { st[t.getAttribute('data-f')] = t.value; gambar(); });
        ctx.on('input', '[data-f=cari]', UK.debounce(function (e, t) { st.cari = t.value; gambar(); }, 120));
      });
    }
  });

  /* =================================================================
   * GALERI TEMPLATE
   * ================================================================= */
  Router.daftar('template', {
    judul: 'Galeri Template', menu: 'template', kerangka: 'kartu',
    muat: function () { return [['auth.boot', {}]]; },
    render: function (ctx) {
      return Q('auth.boot', {}).then(function (b) {
        if (ctx.basi()) return;
        var tpl = b.template || [];
        ctx.el.innerHTML = '<div class="kepala"><div><h1>Galeri Template</h1><p>Kelola desain undangan digital dan atur ketersediaan template saat membuat undangan.</p></div><div class="kanan"><button class="tbl utama-m" data-tambah>' + ik('tambah', 'k') + ' Tambah Template Baru</button></div></div>' +
          '<div class="grid-template">' + tpl.map(function (t) {
            var aktif = t.Status !== 'Nonaktif';
            return '<div class="kartu-tpl' + (aktif ? '' : ' mati') + '"><div class="atas-tpl">' + miniTema(t.Kode, t.Warna_Utama) + '<label class="saklar-pos"><span class="saklar"><input type="checkbox" data-saklar="' + esc(t.ID) + '"' + (aktif ? ' checked' : '') + '><span></span></span>' + (aktif ? 'Aktif' : 'Nonaktif') + '</label></div>' +
              '<div class="bawah-tpl"><div><h4>' + esc(t.Nama) + '</h4><div class="meta"><span class="lc ' + esc(t.Jenis_Acara === 'Universal' ? 'info' : t.Jenis_Acara) + '">' + esc(t.Jenis_Acara) + '</span><i class="dot" style="background:' + esc(t.Warna_Utama || TEMA[t.Kode].aksen) + '"></i>' + esc(TEMA[t.Kode] ? TEMA[t.Kode].nama : t.Kode) + '</div></div><div class="aksi"><a class="aksi-ikon" href="undangan.html?demo=' + esc(t.Kode) + (t.Warna_Utama ? '&warna=' + encodeURIComponent(t.Warna_Utama) : '') + '" target="_blank" rel="noopener" title="Pratinjau">' + ik('mata') + '</a><button class="aksi-ikon" data-edit="' + esc(t.ID) + '" title="Edit">' + ik('pensil') + '</button></div></div></div>';
          }).join('') + '<button class="kartu-tambah" data-tambah><div><span class="bulat">' + ik('tambah', 'b') + '</span><b style="font-size:17px;color:var(--teks)">Tambah Template Baru</b><p style="margin:4px 0 0">Buat varian dari gaya dasar dengan warna sendiri.</p></div></button></div>';
        var peta = {}; tpl.forEach(function (t) { peta[t.ID] = t; });
        ctx.on('change', '[data-saklar]', function (e, t) {
          var id = t.getAttribute('data-saklar'), s = t.checked ? 'Aktif' : 'Nonaktif';
          T('template.simpan', { data: { ID: id, Status: s } }, { sesudah: [['auth.boot', {}]] }).then(function () { UI.toast(peta[id].Nama + ' ' + s.toLowerCase()); Router.muatUlang(); }, function (er) { t.checked = !t.checked; UI.galat(er); });
        });
        ctx.on('click', '[data-edit]', function (e, t) { modalTemplate(peta[t.getAttribute('data-edit')]); });
        ctx.on('click', '[data-tambah]', function () { modalTemplate(null); });
      });
    }
  });

  function modalTemplate(t) {
    t = t || { Kode: 'romantis-emas', Jenis_Acara: 'Nikah' };
    var md = UI.modal({
      judul: t.ID ? 'Edit Template' : 'Tambah Template', ikon: 'palet', ikonGaya: 'background:#FFF5CC;color:#1A1A2E', lebar: true,
      isi: '<div class="grid-2" style="gap:18px"><form data-form class="form-grid" style="grid-template-columns:1fr"><div class="bidang"><label>Nama Template <span class="wajib">*</span></label><input class="inp" name="Nama" maxlength="60" value="' + esc(t.Nama || '') + '" placeholder="Romantis Emas Rose"></div>' +
        '<div class="bidang"><label>Gaya Dasar</label><select class="inp" name="Kode">' + Object.keys(TEMA).map(function (k) { return '<option value="' + k + '"' + (t.Kode === k ? ' selected' : '') + '>' + TEMA[k].nama + '</option>'; }).join('') + '</select><small>Menentukan tata letak, huruf, ornamen & animasi.</small></div>' +
        '<div class="bidang"><label>Jenis Acara</label><select class="inp" name="Jenis_Acara">' + ['Nikah', 'Wisuda', 'Ultah', 'Khitan', 'Universal'].map(function (j) { return '<option' + (t.Jenis_Acara === j ? ' selected' : '') + '>' + j + '</option>'; }).join('') + '</select></div>' +
        '<div class="bidang"><label>Warna Utama</label><div style="display:flex;gap:10px"><input type="color" name="Warna_Utama" value="' + esc(t.Warna_Utama || TEMA[t.Kode].aksen) + '" style="width:56px;height:42px;border:1.5px solid var(--garis);border-radius:8px;padding:2px;background:#fff"><button type="button" class="tbl hantu kecil" data-reset-warna>Warna bawaan</button></div></div></form>' +
        '<div data-pratinjau style="border-radius:12px;overflow:hidden;border:1.5px solid var(--garis)"></div></div>',
      kaki: '<button class="tbl hantu" data-tutup>Batal</button><button class="tbl utama-m" data-simpan>' + ik('simpan', 'k') + ' Simpan</button>'
    });
    var form = md.q('[data-form]'), prev = md.q('[data-pratinjau]');
    function pratinjau() { prev.innerHTML = miniTema(form.Kode.value, form.Warna_Utama.value); prev.firstChild.style.height = '280px'; }
    form.addEventListener('input', pratinjau); form.addEventListener('change', pratinjau);
    md.q('[data-reset-warna]').addEventListener('click', function () { form.Warna_Utama.value = TEMA[form.Kode.value].aksen; pratinjau(); });
    pratinjau();
    md.q('[data-simpan]').addEventListener('click', function () {
      var tbl = this, data = { ID: t.ID || '', Nama: form.Nama.value.trim(), Kode: form.Kode.value, Jenis_Acara: form.Jenis_Acara.value, Warna_Utama: form.Warna_Utama.value.toUpperCase() };
      if (!data.Nama) return UI.galatForm(form, { message: 'Nama template wajib diisi.', fields: { Nama: 'Wajib diisi.' } });
      UI.sibuk(tbl, true);
      T('template.simpan', { data: data }, { sesudah: [['auth.boot', {}]] }).then(function () { md.tutup(); UI.toast('Template disimpan'); Router.muatUlang(); }, function (er) { UI.sibuk(tbl, false); UI.galatForm(form, er); });
    });
  }

  /* =================================================================
   * PERPUSTAKAAN MUSIK
   * ================================================================= */
  Router.daftar('musik', {
    judul: 'Musik Latar', menu: 'musik',
    muat: function () { return [['auth.boot', {}]]; },
    render: function (ctx) {
      return Q('auth.boot', {}).then(function (b) {
        if (ctx.basi()) return;
        var msk = b.musik || [], warna = { Romantis: 'Nikah', Ceria: 'Ultah', Formal: 'info', Islami: 'Aktif', Instrumental: 'Wisuda' };
        ctx.el.innerHTML = '<div class="kepala"><div><h1>Perpustakaan Musik Latar</h1><p>Pilih dan putar pratinjau musik latar yang tersedia untuk undangan digital.</p></div><div class="kanan"><button class="tbl" data-tambah>' + ik('tambah', 'k') + ' Tambah Musik</button></div></div>' +
          (msk.length ? '<div class="kartu rapat daftar-musik">' + msk.map(function (m) {
            return '<div class="baris-musik"><button class="tbl-putar" data-putar="' + esc(m.File_URL) + '" aria-label="Putar ' + esc(m.Judul) + '">' + ik('putar') + '</button><div style="min-width:0"><b>' + esc(m.Judul) + '</b><small>' + esc(m.Artis || 'Musik latar') + '</small></div><span class="lc ' + (warna[m.Kategori] || 'abu') + ' sembunyi-hp">' + esc(m.Kategori || '-') + '</span><span class="angka sembunyi-hp" style="color:var(--redup)">' + esc(m.Durasi || '') + '</span><div class="aksi"><button class="aksi-ikon" data-edit="' + esc(m.ID) + '" title="Edit">' + ik('pensil') + '</button><button class="aksi-ikon bahaya" data-hapus="' + esc(m.ID) + '" title="Hapus">' + ik('hapus') + '</button></div></div>';
          }).join('') + '</div>' : '<div class="kartu">' + UI.kosong('musik', 'Perpustakaan musik kosong', 'Unggah MP3 (maks. 12 MB) atau tempel tautan MP3. Musik diputar otomatis saat tamu membuka undangan.', '<button class="tbl utama-m" data-tambah>' + ik('unggah', 'k') + ' Unggah MP3 Pertama</button>') + '</div>') +
          '<div class="catatan">' + ik('info', 'k') + '<span>Berkas MP3 disimpan di folder Google Drive aplikasi. Bila sebuah lagu tidak bisa diputar di undangan, coba tautan MP3 dari hosting lain.</span></div>';
        var peta = {}; msk.forEach(function (m) { peta[m.ID] = m; });
        ctx.on('click', '[data-putar]', function (e, t) { Pemutar.alih(t.getAttribute('data-putar'), t); });
        ctx.on('click', '[data-tambah]', function () { bukaModalMusik(null); });
        ctx.on('click', '[data-edit]', function (e, t) { bukaModalMusik(peta[t.getAttribute('data-edit')]); });
        ctx.on('click', '[data-hapus]', function (e, t) {
          var m = peta[t.getAttribute('data-hapus')];
          UI.konfirmasi({ judul: 'Hapus musik?', bahaya: true, pesan: '<b>' + esc(m.Judul) + '</b> dihapus dari perpustakaan. Undangan yang memakainya akan tampil tanpa musik.', ya: 'Hapus' }).then(function (ya) {
            if (ya) T('musik.hapus', { id: m.ID }, { sesudah: [['auth.boot', {}]] }).then(function () { Pemutar.henti(); UI.toast('Musik dihapus'); Router.muatUlang(); }, UI.galat);
          });
        });
      });
    }
  });

  /* =================================================================
   * PENGATURAN
   * ================================================================= */
  Router.daftar('pengaturan', {
    judul: 'Pengaturan', menu: 'pengaturan',
    muat: function () { return [['auth.boot', {}]]; },
    render: function (ctx) {
      return Q('auth.boot', {}).then(function (b) {
        if (ctx.basi()) return;
        var p = b.pengaturan || {}, deteksi = (location.origin + location.pathname.replace(/[^/]*$/, '')).replace(/\/+$/, '');
        var contohU = { Judul_Acara: 'Pernikahan Arif & Dina', Nama_Penyelenggara: 'Arif & Dina', Tanggal_Acara: '2026-12-20T09:00', Lokasi_Nama: 'Gedung Serbaguna Kota', Slug: 'arif-dina' };
        ctx.el.innerHTML = '<div class="kepala"><div><h1>Pengaturan</h1><p>Profil admin, alamat situs, template pesan WhatsApp, dan keamanan.</p></div></div>' +
          '<div class="grid-2"><form class="kartu" data-form="umum"><div class="kartu-kepala"><div><h3>Profil & Alamat Situs</h3><p>Alamat situs dipakai untuk membuat link undangan.</p></div></div><div class="form-grid">' +
          '<div class="bidang"><label>Nama Admin</label><input class="inp" name="NAMA_ADMIN" maxlength="60" value="' + esc(p.NAMA_ADMIN) + '"></div><div class="bidang"><label>Nama Aplikasi</label><input class="inp" name="NAMA_APP" maxlength="40" value="' + esc(p.NAMA_APP || 'UndanganKu') + '"></div>' +
          '<div class="bidang penuh"><label>Alamat Situs (BASE URL)</label><input class="inp" name="BASE_URL" placeholder="' + esc(deteksi) + '" value="' + esc(p.BASE_URL) + '"><small>Kosongkan untuk memakai alamat yang sedang dibuka: <b>' + esc(deteksi) + '</b>. Isi bila memakai domain sendiri.</small>' + (p.BASE_URL && p.BASE_URL !== deteksi ? '<button type="button" class="tbl hantu kecil" data-pakai-deteksi style="justify-self:start">Pakai alamat ini</button>' : '') + '</div></div>' +
          '<div class="kaki-wizard" style="margin-top:20px"><span></span><button class="tbl utama-m" type="submit">' + ik('simpan', 'k') + ' Simpan</button></div></form>' +
          '<form class="kartu" data-form="sandi"><div class="kartu-kepala"><div><h3>Keamanan</h3><p>Masuk sebagai <b>' + esc(b.me.email) + '</b>. Mengganti sandi akan mengeluarkan perangkat lain.</p></div><span class="avatar" style="background:#FEE2E2;color:#DC2626">' + ik('gembok', 'k') + '</span></div><div class="form-grid">' +
          '<div class="bidang penuh"><label>Kata Sandi Lama</label><input class="inp" type="password" name="lama" autocomplete="current-password"></div><div class="bidang"><label>Kata Sandi Baru</label><input class="inp" type="password" name="baru" autocomplete="new-password"><small>Min. 8 karakter, huruf + angka.</small></div><div class="bidang"><label>Ulangi Sandi Baru</label><input class="inp" type="password" name="ulang" autocomplete="new-password"></div></div>' +
          '<div class="kaki-wizard" style="margin-top:20px"><span></span><button class="tbl" type="submit">' + ik('gembok', 'k') + ' Ganti Kata Sandi</button></div></form></div>' +
          '<form class="kartu" data-form="wa"><div class="kartu-kepala"><div><h3>Template Pesan WhatsApp</h3><p>Klik penanda untuk menyisipkannya. Penanda diganti otomatis untuk setiap tamu.</p></div></div><div class="grid-2"><div class="bidang"><div class="penanda-chip">' + ['nama', 'acara', 'tanggal', 'lokasi', 'link', 'penyelenggara'].map(function (k) { return '<button type="button" data-sisip="{' + k + '}">{' + k + '}</button>'; }).join('') + '</div><textarea class="inp" name="TEMPLATE_WA" style="min-height:300px" maxlength="2000">' + esc(p.TEMPLATE_WA) + '</textarea><small>Format WhatsApp: *tebal*, _miring_. Pastikan ada <b>{link}</b>.</small></div><div class="bidang"><span class="lbl">Pratinjau</span><div class="pesan-wa" data-pratinjau-wa></div></div></div>' +
          '<div class="kaki-wizard" style="margin-top:20px"><span></span><button class="tbl utama-m" type="submit">' + ik('simpan', 'k') + ' Simpan Template</button></div></form>' +
          '<div class="kartu"><div class="kartu-kepala"><div><h3>Info Sistem</h3><p>Kecepatan server dan sinkronisasi data.</p></div></div><dl class="ringkas-list">' +
          [['Versi frontend', UK.VERSI_FE], ['Versi backend', esc(b.versi || API.versiServer)], ['Waktu proses terakhir', API.lastMs + ' ms (di server)'], ['Server', '<code>' + esc(String((window.APP_CONFIG || {}).GAS_URL || '').replace(/(\/s\/.{6}).*(.{6}\/exec)$/, '$1…$2')) + '</code>']].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><button class="tbl" data-segarkan>' + ik('segarkan', 'k') + ' Segarkan semua data</button><button class="tbl bahaya" data-keluar>' + ik('keluar', 'k') + ' Keluar</button></div>' +
          '<div class="catatan" style="margin-top:14px">' + ik('info', 'k') + '<span>Mengedit data langsung di Google Sheets? Perubahan terlihat maksimal 1 jam kemudian, atau segera setelah menjalankan <code>bersihkanCache</code> di editor Apps Script lalu klik "Segarkan semua data".</span></div></div>';
        var fWa = ctx.el.querySelector('[data-form=wa]'), prev = ctx.el.querySelector('[data-pratinjau-wa]');
        function pratinjauWa() { var asli = Sesi.boot.pengaturan.TEMPLATE_WA; Sesi.boot.pengaturan.TEMPLATE_WA = fWa.TEMPLATE_WA.value; prev.textContent = UK.pesanWa(contohU, { Nama_Tamu: 'Bpk. Budi Santoso', Slug_Tamu: 'budi-santoso' }); Sesi.boot.pengaturan.TEMPLATE_WA = asli; }
        pratinjauWa();
        ctx.on('input', '[name=TEMPLATE_WA]', UK.debounce(pratinjauWa, 100));
        ctx.on('click', '[data-sisip]', function (e, t) { var ta = fWa.TEMPLATE_WA, s = ta.selectionStart || ta.value.length; ta.value = ta.value.slice(0, s) + t.getAttribute('data-sisip') + ta.value.slice(ta.selectionEnd || s); ta.focus(); ta.selectionStart = ta.selectionEnd = s + t.getAttribute('data-sisip').length; pratinjauWa(); });
        ctx.on('click', '[data-pakai-deteksi]', function () { ctx.el.querySelector('[name=BASE_URL]').value = ''; });
        ctx.on('submit', 'form', function (e, f) {
          e.preventDefault();
          var jenis = f.getAttribute('data-form'), tbl = f.querySelector('[type=submit]');
          if (jenis === 'umum' || jenis === 'wa') {
            var data = jenis === 'umum' ? { NAMA_ADMIN: f.NAMA_ADMIN.value, NAMA_APP: f.NAMA_APP.value, BASE_URL: f.BASE_URL.value.trim() } : { TEMPLATE_WA: f.TEMPLATE_WA.value };
            if (jenis === 'wa' && data.TEMPLATE_WA.indexOf('{link}') < 0 && !confirm('Template tidak memuat {link}. Tamu tidak akan menerima tautan undangan. Tetap simpan?')) return;
            UI.sibuk(tbl, true);
            T('pengaturan.simpan', data, { sesudah: [['auth.boot', {}]] }).then(function () { UI.sibuk(tbl, false); UI.toast('Pengaturan disimpan'); if (jenis === 'umum') Router.muatUlang(); }, function (er) { UI.sibuk(tbl, false); UI.galatForm(f, er); });
          }
          if (jenis === 'sandi') {
            if (f.baru.value !== f.ulang.value) return UI.galatForm(f, { message: 'Ulangi sandi baru tidak sama.', fields: { ulang: 'Tidak sama dengan sandi baru.' } });
            UI.sibuk(tbl, true);
            T('auth.gantiSandi', { lama: f.lama.value, baru: f.baru.value }).then(function (r) { UI.sibuk(tbl, false); Sesi.simpan(r.token, Sesi.me, !!localStorage.getItem('uk_token')); f.reset(); UI.toast('Kata sandi diganti. Perangkat lain telah dikeluarkan.'); }, function (er) { UI.sibuk(tbl, false); UI.galatForm(f, er); });
          }
        });
        ctx.on('click', '[data-segarkan]', function (e, t) {
          UI.sibuk(t, true); Data.hapusSemua();
          Q('auth.boot', {}, { paksa: true }).then(function (b2) { Sesi.terapkanBoot(b2); UI.toast('Data disegarkan dari server'); Router.muatUlang(); }, function (er) { UI.sibuk(t, false); UI.galat(er); });
        });
        ctx.on('click', '[data-keluar]', function () { Shell.keluar(); });
      });
    }
  });
})();
