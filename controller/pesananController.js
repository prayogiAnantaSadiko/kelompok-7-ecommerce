const db = require('../config/db');

// GET /pesanan -> semua pesanan + nama pelanggan
const getAll = (req, res) => {
  const sql = `SELECT p.*, c.nama AS nama_pelanggan
               FROM pesanan p JOIN pelanggan c ON p.id_pelanggan = c.id_pelanggan`;
  db.query(sql, (error, results) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
    res.json(results);
  });
};

// GET /pesanan/:id -> detail pesanan + item produknya
const getOne = (req, res) => {
  db.query('SELECT * FROM pesanan WHERE id_pesanan = ?', [req.params.id], (error, pesanan) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
    if (pesanan.length === 0) {
      return res.status(404).json({ message: 'Pesanan not found' });
    }
    const sql = `SELECT d.id_produk, pr.nama_produk, d.jumlah, d.harga_satuan
                 FROM detail_pesanan d JOIN produk pr ON d.id_produk = pr.id_produk
                 WHERE d.id_pesanan = ?`;
    db.query(sql, [req.params.id], (error2, items) => {
      if (error2) {
        console.error(error2);
        return res.status(500).json({ message: 'Internal Server Error' });
      }
      res.json({ ...pesanan[0], items });
    });
  });
};

// POST /pesanan -> buat pesanan baru
// body: { id_pelanggan, alamat_kirim, items: [{ id_produk, jumlah }] }
const create = (req, res) => {
  const { id_pelanggan, alamat_kirim, items } = req.body;
  if (!id_pelanggan || !alamat_kirim || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'id_pelanggan, alamat_kirim, dan items wajib diisi' });
  }

  db.getConnection((err, conn) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error' });

    // batalkan semua perubahan jika ada yang gagal
    const gagal = (status, message) => conn.rollback(() => {
      conn.release();
      res.status(status).json({ message });
    });

    conn.beginTransaction((err1) => {
      if (err1) { conn.release(); return res.status(500).json({ message: 'Internal Server Error' }); }

      const ids = items.map((i) => i.id_produk);
      conn.query('SELECT id_produk, harga, stok FROM produk WHERE id_produk IN (?) FOR UPDATE', [ids], (err2, produk) => {
        if (err2) return gagal(500, 'Internal Server Error');

        // hitung total & cek stok
        let total = 0;
        const detail = [];
        for (const item of items) {
          const p = produk.find((x) => x.id_produk === item.id_produk);
          if (!p) return gagal(404, `Produk ${item.id_produk} tidak ditemukan`);
          if (!item.jumlah || item.jumlah < 1) return gagal(400, 'Jumlah minimal 1');
          if (p.stok < item.jumlah) return gagal(400, `Stok produk ${item.id_produk} tidak cukup`);
          total += p.harga * item.jumlah;
          detail.push([item.id_produk, item.jumlah, p.harga]);
        }

        conn.query(
          'INSERT INTO pesanan (id_pelanggan, total_harga, alamat_kirim) VALUES (?, ?, ?)',
          [id_pelanggan, total, alamat_kirim],
          (err3, result) => {
            if (err3) {
              if (err3.code === 'ER_NO_REFERENCED_ROW_2') return gagal(400, 'Pelanggan tidak ditemukan');
              return gagal(500, 'Internal Server Error');
            }
            const idPesanan = result.insertId;
            const rows = detail.map((d) => [idPesanan, ...d]);

            conn.query('INSERT INTO detail_pesanan (id_pesanan, id_produk, jumlah, harga_satuan) VALUES ?', [rows], (err4) => {
              if (err4) return gagal(500, 'Internal Server Error');

              // kurangi stok tiap produk
              let selesai = 0;
              let error5 = null;
              items.forEach((item) => {
                conn.query('UPDATE produk SET stok = stok - ? WHERE id_produk = ?', [item.jumlah, item.id_produk], (e) => {
                  if (e) error5 = e;
                  selesai++;
                  if (selesai === items.length) {
                    if (error5) return gagal(500, 'Internal Server Error');
                    conn.commit((err6) => {
                      if (err6) return gagal(500, 'Internal Server Error');
                      conn.release();
                      res.status(201).json({ message: 'Pesanan berhasil dibuat', id_pesanan: idPesanan, total_harga: total });
                    });
                  }
                });
              });
            });
          }
        );
      });
    });
  });
};

// PUT /pesanan/:id -> ubah status pesanan
const update = (req, res) => {
  const { status } = req.body;
  const valid = ['menunggu', 'dibayar', 'dikirim', 'selesai', 'dibatalkan'];
  if (!valid.includes(status)) {
    return res.status(400).json({ message: 'Status tidak valid' });
  }
  db.query('UPDATE pesanan SET status = ? WHERE id_pesanan = ?', [status, req.params.id], (error, result) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Pesanan not found' });
    }
    res.json({ message: 'Status pesanan berhasil diupdate' });
  });
};

// DELETE /pesanan/:id -> hapus pesanan beserta detail dan pembayarannya
const remove = (req, res) => {
  const id = req.params.id;
  db.query('DELETE FROM pembayaran WHERE id_pesanan = ?', [id], (e1) => {
    if (e1) return res.status(500).json({ message: 'Internal Server Error' });
    db.query('DELETE FROM detail_pesanan WHERE id_pesanan = ?', [id], (e2) => {
      if (e2) return res.status(500).json({ message: 'Internal Server Error' });
      db.query('DELETE FROM pesanan WHERE id_pesanan = ?', [id], (e3, result) => {
        if (e3) return res.status(500).json({ message: 'Internal Server Error' });
        if (result.affectedRows === 0) {
          return res.status(404).json({ message: 'Pesanan not found' });
        }
        res.json({ message: 'Pesanan berhasil dihapus' });
      });
    });
  });
};

module.exports = { getAll, getOne, create, update, remove };
