const createController = require('./crudController');
// password tidak ditampilkan saat GET
module.exports = createController('pelanggan', 'id_pelanggan',
  ['nama', 'email', 'password', 'no_hp', 'alamat'],
  'id_pelanggan, nama, email, no_hp, alamat');
