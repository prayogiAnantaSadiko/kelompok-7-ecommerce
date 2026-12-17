const createController = require('./crudController');
module.exports = createController('produk', 'id_produk',
  ['id_kategori', 'nama_produk', 'deskripsi', 'harga', 'stok']);
