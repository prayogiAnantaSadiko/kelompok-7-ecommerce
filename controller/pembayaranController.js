const createController = require('./crudController');
module.exports = createController('pembayaran', 'id_pembayaran',
  ['id_pesanan', 'metode', 'jumlah_bayar', 'tanggal_bayar', 'status']);
