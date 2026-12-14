/* grafik.js — grafik SVG ringan buatan sendiri (tanpa pustaka chart) */
(function () {
  var esc = function (s) { return UK.esc(s); };

  /* Donat: segmen [{nilai, warna, nama}] */
  function donat(seg, ukuran, tebal) {
    ukuran = ukuran || 230; tebal = tebal || 34;
    var r = (ukuran - tebal) / 2, kel = 2 * Math.PI * r, total = seg.reduce(function (a, s) { return a + s.nilai; }, 0), jalan = 0;
    var isi = '<circle cx="' + ukuran / 2 + '" cy="' + ukuran / 2 + '" r="' + r + '" fill="none" stroke="#EEF1F6" stroke-width="' + tebal + '"/>';
    if (total > 0) seg.forEach(function (s) {
      if (!s.nilai) return;
      var p = s.nilai / total * kel;
      isi += '<circle cx="' + ukuran / 2 + '" cy="' + ukuran / 2 + '" r="' + r + '" fill="none" stroke="' + s.warna + '" stroke-width="' + tebal + '" stroke-dasharray="' + p + ' ' + (kel - p) + '" stroke-dashoffset="' + (-jalan) + '" transform="rotate(-90 ' + ukuran / 2 + ' ' + ukuran / 2 + ')"><title>' + esc(s.nama) + ': ' + s.nilai + '</title></circle>';
      jalan += p;
    });
    return '<svg width="' + ukuran + '" height="' + ukuran + '" viewBox="0 0 ' + ukuran + ' ' + ukuran + '" role="img" aria-label="Grafik donat">' + isi + '</svg>';
  }

  /* Garis: label[] + seri [{nama, warna, nilai[]}] */
  function garis(label, seri, lebar) {
    var W = Math.max(300, Math.round(lebar || 640)), H = W < 500 ? 200 : 240, kiri = 34, kanan = 12, atas = 14, bawah = 28;
    var maks = Math.max(4, Math.max.apply(null, seri.reduce(function (a, s) { return a.concat(s.nilai); }, [0])));
    maks = Math.ceil(maks / 4) * 4;
    var x = function (i) { return kiri + i * (W - kiri - kanan) / Math.max(1, label.length - 1); };
    var y = function (v) { return atas + (H - atas - bawah) * (1 - v / maks); };
    var s = '';
    for (var g = 0; g <= 4; g++) { var v = maks / 4 * g; s += '<line x1="' + kiri + '" x2="' + (W - kanan) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#EEF1F6"/><text x="' + (kiri - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>'; }
    var loncat = W < 500 ? 3 : 2;
    label.forEach(function (l, i) { if (i % loncat === 0 || label.length < 8) s += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(l) + '</text>'; });
    seri.forEach(function (sr) {
      var pts = sr.nilai.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v).toFixed(1); });
      s += '<polygon points="' + kiri + ',' + y(0) + ' ' + pts.join(' ') + ' ' + x(sr.nilai.length - 1) + ',' + y(0) + '" fill="' + sr.warna + '" opacity=".08"/>';
      s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + sr.warna + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
      sr.nilai.forEach(function (v, i) { if (v) s += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3.5" fill="#fff" stroke="' + sr.warna + '" stroke-width="2"><title>' + esc(label[i]) + ' · ' + esc(sr.nama) + ': ' + v + '</title></circle>'; });
    });
    return '<svg class="garis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik tren RSVP">' + s + '</svg>';
  }

  /* Batang horizontal (HTML) */
  function batang(item, satuan) {
    var maks = Math.max.apply(null, item.map(function (x) { return x.nilai; }).concat([1]));
    return '<div class="batang-list">' + item.map(function (x, i) {
      return '<div class="batang"><div class="bar-atas"><span>' + esc(x.nama) + '</span><b class="angka">' + UK.angka(x.nilai) + ' ' + (satuan || '') + '</b></div><div class="rel"><div class="isi" style="width:' + Math.max(3, x.nilai / maks * 100) + '%;animation-delay:' + (i * 60) + 'ms"></div></div></div>';
    }).join('') + '</div>';
  }

  window.Grafik = { donat: donat, garis: garis, batang: batang };
})();
