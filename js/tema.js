/* tema.js — definisi 6 gaya dasar undangan (dipakai halaman tamu & pratinjau admin) */
(function () {
  var TEMA = {
    'romantis-emas': { nama: 'Romantis Emas', jenis: 'Nikah', bg: '#FBF6EC', bg2: '#F2E7CF', kartu: '#FFFDF8', tinta: '#3B2F1E', redup: '#7A6A52', aksen: '#B8902F', aksen2: '#E9D8A6', judul: "'Great Vibes', cursive", serif: "'Playfair Display', Georgia, serif", partikel: 'kelopak', gelap: false, ornamen: 'bunga' },
    'minimalis-sage': { nama: 'Minimalis Sage', jenis: 'Nikah', bg: '#F3F5EF', bg2: '#E1E8DC', kartu: '#FCFDFB', tinta: '#2E3A2F', redup: '#66705F', aksen: '#6E8B6F', aksen2: '#C9D6C3', judul: "'Playfair Display', Georgia, serif", serif: "'Playfair Display', Georgia, serif", partikel: 'daun', gelap: false, ornamen: 'daun', judulMiring: true },
    'elegan-navy': { nama: 'Elegan Navy', jenis: 'Universal', bg: '#0F1A33', bg2: '#16244A', kartu: '#1A2A52', tinta: '#F4EBD6', redup: '#B7B0A0', aksen: '#D4AF5A', aksen2: '#3A4C7A', judul: "'Great Vibes', cursive", serif: "'Playfair Display', Georgia, serif", partikel: 'bintang', gelap: true, ornamen: 'garis' },
    'wisuda-biru': { nama: 'Wisuda Biru', jenis: 'Wisuda', bg: '#EEF3FF', bg2: '#DCE6FF', kartu: '#FFFFFF', tinta: '#14213D', redup: '#55607A', aksen: '#1E40AF', aksen2: '#F5C451', judul: "'Playfair Display', Georgia, serif", serif: "'Playfair Display', Georgia, serif", partikel: 'konfeti', gelap: false, ornamen: 'toga' },
    'ceria-balon': { nama: 'Ceria Balon', jenis: 'Ultah', bg: '#FFF4F8', bg2: '#E8F4FF', kartu: '#FFFFFF', tinta: '#2B2340', redup: '#6B6380', aksen: '#EC4899', aksen2: '#38BDF8', judul: "'Fredoka', 'Plus Jakarta Sans', sans-serif", serif: "'Fredoka', 'Plus Jakarta Sans', sans-serif", partikel: 'balon', gelap: false, ornamen: 'konfeti' },
    'islami-hijau': { nama: 'Islami Hijau', jenis: 'Khitan', bg: '#F1F7F4', bg2: '#DCEDE5', kartu: '#FFFFFF', tinta: '#123B32', redup: '#4E6B62', aksen: '#0F766E', aksen2: '#D4AF37', judul: "'Playfair Display', Georgia, serif", serif: "'Playfair Display', Georgia, serif", partikel: 'kilau', gelap: false, ornamen: 'geometri' }
  };
  window.TEMA = TEMA;

  /* Variabel CSS untuk satu tema (warna utama template boleh menimpa aksen) */
  window.temaVar = function (kode, warna) {
    var t = TEMA[kode] || TEMA['romantis-emas'];
    var aksen = /^#[0-9a-f]{6}$/i.test(warna || '') ? warna : t.aksen;
    return '--t-bg:' + t.bg + ';--t-bg2:' + t.bg2 + ';--t-kartu:' + t.kartu + ';--t-tinta:' + t.tinta + ';--t-redup:' + t.redup +
      ';--t-aksen:' + aksen + ';--t-aksen2:' + t.aksen2 + ';--t-judul:' + t.judul + ';--t-serif:' + t.serif + ';';
  };

  /* Miniatur kartu undangan (galeri template & wizard) */
  window.miniTema = function (kode, warna, judul) {
    var t = TEMA[kode] || TEMA['romantis-emas'];
    var e = function (s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    return '<div class="mini-tema mt-' + kode + '" style="' + temaVar(kode, warna) + '"><div class="mt-hias"></div><div class="mt-kartu">' +
      '<span class="mt-kecil">' + (t.jenis === 'Wisuda' ? 'Graduation' : t.jenis === 'Ultah' ? "Let's Celebrate" : t.jenis === 'Khitan' ? 'Walimatul Khitan' : 'The Wedding of') + '</span>' +
      '<span class="mt-judul">' + e(judul || (t.jenis === 'Nikah' ? 'Arif & Dina' : t.jenis === 'Wisuda' ? 'Siska Putri' : t.jenis === 'Ultah' ? 'Rayyan 5th' : 'Ahmad Putra')) + '</span>' +
      '<span class="mt-garis"></span><span class="mt-kecil">Sabtu, 20 Desember 2026</span></div></div>';
  };
})();
