# ApiEcommerce

## Struktur folder
```
apiecommerce/
├── config/db.js            koneksi MySQL
├── controller/             logika tiap resource
├── router/                 daftar endpoint tiap resource
├── index.js                titik masuk server
├── db_ecommerce.sql        database (import via phpMyAdmin)
└── package.json
```

## Menjalankan
1. Import `db_ecommerce.sql` di phpMyAdmin
2. `npm install`
3. `node index.js` lalu buka `http://localhost:3000/produk`

## Endpoint
Resource: `/pelanggan`, `/kategori`, `/produk`, `/pesanan`, `/pembayaran`

| Metode | Endpoint | Keterangan |
|---|---|---|
| GET | /{resource} | Semua data |
| GET | /{resource}/{id} | Satu data |
| POST | /{resource} | Tambah data |
| PUT | /{resource}/{id} | Ubah data |
| DELETE | /{resource}/{id} | Hapus data |

Khusus `/pesanan`: POST menerima `items` (id_produk, jumlah), total dihitung otomatis dan stok berkurang;
PUT hanya mengubah `status`.
