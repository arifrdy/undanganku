/* app.js — kerangka (sidebar, topbar), layar masuk, boot tanpa menunggu, prefetch niat, polling adaptif */
(function () {
  'use strict';
  var esc = UK.esc;
  var MENU = [
    ['dashboard', 'Dashboard', 'dashboard'], ['buat', 'Buat Undangan', 'tambahLingkar'], ['undangan', 'Daftar Undangan', 'surat'],
    ['ucapan', 'RSVP & Ucapan', 'pesan'], ['template', 'Template', 'palet'], ['musik', 'Musik', 'musik'], ['pengaturan', 'Pengaturan', 'pengaturan']
  ];

  var Shell = {
    terpasang: false,
    pasang: function () {
      if (this.terpasang) return; this.terpasang = true;
      document.getElementById('layar-masuk').hidden = true;
      var app = document.getElementById('app'); app.hidden = false;
      app.innerHTML = '<aside class="sisi" id="sisi"><div class="logo"><span class="logo-ikon">' + ik('surat') + '</span><div><b data-nama-app>UndanganKu</b><small>Admin Panel</small></div></div>' +
        '<nav aria-label="Menu utama">' + MENU.map(function (m) { return '<a href="#/' + m[0] + '" data-menu="' + m[0] + '">' + ik(m[2]) + '<span>' + m[1] + '</span>' + (m[0] === 'ucapan' ? '<span class="lencana" data-lencana hidden></span>' : '') + '</a>'; }).join('') + '</nav>' +
        '<div class="bawah"><div class="profil" data-profil></div><a href="undangan.html?demo=romantis-emas" target="_blank" rel="noopener">' + ik('mata') + '<span>Contoh Undangan</span></a><button data-keluar>' + ik('keluar') + '<span>Logout</span></button></div></aside>' +
        '<div class="utama"><header class="atas"><button class="tbl-ikon tbl-menu" data-menu-hp aria-label="Buka menu">' + ik('menu') + '</button><span class="judul-hal" data-judul>Dashboard</span>' +
        '<label class="cari-global">' + ik('cari', 'k') + '<input data-cari-global placeholder="Cari undangan… (tekan Enter)" aria-label="Cari undangan"></label>' +
        '<div class="alat"><a class="tbl-ikon" href="#/ucapan" title="Ucapan baru" aria-label="Ucapan baru">' + ik('lonceng') + '<span class="titik-merah" data-titik hidden></span></a><a href="#/pengaturan" data-avatar title="Pengaturan"></a></div></header>' +
        '<main id="isi" tabindex="-1"></main></div>';
      app.addEventListener('click', function (e) {
        if (e.target.closest('[data-keluar]')) Shell.keluar();
        if (e.target.closest('[data-menu-hp]')) document.getElementById('sisi').classList.toggle('buka');
        else if (e.target.closest('.sisi a') || !e.target.closest('.sisi')) document.getElementById('sisi').classList.remove('buka');
      });
      app.querySelector('[data-cari-global]').addEventListener('keydown', function (e) { if (e.key === 'Enter') { HST['undangan|'] = { cari: this.value.trim(), hal: 1 }; location.hash = '#/undangan?q=' + encodeURIComponent(this.value.trim()); this.blur(); } });
      this.segarkan();
    },
    segarkan: function () {
      if (!this.terpasang) return;
      var b = Sesi.boot || {}, me = Sesi.me || {}, nama = (b.pengaturan && b.pengaturan.NAMA_ADMIN) || me.nama || 'Admin';
      var app = document.getElementById('app');
      app.querySelector('[data-nama-app]').textContent = (b.pengaturan && b.pengaturan.NAMA_APP) || 'UndanganKu';
      app.querySelector('[data-profil]').innerHTML = UK.avatar(nama, 36) + '<div style="min-width:0"><b style="font-size:14px">' + esc(nama) + '</b><small>' + esc(me.email || '') + '</small></div>';
      app.querySelector('[data-avatar]').innerHTML = UK.avatar(nama, 42);
      var n = (b.badge && b.badge.ucapanBaru) || 0, l = app.querySelector('[data-lencana]');
      l.hidden = !n; l.textContent = n > 99 ? '99+' : n; app.querySelector('[data-titik]').hidden = !n;
    },
    tandaiMenu: function (id, judul) {
      if (!this.terpasang) return;
      document.querySelectorAll('[data-menu]').forEach(function (a) { a.classList.toggle('aktif', a.getAttribute('data-menu') === id); });
      var j = document.querySelector('[data-judul]'); if (j) j.textContent = judul || '';
    },
    keluar: function () {
      UI.konfirmasi({ judul: 'Keluar dari admin?', pesan: 'Anda perlu masuk lagi dengan email & kata sandi.', ya: 'Keluar' }).then(function (ya) { if (ya) { Sesi.hapus(); location.hash = ''; location.reload(); } });
    }
  };
  window.Shell = Shell;

  /* ---------------- layar masuk ---------------- */
  function tampilMasuk(pesan) {
    var el = document.getElementById('layar-masuk'); el.hidden = false; document.getElementById('app').hidden = true;
    var siap = API.siap();
    el.innerHTML = '<div class="masuk-hias"><div class="logo"><span class="logo-ikon">' + ik('surat') + '</span><div><b>UndanganKu</b><small>Admin Panel</small></div></div>' +
      '<div><h1>Undangan digital yang berkesan.</h1><p>Buat undangan nikah, wisuda, ulang tahun & khitanan dengan template, musik dan animasi — lalu kirim link personal lewat WhatsApp.</p></div>' +
      '<div class="masuk-kartu-hias"><div style="background:#FFD600;color:#1A1A2E">6<small>Template</small></div><div style="background:#E53935">RSVP<small>Real-time</small></div><div style="background:#1E88E5">WA<small>Link personal</small></div></div></div>' +
      '<div class="masuk-form"><form novalidate><div><h2>Masuk Admin</h2></div><p class="sub">Gunakan email & kata sandi dari Log eksekusi saat setup.</p>' +
      (siap ? '' : '<div class="catatan merah">' + ik('peringatan', 'k') + '<span><b>Konfigurasi belum lengkap.</b> Isi <code>GAS_URL</code> di <code>js/config.js</code> dengan URL /exec dari Apps Script.</span></div>') +
      (pesan ? '<div class="catatan kuning">' + ik('info', 'k') + '<span>' + esc(pesan) + '</span></div>' : '') +
      '<div class="bidang"><label for="m-email">Email</label><input class="inp" id="m-email" name="email" type="email" autocomplete="username" required></div>' +
      '<div class="bidang"><label for="m-sandi">Kata Sandi</label><input class="inp" id="m-sandi" name="sandi" type="password" autocomplete="current-password" required></div>' +
      '<label style="display:flex;gap:8px;align-items:center;font-weight:600;font-size:13.5px"><input type="checkbox" class="kotak" name="ingat"> Ingat saya di perangkat ini</label>' +
      '<button class="tbl utama-m" type="submit" style="height:48px"' + (siap ? '' : ' disabled') + '>Masuk ' + ik('kanan', 'k') + '</button>' +
      '<small style="color:var(--redup);text-align:center">Lupa sandi? Jalankan <code>resetSandiAdmin</code> di editor Apps Script.</small></form></div>';
    var form = el.querySelector('form');
    try { form.email.value = localStorage.getItem('uk_email') || ''; } catch (e) { }
    (form.email.value ? form.sandi : form.email).focus();
    API.hangatkan('admin');                                       // bangunkan GAS selagi user mengetik
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var tbl = form.querySelector('[type=submit]');
      if (!form.email.value || !form.sandi.value) return UI.galatForm(form, { message: 'Isi email dan kata sandi.', fields: { email: !form.email.value ? 'Wajib diisi.' : undefined, sandi: !form.sandi.value ? 'Wajib diisi.' : undefined } });
      UI.sibuk(tbl, true);
      masuk(form.email.value.trim(), form.sandi.value, form.ingat.checked).then(function () {
        try { localStorage.setItem('uk_email', form.email.value.trim()); } catch (e2) { }
      }, function (er) { UI.sibuk(tbl, false); UI.galatForm(form, er.code === 'AUTH_FAILED' || er.code === 'LOCKED' ? { message: er.message, fields: { sandi: er.message } } : er); });
    });
  }

  /* Login → boot → data halaman tujuan dalam 1 panggilan (_sesudah) */
  function masuk(email, sandi, ingat) {
    Data.hapusSemua();
    var r = Router.urai(); if (!Halaman[r.id] || r.id === 'masuk') { r = { id: 'dashboard', param: '', q: {} }; location.hash = '#/dashboard'; }
    var def = Halaman[r.id], muat = def.muat ? def.muat(r.q, r.param) : [];
    var minta = [['auth.boot', {}]].concat(muat.filter(function (m) { return m[0] !== 'auth.boot'; }));
    return T('auth.login', { email: email, sandi: sandi }, { lengkap: true, sesudah: minta }).then(function (res) {
      Sesi.simpan(res.data.token, res.data.me, ingat);
      (res.sesudah || []).forEach(function (x, i) { if (x && x.ok) Data.c[Data.kunci(minta[i][0], minta[i][1])] = { d: x.data, t: Date.now(), h: UK.hashData(x.data) }; });
      var boot = res.sesudah && res.sesudah[0];
      var lanjut = boot && boot.ok ? Promise.resolve(boot.data) : Q('auth.boot', {});
      return lanjut.then(function (b) { Sesi.terapkanBoot(b); mulaiApp(); });
    });
  }

  function mulaiApp() {
    Shell.pasang();
    if (!location.hash || location.hash === '#/masuk') location.replace('#/dashboard');
    Router.tampilkan();
    Data.prefetch([['dash.data', {}], ['undangan.list', {}], ['ucapan.list', {}]]);
  }

  /* ---------------- prefetch niat (kursor/jari mendekat) ---------------- */
  var niat = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      if (!API.token) return;
      var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a) return;
      var h = a.getAttribute('href').slice(2), seg = h.split('?')[0].split('/'), id = seg[0], d = Halaman[id];
      if (!d || !d.muat || Date.now() - (niat[h] || 0) < 30000) return;
      niat[h] = Date.now(); Data.prefetch(d.muat({}, seg[1] ? decodeURIComponent(seg[1]) : ''), true);
    }, { passive: true });
  });

  /* ---------------- polling adaptif: hanya saat tab terlihat ---------------- */
  var aktifTerakhir = Date.now();
  ['pointerdown', 'keydown', 'scroll'].forEach(function (ev) { document.addEventListener(ev, function () { aktifTerakhir = Date.now(); }, { passive: true }); });
  function jadwalPolling() {
    var jeda = Date.now() - aktifTerakhir > 120000 ? 180000 : 60000;
    setTimeout(function () {
      if (API.token && document.visibilityState === 'visible' && Shell.terpasang) {
        var r = Router.kini, d = r && Halaman[r.id];                         // revalidasi diam: 1 batch, render ulang hanya bila berubah
        var daftar = [['auth.boot', {}]].concat(d && d.muat ? d.muat(r.q, r.param) : []);
        daftar.forEach(function (m) { Data._jaringan(m[0], m[1], Data.kunci(m[0], m[1]), true); });
      }
      jadwalPolling();
    }, jeda);
  }

  /* ---------------- mulai ---------------- */
  window.addEventListener('hashchange', function () { if (Shell.terpasang && API.token) Router.tampilkan(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && API.token) API.hangatkan('admin'); });

  function boot() {
    if (!API.siap()) return tampilMasuk();
    if (Sesi.pulihkan()) {
      var bootLama = Sesi.bootTersimpan();
      if (bootLama) {                                                        // F5: 0 menunggu
        Sesi.terapkanBoot(bootLama); Data.pulihkanSesi(); mulaiApp();
        API.panggil('auth.boot', {}, { diam: true }).then(function (b) { if (UK.hashData(b) !== UK.hashData(bootLama)) Sesi.terapkanBoot(b); }).catch(function () { });
      } else {
        Shell.pasang(); document.getElementById('isi').innerHTML = '<div class="rangka"><div class="blok" style="height:60px;width:40%"></div><div class="blok" style="height:420px"></div></div>';
        Q('auth.boot', {}).then(function (b) { Sesi.terapkanBoot(b); mulaiApp(); }, function (er) { if (er.code !== 'AUTH_REQUIRED') { Shell.terpasang = false; tampilMasuk(er.message); } });
      }
      API.hangatkan('admin');
    } else tampilMasuk();
    jadwalPolling();
  }
  boot();
})();
