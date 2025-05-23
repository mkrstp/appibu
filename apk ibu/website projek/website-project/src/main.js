import { getBarang, simpanBarang } from './data.js';

let stokBarang = getBarang();
let keranjangJual = [];
const app = document.getElementById('app');

// Data pelanggan
let dataPelanggan = JSON.parse(localStorage.getItem('dataPelanggan') || '[]');
function simpanPelanggan() {
  localStorage.setItem('dataPelanggan', JSON.stringify(dataPelanggan));
}

function animatePageChange(callback) {
  const container = document.querySelector('.container');
  if (container) {
    container.style.opacity = 0;
    setTimeout(() => {
      callback();
      const newContainer = document.querySelector('.container');
      if (newContainer) {
        newContainer.style.opacity = 0;
        setTimeout(() => {
          newContainer.style.transition = 'opacity 0.6s';
          newContainer.style.opacity = 1;
        }, 10);
      }
    }, 300);
  } else {
    callback();
  }
}

// Menu utama
function renderMenu() {
  app.innerHTML = `
    <div class="container">
      <h1 class="title">Menu Utama</h1>
      <div class="menu-buttons">
        <button class="menu-btn" onclick="navigate('jual')">
          <span>🛒</span> Jual Barang
        </button>
        <button class="menu-btn" onclick="navigate('input')">
          <span>➕</span> Masukkan Barang
        </button>
        <button class="menu-btn" onclick="navigate('stok')">
          <span>📦</span> Lihat Stok Barang
        </button>
        <button class="menu-btn" onclick="navigate('hapus')">
          <span>🗑️</span> Hapus Barang
        </button>
        <button class="menu-btn" onclick="navigate('pelanggan')">
          <span>👤</span> Pelanggan
        </button>
        <button class="menu-btn" onclick="navigate('riwayat')">
          <span>📄</span> Riwayat
        </button>
      </div>
    </div>
  `;
}

// Data riwayat
let riwayatBarang = JSON.parse(localStorage.getItem('riwayatBarang') || '[]');
let riwayatPelanggan = JSON.parse(localStorage.getItem('riwayatPelanggan') || '[]');

function simpanRiwayat() {
  localStorage.setItem('riwayatBarang', JSON.stringify(riwayatBarang));
  localStorage.setItem('riwayatPelanggan', JSON.stringify(riwayatPelanggan));
}

// Catat riwayat saat jual semua
window.jualSemuaKeranjangJual = function() {
  let gagal = [];
  let transaksi = [];
  keranjangJual.forEach(item => {
    const stokIdx = stokBarang.findIndex(b => b.nama === item.nama);
    if (stokIdx !== -1 && stokBarang[stokIdx].jumlah >= item.jumlah) {
      stokBarang[stokIdx].jumlah -= item.jumlah;
      transaksi.push({
        nama: item.nama,
        jumlah: item.jumlah,
        harga: stokBarang[stokIdx].harga,
        waktu: new Date().toLocaleString()
      });
    } else {
      gagal.push(item.nama);
    }
  });
  if (transaksi.length > 0) {
    riwayatBarang.push(...transaksi);
    simpanRiwayat();
  }
  simpanBarang(stokBarang);
  keranjangJual = [];
  tutupCekKeranjangJual();
  const notifDiv = document.getElementById('notif-jual');
  if (notifDiv) notifDiv.innerText = '';
  if (gagal.length > 0) {
    updateNotifJual('Stok tidak cukup untuk: ' + gagal.join(', '));
    alert('Stok tidak cukup untuk: ' + gagal.join(', '));
  } else {
    updateNotifJual('Berhasil terjual');
  }
};

// Contoh: Catat riwayat pelanggan saat tambah pelanggan
function tambahRiwayatPelanggan(nama, aksi) {
  riwayatPelanggan.push({
    nama,
    aksi,
    waktu: new Date().toLocaleString()
  });
  simpanRiwayat();
}

// Panggil tambahRiwayatPelanggan pada tambah/hapus/edit pelanggan
// Contoh pada tambah pelanggan:
document.getElementById('form-tambah-pelanggan')?.addEventListener('submit', function(e) {
  const nama = document.getElementById('nama-pelanggan').value.trim();
  if (nama) tambahRiwayatPelanggan(nama, 'Tambah');
});

// Pada hapus pelanggan:
window.hapusPelanggan = function(idx) {
  if (confirm('Yakin ingin menghapus pelanggan ini?')) {
    tambahRiwayatPelanggan(dataPelanggan[idx].nama, 'Hapus');
    dataPelanggan.splice(idx, 1);
    simpanPelanggan();
    tampilkanPelanggan(document.getElementById('cari-pelanggan').value);
  }
};

// Pada edit pelanggan:
window.simpanEditPelanggan = function(idx) {
  const nama = document.getElementById('edit-nama-p').value.trim();
  if (nama) tambahRiwayatPelanggan(nama, 'Edit');
  // ...lanjutkan proses edit seperti biasa
};

// Halaman Riwayat
function renderRiwayat() {
  app.innerHTML = `
    <div class="container">
      <h2 class="title">Riwayat</h2>
      <div style="display:flex;gap:10px;justify-content:center;margin-bottom:18px;">
        <button class="menu-btn" style="flex:1;" onclick="tampilkanRiwayatBarang()">Riwayat Barang</button>
        <button class="menu-btn" style="flex:1;" onclick="tampilkanRiwayatPelanggan()">Riwayat Pelanggan</button>
      </div>
      <div style="display:flex;gap:10px;justify-content:center;margin-bottom:18px;">
        <button class="menu-btn" style="flex:1;background:#e53935;" onclick="clearRiwayatBarang()">Clear Riwayat Barang</button>
        <button class="menu-btn" style="flex:1;background:#e53935;" onclick="clearRiwayatPelanggan()">Clear Riwayat Pelanggan</button>
      </div>
      <div id="riwayat-content"></div>
      <button class="menu-btn" style="background:#2196f3;color:#fff;padding:14px 0;border-radius:8px;font-size:1rem;font-weight:600;width:100%;margin-top:16px;" onclick="navigate('menu')">← Kembali</button>
    </div>
  `;

  window.tampilkanRiwayatBarang = function() {
    const div = document.getElementById('riwayat-content');
    if (riwayatBarang.length === 0) {
      div.innerHTML = "<em>Tidak ada riwayat barang.</em>";
    } else {
      div.innerHTML = `
        <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;color:#fff;">
          <thead>
            <tr style="background:rgba(255,255,255,0.1);">
              <th style="padding:8px;border-bottom:1px solid #fff;">Nama Barang</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Jumlah</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Harga Satuan</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Harga Total</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Waktu</th>
            </tr>
          </thead>
          <tbody>
            ${riwayatBarang.map(r => `
              <tr>
                <td style="padding:8px;border-bottom:1px solid #fff;">${r.nama}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">${r.jumlah}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">Rp${r.harga.toLocaleString()}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">Rp${(r.harga * r.jumlah).toLocaleString()}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">${r.waktu}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        </div>
      `;
    }
  };

  window.tampilkanRiwayatPelanggan = function() {
    const div = document.getElementById('riwayat-content');
    if (riwayatPelanggan.length === 0) {
      div.innerHTML = "<em>Tidak ada riwayat pelanggan.</em>";
    } else {
      div.innerHTML = `
        <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;color:#fff;">
          <thead>
            <tr style="background:rgba(255,255,255,0.1);">
              <th style="padding:8px;border-bottom:1px solid #fff;">Nama</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Aksi</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Waktu</th>
            </tr>
          </thead>
          <tbody>
            ${riwayatPelanggan.map(r => `
              <tr>
                <td style="padding:8px;border-bottom:1px solid #fff;">${r.nama}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">${r.aksi}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">${r.waktu}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        </div>
      `;
    }
  };

  // Default tampilkan riwayat barang
  tampilkanRiwayatBarang();
}

// Tambahkan fungsi berikut di bawah renderRiwayat:
window.clearRiwayatBarang = function() {
  if (confirm('Yakin ingin menghapus semua riwayat barang?')) {
    riwayatBarang = [];
    simpanRiwayat();
    if (typeof tampilkanRiwayatBarang === 'function') tampilkanRiwayatBarang();
  }
};

window.clearRiwayatPelanggan = function() {
  if (confirm('Yakin ingin menghapus semua riwayat pelanggan?')) {
    riwayatPelanggan = [];
    simpanRiwayat();
    if (typeof tampilkanRiwayatPelanggan === 'function') tampilkanRiwayatPelanggan();
  }
};

// Tambahkan ke window.navigate
window.navigate = function(page) {
  animatePageChange(() => {
    if (page === 'jual') renderJual();
    else if (page === 'input') renderInput();
    else if (page === 'stok') renderStok();
    else if (page === 'cek') renderCekBarang();
    else if (page === 'hapus') renderHapusBarang();
    else if (page === 'pelanggan') renderPelanggan();
    else if (page === 'riwayat') renderRiwayat();
    else renderMenu();
  });
};

window.navigate('menu');

function renderJual() {
  keranjangJual = [];
  app.innerHTML = `
    <div class="container">
      <div id="notif-jual" style="margin-bottom:8px;color:#43a047;font-weight:600;"></div>
      <h2 class="title">Jual Barang</h2>
      <input type="text" id="cari-jual" placeholder="Cari nama barang..." style="width:90%;padding:10px;margin-bottom:18px;border-radius:6px;border:1px solid #ccc;">
      <div id="list-jual" style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px;"></div>
      <div style="display:flex;gap:10px;justify-content:center;margin-bottom:16px;">
        <button class="menu-btn" style="background:#43a047;color:#fff;padding:14px 0;border-radius:8px;flex:1;font-size:1rem;font-weight:600;" onclick="cekKeranjangJual()">Cek</button>
        <button class="menu-btn" style="background:#2196f3;color:#fff;padding:14px 0;border-radius:8px;flex:1;font-size:1rem;font-weight:600;" onclick="navigate('menu')">← Kembali</button>
      </div>
    </div>
  `;

  function updateNotifJual(teks = null) {
    const notifDiv = document.getElementById('notif-jual');
    if (teks !== null) {
      notifDiv.innerText = teks;
    } else if (keranjangJual.length === 0) {
      notifDiv.innerText = '';
    } else {
      notifDiv.innerText = keranjangJual.map(item => `${item.nama} ${item.jumlah}x dipilih`).join(', ');
    }
  }

  function tampilkanBarangJual(filter = "") {
    const listDiv = document.getElementById('list-jual');
    let data = stokBarang.slice();
    data.sort((a, b) => a.nama.localeCompare(b.nama));
    if (filter) {
      data = data.filter(b => b.nama.toLowerCase().includes(filter.toLowerCase()));
    }
    if (data.length === 0) {
      listDiv.innerHTML = "<em style='grid-column:1/3;'>Tidak ada barang untuk dijual.</em>";
    } else {
      listDiv.innerHTML = data.map((b, i) => `
        <button class="menu-btn" style="width:100%;" onclick="pilihBarangJual(${i})">
          ${b.nama}
        </button>
      `).join('');
    }
  }

  window.pilihBarangJual = function(idx) {
    const barang = stokBarang[idx];
    const sudahAda = keranjangJual.find(item => item.nama === barang.nama);
    if (sudahAda) {
      sudahAda.jumlah += 1;
    } else {
      keranjangJual.push({ nama: barang.nama, jumlah: 1 });
    }
    updateNotifJual();
  };

  window.cekKeranjangJual = function() {
    if (keranjangJual.length === 0) {
      alert('Belum ada barang yang dipilih.');
      return;
    }

    let totalHarga = 0;
    let rows = keranjangJual.map(item => {
      const stok = stokBarang.find(b => b.nama === item.nama);
      const harga = stok ? stok.harga : 0;
      const hargaTotal = harga * item.jumlah;
      totalHarga += hargaTotal;
      return `
        <tr>
          <td style="padding:8px;border-bottom:1px solid #fff;">${item.nama}</td>
          <td style="padding:8px;border-bottom:1px solid #fff;text-align:center;">${item.jumlah}</td>
          <td style="padding:8px;border-bottom:1px solid #fff;text-align:right;">Rp${hargaTotal.toLocaleString()}</td>
        </tr>
      `;
    }).join('');

    let html = `
      <div style="padding:16px;color:#fff;">
        <h3 style="margin-bottom:12px;">Daftar Barang Dipilih</h3>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;color:#fff;">
            <thead>
              <tr style="background:rgba(255,255,255,0.1);">
                <th style="padding:8px;border-bottom:1px solid #fff;">Nama Barang</th>
                <th style="padding:8px;border-bottom:1px solid #fff;">Jumlah</th>
                <th style="padding:8px;border-bottom:1px solid #fff;">Harga Total</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>
        <div style="margin-top:18px;text-align:center;font-weight:bold;font-size:1.1em;">
          Total: Rp${totalHarga.toLocaleString()}
        </div>
        <div style="display:flex;gap:10px;justify-content:center;margin-top:18px;">
          <button class="menu-btn" style="background:#43a047;color:#fff;flex:1;" onclick="jualSemuaKeranjangJual()">Jual Semua</button>
          <button class="menu-btn" style="background:#e53935;color:#fff;flex:1;" onclick="clearKeranjangJual()">Clear Data</button>
          <button class="menu-btn" style="background:#888;color:#fff;flex:1;" onclick="tutupCekKeranjangJual()">Kembali</button>
        </div>
      </div>
    `;
    let modal = document.createElement('div');
    modal.id = 'modal-cek-jual';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '9999';
    modal.innerHTML = `<div style="background:#222;border-radius:12px;max-width:90vw;width:370px;">${html}</div>`;
    document.body.appendChild(modal);
  };

  window.tutupCekKeranjangJual = function() {
    const modal = document.getElementById('modal-cek-jual');
    if (modal) modal.remove();
  };

  window.jualSemuaKeranjangJual = function() {
    let gagal = [];
    let transaksi = [];
    keranjangJual.forEach(item => {
      const stokIdx = stokBarang.findIndex(b => b.nama === item.nama);
      if (stokIdx !== -1 && stokBarang[stokIdx].jumlah >= item.jumlah) {
        stokBarang[stokIdx].jumlah -= item.jumlah;
        transaksi.push({
          nama: item.nama,
          jumlah: item.jumlah,
          harga: stokBarang[stokIdx].harga,
          waktu: new Date().toLocaleString()
        });
      } else {
        gagal.push(item.nama);
      }
    });
    if (transaksi.length > 0) {
      riwayatBarang.push(...transaksi);
      simpanRiwayat();
    }
    simpanBarang(stokBarang);
    keranjangJual = [];
    tutupCekKeranjangJual();
    if (gagal.length > 0) {
      updateNotifJual('Stok tidak cukup untuk: ' + gagal.join(', '));
      alert('Stok tidak cukup untuk: ' + gagal.join(', '));
    } else {
      updateNotifJual('Berhasil terjual');
    }
  };

  window.clearKeranjangJual = function() {
    if (confirm('Yakin ingin menghapus semua barang dari keranjang?')) {
      keranjangJual = [];
      tutupCekKeranjangJual();
      updateNotifJual();
    }
  };

  tampilkanBarangJual();
  updateNotifJual();

  document.getElementById('cari-jual').addEventListener('input', function() {
    tampilkanBarangJual(this.value);
  });
}

// Fitur Masukkan Barang
function renderInput() {
  app.innerHTML = `
    <div class="container">
      <h2 class="title">Masukkan Barang</h2>
      <form id="form-input-barang">
        <input id="nama-barang" placeholder="Nama Barang" required style="width:100%;margin-bottom:8px;padding:8px;">
        <input id="jumlah-barang" type="number" placeholder="Jumlah" required style="width:100%;margin-bottom:8px;padding:8px;">
        <input id="harga-barang" type="number" placeholder="Harga Satuan" required style="width:100%;margin-bottom:8px;padding:8px;">
        <button type="submit" class="menu-btn" style="width:100%;">Tambah Barang</button>
      </form>
      <button class="menu-btn" onclick="navigate('menu')">← Kembali</button>
    </div>
  `;
  document.getElementById('form-input-barang').onsubmit = function(e) {
    e.preventDefault();
    const nama = document.getElementById('nama-barang').value.trim();
    const jumlah = parseInt(document.getElementById('jumlah-barang').value);
    const harga = parseInt(document.getElementById('harga-barang').value);
    if (nama && jumlah > 0 && harga > 0) {
      stokBarang.push({ nama, jumlah, harga });
      simpanBarang(stokBarang);
      alert('Barang berhasil ditambahkan!');
      navigate('stok');
    }
  };
}

// Fitur Lihat Stok Barang (dengan search bar)
function renderStok() {
  app.innerHTML = `
    <div class="container">
      <h2 class="title">Stok Barang</h2>
      <input id="cari-stok" placeholder="Cari nama barang..." style="width:100%;margin-bottom:12px;padding:8px;">
      <div id="tabel-stok"></div>
      <button class="menu-btn" onclick="navigate('menu')">← Kembali</button>
    </div>
  `;
  function tampilkanTabel(filter = "") {
    let data = stokBarang;
    if (filter) {
      data = data.filter(b => b.nama.toLowerCase().includes(filter.toLowerCase()));
    }
    document.getElementById('tabel-stok').innerHTML = data.length === 0
      ? "<em>Tidak ada barang ditemukan.</em>"
      : `<table style="width:100%;border-collapse:collapse;color:#fff;">
          <thead>
            <tr>
              <th style="padding:8px;border-bottom:1px solid #fff;">Nama</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Jumlah</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Harga</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${data.map((b, i) => `
              <tr>
                <td style="padding:8px;border-bottom:1px solid #fff;">${b.nama}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">${b.jumlah}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">Rp${b.harga.toLocaleString()}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">
                  <button onclick="editBarang(${i})" style="background:#ffb300;color:#222;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;">Edit</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>`;
  }
  window.editBarang = function(idx) {
    const b = stokBarang[idx];
    const namaBaru = prompt("Edit Nama Barang:", b.nama);
    if (namaBaru === null) return;
    const jumlahBaru = prompt("Edit Jumlah:", b.jumlah);
    if (jumlahBaru === null) return;
    const hargaBaru = prompt("Edit Harga:", b.harga);
    if (hargaBaru === null) return;
    if (namaBaru && jumlahBaru && hargaBaru) {
      b.nama = namaBaru;
      b.jumlah = parseInt(jumlahBaru);
      b.harga = parseInt(hargaBaru);
      simpanBarang(stokBarang);
      tampilkanTabel(document.getElementById('cari-stok').value);
    }
  };
  tampilkanTabel();
  document.getElementById('cari-stok').addEventListener('input', function() {
    tampilkanTabel(this.value);
  });
}

// Fitur Cek Barang (search bar juga tetap ada)
function renderCekBarang() {
  app.innerHTML = `
    <div class="container">
      <h2 class="title">Cek Barang</h2>
      <input id="cari-stok" placeholder="Cari nama barang..." style="width:100%;margin-bottom:12px;padding:8px;">
      <div id="hasil-stok"></div>
      <button class="menu-btn" onclick="navigate('menu')">← Kembali</button>
    </div>
  `;
  function tampilkanHasil(filter = "") {
    let data = stokBarang;
    if (filter) {
      data = data.filter(b => b.nama.toLowerCase().includes(filter.toLowerCase()));
    }
    document.getElementById('hasil-stok').innerHTML = data.length === 0
      ? "<em>Tidak ada barang ditemukan.</em>"
      : `<table style="width:100%;border-collapse:collapse;color:#fff;">
          <thead>
            <tr>
              <th style="padding:8px;border-bottom:1px solid #fff;">Nama</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Jumlah</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Harga</th>
            </tr>
          </thead>
          <tbody>
            ${data.map(b => `
              <tr>
                <td style="padding:8px;border-bottom:1px solid #fff;">${b.nama}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">${b.jumlah}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">Rp${b.harga.toLocaleString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>`;
  }
  tampilkanHasil();
  document.getElementById('cari-stok').addEventListener('input', function() {
    tampilkanHasil(this.value);
  });
}

// Fitur Hapus Barang (dengan search bar)
function renderHapusBarang() {
  app.innerHTML = `
    <div class="container">
      <h2 class="title">Hapus Barang</h2>
      <input id="cari-hapus" placeholder="Cari nama barang..." style="width:100%;margin-bottom:12px;padding:8px;">
      <div id="tabel-hapus-barang"></div>
      <button class="menu-btn" onclick="navigate('menu')">← Kembali</button>
    </div>
  `;
  function tampilkanTabel(filter = "") {
    let data = stokBarang;
    if (filter) {
      data = data.filter(b => b.nama.toLowerCase().includes(filter.toLowerCase()));
    }
    document.getElementById('tabel-hapus-barang').innerHTML = data.length === 0
      ? "<em>Tidak ada barang.</em>"
      : `<table style="width:100%;border-collapse:collapse;color:#fff;">
          <thead>
            <tr>
              <th style="padding:8px;border-bottom:1px solid #fff;">Nama</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Jumlah</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Harga</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${data.map((b, i) => `
              <tr>
                <td style="padding:8px;border-bottom:1px solid #fff;">${b.nama}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">${b.jumlah}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">Rp${b.harga.toLocaleString()}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">
                  <button onclick="hapusBarang(${i})" style="background:#e53935;color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;">Hapus</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>`;
  }
  window.hapusBarang = function(idx) {
    if (confirm('Yakin ingin menghapus barang ini?')) {
      stokBarang.splice(idx, 1);
      simpanBarang(stokBarang);
      tampilkanTabel(document.getElementById('cari-hapus').value);
    }
  };
  tampilkanTabel();
  document.getElementById('cari-hapus').addEventListener('input', function() {
    tampilkanTabel(this.value);
  });
}

// Fitur Pelanggan (dengan search bar)
function renderPelanggan() {
  app.innerHTML = `
    <div class="container">
      <h2 class="title">Pelanggan</h2>
      <form id="form-tambah-pelanggan">
        <input id="nama-pelanggan" placeholder="Nama Pelanggan" required style="width:100%;margin-bottom:8px;padding:8px;">
        <input id="tunggakan-pelanggan" type="number" placeholder="Tunggakan (Rp)" value="0" style="width:100%;margin-bottom:8px;padding:8px;">
        <input id="tabungan-pelanggan" type="number" placeholder="Tabungan (Rp)" value="0" style="width:100%;margin-bottom:8px;padding:8px;">
        <button type="submit" class="menu-btn" style="width:100%;">Tambah Pelanggan</button>
      </form>
      <input id="cari-pelanggan" placeholder="Cari pelanggan..." style="width:100%;margin-bottom:12px;padding:8px;">
      <div id="tabel-pelanggan"></div>
      <button class="menu-btn" onclick="navigate('menu')">← Kembali</button>
    </div>
  `;
  function tampilkanTabel(filter = "") {
    let data = dataPelanggan;
    if (filter) {
      data = data.filter(p => p.nama.toLowerCase().includes(filter.toLowerCase()));
    }
    document.getElementById('tabel-pelanggan').innerHTML = data.length === 0
      ? "<em>Belum ada pelanggan.</em>"
      : `<table style="width:100%;border-collapse:collapse;color:#fff;">
          <thead>
            <tr>
              <th style="padding:8px;border-bottom:1px solid #fff;">Nama</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Tunggakan</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Tabungan</th>
              <th style="padding:8px;border-bottom:1px solid #fff;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${data.map((p, i) => `
              <tr>
                <td style="padding:8px;border-bottom:1px solid #fff;">${p.nama}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">Rp${(p.tunggakan||0).toLocaleString()}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">Rp${(p.tabungan||0).toLocaleString()}</td>
                <td style="padding:8px;border-bottom:1px solid #fff;">
                  <button onclick="editPelanggan(${i})" style="background:#ffb300;color:#222;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;">Edit</button>
                  <button onclick="hapusPelanggan(${i})" style="background:#e53935;color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;margin-left:6px;">Hapus</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>`;
  }
  document.getElementById('form-tambah-pelanggan').onsubmit = function(e) {
    e.preventDefault();
    const nama = document.getElementById('nama-pelanggan').value.trim();
    const tunggakan = parseInt(document.getElementById('tunggakan-pelanggan').value) || 0;
    const tabungan = parseInt(document.getElementById('tabungan-pelanggan').value) || 0;
    if (nama) {
      dataPelanggan.push({ nama, tunggakan, tabungan });
      simpanPelanggan();
      tampilkanTabel(document.getElementById('cari-pelanggan').value);
      this.reset();
    }
  };
  window.editPelanggan = function(idx) {
    const p = dataPelanggan[idx];
    // Pastikan nilai default 0 jika undefined/null
    const namaBaru = prompt("Edit Nama Pelanggan:", p.nama ?? "");
    if (namaBaru === null) return;
    const tunggakanBaru = prompt("Edit Tunggakan:", (typeof p.tunggakan === "number" ? p.tunggakan : 0));
    if (tunggakanBaru === null) return;
    const tabunganBaru = prompt("Edit Tabungan:", (typeof p.tabungan === "number" ? p.tabungan : 0));
    if (tabunganBaru === null) return;
    // Simpan semua kolom
    p.nama = namaBaru;
    p.tunggakan = parseInt(tunggakanBaru) || 0;
    p.tabungan = parseInt(tabunganBaru) || 0;
    simpanPelanggan();
    tampilkanTabel(document.getElementById('cari-pelanggan').value);
  };
  window.hapusPelanggan = function(idx) {
    if (confirm('Yakin ingin menghapus pelanggan ini?')) {
      dataPelanggan.splice(idx, 1);
      simpanPelanggan();
      tampilkanTabel(document.getElementById('cari-pelanggan').value);
    }
  };
  tampilkanTabel();
  document.getElementById('cari-pelanggan').addEventListener('input', function() {
    tampilkanTabel(this.value);
  });
}

// ...lanjutkan kode fitur lain seperti jual, riwayat, dsb...