/* inti.js — klien API, lapisan data (SWR + batch + prefetch), sesi, router, utilitas UI.
 * Pola gas-scale-turbo2: 1 klik ≤ 1 perjalanan jaringan, kembali ke menu = 0. */
(function () {
  'use strict';
  var CFG = window.APP_CONFIG || {};
  var VERSI_FE = '1.0.0';

  /* ===================== utilitas ===================== */
  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hashData(d) { var s = JSON.stringify(d) || '', h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  function urai(iso) { if (!iso) return null; var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null; }
  function tglPanjang(iso) { var d = urai(iso); return d ? HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear() : '-'; }
  function tglPendek(iso) { var d = urai(iso); return d ? d.getDate() + ' ' + BULAN[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear() : '-'; }
  function jam(iso) { var m = String(iso || '').match(/T(\d{2}:\d{2})/); return m ? m[1] : ''; }
  function tglJam(iso) { return iso ? tglPendek(iso) + (jam(iso) ? ', ' + jam(iso) : '') : '-'; }
  function relatif(iso) {
    var d = urai(iso); if (!d) return '';
    var s = (Date.now() - d.getTime()) / 1000;
    if (s < 60) return 'baru saja'; if (s < 3600) return Math.floor(s / 60) + ' menit lalu';
    if (s < 86400) return Math.floor(s / 3600) + ' jam lalu'; if (s < 604800) return Math.floor(s / 86400) + ' hari lalu';
    return tglPendek(iso);
  }
  function angka(n) { return (Number(n) || 0).toLocaleString('id-ID'); }
  function inisial(nama) { return String(nama || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase() || '?'; }
  var WARNA_AV = [['#FFE4E6', '#BE123C'], ['#EDE9FE', '#6D28D9'], ['#FEF3C7', '#B45309'], ['#DBEAFE', '#1D4ED8'], ['#DCFCE7', '#15803D'], ['#FCE7F3', '#BE185D'], ['#E0F2FE', '#0369A1']];
  function avatar(nama, ukuran) { var w = WARNA_AV[Math.abs(hashData(nama)) % WARNA_AV.length]; return '<span class="avatar" style="background:' + w[0] + ';color:' + w[1] + (ukuran ? ';width:' + ukuran + 'px;height:' + ukuran + 'px' : '') + '">' + esc(inisial(nama)) + '</span>'; }

  /* ===================== bilah progres ===================== */
  var Muat = {
    n: 0, el: null,
    mulai: function () { this.el = this.el || document.getElementById('muat'); if (!this.el) return; this.n++; this.el.classList.add('jalan'); this.el.style.width = Math.min(85, 30 + this.n * 15) + '%'; },
    selesai: function () { var el = this.el; if (!el) return; this.n = Math.max(0, this.n - 1); if (!this.n) { el.style.width = '100%'; setTimeout(function () { if (!Muat.n) { el.classList.remove('jalan'); el.style.width = '0'; } }, 250); } }
  };

  /* ===================== klien API ===================== */
  function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
  ApiError.prototype = Object.create(Error.prototype);
  var BACA = {};
  'auth.boot dash.data undangan.list undangan.get tamu.list ucapan.list publik.undangan'.split(' ').forEach(function (a) { BACA[a] = 1; });
  var TANPA_EFEK = { 'file.upload': 1, 'auth.login': 1 };          // tulis yang tidak mengubah data tabel

  var API = {
    token: '', putus: false, lastMs: 0, versiServer: '',
    siap: function () { return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(CFG.GAS_URL || '') || /^http:\/\/(localhost|127\.0\.0\.1)/.test(CFG.GAS_URL || ''); },
    panggil: function (action, payload, o) {
      o = o || {};
      var self = this, req = { action: action, token: this.token, payload: payload || {} };
      if (o.sesudah) req.payload._sesudah = o.sesudah;
      if (!o.diam) Muat.mulai();
      return this._kirim(req, o, 0).then(function (res) {
        if (!o.diam) Muat.selesai();
        if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
        if (res.ms != null) self.lastMs = res.ms;
        if (res.v) self.versiServer = res.v;
        if (!res.ok) {
          var er = res.error || {};
          if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login') Sesi.berakhir(er.message);
          throw new ApiError(er.code, er.message, er.fields);
        }
        if (!BACA[action] && action !== 'batch' && !TANPA_EFEK[action]) Data.setelahTulis(o.sesudah, res.sesudah);
        return o.lengkap ? res : res.data;
      }, function (err) {
        if (!o.diam) Muat.selesai();
        throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
      });
    },
    _kirim: function (req, o, coba) {
      var self = this, ctrl = window.AbortController ? new AbortController() : null;
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
      var bolehUlang = BACA[req.action] || req.action === 'batch';
      if (!this.siap()) { clearTimeout(batas); return Promise.reject(new ApiError('CONFIG', 'Alamat server (GAS_URL) di js/config.js belum diisi.')); }
      return fetch(CFG.GAS_URL, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },     // tanpa preflight CORS
        body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Server membalas tidak valid. Periksa URL /exec dan akses "Siapa saja".'); } })
        .then(function (res) {
          self.putus = false;
          if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          return res;
        }, function (err) {
          clearTimeout(batas);
          if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          self.putus = true;
          throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : (err && /tidak valid/.test(err.message) ? err.message : 'Tidak dapat terhubung ke server.'));
        });
    },
    hangatkan: function (lingkup) {
      try {
        if (!this.siap()) return;
        var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return;
        sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(function () { });
      } catch (e) { }
    }
  };

  /* ===================== lapisan data SWR ===================== */
  var Data = {
    c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil: function (a, p, o) {
      o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
      this.dipakai[k] = 1;
      if (e && !o.paksa && !e.tulis) {
        if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
        return Promise.resolve(e.d);
      }
      return this._jaringan(a, p, k, false, o.paksa);
    },
    intip: function (a, p) { var e = this.c[this.kunci(a, p)]; return e ? e.d : undefined; },
    _jaringan: function (a, p, k, latar, segar) {
      var self = this, ep = this.epoch;
      if (this.inflight[k]) return this.inflight[k];
      var pr = this._antre(a, segar ? Object.assign({ _fresh: true }, p || {}) : p, latar).then(function (d) {
        delete self.inflight[k];
        if (ep !== self.epoch && latar) return d;
        var lama = self.c[k], h = hashData(d);
        self.c[k] = { d: d, t: Date.now(), h: h };
        if (a === 'auth.boot' && (!lama || lama.h !== h)) Sesi.terapkanBoot(d);
        self.simpanSesi();
        if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
        return d;
      }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
      this.inflight[k] = pr; return pr;
    },
    _antre: function (a, p, diam) {
      var self = this;
      return new Promise(function (ok, gagal) {
        if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
        self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
      });
    },
    _kirimAntre: function () {
      var q = this.antre; this.antre = null;
      while (q && q.length) {
        var paket = q.splice(0, 10);
        if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
        (function (paket) {
          API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) })
            .then(function (hasil) {
              paket.forEach(function (j, i) {
                var r = hasil[i] || {};
                if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
                if (r.ok) j.ok(r.data);
                else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message)); }
              });
            }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
        })(paket);
      }
    },
    setelahTulis: function (minta, hasil) {
      this.epoch++; var c = this.c, self = this;
      Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
      (hasil || []).forEach(function (r, i) {
        var q = minta && minta[i];
        if (r && r.ok && q) { self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; if (q[0] === 'auth.boot') Sesi.terapkanBoot(r.data); }
      });
      this.simpanSesi();
    },
    hapusSemua: function () { this.c = {}; this.inflight = {}; this.epoch++; try { sessionStorage.removeItem('swr_' + Sesi.uid()); } catch (e) { } },
    prefetch: function (daftar, segera) {
      var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
      if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
    },
    simpanSesi: debounce(function () {
      try { var o = {}; Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; }); sessionStorage.setItem('swr_' + Sesi.uid(), JSON.stringify(o)); } catch (e) { }
    }, 1200),
    pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid()) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
  };
  function Q(a, p, o) { return Data.ambil(a, p, o); }
  function T(a, p, o) { return API.panggil(a, p, o); }

  /* ===================== sesi ===================== */
  var Sesi = {
    me: null, boot: null,
    uid: function () { return (this.me && this.me.email) || 'anon'; },
    tokenTersimpan: function () { try { return sessionStorage.getItem('uk_token') || localStorage.getItem('uk_token') || ''; } catch (e) { return ''; } },
    simpan: function (token, me, ingat) {
      API.token = token; this.me = me;
      try {
        sessionStorage.setItem('uk_token', token); sessionStorage.setItem('uk_me', JSON.stringify(me));
        if (ingat) { localStorage.setItem('uk_token', token); localStorage.setItem('uk_me', JSON.stringify(me)); }
      } catch (e) { }
    },
    simpanToken: function (t) { try { sessionStorage.setItem('uk_token', t); if (localStorage.getItem('uk_token')) localStorage.setItem('uk_token', t); } catch (e) { } },
    pulihkan: function () {
      var t = this.tokenTersimpan(); if (!t) return false;
      try { this.me = JSON.parse(sessionStorage.getItem('uk_me') || localStorage.getItem('uk_me') || 'null'); } catch (e) { this.me = null; }
      if (!this.me) return false;
      API.token = t; return true;
    },
    bootTersimpan: function () { try { return JSON.parse(sessionStorage.getItem('boot_' + this.uid()) || 'null'); } catch (e) { return null; } },
    terapkanBoot: function (b) {
      if (!b) return; this.boot = b; if (b.me) this.me = Object.assign({}, this.me || {}, b.me);
      try { sessionStorage.setItem('boot_' + this.uid(), JSON.stringify(b)); } catch (e) { }
      Data.c[Data.kunci('auth.boot', {})] = { d: b, t: Date.now(), h: hashData(b) };
      if (window.Shell && Shell.terpasang) Shell.segarkan();
    },
    hapus: function () {
      Data.hapusSemua();
      try { ['uk_token', 'uk_me', 'boot_' + this.uid()].forEach(function (k) { sessionStorage.removeItem(k); localStorage.removeItem(k); }); } catch (e) { }
      API.token = ''; this.me = null; this.boot = null;
      Object.keys(HST).forEach(function (k) { delete HST[k]; });
    },
    berakhir: function (pesan) {
      if (!API.token) return;
      this.hapus(); UI.toast(pesan || 'Sesi berakhir. Silakan masuk lagi.', 'info');
      setTimeout(function () { location.hash = '#/masuk'; location.reload(); }, 600);
    }
  };

  /* ===================== router ===================== */
  var Halaman = {}, HST = {};
  var Router = {
    seq: 0, kini: null, _rangkaT: 0,
    daftar: function (id, def) { Halaman[id] = def; },
    urai: function () {
      var h = (location.hash || '').replace(/^#\/?/, ''), q = {}, bag = h.split('?');
      (bag[1] || '').split('&').forEach(function (x) { if (!x) return; var kv = x.split('='); q[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); });
      var seg = bag[0].split('/');
      return { id: seg[0] || 'dashboard', param: seg[1] ? decodeURIComponent(seg[1]) : '', q: q };
    },
    tampilkan: function (opsi) {
      opsi = opsi || {};
      var r = this.urai(), def = Halaman[r.id];
      if (!def) { location.replace('#/dashboard'); return; }
      var self = this, seq = ++this.seq, wadah = document.getElementById('isi');
      var el = document.createElement('div'); el.className = 'isi-hal';
      var nantiList = [], lama = wadah.firstElementChild;
      var ctx = {
        el: el, param: r.param, q: r.q, id: r.id,
        basi: function () { return seq !== self.seq; },
        nanti: function (fn) { nantiList.push(fn); },
        on: function (tipe, sel, fn) { el.addEventListener(tipe, function (e) { var t = e.target.closest(sel); if (t && el.contains(t)) fn(e, t); }); },
        st: function () { return HST[r.id + '|' + r.param] = HST[r.id + '|' + r.param] || {}; }
      };
      this.kini = r;
      Shell.tandaiMenu(def.menu || r.id, def.judul);
      clearTimeout(this._rangkaT);
      if (opsi.diam) { if (lama) lama.classList.add('memuat-ulang'); }
      else this._rangkaT = setTimeout(function () { if (seq === self.seq) wadah.innerHTML = rangka(def.kerangka); }, 90);
      Promise.resolve().then(function () { return def.render(ctx); }).then(function () {
        if (ctx.basi()) return;
        clearTimeout(self._rangkaT);
        var gulir = window.scrollY;
        if (opsi.diam) el.style.animation = 'none';
        wadah.innerHTML = ''; wadah.appendChild(el);
        document.title = (def.judul || 'Admin') + ' · UndanganKu';
        if (opsi.diam) window.scrollTo(0, gulir); else window.scrollTo(0, 0);
        nantiList.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
      }).catch(function (er) {
        if (ctx.basi()) return;
        clearTimeout(self._rangkaT);
        if (er && er.code === 'AUTH_REQUIRED') return;
        wadah.innerHTML = '<div class="isi-hal"><div class="kartu galat-hal">' + ik('peringatan', 'b') + '<h3>Gagal memuat halaman</h3><p style="color:var(--redup);margin:0">' + esc(er && er.message || er) + '</p><button class="tbl" onclick="Router.tampilkan()">' + ik('segarkan', 'k') + ' Coba lagi</button></div></div>';
      });
    },
    segarkanDiam: debounce(function () { Router.tampilkan({ diam: true }); }, 120),
    muatUlang: function () { Router.tampilkan({ diam: true }); },
    ke: function (hash) { if (location.hash === hash) this.tampilkan(); else location.hash = hash; }
  };
  function rangka(jenis) {
    var b = function (h, extra) { return '<div class="blok" style="height:' + h + 'px;' + (extra || '') + '"></div>'; };
    if (jenis === 'dashboard') return '<div class="rangka">' + b(60, 'width:40%') + '<div class="kpi">' + b(150) + b(150) + b(150) + b(150) + '</div><div class="grid-2">' + b(380) + b(380) + '</div></div>';
    if (jenis === 'kartu') return '<div class="rangka">' + b(60, 'width:40%') + '<div class="grid-template">' + b(280) + b(280) + b(280) + '</div></div>';
    return '<div class="rangka">' + b(60, 'width:45%') + b(72) + b(420) + '</div>';
  }

  /* ===================== UI ===================== */
  var UI = {
    toast: function (pesan, jenis) {
      var w = document.getElementById('toast-wadah'); if (!w) return;
      var t = document.createElement('div'); t.className = 'toast ' + (jenis || 'ok'); t.setAttribute('role', 'status');
      t.innerHTML = ik(jenis === 'galat' ? 'peringatan' : jenis === 'info' ? 'info' : 'centangLingkar') + '<span></span>';
      t.querySelector('span').textContent = pesan; w.appendChild(t);
      setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 300); }, jenis === 'galat' ? 5000 : 2600);
    },
    galat: function (er) { UI.toast((er && er.message) || 'Terjadi kesalahan.', 'galat'); },
    modal: function (o) {
      var lt = document.createElement('div'); lt.className = 'latar';
      lt.innerHTML = '<div class="modal ' + (o.lebar ? 'lebar' : '') + '" role="dialog" aria-modal="true"><div class="modal-kepala">' + (o.ikon ? '<span class="bulat" style="' + (o.ikonGaya || '') + '">' + ik(o.ikon) + '</span>' : '') + '<h3></h3><button class="aksi-ikon" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></div><div class="modal-isi"></div>' + (o.kaki ? '<div class="modal-kaki"></div>' : '') + '</div>';
      lt.querySelector('h3').textContent = o.judul || '';
      lt.querySelector('.modal-isi').innerHTML = o.isi || '';
      if (o.kaki) lt.querySelector('.modal-kaki').innerHTML = o.kaki;
      var tutup = function () { lt.remove(); document.removeEventListener('keydown', esc_); if (o.saatTutup) o.saatTutup(); };
      var esc_ = function (e) { if (e.key === 'Escape') tutup(); };
      lt.addEventListener('click', function (e) { if (e.target === lt || e.target.closest('[data-tutup]')) tutup(); });
      document.addEventListener('keydown', esc_);
      document.body.appendChild(lt);
      var f = lt.querySelector('input:not([type=checkbox]):not([type=hidden]), textarea, select'); if (f && !o.tanpaFokus) setTimeout(function () { f.focus(); }, 50);
      return { el: lt, tutup: tutup, q: function (s) { return lt.querySelector(s); } };
    },
    konfirmasi: function (o) {
      return new Promise(function (ok) {
        var selesai = false;
        var m = UI.modal({ judul: o.judul, ikon: o.bahaya ? 'peringatan' : 'info', ikonGaya: o.bahaya ? 'background:#FEE2E2;color:#DC2626' : 'background:#E0F2FE;color:#0369A1', isi: '<p style="margin:0;color:var(--redup)">' + o.pesan + '</p>', kaki: '<button class="tbl hantu" data-tutup>Batal</button><button class="tbl ' + (o.bahaya ? 'bahaya' : 'utama-m') + '" data-ya>' + esc(o.ya || 'Ya, lanjutkan') + '</button>', tanpaFokus: true, saatTutup: function () { if (!selesai) ok(false); } });
        m.q('[data-ya]').addEventListener('click', function () { selesai = true; m.tutup(); ok(true); });
        m.q('[data-ya]').focus();
      });
    },
    sibuk: function (tbl, aktif) { if (!tbl) return; tbl.classList.toggle('sibuk', !!aktif); tbl.disabled = !!aktif; },
    salin: function (teks, label) {
      var ok = function () { UI.toast((label || 'Teks') + ' tersalin'); };
      var cadangan = function () { var ta = document.createElement('textarea'); ta.value = teks; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { UI.toast('Salin manual: tekan Ctrl+C', 'info'); } ta.remove(); };
      try { if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(teks).then(ok, cadangan); else cadangan(); } catch (e) { cadangan(); }
    },
    galatForm: function (form, er) {
      form.querySelectorAll('.galat').forEach(function (x) { x.classList.remove('galat'); });
      form.querySelectorAll('.pesan-galat').forEach(function (x) { x.remove(); });
      var f = (er && er.fields) || {}, pertama = null;
      Object.keys(f).forEach(function (k) {
        var inp = form.querySelector('[name="' + k + '"]'); if (!inp) return;
        inp.classList.add('galat'); var p = document.createElement('span'); p.className = 'pesan-galat'; p.textContent = f[k];
        (inp.closest('.bidang') || inp.parentNode).appendChild(p); if (!pertama) pertama = inp;
      });
      if (pertama) pertama.focus();
      UI.galat(er);
    },
    kosong: function (ikon, judul, pesan, tombol) { return '<div class="kosong"><div class="ilus">' + ik(ikon) + '</div><h3>' + esc(judul) + '</h3><p>' + pesan + '</p>' + (tombol || '') + '</div>'; },
    unduhCsv: function (nama, baris) {
      var csv = baris.map(function (r) { return r.map(function (v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
      a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
  };

  /* ===================== tautan & pesan undangan ===================== */
  function dasarSitus() {
    var b = (Sesi.boot && Sesi.boot.pengaturan && Sesi.boot.pengaturan.BASE_URL) || '';
    if (!b) b = location.origin + location.pathname.replace(/[^/]*$/, '');
    return b.replace(/\/+$/, '');
  }
  function linkUndangan(slug, slugTamu) { return dasarSitus() + '/u/' + encodeURIComponent(slug) + (slugTamu ? '/' + encodeURIComponent(slugTamu) : ''); }
  function linkPratinjau(slug) { return dasarSitus() + '/undangan.html?u=' + encodeURIComponent(slug) + '&preview=1'; }
  function pesanWa(und, tamu) {
    var tpl = (Sesi.boot && Sesi.boot.pengaturan && Sesi.boot.pengaturan.TEMPLATE_WA) || 'Kepada Yth. {nama}\n\nKami mengundang Anda ke acara {acara}.\n{tanggal}\n{lokasi}\n\n{link}';
    var nilai = {
      nama: tamu ? tamu.Nama_Tamu : 'Bapak/Ibu/Saudara/i', acara: und.Judul_Acara || '', penyelenggara: und.Nama_Penyelenggara || '',
      tanggal: tglPanjang(und.Tanggal_Acara) + (jam(und.Tanggal_Acara) ? ' · ' + jam(und.Tanggal_Acara) : ''), lokasi: und.Lokasi_Nama || '',
      link: linkUndangan(und.Slug, tamu && tamu.Slug_Tamu)
    };
    return tpl.replace(/\{(\w+)\}/g, function (m, k) { return nilai[k] !== undefined ? nilai[k] : m; });
  }
  function urlWa(no, pesan) { return 'https://wa.me/' + (no ? String(no).replace(/\D/g, '') : '') + '?text=' + encodeURIComponent(pesan); }

  /* ===================== berkas (kompres foto, base64) ===================== */
  function bacaBase64(file) { return new Promise(function (ok, gagal) { var r = new FileReader(); r.onload = function () { ok(String(r.result)); }; r.onerror = gagal; r.readAsDataURL(file); }); }
  function kompresFoto(file, maks, mutu) {
    maks = maks || 1600; mutu = mutu || 0.82;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return bacaBase64(file).then(function (d) { return { data: d, mime: file.type }; });
    return new Promise(function (ok, gagal) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(1, maks / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        ok({ data: c.toDataURL('image/jpeg', mutu), mime: 'image/jpeg' });
      };
      img.onerror = function () { URL.revokeObjectURL(url); gagal(new Error('Gambar tidak bisa dibaca.')); };
      img.src = url;
    });
  }
  function unggahFoto(file) {
    return kompresFoto(file).then(function (h) { return T('file.upload', { jenis: 'foto', mime: h.mime, nama: file.name.replace(/\.\w+$/, '') + '.jpg', data: h.data }, { diam: true }); });
  }

  window.UK = { VERSI_FE: VERSI_FE, debounce: debounce, esc: esc, tglPanjang: tglPanjang, tglPendek: tglPendek, jam: jam, tglJam: tglJam, relatif: relatif, angka: angka, inisial: inisial, avatar: avatar, hashData: hashData, urai: urai, linkUndangan: linkUndangan, linkPratinjau: linkPratinjau, pesanWa: pesanWa, urlWa: urlWa, dasarSitus: dasarSitus, bacaBase64: bacaBase64, unggahFoto: unggahFoto, BULAN: BULAN };
  window.API = API; window.Data = Data; window.Q = Q; window.T = T; window.Sesi = Sesi; window.Router = Router; window.Halaman = Halaman; window.HST = HST; window.UI = UI; window.ApiError = ApiError; window.Muat = Muat;
})();
